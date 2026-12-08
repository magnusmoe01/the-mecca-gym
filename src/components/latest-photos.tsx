"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { listEvents, type GalleryImage } from "@/lib/gallery"

type Photo = GalleryImage & { eventName: string }

/** The 5 newest photos from the event gallery. Renders nothing until there are photos. */
export default function LatestPhotos() {
  const [photos, setPhotos] = useState<Photo[]>([])

  useEffect(() => {
    listEvents({ publishedOnly: true })
      .then((events) =>
        setPhotos(
          // Events are sorted newest first, so this takes photos from the most recent events.
          events.flatMap((e) => e.images.map((img) => ({ ...img, eventName: e.name }))).slice(0, 5),
        ),
      )
      .catch(() => setPhotos([]))
  }, [])

  if (photos.length === 0) return null

  return (
    <div className="max-w-5xl mx-auto px-4 mt-16">
      <div className="flex items-end justify-between mb-6 gap-4">
        <h3 className="text-2xl font-bold">
          Life at <span className="text-[#FF3366]">The</span> <span className="text-[#33CCCC]">MeCCa Gym</span>
        </h3>
        <Link
          href="/gallery"
          className="flex items-center gap-1 text-[#33CCCC] hover:text-[#33CCCC]/80 whitespace-nowrap"
        >
          View gallery <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {photos.map((photo, i) => (
          <Link
            key={photo.path}
            href="/gallery"
            // Only 4 fit neatly in the 2-column mobile grid.
            className={`group relative aspect-square overflow-hidden rounded-lg border border-gray-800 hover:border-[#33CCCC] transition-colors ${
              i === 4 ? "hidden md:block" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={`Photo from ${photo.eventName}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </div>
  )
}
