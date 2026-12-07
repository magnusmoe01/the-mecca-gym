import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'The MeCCa Gym',
  description: 'Separate ladies and men\'s gyms in Eastleigh, Nairobi. Strength training, aerobics and boxing. Memberships from Ksh 4,000/month.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white">
        {children}
      </body>
    </html>
  )
}