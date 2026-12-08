"use client"

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react"
import Image, { type ImageProps } from "next/image"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/** Pulsing placeholder with a spinner. Covers its nearest `relative` parent. */
export function ImageSpinner({ className }: { className?: string }) {
  return (
    <div className={cn("absolute inset-0 flex items-center justify-center pointer-events-none", className)} aria-hidden>
      <div className="absolute inset-0 bg-gray-900 animate-pulse" />
      <Loader2 className="relative h-6 w-6 animate-spin text-[#33CCCC]" />
    </div>
  )
}

/**
 * Tracks whether the current `src` has finished loading (or failed). Keyed on src so the
 * spinner comes back when the image changes, e.g. in the lightbox.
 */
function useImageLoaded(src: unknown) {
  const [doneSrc, setDoneSrc] = useState<unknown>(null)
  const ref = useRef<HTMLImageElement>(null)

  // Images served from cache can finish before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setDoneSrc(src)
  }, [src])

  return { ref, loaded: doneSrc === src, done: () => setDoneSrc(src) }
}

const fade = (loaded: boolean) => cn("transition-all duration-500", loaded ? "opacity-100" : "opacity-0")

/** Plain <img> with a loading animation. The parent must be `relative`. */
export function LoadingImg({ className, onLoad, onError, alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const { ref, loaded, done } = useImageLoaded(props.src)
  return (
    <>
      {!loaded && <ImageSpinner />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        alt={alt}
        className={cn(className, fade(loaded))}
        onLoad={(e) => {
          done()
          onLoad?.(e)
        }}
        onError={(e) => {
          done()
          onError?.(e)
        }}
        {...props}
      />
    </>
  )
}

/** next/image with a loading animation. The parent must be `relative`. */
export function LoadingImage({ className, onLoad, onError, alt, ...props }: ImageProps) {
  const { ref, loaded, done } = useImageLoaded(props.src)
  return (
    <>
      {!loaded && <ImageSpinner />}
      <Image
        ref={ref}
        alt={alt}
        className={cn(className, fade(loaded))}
        onLoad={(e) => {
          done()
          onLoad?.(e)
        }}
        onError={(e) => {
          done()
          onError?.(e)
        }}
        {...props}
      />
    </>
  )
}
