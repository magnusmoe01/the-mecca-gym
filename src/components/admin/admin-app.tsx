"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { LogOut } from "lucide-react"
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth"
import { auth } from "@/lib/firebase"
import { isAdmin, isAdminEmail } from "@/lib/gallery"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import GalleryManager from "./gallery-manager"
import AdminUsers from "./admin-users"

type AuthState = { status: "loading" } | { status: "signed-out" } | { status: "signed-in"; user: User }
type Tab = "gallery" | "users"

export default function AdminApp() {
  const [state, setState] = useState<AuthState>({ status: "loading" })
  const [tab, setTab] = useState<Tab>("gallery")

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return setState({ status: "signed-out" })
        // Only admins get a session here – anyone else is signed straight back out.
        if (!(await isAdmin(user.uid))) return signOut(auth)
        setState({ status: "signed-in", user })
      }),
    [],
  )

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-40 border-b border-gray-800 bg-black/90 backdrop-blur-md">
        {/* Three columns with equal-width sides keep the tabs exactly centred. */}
        <div className="container mx-auto px-4 py-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <Link href="/" className="justify-self-start font-bold text-base sm:text-lg whitespace-nowrap">
            <span className="text-[#FF3366]">
              <span className="hidden sm:inline">The </span>MeCCa
            </span>{" "}
            <span className="text-[#33CCCC]">Admin</span>
          </Link>
          {state.status === "signed-in" && (
            <>
              <nav className="flex gap-1">
                {(["gallery", "users"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    aria-current={tab === t ? "page" : undefined}
                    className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                      tab === t ? "bg-[#33CCCC] text-black" : "text-gray-400 hover:text-white hover:bg-gray-900"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </nav>
              <div className="justify-self-end flex items-center gap-4 min-w-0">
                <span className="hidden lg:inline text-sm text-gray-400 truncate">{state.user.email}</span>
                <Button variant="outline" size="sm" onClick={() => signOut(auth)} aria-label="Sign out">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </div>
            </>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 sm:py-10">
        {state.status === "loading" && <p className="text-gray-400">Loading…</p>}
        {state.status === "signed-out" && <LoginForm />}
        {state.status === "signed-in" && (tab === "gallery" ? <GalleryManager /> : <AdminUsers />)}
      </div>
    </main>
  )
}

function LoginForm() {
  const [mode, setMode] = useState<"login" | "reset">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  const switchMode = (next: "login" | "reset") => {
    setMode(next)
    setError("")
    setNotice("")
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    setNotice("")
    try {
      if (mode === "login") {
        const { user } = await signInWithEmailAndPassword(auth, email, password)
        if (!(await isAdmin(user.uid))) {
          await signOut(auth)
          setError("Wrong email or password.")
          return
        }
      } else {
        const address = email.trim().toLowerCase()
        if (!(await isAdminEmail(address))) {
          setError("Invalid email.")
          return
        }
        await sendPasswordResetEmail(auth, address)
        setNotice(`A password reset link has been sent to ${address}. Check your inbox (and spam folder).`)
      }
    } catch {
      setError(mode === "login" ? "Wrong email or password." : "Could not send the reset email. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto bg-gray-950 border border-gray-800 rounded-xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">{mode === "login" ? "Admin sign in" : "Reset password"}</h1>
      {mode === "reset" && (
        <p className="text-sm text-gray-400">Enter your admin email and we&apos;ll send you a link to set a new password.</p>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {mode === "login" && (
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      )}
      {error && <p className="text-sm text-[#FF3366]">{error}</p>}
      {notice && <p className="text-sm text-[#33CCCC]">{notice}</p>}
      <Button type="submit" disabled={busy} className="w-full bg-[#FF3366] hover:bg-[#FF3366]/90 text-white">
        {mode === "login" ? (busy ? "Signing in…" : "Sign in") : busy ? "Sending…" : "Send reset link"}
      </Button>
      <button
        type="button"
        onClick={() => switchMode(mode === "login" ? "reset" : "login")}
        className="block mx-auto text-sm text-gray-400 hover:text-[#33CCCC] underline-offset-4 hover:underline"
      >
        {mode === "login" ? "Forgot password?" : "Back to sign in"}
      </button>
    </form>
  )
}
