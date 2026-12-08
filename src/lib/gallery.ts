import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore"
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage"
import { db, storage } from "./firebase"

export type GalleryImage = { url: string; path: string }

export type GalleryEvent = {
  id: string
  name: string
  /** ISO date, YYYY-MM-DD */
  date: string
  description: string
  /** First image is used as the cover. */
  images: GalleryImage[]
  /** Only published events are visible on the public site. New events start unpublished. */
  published: boolean
}

export type EventInput = Pick<GalleryEvent, "name" | "date" | "description">

const eventsCol = collection(db, "events")

/** Lists events newest first. Public pages must pass `publishedOnly` – the security rules require it. */
export async function listEvents({ publishedOnly = false } = {}): Promise<GalleryEvent[]> {
  const q = publishedOnly
    ? query(eventsCol, where("published", "==", true), orderBy("date", "desc"))
    : query(eventsCol, orderBy("date", "desc"))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      name: data.name ?? "",
      date: data.date ?? "",
      description: data.description ?? "",
      images: data.images ?? [],
      published: data.published === true,
    }
  })
}

export async function createEvent(input: EventInput): Promise<string> {
  const docRef = await addDoc(eventsCol, { ...input, images: [], published: false, createdAt: serverTimestamp() })
  return docRef.id
}

export async function updateEvent(id: string, input: Partial<EventInput>) {
  await updateDoc(doc(db, "events", id), input)
}

export async function setEventPublished(id: string, published: boolean) {
  await updateDoc(doc(db, "events", id), { published })
}

export async function setEventImages(id: string, images: GalleryImage[]) {
  await updateDoc(doc(db, "events", id), { images })
}

export async function deleteEvent(event: GalleryEvent) {
  await Promise.all(event.images.map((img) => deleteStorageFile(img.path)))
  await deleteDoc(doc(db, "events", event.id))
}

export async function deleteStorageFile(path: string) {
  try {
    await deleteObject(ref(storage, path))
  } catch (err) {
    // Already gone is fine – we only care that it no longer exists.
    if ((err as { code?: string }).code !== "storage/object-not-found") throw err
  }
}

/**
 * Whether this email belongs to an admin (doc ID = lowercase email in `adminEmails`).
 * Only used to gate the "forgot password" form – actual access is checked by UID in `admins`.
 */
export async function isAdminEmail(email: string): Promise<boolean> {
  try {
    return (await getDoc(doc(db, "adminEmails", email.trim().toLowerCase()))).exists()
  } catch {
    return false
  }
}

export async function isAdmin(uid: string): Promise<boolean> {
  try {
    return (await getDoc(doc(db, "admins", uid))).exists()
  } catch {
    return false
  }
}

/** Resize to max 1920px on the longest side and re-encode as JPEG to keep uploads small. */
async function compressImage(file: File, maxSize = 1920, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))), "image/jpeg", quality),
  )
}

export async function uploadEventImage(
  eventId: string,
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<GalleryImage> {
  const blob = await compressImage(file)
  const path = `events/${eventId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const task = uploadBytesResumable(ref(storage, path), blob, { contentType: "image/jpeg" })
  await new Promise<void>((resolve, reject) =>
    task.on(
      "state_changed",
      (s) => onProgress?.(s.bytesTransferred / s.totalBytes),
      reject,
      () => resolve(),
    ),
  )
  return { url: await getDownloadURL(task.snapshot.ref), path }
}

export function formatEventDate(date: string) {
  if (!date) return ""
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
