import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'BYU Resume Check — AI Gap Analysis for BYU Students',
  description: 'Paste your resume and a job description. Get an instant AI analysis tuned specifically for BYU Marriott recruiting — keyword gaps, bullet rewrites, ATS score, and a prioritized fix list.',
  openGraph: {
    title: 'BYU Resume Check',
    description: 'AI resume analysis built for BYU students. $5. Instant.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
