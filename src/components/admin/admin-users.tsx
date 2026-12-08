"use client"

import { useCallback, useEffect, useState } from "react"
import { Trash2, UserPlus } from "lucide-react"
import { auth } from "@/lib/firebase"
import { addAdmin, listAdmins, removeAdmin, type AdminUser } from "@/lib/admins"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ERRORS: Record<string, string> = {
  "auth/email-already-in-use": "A user with this email already exists.",
  "auth/invalid-email": "Invalid email.",
}

export default function AdminUsers() {
  const [admins, setAdmins] = useState<AdminUser[] | null>(null)
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  const reload = useCallback(async () => {
    try {
      setAdmins(await listAdmins())
    } catch (err) {
      setError(`Could not load users: ${(err as Error).message}`)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    setNotice("")
    try {
      await addAdmin(email)
      setNotice(`${email.trim().toLowerCase()} was added and has been emailed a link to set their password.`)
      setEmail("")
      reload()
    } catch (err) {
      const code = (err as { code?: string }).code ?? ""
      setError(ERRORS[code] ?? `Could not add user: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (admin: AdminUser) => {
    if (!confirm(`Remove admin access for ${admin.email || admin.uid}?`)) return
    setError("")
    setNotice("")
    try {
      await removeAdmin(admin)
      reload()
    } catch (err) {
      setError(`Could not remove user: ${(err as Error).message}`)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 sm:space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1">Users</h1>
        <p className="text-gray-400">Everyone listed here can sign in to the admin dashboard and edit the gallery.</p>
      </div>

      <form onSubmit={submit} className="bg-gray-950 border border-gray-800 rounded-xl p-4 sm:p-6 space-y-4">
        <h2 className="text-xl font-bold">Add new user</h2>
        <p className="text-sm text-gray-400">
          They&apos;ll receive an email with a link to choose their own password.
        </p>
        <div className="space-y-2">
          <Label htmlFor="new-user-email">Email</Label>
          <Input
            id="new-user-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        {error && <p className="text-sm text-[#FF3366]">{error}</p>}
        {notice && <p className="text-sm text-[#33CCCC]">{notice}</p>}
        <Button type="submit" disabled={busy} className="bg-[#FF3366] hover:bg-[#FF3366]/90 text-white">
          <UserPlus className="h-4 w-4" />
          {busy ? "Adding…" : "Add user"}
        </Button>
      </form>

      <div className="bg-gray-950 border border-gray-800 rounded-xl divide-y divide-gray-800">
        {!admins && <p className="p-4 text-gray-400">Loading users…</p>}
        {admins?.map((admin) => {
          const isMe = admin.uid === auth.currentUser?.uid
          return (
            <div key={admin.uid} className="flex items-center justify-between gap-4 p-4">
              <span className="truncate">
                {admin.email || <span className="text-gray-500">{admin.uid}</span>}
                {isMe && <span className="ml-2 text-xs text-gray-500">(you)</span>}
              </span>
              {!isMe && (
                <button
                  onClick={() => remove(admin)}
                  title="Remove admin access"
                  className="p-2 rounded text-gray-400 hover:text-white hover:bg-[#FF3366]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
