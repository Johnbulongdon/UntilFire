import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Alert, Pressable, Share, View } from 'react-native'

import { Bean } from '@/components/Bean'
import { Button } from '@/components/Button'
import { ProgressTrack } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useBuddy } from '@/lib/buddy'
import { haptic } from '@/lib/haptics'
import { BUDDY_INVITE_TTL_DAYS, BUDDY_NEVER, BUDDY_SEES } from '@engine/buddy-shared.ts'
import { buddyLook } from '@engine/buddy-look.ts'
import { brand, colors } from '@/theme/colors'

const DISMISS_KEY = 'buddy-home-dismissed'

/** Mint in light; a charcoal card with a border in dark, like Home's other soft panels (D-141). */
const mint = () => ({ backgroundColor: colors.card, borderRadius: 28, shadowColor: '#28145A', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 2 })

function Chips({ title, items, mark }: { title: string; items: readonly string[]; mark: string }) {
  return (
    <View className="gap-1.5">
      <Text className="text-[13px] font-bold text-ink-2">{title}</Text>
      <View className="flex-row flex-wrap" style={{ gap: 6 }}>
        {items.map(t => (
          <View key={t} className="flex-row items-center rounded-full border border-border bg-card px-3 py-1.5" style={{ gap: 6 }}>
            <Text className="text-[13px] text-ink-2">{mark}</Text>
            <Text className="text-[13px] font-semibold text-ink">{t}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

/** "Get a freedom buddy": opens the share sheet with a single-use link (14 days). */
export function BuddyInviteCard({ onDismiss }: { onDismiss?: () => void }) {
  const { invite } = useBuddy()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const send = async () => {
    haptic.press(); setBusy(true); setError(null)
    try {
      const { url } = await invite()
      await Share.share({ message: `Be my freedom buddy on UntilFire. We cheer each other on, and you only see how far I am, never my money. ${url}`, url })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't make your link. Try again.")
    } finally { setBusy(false) }
  }

  return (
    <View className="gap-3 rounded-3xl p-4" style={mint()}>
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <Text className="text-[18px] font-bold text-ink">Get a freedom buddy</Text>
          <Text className="text-[15px] text-ink-2">One friend. You cheer each other on.</Text>
        </View>
        {onDismiss && (
          <Pressable accessibilityRole="button" accessibilityLabel="Hide this card" hitSlop={12} onPress={onDismiss} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text className="text-[18px] text-ink-3">✕</Text>
          </Pressable>
        )}
      </View>
      <Chips title="Your buddy sees" items={BUDDY_SEES} mark="✓" />
      <Chips title="Never" items={BUDDY_NEVER} mark="✕" />
      <Button label={busy ? 'Making your link…' : 'Send invite link'} disabled={busy} onPress={send} />
      <Text className="text-[12px] text-ink-3">The link works once and expires in {BUDDY_INVITE_TTL_DAYS} days.</Text>
      {error && <Text accessibilityRole="alert" className="text-[13px] text-neg-ink">{error}</Text>}
    </View>
  )
}

/** Home's buddy card (mint): name, how far, one bar, weeks closer. No ranking, no streaks. */
export function BuddyHomeCard() {
  const { status, loaded } = useBuddy()
  const [dismissed, setDismissed] = useState(true)
  useEffect(() => { AsyncStorage.getItem(DISMISS_KEY).then(v => setDismissed(v === '1')).catch(() => setDismissed(false)) }, [])
  if (!loaded || !status) return null
  if (!status.buddy) {
    if (dismissed) return null
    return <BuddyInviteCard onDismiss={() => { setDismissed(true); AsyncStorage.setItem(DISMISS_KEY, '1').catch(() => {}) }} />
  }
  const { name, pct, weeksCloser } = status.buddy
  return (
    <View className="gap-3 p-4" style={mint()}>
      <View className="flex-row items-center" style={{ gap: 10 }}>
        <View className="flex-row"><Bean mood="happy" size={44} /><View style={{ marginLeft: -12 }}><Bean mood="happy" size={44} {...buddyLook(name)} /></View></View>
        <Text className="text-[18px] font-bold text-ink">Your buddy</Text>
      </View>
      {status.paused ? (
        <Text className="text-[15px] text-ink-2">{status.mePaused ? 'Sharing is paused. Nothing is shown or sent until you turn it back on in Profile.' : `${name} paused sharing for now.`}</Text>
      ) : pct == null ? (
        <Text className="text-[15px] text-ink-2">{name} is your buddy. Their progress shows up once they open UntilFire.</Text>
      ) : (
        <>
          <View className="flex-row items-baseline justify-between">
            <Text className="text-[17px] font-bold text-ink">{name}</Text>
            <Text className="text-[15px] text-ink-2"><Text className="font-mono text-[15px] font-bold text-ink">{pct}%</Text> of the way</Text>
          </View>
          <ProgressTrack share={pct / 100} height={12} />
          {weeksCloser != null && weeksCloser > 0 && (
            <Text className="text-[13px] text-ink-2">Moved <Text className="font-mono text-[13px] font-bold text-ink">{weeksCloser}</Text> {weeksCloser === 1 ? 'week' : 'weeks'} closer this month</Text>
          )}
        </>
      )}
    </View>
  )
}

/** Profile › Buddy: invite when you have none; otherwise who it is, with Pause sharing and Remove buddy. */
export function BuddyProfile() {
  const { status, loaded, pause, remove } = useBuddy()
  const [busy, setBusy] = useState(false)
  if (!loaded || !status) return null
  if (!status.buddy) return <BuddyInviteCard />
  const { name } = status.buddy
  const run = async (work: () => Promise<void>) => {
    setBusy(true)
    try { await work() } catch (e) { haptic.warn(); Alert.alert(e instanceof Error ? e.message : 'Try again.') } finally { setBusy(false) }
  }
  const confirmRemove = () => {
    haptic.tick()
    Alert.alert(`Remove ${name} as your buddy?`, "You will both stop seeing each other's progress and cheers. You can invite a buddy again any time.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove buddy', style: 'destructive', onPress: () => void run(remove) },
    ])
  }
  return (
    <View className="gap-3 rounded-3xl border border-border bg-card p-4">
      <View className="gap-1">
        <Text className="text-[18px] font-bold text-ink">Your freedom buddy</Text>
        <Text className="text-[15px] text-ink-2">{name} · {status.mePaused ? 'you paused sharing' : status.paused ? `${name} paused sharing` : 'sharing on'}</Text>
      </View>
      <Chips title="Your buddy sees" items={BUDDY_SEES} mark="✓" />
      <Chips title="Never" items={BUDDY_NEVER} mark="✕" />
      <Button kind="quiet" disabled={busy} label={status.mePaused ? 'Resume sharing' : 'Pause sharing'} onPress={() => void run(() => pause(!status.mePaused))} />
      <Button kind="danger" disabled={busy} label="Remove buddy" onPress={confirmRemove} />
    </View>
  )
}
