'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#F8F8FB',
          color: '#151719',
          fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
        }}
      >
        <main style={{ textAlign: 'center', padding: 24, maxWidth: 420 }}>
          <h1 style={{ fontSize: 32, fontWeight: 650, letterSpacing: '-0.02em', margin: '0 0 12px' }}>
            Something went wrong
          </h1>
          <p style={{ margin: '0 0 24px', color: '#5C6170', fontSize: 16, lineHeight: 1.5 }}>
            This page hit an error. Your numbers are unchanged.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: '#151719',
              color: '#F8F8FB',
              border: 0,
              borderRadius: 999,
              padding: '14px 28px',
              font: '600 16px Inter, ui-sans-serif, system-ui, sans-serif',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
