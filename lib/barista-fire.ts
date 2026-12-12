/**
 * Barista FIRE: part-time income pays part of your spending, so the portfolio
 * only has to cover the gap.
 *
 *   Barista number = (yearly spending − part-time income) ÷ withdrawal rate
 *
 * Everything is in today's money with a real (after-inflation) return, like
 * every other UntilFire calculator. "How long until" uses yearsToTarget, the
 * same projection as the freedom date, so the same inputs give the same
 * answer everywhere.
 *
 * The second question people ask is how long they have to keep the part-time
 * job. While working part time the portfolio pays only the gap and keeps
 * growing; once it reaches the full FIRE number (spending ÷ rate) the job is
 * optional. yearsUntilFull answers that by year-by-year simulation.
 */
import { yearsToTarget } from './fire/strategies/traditional.ts'

const clean = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0)

export interface BaristaInputs {
  /** Yearly spending in today's money. */
  spending: number
  /** Yearly part-time income after tax, in today's money. */
  partTimeIncome: number
  /** Withdrawal rate as a percentage (4 = 4%). */
  withdrawalRatePct: number
}

/** The portfolio that covers the gap part-time income leaves. */
export function baristaNumber({ spending, partTimeIncome, withdrawalRatePct }: BaristaInputs): number {
  const rate = clean(withdrawalRatePct) / 100
  if (!(rate > 0)) return 0
  return Math.max(0, clean(spending) - clean(partTimeIncome)) / rate
}

/** Full FIRE: the portfolio pays all spending. */
export function fullFireNumber(spending: number, withdrawalRatePct: number): number {
  return baristaNumber({ spending, partTimeIncome: 0, withdrawalRatePct })
}

/** Years of saving until the Barista number, or null if past maxYears. */
export function yearsToBarista(
  inputs: BaristaInputs & { invested: number; yearlySaving: number; realReturn: number },
): number | null {
  return yearsToTarget(clean(inputs.invested), clean(inputs.yearlySaving), baristaNumber(inputs), inputs.realReturn)
}

/**
 * Years of part-time work, starting from `startBalance`, until the portfolio
 * reaches the full FIRE number. Each year it grows at the real return and
 * pays the gap (spending − part-time income) at the start of the year, the
 * withdrawal convention of the 4% rule. Returns 0 if already there and null if
 * the portfolio never gets there (or runs out) within maxYears.
 */
export function yearsUntilFull(
  startBalance: number,
  spending: number,
  partTimeIncome: number,
  withdrawalRatePct: number,
  realReturn: number,
  maxYears = 60,
): number | null {
  const full = fullFireNumber(spending, withdrawalRatePct)
  let bal = clean(startBalance)
  if (bal >= full) return 0
  const gap = Math.max(0, clean(spending) - clean(partTimeIncome))
  for (let y = 1; y <= maxYears; y++) {
    bal = (bal - gap) * (1 + realReturn)
    if (bal <= 0) return null
    if (bal >= full) return y
  }
  return null
}
