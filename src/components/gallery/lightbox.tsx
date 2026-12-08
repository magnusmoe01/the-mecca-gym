"use client"

import { useEffect } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import type { GalleryImage } from "@/lib/gallery"
import { LoadingImg } from "@/components/loading-image"

type Props = {
  images: GalleryImage[]
  index: number
  title: string
  onChange: (index: number) => void
  onClose: () => void
}

export default function Lightbox({ images, index, title, onChange, onClose }: Props) {
  const prev = () => onChange((index - 1 + images.length) % images.length)
  const next = () => onChange((index + 1) % images.length)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  })

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
        onClick={onClose}
        aria-label="Close"
      >
        <X className="h-8 w-8" />
      </button>

      {images.length > 1 && (
        <>
          <button
            className="absolute left-2 md:left-6 text-white/80 hover:text-white p-2"
            onClick={(e) => {
              e.stopPropagation()
              prev()
            }}
            aria-label="Previous image"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <button
            className="absolute right-2 md:right-6 text-white/80 hover:text-white p-2"
            onClick={(e) => {
              e.stopPropagation()
              next()
            }}
            aria-label="Next image"
          >
            <ChevronRight className="h-10 w-10" />
          </button>
        </>
      )}

      <div className="relative flex items-center justify-center min-h-[200px] min-w-[200px]" onClick={(e) => e.stopPropagation()}>
        <LoadingImg
          key={images[index].url}
          src={images[index].url}
          alt={`${title} – photo ${index + 1}`}
          className="max-h-[85vh] max-w-[90vw] object-contain"
        />
      </div>

      <p className="absolute bottom-4 text-gray-400 text-sm">
        {title} · {index + 1} / {images.length}
      </p>
    </div>
  )
}
