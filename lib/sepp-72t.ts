/**
 * Rule 72(t) substantially equal periodic payments (SEPP), under IRS Notice
 * 2022-6: penalty-free withdrawals from an IRA before 59½ if you take a fixed
 * schedule and keep it.
 *
 * Two of the three IRS methods are computed here:
 *   - Required minimum distribution (RMD): balance ÷ life expectancy,
 *     recalculated every year, so the payment moves with the balance.
 *   - Fixed amortization: the balance paid out evenly over the life
 *     expectancy at a chosen interest rate, the same amount every year.
 * The third, fixed annuitization, needs the IRS mortality table and usually
 * comes out slightly above amortization; it is described, not computed.
 *
 * Life expectancy is the IRS Single Life Table (Treas. Reg. §1.401(a)(9)-9(b),
 * for distribution years from 2022). The interest rate may be any rate up to
 * the greater of 5% or 120% of the federal mid-term rate for either of the two
 * months before the first payment.
 *
 * Check: the IRS example (age 50, $400,000, 4%) gives $11,050 by RMD and
 * $21,102 by amortization; scripts/verify-fire-gap-pages.ts pins both.
 */

/** Single Life Table, ages 35 to 60 (IRS, from 2022). */
export const SINGLE_LIFE: Record<number, number> = {
  35: 50.5, 36: 49.6, 37: 48.6, 38: 47.7, 39: 46.7, 40: 45.7, 41: 44.8, 42: 43.8, 43: 42.9,
  44: 41.9, 45: 41.0, 46: 40.0, 47: 39.0, 48: 38.1, 49: 37.1, 50: 36.2, 51: 35.3, 52: 34.3,
  53: 33.4, 54: 32.5, 55: 31.6, 56: 30.6, 57: 29.8, 58: 28.9, 59: 28.0, 60: 27.1,
}
export const SEPP_MIN_AGE = 35
export const SEPP_MAX_AGE = 59

/** The 5% floor on the interest rate under Notice 2022-6. */
export const SEPP_RATE_FLOOR_PCT = 5

export function lifeExpectancy(age: number): number {
  const a = Math.min(Math.max(Math.round(age), SEPP_MIN_AGE), 60)
  return SINGLE_LIFE[a]
}

/** Year-one payment by the RMD method. */
export function rmdPayment(balance: number, age: number): number {
  return Math.max(0, balance) / lifeExpectancy(age)
}

/** Yearly payment by fixed amortization at `ratePct` over the life expectancy. */
export function amortizationPayment(balance: number, age: number, ratePct: number): number {
  const b = Math.max(0, balance)
  const n = lifeExpectancy(age)
  const r = Math.max(0, ratePct) / 100
  if (r === 0) return b / n
  return (b * r) / (1 - Math.pow(1 + r, -n))
}

/** The balance an amortization schedule needs to pay `yearly`. */
export function balanceForPayment(yearly: number, age: number, ratePct: number): number {
  const perDollar = amortizationPayment(1, age, ratePct)
  return perDollar > 0 ? Math.max(0, yearly) / perDollar : 0
}

/**
 * How long the schedule must run: until the later of five years after the
 * first payment or age 59½. Ages are whole years at the first payment, so
 * this is the number of years of payments, rounded up to the half year.
 */
export function yearsLocked(age: number): number {
  return Math.max(5, 59.5 - age)
}
