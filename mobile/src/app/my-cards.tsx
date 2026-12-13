import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Switch, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { Text } from '@/components/Text'
import { Events, track } from '@/lib/analytics'
import { CATS, deleteCard, saveCard, useUserCards, type CatKey, type UserCard } from '@/lib/cards'
import { haptic } from '@/lib/haptics'
import { useAccount } from '@/state/account'
import { useAuth } from '@/state/auth'
import { brand, colors } from '@/theme/colors'

interface Draft { id: string | null; name: string; base: string; cats: Record<CatKey, string>; accountId: string | null }
const blank = (): Draft => ({ id: null, name: '', base: '', cats: { groceries: '', dining: '', gas: '', travel: '' }, accountId: null })
const pct = (n: number) => `${Number(n.toFixed(2))}%`

function summary(c: UserCard): string {
  const parts = [`${pct(c.custom_base_rate ?? 0)} on everything`]
  for (const { key, label } of CATS) { const r = c.custom_category_rates?.[key]; if (r != null) parts.push(`${pct(r)} ${label.toLowerCase()}`) }
  return parts.join(' · ')
}

/** Profile › My cards (the website's MyCardsSection): the cards you have and what each pays back. Never suggests new ones. */
export default function MyCards() {
  const { session } = useAuth()
  const { data } = useAccount()
  const userId = session?.user.id
  const cards = useUserCards()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // Credit cards first: that is where a card is paid.
  const accounts = [...(data?.plaidAccounts ?? [])].sort((a, b) => Number(b.type === 'credit') - Number(a.type === 'credit'))
  const accountName = (id: string | null) => { const a = accounts.find(x => x.id === id); return a ? `${a.name}${a.mask ? ` ···${a.mask}` : ''}` : null }
  const set = (patch: Partial<Draft>) => setDraft(d => (d ? { ...d, ...patch } : d))

  const edit = (c: UserCard) => {
    const cats = blank().cats
    for (const { key } of CATS) { const v = c.custom_category_rates?.[key]; if (v != null) cats[key] = String(v) }
    setError(''); setDraft({ id: c.id, name: c.nickname ?? '', base: String(c.custom_base_rate ?? ''), cats, accountId: c.account_id })
  }

  const save = async () => {
    if (!draft || !userId) return
    const base = Number(draft.base)
    if (!draft.name.trim()) return setError('Give the card a name.')
    if (draft.base.trim() === '' || !Number.isFinite(base) || base < 0 || base > 100) return setError('Type the percent it pays back on everything, like 1.5.')
    const rates: Partial<Record<CatKey, number>> = {}
    for (const { key, label } of CATS) {
      const raw = draft.cats[key].trim()
      if (raw === '') continue
      const n = Number(raw)
      if (!Number.isFinite(n) || n < 0 || n > 100) return setError(`${label} needs a percent from 0 to 100, or leave it empty.`)
      rates[key] = n
    }
    setBusy(true); setError('')
    const problem = await saveCard(userId, { nickname: draft.name.trim(), custom_base_rate: base, custom_category_rates: rates, account_id: draft.accountId }, draft.id ?? undefined)
    setBusy(false)
    if (problem) { haptic.warn(); return setError(problem) }
    haptic.success()
    if (!draft.id) track(Events.CARD_ADDED)
    setDraft(null)
  }

  const toggle = async (c: UserCard, on: boolean) => {
    haptic.select()
    const problem = userId ? await saveCard(userId, { is_on: on }, c.id) : 'Sign in again to continue.'
    if (problem) { haptic.warn(); setError(problem) } else track(Events.CARD_TOGGLED)
  }

  const confirmDelete = (c: UserCard) => {
    haptic.warn()
    Alert.alert(`Delete ${c.nickname || 'this card'}?`, 'It stops counting toward your advice.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const problem = userId ? await deleteCard(userId, c.id) : null
        if (problem) { haptic.warn(); setError(problem); return }
        track(Events.CARD_DELETED); setDraft(null)
      } },
    ])
  }

  const field = 'rounded-control border-2 border-border-2 bg-ground px-4 py-3 text-[16px] text-ink'
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ground }}>
      <View className="flex-row items-center justify-between px-5 pt-4">
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => { haptic.tick(); router.back() }}><Text className="text-[16px] font-semibold text-ink-2">Done</Text></Pressable>
        <Text className="text-[16px] font-bold text-ink">My cards</Text>
        <View style={{ width: 52 }} />
      </View>
      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-5" keyboardShouldPersistTaps="handled">
        <Text className="text-[14px] leading-5 text-ink-2">Only cards you have. We never suggest new cards.</Text>
        {error ? <Text className="text-[14px] text-neg-ink">{error}</Text> : null}

        {draft ? (
          <View className="gap-3 rounded-card border border-border bg-card p-5">
            <TextInput accessibilityLabel="Card name" value={draft.name} onChangeText={name => set({ name })} placeholder="Card name" placeholderTextColor={colors.ink3} className={field} />
            <View>
              <Text className="mb-1 text-[13px] text-ink-3">Percent back on everything</Text>
              <TextInput accessibilityLabel="Percent back on everything" value={draft.base} onChangeText={base => set({ base })} placeholder="1.5" placeholderTextColor={colors.ink3} keyboardType="decimal-pad" className={field} />
            </View>
            {CATS.map(({ key, label }) => (
              <View key={key}>
                <Text className="mb-1 text-[13px] text-ink-3">{label} (leave empty to use the rate above)</Text>
                <TextInput accessibilityLabel={`${label} percent back`} value={draft.cats[key]} onChangeText={v => set({ cats: { ...draft.cats, [key]: v } })} keyboardType="decimal-pad" className={field} />
              </View>
            ))}
            <View>
              <Text className="mb-2 text-[13px] text-ink-3">Paid from</Text>
              <View className="flex-row flex-wrap gap-2">
                {[{ id: null, label: 'Not linked' }, ...accounts.map(a => ({ id: a.id as string | null, label: accountName(a.id)! }))].map(o => {
                  const on = draft.accountId === o.id
                  return (
                    <Pressable key={o.id ?? 'none'} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { haptic.select(); set({ accountId: o.id }) }}
                      style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: on ? brand.deep : colors.surface2 }}>
                      <Text numberOfLines={1} style={{ color: on ? '#FFFFFF' : colors.ink }} className="text-[14px] font-semibold">{o.label}</Text>
                    </Pressable>
                  )
                })}
              </View>
              {accounts.length === 0 && <Text className="mt-2 text-[12px] text-ink-3">Link a bank to say which account pays this card.</Text>}
            </View>
            <View className="flex-row gap-2">
              <View className="flex-1"><Button label="Save card" busy={busy} onPress={save} /></View>
              <Button kind="quiet" label="Cancel" onPress={() => { setError(''); setDraft(null) }} />
            </View>
            {draft.id ? <Button kind="danger" label="Delete card" onPress={() => confirmDelete(cards?.find(c => c.id === draft.id) ?? { id: draft.id!, nickname: draft.name } as UserCard)} /> : null}
          </View>
        ) : (
          <>
            {cards && cards.length === 0 && (
              <View className="rounded-card border border-border bg-card p-5">
                <Text className="text-[15px] font-semibold text-ink">No cards yet</Text>
                <Text className="mt-1 text-[14px] text-ink-2">Add one to see which card pays back the most.</Text>
              </View>
            )}
            {(cards ?? []).map(c => (
              <View key={c.id} className="flex-row items-center gap-3 rounded-card border border-border bg-card p-4">
                <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${c.nickname || 'card'}`} onPress={() => { haptic.tick(); edit(c) }} className="flex-1 flex-row items-center gap-3">
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: brand.blue, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="creditcard.fill" fallback="▭" size={20} color={brand.deep} />
                  </View>
                  <View className="flex-1">
                    <Text private className="text-[16px] font-bold text-ink">{c.nickname || 'My card'}</Text>
                    <Text className="text-[12px] text-ink-3">{summary(c)}</Text>
                    {accountName(c.account_id) ? <Text private className="text-[12px] text-ink-3">Paid from {accountName(c.account_id)}</Text> : null}
                  </View>
                </Pressable>
                <Switch accessibilityLabel={`${c.nickname || 'Card'} is ${c.is_on ? 'on' : 'off'}`} value={c.is_on} onValueChange={on => toggle(c, on)} trackColor={{ true: colors.green, false: colors.border2 }} />
              </View>
            ))}
            {cards && <Button kind="soft" label="Add a card" onPress={() => { setError(''); setDraft(blank()) }} />}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
