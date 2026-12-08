"use client"

import { useCallback, useEffect, useState } from "react"
import { createEvent, listEvents, type EventInput, type GalleryEvent } from "@/lib/gallery"
import { Button } from "@/components/ui/button"
import EventEditor from "./event-editor"
import EventFields from "./event-fields"

export default function GalleryManager() {
  const [events, setEvents] = useState<GalleryEvent[] | null>(null)
  const [error, setError] = useState("")

  const reload = useCallback(async () => {
    try {
      setEvents(await listEvents())
    } catch (err) {
      setError(`Could not load events: ${(err as Error).message}`)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1">Event gallery</h1>
        <p className="text-gray-400">
          Create an event, upload photos, then press Publish to show it on the{" "}
          <a href="/gallery" className="text-[#33CCCC] underline" target="_blank">
            public gallery
          </a>
          .
        </p>
      </div>

      <NewEventForm onCreated={reload} />

      {error && <p className="text-[#FF3366]">{error}</p>}
      {!events && !error && <p className="text-gray-400">Loading events…</p>}
      {events?.length === 0 && <p className="text-gray-400">No events yet.</p>}

      <div className="space-y-6">
        {events?.map((event) => <EventEditor key={event.id} event={event} onChanged={reload} />)}
      </div>
    </div>
  )
}

const EMPTY: EventInput = { name: "", date: "", description: "" }

function NewEventForm({ onCreated }: { onCreated: () => void }) {
  const [values, setValues] = useState<EventInput>(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      await createEvent({ ...values, name: values.name.trim(), description: values.description.trim() })
      setValues(EMPTY)
      onCreated()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-gray-950 border border-gray-800 rounded-xl p-4 sm:p-6 space-y-4">
      <h2 className="text-xl font-bold">New event</h2>
      <EventFields idPrefix="new" values={values} onChange={setValues} />
      {error && <p className="text-sm text-[#FF3366]">{error}</p>}
      <Button type="submit" disabled={busy} className="bg-[#FF3366] hover:bg-[#FF3366]/90 text-white">
        {busy ? "Creating…" : "Create event"}
      </Button>
    </form>
  )
}
