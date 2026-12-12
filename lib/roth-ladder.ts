/**
 * Roth conversion ladder: convert part of a traditional IRA or 401(k) to a
 * Roth IRA each year; each conversion can be withdrawn without the 10% early
 * withdrawal penalty once it has been in the Roth for five tax years (the
 * clock starts on 1 January of the year of the conversion). The tax is
 * ordinary income tax in the year you convert.
 *
 * So an early retiree converts one year's spending each year and lives on
 * other money for the first five years, then on the conversion from five
 * years earlier. Federal tax uses the 2026 brackets and standard deduction
 * (IRS, tax year 2026), with the conversion as the only income. State tax and
 * the health-insurance subsidy effects of higher income are not included.
 */

export type FilingStatus = 'single' | 'joint'

/** 2026 standard deduction (IRS). */
export const STANDARD_DEDUCTION: Record<FilingStatus, number> = { single: 16_100, joint: 32_200 }

/** 2026 brackets: [upper bound of taxable income, rate]. */
export const BRACKETS: Record<FilingStatus, [number, number][]> = {
  single: [[12_400, 0.1], [50_400, 0.12], [105_700, 0.22], [201_775, 0.24], [256_225, 0.32], [640_600, 0.35], [Infinity, 0.37]],
  joint: [[24_800, 0.1], [100_800, 0.12], [211_400, 0.22], [403_550, 0.24], [512_450, 0.32], [768_700, 0.35], [Infinity, 0.37]],
}

/** Federal income tax on a year whose only income is `income`. */
export function federalTax(income: number, status: FilingStatus): number {
  let taxable = Math.max(0, income - STANDARD_DEDUCTION[status])
  let lower = 0
  let tax = 0
  for (const [upper, rate] of BRACKETS[status]) {
    const slice = Math.min(taxable, upper - lower)
    if (slice <= 0) break
    tax += slice * rate
    taxable -= slice
    lower = upper
  }
  return tax
}

/** The most you can convert in a year and pay no federal tax (no other income). */
export const taxFreeConversion = (status: FilingStatus) => STANDARD_DEDUCTION[status]

/** The most you can convert and stay within the 12% bracket (no other income). */
export const twelvePercentCeiling = (status: FilingStatus) => STANDARD_DEDUCTION[status] + BRACKETS[status][1][0]

export interface LadderYear {
  /** Years after retiring (0 = the year you stop work and make the first conversion). */
  year: number
  age: number
  /** Converted this year; zero once the rung would only be spendable after 59½. */
  converted: number
  tax: number
  /** Where this year's spending comes from. */
  source: 'bridge' | 'ladder' | 'any-account'
}

/** First age at which pre-tax money comes out without the 10% penalty (59½, rounded up). */
export const PENALTY_FREE_AGE = 60

/**
 * A ladder that converts one year's spending each year from retirement and
 * spends each rung five years later. The first five years are bridged with
 * other money; from 59½ any account can be used, so no rung is needed for it.
 */
export function ladderSchedule(retireAge: number, yearlySpending: number, status: FilingStatus, years = 10): LadderYear[] {
  const spend = Math.max(0, yearlySpending)
  return Array.from({ length: years }, (_, year) => {
    const age = retireAge + year
    const converted = age + 5 < PENALTY_FREE_AGE ? spend : 0
    const source: LadderYear['source'] = age >= PENALTY_FREE_AGE ? 'any-account' : year >= 5 ? 'ladder' : 'bridge'
    return { year, age, converted, tax: federalTax(converted, status), source }
  })
}

/**
 * The money you need outside the pre-tax account to get through the waiting
 * years (five, or fewer if 59½ comes first): each year's spending, plus the
 * tax on the conversions made in those years, also paid from outside money.
 */
export function bridgeNeeded(yearlySpending: number, status: FilingStatus, retireAge = 0): number {
  return ladderSchedule(retireAge, yearlySpending, status, 5)
    .filter((y) => y.source === 'bridge')
    .reduce((sum, y) => sum + Math.max(0, yearlySpending) + y.tax, 0)
}
