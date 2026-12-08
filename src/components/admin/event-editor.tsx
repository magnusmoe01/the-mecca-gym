"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Eye, EyeOff, ImagePlus, Star, Trash2 } from "lucide-react"
import {
  deleteEvent,
  deleteStorageFile,
  formatEventDate,
  setEventImages,
  setEventPublished,
  updateEvent,
  uploadEventImage,
  type EventInput,
  type GalleryEvent,
  type GalleryImage,
} from "@/lib/gallery"
import { Button } from "@/components/ui/button"
import EventFields from "./event-fields"

type Props = { event: GalleryEvent; onChanged: () => void }

export default function EventEditor({ event, onChanged }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [values, setValues] = useState<EventInput>({
    name: event.name,
    date: event.date,
    description: event.description,
  })
  const [images, setImages] = useState<GalleryImage[]>(event.images)
  const [published, setPublished] = useState(event.published)
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)

  const run = async (label: string, action: () => Promise<void>) => {
    setBusy(true)
    setStatus(label)
    try {
      await action()
      setStatus("")
    } catch (err) {
      setStatus(`Error: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const saveDetails = (e: React.FormEvent) => {
    e.preventDefault()
    run("Saving…", async () => {
      await updateEvent(event.id, { ...values, name: values.name.trim(), description: values.description.trim() })
      onChanged()
    })
  }

  const upload = (files: FileList | null) => {
    if (!files?.length) return
    const list = Array.from(files)
    run("Uploading…", async () => {
      let current = images
      for (const [i, file] of list.entries()) {
        const uploaded = await uploadEventImage(event.id, file, (p) =>
          setStatus(`Uploading ${i + 1} of ${list.length} (${Math.round(p * 100)}%)…`),
        )
        current = [...current, uploaded]
        // Save after each file so a failure halfway keeps the photos already uploaded.
        await setEventImages(event.id, current)
        setImages(current)
      }
    })
  }

  const removeImage = (img: GalleryImage) => {
    if (!confirm("Delete this photo?")) return
    run("Deleting photo…", async () => {
      const next = images.filter((i) => i.path !== img.path)
      await setEventImages(event.id, next)
      setImages(next)
      await deleteStorageFile(img.path)
    })
  }

  const makeCover = (img: GalleryImage) =>
    run("Saving…", async () => {
      const next = [img, ...images.filter((i) => i.path !== img.path)]
      await setEventImages(event.id, next)
      setImages(next)
    })

  const togglePublished = () =>
    run(published ? "Unpublishing…" : "Publishing…", async () => {
      await setEventPublished(event.id, !published)
      setPublished(!published)
    })

  const removeEvent = () => {
    if (!confirm(`Delete "${event.name}" and all ${images.length} photos? This cannot be undone.`)) return
    run("Deleting event…", async () => {
      await deleteEvent({ ...event, images })
      onChanged()
    })
  }

  return (
    <section className="bg-gray-950 border border-gray-800 rounded-xl">
      <button
        className="w-full flex items-center gap-3 sm:gap-4 p-3 sm:p-4 text-left"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <div className="h-14 w-14 rounded-md bg-gray-900 overflow-hidden flex-shrink-0">
          {images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[0].url} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-bold truncate">{event.name}</h3>
            <span
              className={`flex-shrink-0 text-xs px-2 py-0.5 rounded ${
                published ? "bg-[#33CCCC]/20 text-[#33CCCC]" : "bg-gray-800 text-gray-400"
              }`}
            >
              {published ? "Published" : "Draft"}
            </span>
          </div>
          <p className="text-sm text-gray-400">
            {formatEventDate(event.date)} · {images.length} photo{images.length === 1 ? "" : "s"}
          </p>
        </div>
        {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </button>

      {expanded && (
        <div className="border-t border-gray-800 p-3 sm:p-4 space-y-6">
          <form id={`details-${event.id}`} onSubmit={saveDetails}>
            <EventFields idPrefix={event.id} values={values} onChange={setValues} />
          </form>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Button type="submit" form={`details-${event.id}`} disabled={busy} variant="outline">
                Save details
              </Button>
              <label
                className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-[#33CCCC] text-black ${
                  busy ? "opacity-50 pointer-events-none" : "cursor-pointer hover:bg-[#33CCCC]/90"
                }`}
              >
                <ImagePlus className="h-4 w-4" />
                Add photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  disabled={busy}
                  onChange={(e) => {
                    upload(e.target.files)
                    e.target.value = ""
                  }}
                />
              </label>
              <Button
                disabled={busy || (!published && images.length === 0)}
                title={!published && images.length === 0 ? "Add photos before publishing" : undefined}
                onClick={togglePublished}
                className={
                  published
                    ? "bg-gray-800 hover:bg-gray-700 text-white"
                    : "bg-[#FF3366] hover:bg-[#FF3366]/90 text-white"
                }
              >
                {published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {published ? "Unpublish" : "Publish"}
              </Button>
              <Button variant="destructive" disabled={busy} onClick={removeEvent} className="sm:ml-auto">
                <Trash2 className="h-4 w-4" />
                Delete event
              </Button>
            </div>
            {status && (
              <p className={`text-sm ${status.startsWith("Error") ? "text-[#FF3366]" : "text-gray-400"}`}>{status}</p>
            )}

            {images.length === 0 ? (
              <p className="text-sm text-gray-500">No photos yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {images.map((img, i) => (
                  <div key={img.path} className="relative group aspect-square rounded-md overflow-hidden bg-gray-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                    {i === 0 && (
                      <span className="absolute top-1 left-1 text-xs bg-[#FF3366] text-white px-2 py-0.5 rounded">
                        Cover
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 p-1 bg-gradient-to-t from-black/80 to-transparent opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      {i !== 0 && (
                        <button
                          title="Use as cover"
                          disabled={busy}
                          onClick={() => makeCover(img)}
                          className="p-1.5 rounded bg-black/70 hover:bg-black"
                        >
                          <Star className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        title="Delete photo"
                        disabled={busy}
                        onClick={() => removeImage(img)}
                        className="p-1.5 rounded bg-black/70 hover:bg-[#FF3366]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </section>
  )
}
