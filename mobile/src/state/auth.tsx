import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Session } from '@supabase/supabase-js'
import { makeRedirectUri } from 'expo-auth-session'
import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { isFirstSignIn } from '@/engine'
import { authReturnCode } from '@/lib/auth-return'
import { supabase } from '@/lib/supabase'
import { Events, identify, track } from '@/lib/analytics'
import { setCrashUser } from '@/lib/crash-reporting'

const SITE = 'https://www.untilfire.com'

WebBrowser.maybeCompleteAuthSession()

interface AuthContextValue {
  session: Session | null
  /** False until the saved session has been read. */
  ready: boolean
  /** Emails a 6-digit code; creates the account if it's new, as the website does. */
  sendCode: (email: string) => Promise<string | null>
  /** Checks the code; returns an error message, or null when signed in. */
  verifyCode: (email: string, code: string) => Promise<string | null>
  /** Google in a secure in-app browser; returns an error message, or null when signed in or cancelled. */
  signInWithGoogle: () => Promise<string | null>
  /**
   * Sign in with Apple, native sheet. Only offered in the app's own build (not Expo Go),
   * and Supabase's Apple provider must list the bundle ID com.untilfire.app.
   */
  signInWithApple: () => Promise<string | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => { setSession(next); identify(next?.user.id ?? null); setCrashUser(next?.user.id ?? null) })
    // Google's return link can arrive without the in-app browser's result: Android may close
    // the app while Google is open (the link then starts it again), or report the browser as
    // dismissed. Finish the sign-in from the link itself, so it isn't lost (Oct-Nov 2026:
    // people came back to the sign-in page and had to start again).
    const finishFromLink = (url: string | null) => {
      const code = url ? authReturnCode(url) : null
      if (code) exchangeOnce(code).catch(() => {})
    }
    Linking.getInitialURL().then(finishFromLink).catch(() => {})
    const link = Linking.addEventListener('url', ({ url }) => finishFromLink(url))
    return () => { data.subscription.unsubscribe(); link.remove() }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    ready,
    sendCode: async email => {
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } })
      return error ? friendly(error.message) : null
    },
    verifyCode: async (email, code) => {
      const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code, type: 'email' })
      if (error) return (await reviewerSignIn(email, code)) ? null : friendly(error.message)
      if (data.session) welcomeIfNew(data.session)
      return null
    },
    signInWithGoogle: async () => {
      // untilfire://auth in the real app, exp://.../--/auth in Expo Go. Both must be
      // listed in Supabase under Authentication, URL Configuration, Redirect URLs.
      const redirectTo = makeRedirectUri({ scheme: 'untilfire', path: 'auth' })
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      })
      if (error || !data.url) return friendly(error?.message ?? '')
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)
      if (result.type !== 'success') return null
      const params = new URL(result.url).searchParams
      const code = params.get('code')
      if (!code) return params.get('error_description') ?? "Google sign-in didn't finish. Please try again."
      return exchangeOnce(code)
    },
    signInWithApple: async () => {
      try {
        // A one-time nonce: Apple signs its hash, Supabase checks the original.
        const raw = Crypto.randomUUID()
        const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw)
        const cred = await AppleAuthentication.signInAsync({
          requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
          nonce: hashed,
        })
        if (!cred.identityToken) return "Apple sign-in didn't finish. Please try again."
        const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken, nonce: raw })
        if (error) return friendly(error.message)
        if (data.session) welcomeIfNew(data.session)
        return null
      } catch (e) {
        // Closing Apple's sheet is not an error.
        if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null
        return "Apple sign-in didn't finish. Please try again."
      }
    },
    signOut: async () => {
      // The saved copy of the account leaves the phone with the sign-in.
      const keys = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[])
      await AsyncStorage.multiRemove(keys.filter(k => k.startsWith('account-cache:'))).catch(() => {})
      await supabase.auth.signOut()
    },
  }), [session, ready])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

// One exchange per code: the browser's result and the return link can both carry it, and a
// second exchange of the same code fails.
const exchanges = new Map<string, Promise<string | null>>()

function exchangeOnce(code: string): Promise<string | null> {
  let pending = exchanges.get(code)
  if (!pending) {
    pending = supabase.auth.exchangeCodeForSession(code)
      .then(({ data, error }) => {
        if (error) return friendly(error.message)
        if (data.session) welcomeIfNew(data.session)
        return null
      })
      .catch(() => 'Something went wrong. Please try again.')
    exchanges.set(code, pending)
  }
  return pending
}

/** As lib/auth-finish.ts does on the website: a first sign-in gets the welcome email. */
function welcomeIfNew(session: Session) {
  if (!isFirstSignIn(session.user)) return
  track(Events.SIGNUP_COMPLETED, { auth_provider: session.user.app_metadata?.provider ?? 'email', is_new_user: true })
  fetch(`${SITE}/api/email/welcome`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
  }).catch(() => {})
}

function friendly(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('expired') || m.includes('invalid')) return "That code didn't work. Check it, or send a new one."
  if (m.includes('rate') || m.includes('seconds')) return 'Please wait a moment before asking for another code.'
  if (m.includes('email')) return 'Check the email address and try again.'
  return 'Something went wrong. Please try again.'
}

/** App Review's fixed-code login (app/api/auth/review-login); does nothing for anyone else. */
async function reviewerSignIn(email: string, code: string): Promise<boolean> {
  const res = await fetch('https://www.untilfire.com/api/auth/review-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), code }),
  }).catch(() => null)
  const body = res?.ok ? await res.json().catch(() => null) as { token_hash?: string } | null : null
  if (!body?.token_hash) return false
  const { error } = await supabase.auth.verifyOtp({ token_hash: body.token_hash, type: 'magiclink' })
  return !error
}
