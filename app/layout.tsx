import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Restaurant Review Assistant',
  description: 'Generate polished review responses for a family restaurant.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
