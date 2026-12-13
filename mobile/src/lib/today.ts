import { buddyTodayItems, type BuddyStatus } from '@engine/buddy-shared.ts'
import { safeToSpendToday as sharedSafeToSpend } from '@engine/payday-spending.ts'
import { addMonths, asksShop, buildMerchantMemory, findFlags, isoDay, isRent, isRentOrMortgage, ladderViewFromPlan, leaseAsk, noticeDeadline, monthOf, netAmount, payLanded, paydayPlan, suggestFromHistory, type FlagKind, type MonthStory, type PaydayPlan } from '@/engine'
import { freeUntilPayday, unpaid, upcoming } from '@/lib/bills'
import { contributionFacts, EMPTY_PLAN } from '@/lib/contribution-facts'
import { saveFireProfile } from '@/lib/mutations'
import { monthSpend } from '@/lib/money-data'
import type { CardTip } from '@engine/card-advice.ts'
import { phoneMonthStory } from '@/lib/month-story'
import { defaultNeed, isFiled } from '@/lib/review'
import { spentUSD, toUSD, type AccountData, type Bill, type Goal, type TodayProgress, type Transaction } from '@/state/account'
import { billCategories, budgetFor, splitBudget } from '@/lib/budget-split'

/**
 * The Today list (D-73): a short list of one-tap items made from the last few
 * days of money. Clearing it marks the day complete; days are counted, never
 * streaked. Items that come from a transaction disappear once the transaction
 * is answered (filed, or a flag resolved); the rest are answered with an ack
 * saved in the FIRE profile beside the finished days.
 */
export type TodayKind = 'big' | 'flag' | 'category' | 'need' | 'sorted' | 'backlog' | 'bill' | 'paid' | 'billcheck' | 'payday' | 'story' | 'card' | 'goal' | 'manual' | 'setup' | 'lease' | 'renttag' | 'buddy-step' | 'buddy-cheer'

export interface Filing { category: string; sub_category: string | null; need: 'need' | 'want' }

export interface TodayItem {
  key: string
  kind: TodayKind
  tx?: Transaction
  flag?: FlagKind
  /** Category items: the suggested filing first, then other likely categories. */
  suggestion?: Filing
  choices?: string[]
  /** Big one: what went over and where the money could come from. */
  over?: { category: string; by: number; from: string | null }
  bill?: { id: string; description: string; amount: number; iso: string }
  /** "Did you pay X?" (D-152): a bill whose due date passed with no payment found. */
  paid?: { bill: Bill; due: string }
  goal?: Goal
  /** Payday: the pay that came in; backlog: how many more; sorted: how many were sorted. */
  amount?: number
  count?: number
  /** Payday: the cash split until the next payday (lib/payday-plan, D-150). */
  plan?: PaydayPlan
  /** Story: last month in a few pages (lib/month-story, D-151). */
  story?: MonthStory
  /** Card: last month's biggest missed card reward, once a month (lib/card-advice). */
  card?: CardTip
  /** Bill check: a bill whose price changed (with the new amount, in the bill's currency) or that stopped being paid. */
  check?: { bill: Bill; change: 'price' | 'stale'; amount?: number }
  /** Setup: the one first-week step this item asks for. */
  setup?: 'bank' | 'goal'
  /** Freedom buddy: their name, the step name (never an amount) and, for a step, the event a cheer answers. */
  buddy?: { name: string; label: string; eventId?: string }
  /** Lease: the Rent bill whose notice deadline is coming, and that deadline. */
  lease?: { bill: Bill; deadline: string }
}

/** The items a free account gets; Pro adds the money-smart ones (D-73, question 5). The payday plan is free (D-150). */
export const PRO_KINDS: TodayKind[] = ['big']

const MAX_FILING = 6
const FLAG_KINDS: FlagKind[] = ['card_payment', 'duplicate', 'large']

/** "Not yet" on "Did you pay X?" waits this many days before asking again (D-152). */
export const PAID_ASK_WAIT = 3
export const paidAskKey = (billId: string, due: string, day: string) => `paidask:${billId}:${due}:${day}`
export function paidAskWaiting(acked: Set<string>, billId: string, due: string, day: string): boolean {
  for (let n = 0; n < PAID_ASK_WAIT; n++) if (acked.has(paidAskKey(billId, due, addDays(day, -n)))) return true
  return false
}

export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return isoDay(d)
}

/**
 * Which day the list is for. Until noon, a yesterday that wasn't finished can
 * still be finished (question 4); after that, or once it's done, it's today.
 * Anything that arrives after a day is finished simply joins the next list.
 */
export function listDay(done: string[], now = new Date()): string {
  const today = isoDay(now)
  const yesterday = addDays(today, -1)
  return now.getHours() < 12 && !done.includes(yesterday) && !done.includes(today) ? yesterday : today
}

/**
 * What's safe to spend each day, the website's rule (D-137, D-146): the
 * day-to-day budget left over the days left in the month, capped by cash
 * after bills and cards over the days to payday. Usual spending is not taken
 * off first: this is what you can spend, not the extra over a normal day.
 * `stretch` is the higher cash figure, shown small when the budget is lower.
 */
export function safeToSpend(data: AccountData, now = new Date()): { today: number | null; stretch: number | null } {
  const f = freeUntilPayday(data, now)
  const { everydayBudget, left } = splitBudget(data)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return sharedSafeToSpend({
    payday: f ? { remaining: f.free, days: f.days } : null,
    budget: everydayBudget > 0 ? { left, daysLeft: end - now.getDate() + 1 } : null,
  })
}

export function safeToSpendToday(data: AccountData, now = new Date()): number | null {
  return safeToSpend(data, now).today
}

/**
 * `forDay` holds the list on a day just finished, so its celebration shows before the next list.
 * `target` is the freedom number, for the payday plan's hours line; the counts on Home and the widget leave it out.
 */
export function todayItems(data: AccountData, progress: TodayProgress, now = new Date(), forDay?: string, target = 0, buddy: BuddyStatus | null = null, card: { month: string; tip: CardTip } | null = null): { day: string; items: TodayItem[] } {
  const day = forDay ?? listDay(progress.done, now)
  const today = isoDay(now)
  const acked = new Set(progress.acks)
  const from = addDays(day, -2)
  const recent = data.transactions.filter(t => t.date >= from && t.date <= today)
  const out: TodayItem[] = []

  // A spend that tipped its category over this month's budget. Bill categories
  // never count either way: unpaid rent isn't spare money (money logic study).
  const billKeys = billCategories(data)
  if (data.pro) {
    for (const t of recent) {
      if (t.transaction_type !== 'expense' || acked.has(`big:${t.id}`)) continue
      // That month's own budget, and never a spread-over-the-year category: a yearly trip isn't "over" in its month.
      const month = monthOf(t.date)
      const monthBudget = budgetFor(data, month)
      const cap = monthBudget[t.category] ?? 0
      if (cap <= 0 || billKeys.has(t.category) || splitBudget(data, month).spreadKeys.has(t.category)) continue
      const rows = data.transactions
        .filter(r => r.transaction_type === 'expense' && r.category === t.category && monthOf(r.date) === month)
        .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
      let before = 0
      for (const r of rows) { if (r.id === t.id) break; before += spentUSD(r) }
      const total = rows.reduce((s, r) => s + spentUSD(r), 0)
      if (before > cap || before + spentUSD(t) <= cap) continue
      const by = Math.round(total - cap)
      const spend = monthSpend(data.transactions, month).categories
      const left = Object.entries(monthBudget)
        .filter(([k]) => k !== t.category && !billKeys.has(k))
        .map(([k, b]) => ({ k, left: b - (spend.find(c => c.key === k)?.usd ?? 0) }))
        .sort((a, b) => b.left - a.left)[0]
      out.push({ key: `big:${t.id}`, kind: 'big', tx: t, over: { category: t.category, by, from: left && left.left >= by ? left.k : null } })
    }
  }

  // Rows that may be making the numbers wrong (D-31), answered as in Worth a look.
  const flags = findFlags(recent, data.transactions, toUSD)
  const bigIds = new Set(out.map(i => i.tx?.id))
  for (const t of recent) {
    const kind = flags.get(t.id)
    if (!kind || !FLAG_KINDS.includes(kind) || (kind === 'large' && bigIds.has(t.id))) continue
    out.push({ key: `flag:${t.id}`, kind: 'flag', tx: t, flag: kind })
  }

  // Once, when bank spending first shows up: it was sorted for you, and where to change it (D-106).
  if (!acked.has('sorted') && data.transactions.some(t => t.source === 'plaid' && t.transaction_type === 'expense')) {
    const since = addDays(today, -30)
    out.push({ key: 'sorted', kind: 'sorted', count: data.transactions.filter(t => t.transaction_type === 'expense' && t.date >= since).length })
  }

  /* New spending to sort: a category when it has none. Need or want follows
     the category, so a bank row is only asked about when it comes from a
     shop that sells both (Target, Amazon) and is $20 or more, once per shop
     (D-106): asking about every purchase was the clicking people skipped. */
  const memory = buildMerchantMemory(data.transactions.filter(isFiled))
  const usual = topCategories(data.transactions)
  const toConfirm = (t: Transaction) => t.source === 'plaid' && asksShop({ description: t.description, usd: spentUSD(t), tags: t.tags }, data.profile.merchantRules)
  const unfiled = recent.filter(t => t.transaction_type === 'expense' && !t.tags.includes('sys:pending') && (!isFiled(t) || toConfirm(t)) && !flags.has(t.id))
  for (const t of unfiled.slice(0, MAX_FILING)) {
    const s = suggestFromHistory(t, memory)
    const hasCategory = !!t.category && t.category !== 'other'
    const category = s?.category ?? (hasCategory ? t.category : 'other')
    const suggestion: Filing = { category, sub_category: s?.sub_category ?? t.sub_category, need: s?.classification ?? defaultNeed(category) }
    if (hasCategory) out.push({ key: `need:${t.id}`, kind: 'need', tx: t, suggestion: { ...suggestion, category: t.category, sub_category: t.sub_category } })
    else out.push({ key: `cat:${t.id}`, kind: 'category', tx: t, suggestion, choices: [...new Set([category, ...usual].filter(c => c !== 'other'))].slice(0, 3) })
  }
  if (unfiled.length > MAX_FILING && !acked.has(`backlog:${day}`)) {
    out.push({ key: `backlog:${day}`, kind: 'backlog', count: unfiled.length - MAX_FILING })
  }

  // A bill due the day after the list's day.
  // Never a reminder for a bill the bank already shows as paid (lib/bills unpaid).
  const events = unpaid(upcoming(data.bills, 3, new Date(`${day}T00:00:00`)), data.bills, data.transactions)
  for (const e of events) {
    if (e.type !== 'expense' || e.iso !== addDays(day, 1)) continue
    const key = `bill:${e.billId}:${e.iso}`
    if (!acked.has(key)) out.push({ key, kind: 'bill', bill: { id: e.billId, description: e.description, amount: Math.abs(e.amount), iso: e.iso } })
  }

  // "Did you pay X?" (D-152): a due date before the list's day with no payment
  // the bank shows (lib/bills unpaid), so paid in cash or from an account that
  // isn't linked. "Not yet" waits PAID_ASK_WAIT days. The website's keys (lib/today-web).
  for (const b of data.bills) {
    if (b.transaction_type !== 'expense' || !b.due_date || b.due_date >= day) continue
    const due = b.due_date.slice(0, 10)
    if (paidAskWaiting(acked, b.id, due, day)) continue
    const at = new Date(`${due}T00:00:00`)
    if (unpaid(upcoming([b], 0, at).filter(e => e.iso === due), data.bills, data.transactions).length === 0) continue
    out.push({ key: paidAskKey(b.id, due, day), kind: 'paid', paid: { bill: b, due } })
  }

  // Payday plan (D-150): pay came in, so the cash gets a job until the next payday.
  // Built from Until payday, Safe to spend today and the ladder, so it agrees with all three.
  const pay = payLanded({
    day, today, bankLinked: data.plaidAccounts.length > 0,
    incomes: data.transactions.filter(t => t.transaction_type === 'income' && t.date >= from && t.date <= today)
      .map(t => ({ date: t.date.slice(0, 10), usd: Math.abs(toUSD(t.amount, t.currency)) })),
    paychecks: data.bills.filter(b => b.transaction_type === 'income' && b.recurrence !== 'none')
      .map(b => ({ usd: Math.abs(toUSD(b.amount, b.currency)), dueOnDay: events.some(e => e.type === 'income' && e.billId === b.id && e.iso === day) })),
  })
  if (pay && !acked.has(`pay:${pay.iso}`)) {
    const f = freeUntilPayday(data, now)
    const view = f ? ladderViewFromPlan(data.contributionPlan ?? EMPTY_PLAN, contributionFacts(data)) : null
    const plan = f ? paydayPlan({
      pay: pay.usd, cash: f.spending, bills: f.billsBefore, cards: f.cardsOwed, days: f.days, nextPaydayIso: f.payday.iso,
      perDay: safeToSpend(data, now).today, target,
      // A contribution already marked as made this cycle has nothing more to move.
      steps: view && !view.available.done ? view.waterfall.fills.filter(x => x.amount > 0).map(x => ({ kind: x.kind, amount: x.amount })) : [],
    }) : null
    if (plan) out.push({ key: `pay:${pay.iso}`, kind: 'payday', amount: Math.round(pay.usd), plan })
  }

  // Month story (D-151): once a month has finished with real income and spending in it, its story is ready.
  // Opened or skipped, it is answered once; next month brings the next one.
  const story = phoneMonthStory(data, target, now)
  if (story && !acked.has(`story:${story.month}`)) out.push({ key: `story:${story.month}`, kind: 'story', story })

  // Card helper: last month's biggest missed reward (over $5), asked once a month with the website's key.
  if (card && !acked.has(`card:${card.month}`)) out.push({ key: `card:${card.month}`, kind: 'card', card: card.tip })

  // Your freedom buddy: a step they finished to cheer, and cheers they sent you. Names only, never money.
  for (const b of buddyTodayItems(buddy, acked, now.getTime())) {
    out.push(b.kind === 'buddy-step'
      ? { key: b.key, kind: 'buddy-step', buddy: { name: b.name, label: b.label, eventId: b.eventId } }
      : { key: b.key, kind: 'buddy-cheer', buddy: { name: b.name, label: b.label } })
  }

  /* Bills that no longer match the bank (Rocket Money's checks): a monthly
     bill paid at a new price, or one paid before that hasn't been for two
     months. Answered once each; nothing changes without a tap. */
  if (data.plaidAccounts.length > 0) {
    const month = monthOf(today)
    const words = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9]{3,}|[\u4e00-\u9fff]+/g) ?? []))
    for (const b of data.bills) {
      if (b.transaction_type !== 'expense' || b.recurrence !== 'monthly') continue
      const name = words(b.description)
      const paid = data.transactions.filter(t => t.transaction_type === 'expense' && t.currency === b.currency && [...words(t.description)].some(w => name.has(w))
        && Math.abs(netAmount(t) - Math.abs(b.amount)) <= Math.abs(b.amount) * 0.5)
        .sort((x, y) => y.date.localeCompare(x.date))
      const last = paid[0]
      if (last && last.date >= addDays(today, -45)) {
        const now = Math.round(netAmount(last) * 100) / 100
        const key = `price:${b.id}:${now}`
        if (Math.abs(now - Math.abs(b.amount)) > Math.abs(b.amount) * 0.03 && !acked.has(key)) out.push({ key, kind: 'billcheck', check: { bill: b, change: 'price', amount: now } })
      } else if (last && !paid.some(t => t.date >= `${addMonths(month, -2)}-01`)) {
        const key = `stale:${b.id}:${month}`
        if (!acked.has(key)) out.push({ key, kind: 'billcheck', check: { bill: b, change: 'stale' } })
      }
    }
  }

  // A lease's notice deadline (lib/lease.ts): asked 30 days out, and in the last week if "not sure".
  for (const b of data.bills) {
    if (!isRent(b) || !b.lease_ends_on) continue
    const lease = { ends_on: b.lease_ends_on, notice_days: b.lease_notice_days, decision: b.lease_decision }
    const ask = leaseAsk(lease, today)
    const key = `lease:${b.id}:${b.lease_ends_on}:${ask}`
    if (ask && !acked.has(key)) out.push({ key, kind: 'lease', lease: { bill: b, deadline: noticeDeadline(lease) } })
  }

  // The old "Rent/Mortgage" tag, split in two (0059): asked once, so a lease is only offered to renters.
  if ((data.transactions.some(isRentOrMortgage) || data.bills.some(isRentOrMortgage)) && !acked.has('renttag')) out.push({ key: 'renttag', kind: 'renttag' })

  for (const g of data.goals) {
    if (g.target_amount > 0 && g.current_saved >= g.target_amount && !acked.has(`goal:${g.id}`)) out.push({ key: `goal:${g.id}`, kind: 'goal', goal: g })
  }

  // Without a bank, nothing arrives by itself, so ask once a day (the gap report, Oct 2026) —
  // once "Connect your bank" has been answered, so the two never ask on the same day.
  if (data.plaidAccounts.length === 0 && acked.has('setup:bank') && !acked.has(`manual:${day}`)) out.push({ key: `manual:${day}`, kind: 'manual' })

  // A new account's first steps, each asked only once.
  if (data.plaidAccounts.length === 0 && !acked.has('setup:bank')) out.push({ key: 'setup:bank', kind: 'setup', setup: 'bank' })
  if (data.goals.length === 0 && !acked.has('setup:goal')) out.push({ key: 'setup:goal', kind: 'setup', setup: 'goal' })

  // Safe to spend today is shown beside the list, not asked (D-108); a quiet day counts when opened (quietDayToMark).
  return { day, items: out }
}

/**
 * A quiet day counts once it is opened (D-108): with nothing to answer, today
 * is the day to mark, if it isn't already. The website's rule (lib/today-web.ts).
 */
export function quietDayToMark(done: string[], openItems: number, now = new Date()): string | null {
  const today = isoDay(now)
  return openItems === 0 && !done.includes(today) ? today : null
}

/** The categories this account uses most, for one-tap choices. */
function topCategories(rows: Transaction[]): string[] {
  const n = new Map<string, number>()
  for (const t of rows.slice(0, 300)) if (t.transaction_type === 'expense' && t.category && t.category !== 'other') n.set(t.category, (n.get(t.category) ?? 0) + 1)
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k)
}

/** Finished days this month, for the count ("11 of 13 days"). */
// Someone who started this month counts from their first day, like the website (lib/today-web).
export function monthCount(done: string[], now = new Date()) {
  const month = monthOf(isoDay(now))
  const first = [...done].sort()[0]
  const startDay = first && first.startsWith(month) ? Number(first.slice(8, 10)) : 1
  return { done: done.filter(d => d.startsWith(month)).length, of: Math.max(1, now.getDate() - startDay + 1) }
}

/** Save an answer and, when it finishes the list, the day. Keeps the lists short. */
export async function saveTodayProgress(userId: string, progress: TodayProgress): Promise<string | null> {
  const done = [...new Set(progress.done)].sort().slice(-400)
  const acks = [...new Set(progress.acks)].slice(-300)
  return saveFireProfile(userId, { today: { done, acks } })
}
