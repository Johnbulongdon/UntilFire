/**
 * Google sign-in comes back as untilfire://auth?code=... (or exp://.../--/auth in Expo Go).
 * On Android that link also reaches the router, which has no "auth" page and showed
 * "Unmatched Route" mid-login (John, Oct 2026). The code is handled in state/auth (by
 * signInWithGoogle, or by the link listener when Android restarted the app), so the
 * router ignores the link and the screen stays put.
 */
import { isAuthReturn } from '@/lib/auth-return'

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (!isAuthReturn(path)) return path
  // Cold start from the link: Android closed the app while Google was open. The code is
  // exchanged in state/auth; the save page shows their saved result and moves on to Home
  // once the session lands, instead of starting onboarding again.
  return initial ? '/save-plan' : null
}
