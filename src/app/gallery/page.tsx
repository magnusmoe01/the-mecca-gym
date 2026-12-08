import type { Metadata } from "next"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import GalleryView from "@/components/gallery/gallery-view"

export const metadata: Metadata = {
  title: "Gallery – The MeCCa Gym",
  description: "Photos from competitions, classes and events at The MeCCa Gym in Eastleigh, Nairobi.",
}

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="pt-24 pb-8 md:pt-32">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-[#FF3366]">EVENT</span>{" "}
              <span className="bg-gradient-to-r from-[#FF3366] to-[#33CCCC] text-transparent bg-clip-text">
                GALLERY
              </span>
            </h1>
            <p className="text-gray-300 text-lg">
              Moments from our competitions, classes and community events.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <GalleryView />
        </div>
      </section>

      <Footer />
    </main>
  )
}
