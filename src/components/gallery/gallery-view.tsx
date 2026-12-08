"use client"

import { useEffect, useState } from "react"
import { Calendar } from "lucide-react"
import { formatEventDate, listEvents, type GalleryEvent } from "@/lib/gallery"
import Lightbox from "./lightbox"

export default function GalleryView() {
  const [events, setEvents] = useState<GalleryEvent[] | null>(null)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState<{ event: GalleryEvent; index: number } | null>(null)

  useEffect(() => {
    listEvents({ publishedOnly: true })
      .then((all) => setEvents(all.filter((e) => e.images.length > 0)))
      .catch(() => setError(true))
  }, [])

  if (error) {
    return <p className="text-center text-gray-400">Could not load the gallery. Please try again later.</p>
  }

  if (!events) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-lg bg-gray-900 animate-pulse" />
        ))}
      </div>
    )
  }

  if (events.length === 0) {
    return <p className="text-center text-gray-400">No photos yet – check back after our next event!</p>
  }

  return (
    <div className="space-y-16">
      {events.map((event) => (
        <article key={event.id}>
          <header className="mb-6 border-l-4 border-[#FF3366] pl-4">
            <h2 className="text-2xl md:text-3xl font-bold">{event.name}</h2>
            <p className="flex items-center text-[#33CCCC] mt-1">
              <Calendar className="h-4 w-4 mr-2" />
              <time dateTime={event.date}>{formatEventDate(event.date)}</time>
            </p>
            {event.description && <p className="text-gray-400 mt-2 max-w-3xl">{event.description}</p>}
          </header>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {event.images.map((img, index) => (
              <button
                key={img.path}
                onClick={() => setOpen({ event, index })}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-800 hover:border-[#33CCCC] transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={`${event.name} – photo ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </article>
      ))}

      {open && (
        <Lightbox
          images={open.event.images}
          index={open.index}
          title={open.event.name}
          onChange={(index) => setOpen({ ...open, index })}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}
