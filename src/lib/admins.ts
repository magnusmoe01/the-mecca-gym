import { deleteApp, initializeApp } from "firebase/app"
import {
  createUserWithEmailAndPassword,
  inMemoryPersistence,
  initializeAuth,
  sendPasswordResetEmail,
} from "firebase/auth"
import { collection, doc, getDocs, serverTimestamp, writeBatch } from "firebase/firestore"
import { app, auth, db } from "./firebase"

export type AdminUser = { uid: string; email: string }

export async function listAdmins(): Promise<AdminUser[]> {
  const snap = await getDocs(collection(db, "admins"))
  return snap.docs
    .map((d) => ({ uid: d.id, email: (d.data().email as string) ?? "" }))
    .sort((a, b) => a.email.localeCompare(b.email))
}

/**
 * Creates a new login and makes it an admin. The new user gets an email to choose their own password.
 *
 * The account is created in a throwaway Firebase app instance – creating it with the main `auth`
 * would sign the current admin out and sign in as the new user instead.
 */
export async function addAdmin(rawEmail: string): Promise<void> {
  const email = rawEmail.trim().toLowerCase()
  const tempApp = initializeApp(app.options, `create-user-${Date.now()}`)
  let uid: string
  try {
    const tempAuth = initializeAuth(tempApp, { persistence: inMemoryPersistence })
    // Random throwaway password – the user sets their real one via the reset email below.
    const password = crypto.randomUUID() + crypto.randomUUID()
    uid = (await createUserWithEmailAndPassword(tempAuth, email, password)).user.uid
  } finally {
    await deleteApp(tempApp)
  }

  const batch = writeBatch(db)
  batch.set(doc(db, "admins", uid), { email, addedBy: auth.currentUser?.email ?? "", createdAt: serverTimestamp() })
  batch.set(doc(db, "adminEmails", email), { uid })
  await batch.commit()

  await sendPasswordResetEmail(auth, email)
}

/** Revokes admin access. The login still exists in Firebase Auth but can no longer sign in to /admin. */
export async function removeAdmin(admin: AdminUser): Promise<void> {
  const batch = writeBatch(db)
  batch.delete(doc(db, "admins", admin.uid))
  if (admin.email) batch.delete(doc(db, "adminEmails", admin.email))
  await batch.commit()
}
