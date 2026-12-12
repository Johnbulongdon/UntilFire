/**
 * Google sign-in comes back as untilfire://auth?code=... (or exp://.../--/auth in Expo Go).
 * Pure helpers, shared by the router (+native-intent) and the sign-in code (state/auth).
 */

// untilfire://auth, untilfire:///auth, exp://host/--/auth or /auth, with any query.
const AUTH_RETURN = /^(untilfire:\/\/\/?|exps?:\/\/[^/]+\/--\/|\/)?auth\/?([?#]|$)/

export function isAuthReturn(url: string): boolean {
  return AUTH_RETURN.test(url)
}

/** The one-time sign-in code in a Google return link, or null for any other link. */
export function authReturnCode(url: string): string | null {
  if (!isAuthReturn(url)) return null
  const match = /[?&#]code=([^&#]+)/.exec(url)
  if (!match) return null
  try {
    return decodeURIComponent(match[1]) || null
  } catch {
    return null
  }
}
