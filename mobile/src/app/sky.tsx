import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useMemo, useState } from 'react'
import { Pressable, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import { CountUp } from '@/components/CountUp'
import { goldPill, NightSkyBackdrop, SKY, StarSky } from '@/components/NightSky'
import { Text } from '@/components/Text'
import { freeDays } from '@/engine'
import { haptic } from '@/lib/haptics'
import { freedomFor, planFromDraft, usePlan } from '@/state/plan'

/**
 * Your sky, right before the save page: the free days (the same freeDays rule
 * as Home, D-149) as gold stars among 365. Nothing here asks for an account;
 * "Light up more stars" goes on to the save page.
 */
export default function Sky() {
  const { plan: saved, draft } = usePlan()
  const plan = useMemo(() => saved ?? planFromDraft(draft), [saved, draft])
  const days = useMemo(() => freeDays(plan.invested, freedomFor(plan).target)?.days ?? 0, [plan])
  const still = useReducedMotion()
  const [ready, setReady] = useState(false)
  useEffect(() => { haptic.success(); setReady(true) }, [])

  return (
    <View style={{ flex: 1, backgroundColor: '#07080D' }}>
      <StatusBar style="light" />
      <NightSkyBackdrop />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 40, gap: 10 }}>
          <Text style={{ color: SKY.eyebrow }} className="text-[13px]">Your sky so far</Text>
          {days > 0 ? (
            <>
              <View accessible accessibilityLabel={`${days} ${days === 1 ? 'star' : 'stars'} already unlocked, of 365`} style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                {still || !ready
                  ? <Text style={{ color: SKY.gold, fontWeight: '200', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(255,229,138,0.35)', textShadowRadius: 28 }} className="text-[84px] leading-[88px]">{days}</Text>
                  : <CountUp from={0} to={days} duration={1300} style={{ color: SKY.gold, fontWeight: '200', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(255,229,138,0.35)', textShadowRadius: 28 }} className="text-[84px] leading-[88px]" />}
                <Text style={{ color: SKY.faint, marginBottom: 12, marginLeft: 6 }} className="text-[24px]">/365</Text>
              </View>
              <Text accessibilityRole="header" style={{ color: SKY.ink }} className="text-[18px] font-semibold">{days === 1 ? 'star already unlocked' : 'stars already unlocked'}</Text>
            </>
          ) : (
            <Text accessibilityRole="header" style={{ color: SKY.gold, fontWeight: '200', textShadowColor: 'rgba(255,229,138,0.35)', textShadowRadius: 28 }} className="text-[32px] leading-[38px]">Your first star is close</Text>
          )}
          <StarSky days={days} />
          <Text style={{ color: SKY.muted }} className="text-[15px] leading-[22px]">Every gold star is a day each year your money already pays for. Let&apos;s light up the rest.</Text>
          <View style={{ flex: 1 }} />
        </View>
        <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Light up more stars" onPress={() => { haptic.press(); router.push('/save-plan') }} style={({ pressed }) => [goldPill, { opacity: pressed ? 0.9 : 1 }]}>
            <Text style={{ color: '#151719' }} className="text-[17px] font-extrabold">Light up more stars</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  )
}
