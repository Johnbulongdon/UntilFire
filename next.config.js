const { withSentryConfig } = require('@sentry/nextjs/config')

// Source maps are uploaded only when the build has a token and a project.
// A missing token must not fail the build; reporting still works from the DSN.
const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN
const sentryOrg = process.env.SENTRY_ORG
const sentryProject = process.env.SENTRY_PROJECT
const uploadSourceMaps = Boolean(sentryAuthToken && sentryOrg && sentryProject)
const sentryRelease = process.env.VERCEL_GIT_COMMIT_SHA || undefined
const sentryEnvironment = process.env.VERCEL_ENV || undefined

if (!uploadSourceMaps) {
  console.log(
    'Sentry source map upload skipped (set SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT to enable it).',
  )
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  // Vercel exposes these on the server. The browser bundle only sees NEXT_PUBLIC_*.
  env: {
    ...(sentryRelease ? { NEXT_PUBLIC_SENTRY_RELEASE: sentryRelease } : {}),
    ...(sentryEnvironment ? { NEXT_PUBLIC_VERCEL_ENV: sentryEnvironment } : {}),
  },
  async headers() {
    return [
      {
        // Mail clients load the email's webfonts from a different origin than
        // the message itself; without this some refuse the request and fall
        // back silently. Fonts are public static assets, so * is safe here.
        source: '/fonts/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        // Expat FIRE became Explore (D-58).
        source: '/calculators/expat-fire',
        destination: '/explore',
        permanent: true,
      },
      {
        source: '/fire-number-calculator',
        destination: '/fire-calculator',
        permanent: true,
      },
      {
        source: '/coast-fire-calculator',
        destination: '/calculators/coast-fire',
        permanent: true,
      },
      {
        source: '/barista-fire-calculator',
        destination: '/learn/barista-fire',
        permanent: true,
      },
      {
        // Austin's curated guide uses the state-qualified route. Keep the
        // shorter legacy route as a single permanent hop so both URLs do not
        // compete for the same city intent.
        source: '/fire-number/austin',
        destination: '/fire-number/austin-tx',
        permanent: true,
      },
      {
        // NYC keeps a separate tax key in city calculations, but the state
        // reference correctly groups it into New York.
        source: '/fire-number/states/newyorkcity',
        destination: '/fire-number/states/newyork',
        permanent: true,
      },
      // These states had no display name (Hawaii's was filed under the wrong
      // code), so their state pages were published at their state codes.
      {
        source: '/fire-number/states/de_us',
        destination: '/fire-number/states/delaware',
        permanent: true,
      },
      {
        source: '/fire-number/states/hi',
        destination: '/fire-number/states/hawaii',
        permanent: true,
      },
      {
        source: '/fire-number/states/ky',
        destination: '/fire-number/states/kentucky',
        permanent: true,
      },
      {
        source: '/fire-number/states/sd',
        destination: '/fire-number/states/southdakota',
        permanent: true,
      },
      {
        source: '/fire-number/states/wv',
        destination: '/fire-number/states/westvirginia',
        permanent: true,
      },
    ]
  },
}

module.exports = withSentryConfig(nextConfig, {
  org: sentryOrg,
  project: sentryProject,
  authToken: sentryAuthToken,
  silent: !process.env.CI,
  telemetry: false,
  sourcemaps: {
    disable: !uploadSourceMaps,
  },
  release: {
    name: sentryRelease,
    create: uploadSourceMaps,
    finalize: uploadSourceMaps,
  },
  webpack: {
    automaticVercelMonitors: false,
    treeshake: {
      removeDebugLogging: true,
    },
  },
})
