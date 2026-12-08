import './globals.css'
import type { Metadata } from 'next'

const SITE_URL = 'https://themecca-gym.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "The MeCCa Gym – Men's Gym in Eastleigh, Nairobi",
  description:
    "The MeCCa Men's Gym: Eastleigh 4th Street, Al Bait Apartment, 1st floor. Open 24 hours Mon–Sat, Sunday until 6pm. Call 0729779137. Strength training and boxing – separate ladies' gym also available.",
}

// Structured data so Google shows the men's gym details (address, hours, phone)
// for the "THE MECCA MEN'S GYM SECTION" listing.
const mensGymJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ExerciseGym',
  name: "The MeCCa Men's Gym",
  url: SITE_URL,
  telephone: '+254729779137',
  image: `${SITE_URL}/images/weights-area.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Fourth Street, Al Bait Apartment, 1st floor',
    addressLocality: 'Eastleigh, Nairobi',
    addressCountry: 'KE',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '00:00',
      closes: '23:59',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: 'Sunday',
      opens: '00:00',
      closes: '18:00',
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(mensGymJsonLd) }}
        />
        {children}
      </body>
    </html>
  )
}
