/**
 * Once-per-account signup event. Pure, so the guards can load it directly.
 *
 * `funnel_signup_completed` still fires on every sign-in. This decides the
 * separate event that should match the phone, which only records a signup
 * the first time someone gets in.
 */

export const NEW_SIGNUP_STORAGE_KEY = 'uf_signup_new_user'
const REMEMBERED_SIGNUPS = 50

export function shouldEmitNewSignup(input: {
  userId: string
  isNewUser: boolean
  isInternal: boolean
}): boolean {
  return input.userId.length > 0 && input.isNewUser && !input.isInternal
}

export function readTrackedNewSignups(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0)
  } catch {
    return []
  }
}

/** Newest id last. A repeated id moves to the end and the list stays bounded. */
export function rememberNewSignup(ids: readonly string[], userId: string): string[] {
  const next = ids.filter((id) => id !== userId)
  next.push(userId)
  return next.slice(-REMEMBERED_SIGNUPS)
}

export interface NewSignupStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const claimedThisPage = new Set<string>()

/**
 * Claim the one emit for this account.
 *
 * The in-memory set stops a second call on the same page (the callback
 * subscribes and also reads the session; a refresh remounts the effect).
 * localStorage stops a reload of /auth/callback while the account is still
 * inside the one-minute "new" window. Storage that throws still counts the
 * claim for this page.
 */
export function claimNewSignupEmit(userId: string, store: NewSignupStore | null): boolean {
  if (!userId || claimedThisPage.has(userId)) return false
  let tracked: string[] = []
  if (store) {
    try {
      tracked = readTrackedNewSignups(store.getItem(NEW_SIGNUP_STORAGE_KEY))
    } catch {
      tracked = []
    }
  }
  if (tracked.includes(userId)) {
    claimedThisPage.add(userId)
    return false
  }
  claimedThisPage.add(userId)
  if (store) {
    try {
      store.setItem(NEW_SIGNUP_STORAGE_KEY, JSON.stringify(rememberNewSignup(tracked, userId)))
    } catch {
      // Private mode. The in-memory claim still blocks a second emit here.
    }
  }
  return true
}

/** Lets one test process run the claim more than once. */
export function clearNewSignupClaimsForTests(): void {
  claimedThisPage.clear()
}
