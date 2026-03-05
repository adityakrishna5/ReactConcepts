import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'
import { Navbar } from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'React Mastery Guide — Basic to Staff Engineer',
  description:
    'A comprehensive, interactive guide covering React, Next.js, Redux, Zustand, TanStack Query, and advanced patterns from beginner to staff engineer level.',
  keywords: ['React', 'Next.js', 'Redux', 'Zustand', 'TanStack Query', 'TypeScript', 'Tailwind'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-gray-950">
        <Providers>
          <Navbar />
          <main className="pt-16">{children}</main>
        </Providers>
      </body>
    </html>
  )
}
