'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SearchBar from '@/components/ui/SearchBar'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const router = useRouter()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-primary">
            Something went wrong
          </h1>
          <p className="text-sm text-secondary">
            We couldn&apos;t load this stock story. Please try again.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={reset}
            className={[
              'rounded-xl border border-border bg-surface px-5 py-2.5',
              'text-sm text-primary transition-colors duration-150',
              'hover:border-accent hover:bg-surface/80',
              'focus:outline-none focus:ring-2 focus:ring-brand/50',
              'min-h-[44px]',
            ].join(' ')}
          >
            Try again
          </button>
          <button
            onClick={() => router.push('/')}
            className="text-sm text-brand hover:underline focus:outline-none"
          >
            ← Back to home
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-xs text-secondary">Or search for another ticker:</p>
          <SearchBar />
        </div>
      </div>
    </main>
  )
}
