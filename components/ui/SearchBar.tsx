'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface SearchBarProps {
  autoFocus?: boolean
  placeholder?: string
  className?: string
}

export default function SearchBar({
  autoFocus = false,
  placeholder = 'TICKER SYMBOL (e.g. AAPL)',
  className = '',
}: SearchBarProps) {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ticker = value.trim().toUpperCase()
    if (!ticker) return
    router.push(`/${ticker}`)
  }

  return (
    <form onSubmit={handleSubmit} className={`w-full ${className}`}>
      <div
        className="relative"
        style={{
          filter: focused ? 'drop-shadow(0 0 8px rgba(0, 191, 255, 0.35))' : 'none',
          transition: 'filter 0.2s ease',
        }}
      >
        {/* Prefix label */}
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-xs text-brand/60 tracking-widest">
          &gt;_
        </span>

        {/* Input */}
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoCapitalize="characters"
          spellCheck={false}
          autoComplete="off"
          className={[
            'h-14 w-full border bg-surface',
            'pl-10 pr-28 font-mono text-sm tracking-widest text-primary',
            'placeholder:text-secondary/30 placeholder:tracking-wider',
            'transition-colors duration-200',
            'border-border-bright focus:border-brand focus:outline-none',
            'hover:border-brand/40',
          ].join(' ')}
          aria-label="Stock ticker search"
        />

        {/* Submit button */}
        <button
          type="submit"
          className={[
            'absolute right-0 top-0 bottom-0 px-5',
            'font-mono text-xs tracking-[0.15em] font-medium uppercase',
            'bg-brand text-base transition-all duration-200',
            'hover:bg-brand/80 focus:outline-none',
            'min-w-[90px] flex items-center justify-center gap-1.5',
          ].join(' ')}
          aria-label="Search"
        >
          SCAN
          <span className="text-base/60 text-[10px]">→</span>
        </button>
      </div>
    </form>
  )
}
