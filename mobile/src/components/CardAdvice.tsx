import { router } from 'expo-router'
import { useEffect, useMemo } from 'react'
import { View } from 'react-native'

import { bestRate, CATEGORY_WORDS, monthKey, monthlyMissed, ROW_MIN_MISSED } from '@engine/card-advice.ts'
import { monthSummary, yearlyMissed, type RewardCategory } from '@engine/card-rewards.ts'
import { Events, track } from '@/lib/analytics'
import { enoughHistory, rewardCards, rewardTxs, useUserCards } from '@/lib/cards'
import { money } from '@/lib/format'
import type { AccountData } from '@/state/account'
import { brand } from '@/theme/colors'

import { Button } from './Button'
import { Icon } from './Icon'
import { Card, Label } from './Screen'
import { Text } from './Text'

const GLYPH: Record<RewardCategory, { name: string; fallback: string }> = {
  groceries: { name: 'bag.fill', fallback: '🛒' }, dining: { name: 'fork.knife', fallback: '🍴' }, gas: { name: 'car.fill', fallback: '⛽' },
  travel: { name: 'airplane', fallback: '✈' }, other: { name: 'square.grid.2x2.fill', fallback: '▦' },
}

/** Money › Insights › Use the right card (the website's CardAdvice): what the best card would have earned last month. Free; Pro also sees six months. */
export function CardAdvice({ data }: { data: AccountData }) {
  const rows = useUserCards()
  const view = useMemo(() => {
    if (!rows) return null
    const now = new Date()
    const cards = rewardCards(rows, data)
    const txs = rewardTxs(data)
    const state = !rows.some(c => c.is_on) ? 'no_cards' as const : !enoughHistory(data, now) ? 'no_data' as const : 'ready' as const
    const summary = monthSummary(txs.filter(t => t.date.slice(0, 7) === monthKey(now, 1)), cards)
    const history = monthlyMissed(txs, cards, now, 6)
    return { state, cards, summary, history, yearly: yearlyMissed(history.slice(0, 3).map(m => m.missed)) }
  }, [rows, data])

  const state = view?.state
  const missedAny = (view?.summary.totalMissed ?? 0) > ROW_MIN_MISSED
  useEffect(() => { if (state) track(Events.CARD_ADVICE_VIEWED, { state, missed_any: missedAny }) }, [state, missedAny])
  if (!view) return null

  if (view.state !== 'ready') {
    const cards = view.state === 'no_cards'
    return (
      <Card>
        <Label>Use the right card</Label>
        <Text className="mt-1 text-[15px] leading-5 text-ink-2">{cards ? 'Add your cards to see which one to use.' : 'We need about a month of spending to tell. Link a bank or add your transactions.'}</Text>
        <View className="mt-3 self-start"><Button small label={cards ? 'Add your cards' : 'Add transactions'} onPress={() => router.push(cards ? '/my-cards' as never : '/transaction')} /></View>
      </Card>
    )
  }

  const { summary, cards, yearly, history } = view
  const spent = summary.categories.filter(c => c.spent > 0)
  return (
    <View className="gap-4">
      <View accessibilityRole="summary" style={{ backgroundColor: brand.yellow, borderRadius: 24, padding: 20 }}>
        {summary.totalMissed >= ROW_MIN_MISSED ? (
          <>
            <Text style={{ color: brand.deep }} className="font-mono text-[34px] font-bold">{money(summary.totalMissed)}</Text>
            <Text style={{ color: brand.deep }} className="text-[16px] font-semibold">more you could have earned last month.</Text>
            <Text style={{ color: brand.deep }} className="mt-1 text-[14px]">About {money(yearly)} a year toward freedom.</Text>
          </>
        ) : (
          <View className="flex-row items-center gap-2">
            <Icon name="checkmark.circle.fill" fallback="✓" size={26} color={brand.deep} />
            <Text style={{ color: brand.deep }} className="flex-1 text-[20px] font-bold">You used the best card everywhere.</Text>
          </View>
        )}
      </View>
      <Card>
        <Label>Use the right card</Label>
        {spent.map((r, i) => {
          const best = cards.find(c => c.id === r.bestCardId)
          const rate = bestRate(cards, r.bestCardId, r.category)
          return (
            <View key={r.category} className={`flex-row items-center gap-3 py-3 ${i > 0 ? 'border-t border-border' : ''}`}>
              <Icon name={GLYPH[r.category].name as never} fallback={GLYPH[r.category].fallback} size={22} color={brand.deep} />
              <View className="flex-1">
                <Text className="text-[15px] font-semibold text-ink">{CATEGORY_WORDS[r.category].label} <Text className="font-mono text-[14px] font-normal text-ink-2">{money(r.spent)}</Text></Text>
                {best && rate != null ? <Text private className="text-[13px] text-ink-2">Use {best.name} · {Number(rate.toFixed(2))}% back</Text> : null}
              </View>
              {r.missed > ROW_MIN_MISSED ? <Text className="font-mono text-[13px] font-bold text-ink">Missed {money(r.missed)}</Text> : null}
            </View>
          )
        })}
      </Card>
      {history.length > 0 && <MissedByMonth history={history} data={data} />}
    </View>
  )
}

/** Pro only: what was missed each of the last six months. No upsell for others. */
function MissedByMonth({ history, data }: { history: { month: string; missed: number }[]; data: AccountData }) {
  if (!data.pro) return null
  return (
    <Card>
      <Label>Missed each month</Label>
      {history.map(m => (
        <View key={m.month} className="flex-row justify-between py-1">
          <Text className="text-[14px] text-ink-2">{new Date(`${m.month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
          <Text className="font-mono text-[14px] font-semibold text-ink">{m.missed > ROW_MIN_MISSED ? money(m.missed) : 'Nothing missed'}</Text>
        </View>
      ))}
    </Card>
  )
}
