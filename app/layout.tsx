import type { Metadata } from 'next'
import { Chakra_Petch, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const chakraPetch = Chakra_Petch({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-chakra',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
})

export const metadata: Metadata = {
  title: 'Stock Story — Every chart has a story.',
  description:
    'Search any stock. See what moved it. Price events + news — all in one place.',
  openGraph: {
    title: 'Stock Story — Every chart has a story.',
    description:
      'Search any stock. See what moved it. Price events + news — all in one place.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${chakraPetch.variable} ${jetbrainsMono.variable} font-sans bg-base text-primary antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
