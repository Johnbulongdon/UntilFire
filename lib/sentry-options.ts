import type { ErrorEvent } from '@sentry/core'

// Same money mask as the phone app (mobile/src/lib/crash-reporting.ts). A report
// should not carry balances, pay amounts or other figures from the page.
const AMOUNT = /[$€£¥]\s?\d[\d,.]*|\b\d{1,3}(,\d{3})+(\.\d+)?\b|\b\d+\.\d{2}\b/g

/** Performance traces only. Errors are not sampled. */
export const SENTRY_TRACES_SAMPLE_RATE = 0.1

const scrub = (text?: string) => text?.replace(AMOUNT, '[amount]')

export function scrubSentryEvent(event: ErrorEvent): ErrorEvent {
  event.message = scrub(event.message)
  for (const exception of event.exception?.values ?? []) {
    exception.value = scrub(exception.value)
  }
  for (const crumb of event.breadcrumbs ?? []) {
    crumb.message = scrub(crumb.message)
  }
  if (event.user) event.user = event.user.id ? { id: event.user.id } : {}
  return event
}

function present(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

/** Vercel sets VERCEL_ENV. The client only sees it when next.config inlines NEXT_PUBLIC_VERCEL_ENV. */
export function sentryEnvironment(): string {
  return (
    present(process.env.NEXT_PUBLIC_VERCEL_ENV) ||
    present(process.env.VERCEL_ENV) ||
    present(process.env.NODE_ENV) ||
    'development'
  )
}

/** Commit of this deployment. The client copy is inlined from VERCEL_GIT_COMMIT_SHA at build time. */
export function sentryRelease(): string | undefined {
  return present(process.env.NEXT_PUBLIC_SENTRY_RELEASE) || present(process.env.VERCEL_GIT_COMMIT_SHA)
}

/**
 * Shared browser, server and edge options. Null when NEXT_PUBLIC_SENTRY_DSN is
 * unset, so callers skip Sentry.init and the SDK sends nothing.
 * No session replay and no user feedback. Request bodies, cookies, headers and
 * query strings stay out: they can hold income, account and session data.
 */
export function sentryInitOptions() {
  const dsn = present(process.env.NEXT_PUBLIC_SENTRY_DSN)
  if (!dsn) return null

  const release = sentryRelease()
  return {
    dsn,
    environment: sentryEnvironment(),
    ...(release ? { release } : {}),
    tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
    initialScope: { tags: { surface: 'web' } },
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
      databaseQueryData: false,
      genAI: { inputs: false, outputs: false },
    },
    beforeSend(event: ErrorEvent) {
      return scrubSentryEvent(event)
    },
  }
}
