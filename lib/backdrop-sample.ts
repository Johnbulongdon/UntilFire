/**
 * What the blurred Home behind the sign-up card shows for "Your next move",
 * the safety pot and Until payday. It follows the visitor's own first step
 * (lib/first-step, the same rule as the results they just saw), so the
 * glimpse never says "put money in your safety pot" after "Safety pot full",
 * or "invest" after "Free now".
 * Without calculator answers it is a sample that agrees with itself.
 * Amounts are USD; the caller formats them.
 */
import { pickFirstStep } from './first-step.ts'

export type BackdropMove = {
  /** Which kind of move; the caller words the title. */
  kind: 'free' | 'gap' | 'pot' | 'invest'
  /** The monthly amount the title names (monthly spending when already free). */
  amount: number
  /** This month's split, shown only when it has two or more parts. */
  split: { label: string; amount: number }[]
  /** Months of bills in the safety pot, 0–6. */
  potMonths: number
}

/** A sample visitor: $3,000 a month of bills, $450 saved a month, $12,600 put by (4.2 months). */
export const SAMPLE = { monthlySpend: 3000, monthlySavings: 450, saved: 12600 }

export function backdropMove(answers: { monthlySpend?: number; monthlySavings?: number; saved?: number; alreadyFree?: boolean } | null): BackdropMove {
  const a = answers && (answers.monthlySpend ?? 0) > 0
    ? { monthlySpend: answers.monthlySpend ?? 0, monthlySavings: answers.monthlySavings ?? 0, saved: answers.saved ?? 0, alreadyFree: answers.alreadyFree }
    : SAMPLE
  const step = pickFirstStep(a) ?? pickFirstStep(SAMPLE)!
  const save = Math.max(0, Math.round(step.monthlySavings))
  if (step.kind === 'free') return { kind: 'free', amount: Math.round(step.monthlySpend), split: [], potMonths: step.monthsCovered }
  if (step.kind === 'gap') return { kind: 'gap', amount: Math.round(step.gap), split: [], potMonths: step.monthsCovered }
  if (step.kind === 'invest') return { kind: 'invest', amount: save, split: [{ label: 'Invest', amount: save }], potMonths: step.monthsCovered }
  // Fill the pot first; anything left over that month is invested.
  const toPot = Math.min(save, Math.ceil(step.need - step.have))
  const split = [{ label: 'Safety pot', amount: toPot }]
  if (save - toPot > 0) split.push({ label: 'Invest', amount: save - toPot })
  return { kind: 'pot', amount: toPot, split, potMonths: step.monthsCovered }
}

/** The card's title and one line on what it is worth, in the visitor's own money format. */
export function backdropMoveWords(move: BackdropMove, fmt: (n: number) => string): { title: string; payoff: string } {
  const title = move.kind === 'free' ? `Keep spending near ${fmt(move.amount)} a month`
    : move.kind === 'invest' ? `Invest ${fmt(move.amount)} a month`
    : move.kind === 'pot' ? `Put ${fmt(move.amount)} into your safety pot`
    : `Close your ${fmt(move.amount)} monthly gap`
  const payoff = move.kind === 'free' ? 'Your savings cover your number' : move.kind === 'invest' ? 'Your safety pot is full' : move.kind === 'pot' ? 'A buffer before anything else' : 'Spend less than you earn first'
  return { title, payoff }
}

/** `YYYY-MM-DD` for `days` from `from`, in local time. */
export function isoFrom(from: Date, days: number): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
