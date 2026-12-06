import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Circle, Path } from 'react-native-svg'

import { GoogleMark } from '@/components/GoogleMark'
import { Bean, goldPill, NightSkyBackdrop, SKY } from '@/components/NightSky'
import { Text } from '@/components/Text'
import { FREEDOM_CHECKS_PATH, peopleLine } from '@/engine'
import { haptic } from '@/lib/haptics'
import { Events, track } from '@/lib/analytics'
import { useAuth } from '@/state/auth'
import { freedomFor, planFromDraft, usePlan } from '@/state/plan'

const SITE = 'https://www.untilfire.com'

const line = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: SKY.gold, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const PERKS: { title: string; line: string; icon: React.ReactNode }[] = [
  { title: 'Every forgotten subscription, found', line: 'One tap once your bank is linked', icon: <Svg {...line}><Circle cx={11} cy={11} r={7} /><Path d="m20 20-3.5-3.5" /></Svg> },
  { title: 'Your next move, every day', line: 'One clear step each day. No guessing.', icon: <Svg {...line}><Path d="M5 12h14M13 6l6 6-6 6" /></Svg> },
  { title: 'Watch your sky fill up', line: 'A new star for every free day you earn', icon: <Svg {...line}><Path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" /></Svg> },
]

/**
 * The last onboarding step: the save page, after Your sky (/sky). The freedom
 * date came free before it; Home and the tabs need an account (Oct 16 2026,
 * the founder: signed out shows the welcome screen). Google or email, the same
 * sign-in as /sign-in.
 */
export default function SavePlan() {
  // Joined from the sheet: on to Home.
  const { session, signInWithGoogle } = useAuth()
  useEffect(() => { if (session) router.replace('/(tabs)') }, [session])

  const { plan: saved, draft } = usePlan()
  const result = useMemo(() => freedomFor(saved ?? planFromDraft(draft)), [saved, draft])
  // An age when they gave one; the year when they skipped it (nothing is assumed).
  const asAge = result.ageAtFreedom != null
  const value = asAge ? String(result.ageAtFreedom) : result.year != null ? String(result.year) : null

  // The proof line: a real count from the website, or nothing (hidden under 50).
  const [people, setPeople] = useState<string | null>(null)
  useEffect(() => {
    const ctl = new AbortController()
    fetch(SITE + FREEDOM_CHECKS_PATH, { signal: ctl.signal }).then(r => (r.ok ? r.json() : null)).then(d => setPeople(peopleLine(d?.count))).catch(() => {})
    return () => ctl.abort()
  }, [])

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const google = async () => {
    haptic.press(); setError(''); setBusy(true)
    track(Events.SIGNUP_STARTED, { auth_provider: 'google' })
    const problem = await signInWithGoogle()
    setBusy(false)
    if (problem) { haptic.warn(); setError(problem) }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#07080D' }}>
      <StatusBar style="light" />
      <NightSkyBackdrop />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 40, paddingBottom: 12, gap: 10 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Bean />
            <Text style={{ color: SKY.eyebrow }} className="text-[13px]">{asAge ? 'Free at' : 'Free in'}</Text>
          </View>
          {value && <Text accessibilityRole="header" style={{ color: SKY.gold, fontWeight: '200', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(255,229,138,0.35)', textShadowRadius: 28 }} className="text-[84px] leading-[88px]">{value}</Text>}
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 1, marginVertical: 8, backgroundColor: 'rgba(255,229,138,0.35)' }} />
          <View style={{ gap: 16 }}>
            {PERKS.map(p => (
              <View key={p.title} accessible style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
                {p.icon}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: SKY.ink }} className="text-[16px] font-bold">{p.title}</Text>
                  <Text style={{ color: SKY.muted }} className="text-[14px]">{p.line}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={{ flex: 1, minHeight: 16 }} />
          {people && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: SKY.mint, shadowColor: SKY.mint, shadowOpacity: 1, shadowRadius: 5, shadowOffset: { width: 0, height: 0 } }} />
              <Text style={{ color: SKY.muted }} className="flex-1 text-[13px]">{people}</Text>
            </View>
          )}
          {error ? <Text accessibilityRole="alert" style={{ color: '#FF9AA2' }} className="text-[14px]">{error}</Text> : null}
        </ScrollView>
        <View style={{ paddingHorizontal: 24, paddingBottom: 12, gap: 2 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Continue with Google" accessibilityState={{ busy, disabled: busy }} disabled={busy} onPress={google} style={({ pressed }) => [goldPill, { opacity: pressed || busy ? 0.85 : 1 }]}>
            {busy ? <ActivityIndicator color="#151719" /> : <GoogleMark />}
            <Text style={{ color: '#151719' }} className="text-[17px] font-extrabold">Continue with Google</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Use email instead" onPress={() => { haptic.tick(); router.push('/sign-in') }} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: SKY.muted }} className="text-[15px] font-semibold">Use email instead</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  )
}
