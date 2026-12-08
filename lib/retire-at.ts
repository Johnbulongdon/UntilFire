/**
 * Pages for "How much do I need to retire at {age}?".
 *
 * The target comes from fireNumber (lib/fire-number.ts). The monthly saving is
 * the closed form of the model yearsToTarget uses (lib/fire/strategies/
 * traditional.ts): the balance grows once a year at the real return, with the
 * year's contributions added at its end. scripts/verify-retire-at.ts checks
 * the two agree. Everything is in today's dollars.
 */

import { fireNumber } from './fire-number.ts'
import { REAL_RETURN } from './fire/strategies/traditional.ts'

/** When these pages' content last changed (YYYY-MM-DD). Byline, JSON-LD and the sitemap read it; update with substantive edits. */
export const RETIRE_AT_UPDATED_AT = '2026-12-08'

export const RETIRE_AT_AGES = [40, 45, 50, 55] as const
export type RetireAtAge = (typeof RETIRE_AT_AGES)[number]

/** Money is planned to last to this age. */
export const LAST_AGE = 90
/** Yearly spending examples shown on every page. */
export const SPENDING_EXAMPLES = [40_000, 60_000, 80_000] as const
export const SAVED_EXAMPLES = [0, 50_000] as const
/** The standard rule, and the lower rate early retirees often plan around. */
export const STANDARD_RATE = 4
export const EARLY_RATE = 3.5
/** The example saver starts this many years before the retirement age. */
export const START_YEARS_BEFORE = 15

export function isRetireAtAge(age: number): age is RetireAtAge {
  return (RETIRE_AT_AGES as readonly number[]).includes(age)
}

export const numberNeeded = (annualSpending: number, ratePct: number) =>
  fireNumber({ annualSpending, withdrawalRatePct: ratePct }).fireNumber

/**
 * Monthly saving that grows `saved` into `target` in `years` years.
 * Returns 0 when savings alone get there.
 */
export function monthlySavingToReach(
  target: number,
  saved: number,
  years: number,
  realReturn: number = REAL_RETURN,
): number {
  if (!(years > 0)) return saved >= target ? 0 : Number.POSITIVE_INFINITY
  const growth = Math.pow(1 + realReturn, years)
  const gap = target - saved * growth
  if (gap <= 0) return 0
  const annual = realReturn === 0 ? gap / years : (gap * realReturn) / (growth - 1)
  return annual / 12
}

const round = (n: number, to: number) => Math.round(n / to) * to
/** Whole-dollar figure rounded the way the page prints it. */
export const roundNeeded = (n: number) => round(n, 1000)
export const roundMonthly = (n: number) => round(n, 10)

export interface RetireAtPage {
  age: RetireAtAge
  slug: string
  title: string
  description: string
  /** The age the example saver starts. */
  startAge: number
  retirementYears: number
}

export const retireAtPages: RetireAtPage[] = RETIRE_AT_AGES.map((age) => ({
  age,
  slug: String(age),
  title: `How Much Do I Need to Retire at ${age}? | UntilFire`,
  description: `How much you need invested to retire at ${age}, with examples at 4% and 3.5%, the monthly saving to get there, and a free calculator. An estimate, not advice.`,
  startAge: age - START_YEARS_BEFORE,
  retirementYears: LAST_AGE - age,
}))

export const getRetireAtPage = (slug: string) => retireAtPages.find((p) => p.slug === slug)
