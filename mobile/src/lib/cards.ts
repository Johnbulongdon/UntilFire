import { useEffect, useMemo, useSyncExternalStore } from 'react'

import { biggestMiss, hasEnoughHistory, monthKey, toRewardCards, type CardTip, type UserCardRow } from '@engine/card-advice.ts'
import { monthSummary, type RewardCard, type RewardTx } from '@engine/card-rewards.ts'
import { supabase } from '@/lib/supabase'
import { toUSD, useAccount, type AccountData } from '@/state/account'
import { useAuth } from '@/state/auth'

/**
 * Card helper on the phone: the cards a person has (user_cards, owner-only
 * under RLS) and what the shared helpers (lib/card-rewards, lib/card-advice)
 * make of last month's spending. No money maths lives here.
 */
export type CatKey = 'groceries' | 'dining' | 'gas' | 'travel'
export const CATS: { key: CatKey; label: string }[] = [
  { key: 'groceries', label: 'Groceries' }, { key: 'dining', label: 'Eating out' }, { key: 'gas', label: 'Gas' }, { key: 'travel', label: 'Travel' },
]
export type UserCard = UserCardRow & { reward_card_id: string | null }
const COLUMNS = 'id, reward_card_id, nickname, custom_base_rate, custom_category_rates, account_id, is_on'

// One shared list, so My cards, Insights and Today agree without each reading it.
let cards: UserCard[] | null = null
let owner: string | null = null
let inflight: Promise<void> | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export function loadCards(userId: string, force = false): Promise<void> {
  if (owner !== userId) { owner = userId; cards = null }
  if (cards && !force) return Promise.resolve()
  inflight ??= Promise.resolve(supabase.from('user_cards').select(COLUMNS).eq('user_id', userId).order('created_at'))
    .then(({ data, error }) => { if (!error) cards = (data ?? []) as UserCard[] })
    .catch(() => {}).finally(() => { inflight = null; emit() })
  return inflight
}

/** The person's cards; null until read (or when they could not be). */
export function useUserCards(): UserCard[] | null {
  const { session } = useAuth()
  const userId = session?.user.id
  const list = useSyncExternalStore(subscribe, () => cards, () => cards)
  useEffect(() => { if (userId) void loadCards(userId) }, [userId])
  return userId && owner === userId ? list : null
}

export type CardRow = { nickname: string; custom_base_rate: number; custom_category_rates: Partial<Record<CatKey, number>>; account_id: string | null }
/** Add (no id), change or switch a card. Returns a plain-words problem, or null. */
export async function saveCard(userId: string, patch: Partial<CardRow & { is_on: boolean }>, id?: string): Promise<string | null> {
  const { error } = id
    ? await supabase.from('user_cards').update(patch).eq('id', id).eq('user_id', userId)
    : await supabase.from('user_cards').insert({ ...patch, user_id: userId })
  if (error) return 'We could not save that card. Try again.'
  await loadCards(userId, true)
  return null
}
export async function deleteCard(userId: string, id: string): Promise<string | null> {
  const { error } = await supabase.from('user_cards').delete().eq('id', id).eq('user_id', userId)
  if (error) return 'We could not delete that card. Try again.'
  await loadCards(userId, true)
  return null
}

/** Phone transactions as the shared helpers want them: expenses in dollars, with the account they were paid from. */
export function rewardTxs(data: AccountData): RewardTx[] {
  return data.transactions.filter(t => t.transaction_type === 'expense').map(t => ({
    date: t.date.slice(0, 10), amount: toUSD(t.amount, t.currency), refund_amount: toUSD(t.refund_amount ?? 0, t.currency),
    transaction_type: 'expense' as const, category: t.category, sub_category: t.sub_category, plaid_account_id: t.plaid_account_id,
  }))
}

export const rewardCards = (rows: UserCard[], data: AccountData): RewardCard[] =>
  toRewardCards(rows, data.plaidAccounts.map(a => ({ id: a.id, plaid_account_id: a.plaid_account_id ?? null })))

/** Is there enough spending to say anything? Same 30-day rule as the website. */
export function enoughHistory(data: AccountData, now = new Date()): boolean {
  const first = data.transactions.filter(t => t.transaction_type === 'expense').reduce<string | null>((m, t) => (!m || t.date < m ? t.date : m), null)
  return hasEnoughHistory(first, now)
}

/** Last month's biggest miss over $5, asked once a month (key `card:YYYY-MM`), as on the website. */
export function useCardTip(): { month: string; tip: CardTip } | null {
  const { data } = useAccount()
  const rows = useUserCards()
  return useMemo(() => {
    if (!data || !rows?.some(c => c.is_on) || !enoughHistory(data)) return null
    const month = monthKey(new Date(), 1)
    const all = rewardCards(rows, data)
    const tip = biggestMiss(monthSummary(rewardTxs(data).filter(t => t.date.slice(0, 7) === month), all), all)
    return tip ? { month, tip } : null
  }, [data, rows])
}
