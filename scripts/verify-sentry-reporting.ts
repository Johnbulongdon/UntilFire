#!/usr/bin/env node
/**
 * Website Sentry stays off without a DSN, and source maps upload only with a token.
 *
 * Run: npm run test:sentry-reporting
 */
import { readFileSync } from 'node:fs'
import type { ErrorEvent } from '@sentry/core'
import {
  SENTRY_TRACES_SAMPLE_RATE,
  scrubSentryEvent,
  sentryEnvironment,
  sentryInitOptions,
  sentryRelease,
} from '../lib/sentry-options.ts'

const checks: { name: string; ok: boolean; detail: string }[] = []
const check = (name: string, ok: boolean, detail = '') => checks.push({ name, ok, detail })

const keys = [
  'NEXT_PUBLIC_SENTRY_DSN',
  'VERCEL_ENV',
  'NEXT_PUBLIC_VERCEL_ENV',
  'VERCEL_GIT_COMMIT_SHA',
  'NEXT_PUBLIC_SENTRY_RELEASE',
  'NODE_ENV',
] as const
const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]))
const setEnv = (key: (typeof keys)[number], value: string | undefined) => {
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}

setEnv('NEXT_PUBLIC_SENTRY_DSN', undefined)
check('no DSN skips init', sentryInitOptions() === null)
setEnv('NEXT_PUBLIC_SENTRY_DSN', '   ')
check('a blank DSN skips init', sentryInitOptions() === null)

setEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://public@o0.ingest.us.sentry.io/0')
setEnv('VERCEL_ENV', 'preview')
setEnv('NEXT_PUBLIC_VERCEL_ENV', undefined)
setEnv('VERCEL_GIT_COMMIT_SHA', 'abc123')
setEnv('NEXT_PUBLIC_SENTRY_RELEASE', undefined)
const options = sentryInitOptions()
check('the DSN is the only address used', options?.dsn === 'https://public@o0.ingest.us.sentry.io/0')
check('environment comes from VERCEL_ENV', options?.environment === 'preview')
check('release is the git commit', options?.release === 'abc123')
check(
  'traces stay at one in ten',
  options?.tracesSampleRate === 0.1 && options.tracesSampleRate === SENTRY_TRACES_SAMPLE_RATE,
)
check(
  'replay is not configured',
  options !== null && !('replaysSessionSampleRate' in options) && !('replaysOnErrorSampleRate' in options),
)
check(
  'bodies, cookies and identity stay off',
  options?.dataCollection.userInfo === false &&
    options.dataCollection.cookies === false &&
    options.dataCollection.httpHeaders === false &&
    options.dataCollection.urlQueryParams === false &&
    options.dataCollection.httpBodies.length === 0,
)

setEnv('NEXT_PUBLIC_VERCEL_ENV', 'production')
check('an inlined client environment wins', sentryEnvironment() === 'production')
setEnv('NEXT_PUBLIC_SENTRY_RELEASE', 'from-client')
setEnv('VERCEL_GIT_COMMIT_SHA', 'from-server')
check('an inlined client release wins', sentryRelease() === 'from-client')

const event = {
  type: undefined,
  message: 'saved $1,234.50',
  exception: { values: [{ value: 'balance 100.00 failed' }] },
  user: { id: 'user-1', email: 'a@b.com', ip_address: '1.1.1.1' },
  breadcrumbs: [{ message: 'paid £20' }],
} as ErrorEvent
const scrubbed = scrubSentryEvent(event)
check(
  'amounts are masked',
  scrubbed.message === 'saved [amount]' &&
    scrubbed.exception?.values?.[0]?.value === 'balance [amount] failed' &&
    scrubbed.breadcrumbs?.[0]?.message === 'paid [amount]',
)
check(
  'the report keeps an id and drops email and IP',
  scrubbed.user?.id === 'user-1' && !('email' in (scrubbed.user ?? {})) && !('ip_address' in (scrubbed.user ?? {})),
)

const read = (path: string) => readFileSync(path, 'utf8')
const sources = [
  'next.config.js',
  'lib/sentry-options.ts',
  'instrumentation-client.ts',
  'instrumentation.ts',
  'sentry.server.config.ts',
  'sentry.edge.config.ts',
  'app/global-error.tsx',
].map(read).join('\n')
check('no DSN is committed', !/https:\/\/[a-z0-9]+@[a-z0-9.]+\.ingest/.test(sources))
check(
  'source maps upload only when the token, org and project are set',
  read('next.config.js').includes('disable: !uploadSourceMaps') &&
    read('next.config.js').includes('SENTRY_AUTH_TOKEN') &&
    read('next.config.js').includes('withSentryConfig'),
)
const client = read('instrumentation-client.ts')
check('the browser inits Sentry and keeps PostHog', client.includes('sentryInitOptions') && client.includes('posthog.init') && client.includes('onRouterTransitionStart'))
check(
  'session replay is not wired',
  !sources.includes('replayIntegration') && !sources.includes('replaysSessionSampleRate') && !sources.includes('replaysOnErrorSampleRate'),
)
const instrumentation = read('instrumentation.ts')
check(
  'server, edge and request errors are registered',
  instrumentation.includes('./sentry.server.config') &&
    instrumentation.includes('./sentry.edge.config') &&
    instrumentation.includes('onRequestError = Sentry.captureRequestError'),
)
check('a root render error is captured', read('app/global-error.tsx').includes('Sentry.captureException'))
const layout = read('app/layout.tsx')
check(
  'service worker registration is guarded, waits for load, and swallows rejection',
  layout.includes("if('serviceWorker'in navigator)") &&
    layout.includes("window.addEventListener('load'") &&
    layout.includes("navigator.serviceWorker.register('/sw.js').catch(function(){})"),
)
const middleware = read('middleware.ts')
check(
  'CSP still frames only embeds and does not add connect-src',
  middleware.includes('pathname.startsWith("/embed/")') &&
    middleware.includes('"frame-ancestors *"') &&
    middleware.includes('"X-Frame-Options", "DENY"') &&
    !middleware.includes('connect-src'),
)

for (const key of keys) setEnv(key, saved[key])

const failed = checks.filter((item) => !item.ok)
for (const item of checks) console.log(`${item.ok ? '✓' : '✗'} ${item.name}${item.ok || !item.detail ? '' : ` (${item.detail})`}`)
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`)
if (failed.length) process.exit(1)
