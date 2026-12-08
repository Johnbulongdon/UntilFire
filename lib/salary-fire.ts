/**
 * Pages for "What is my FIRE number on a $X salary?".
 *
 * Take-home comes from the same seam the calculator uses (calcTakeHome in
 * lib/fire/tax): 2025 US federal brackets, single filer, standard deduction,
 * FICA, in a state with no income tax (Texas), so the page needs no state
 * guess. Spending is take-home minus the saved share; the target is fireNumber
 * (4%) and the years are yearsToTarget from $0, the model every calculator
 * here shares. scripts/verify-salary-fire.ts checks the figures. Today's dollars.
 */

import { calcTakeHome } from './fire/tax/index.ts'
import { fireNumber } from './fire-number.ts'
import { calcFIRE } from './fire/strategies/traditional.ts'
import { SEO_YEAR } from './seo.ts'

/** When these pages' content last changed (YYYY-MM-DD). Byline, JSON-LD and the sitemap read it; update with substantive edits. */
export const SALARY_UPDATED_AT = '2026-12-08'

export const SALARIES = [40_000, 50_000, 60_000, 75_000, 80_000, 100_000, 120_000, 150_000] as const
export const SAVINGS_RATES = [10, 20, 30, 50] as const
/** The jurisdiction used for take-home: no state income tax, so only federal and FICA apply. */
export const TAX_STATE = 'tx'
export const TAX_YEAR = 2025
export const STANDARD_RATE = 4

export const takeHomeFor = (gross: number) => calcTakeHome(gross, TAX_STATE, TAX_YEAR).takeHome

export interface SavingsRow {
  ratePct: number
  /** Saved each year. */
  saved: number
  spending: number
  target: number
  /** Years from $0, null when not reached in 65 years. */
  years: number | null
}

export function rowFor(takeHome: number, ratePct: number): SavingsRow {
  const saved = (takeHome * ratePct) / 100
  const spending = takeHome - saved
  const target = fireNumber({ annualSpending: spending, withdrawalRatePct: STANDARD_RATE }).fireNumber
  const { years } = calcFIRE(saved / 12, spending)
  return { ratePct, saved, spending, target, years }
}

/** "$450k" / "$1.2M", rounded to the precision the page prints. */
export function compactTarget(n: number): string {
  if (n >= 1_000_000) return `$${(Math.round(n / 100_000) / 10).toFixed(1).replace(/\.0$/, '')}M`
  return `$${Math.round(n / 1000)}k`
}

export const salaryLabel = (gross: number) => `$${gross / 1000}k`

export interface SalaryPage {
  gross: number
  slug: string
  label: string
  takeHome: number
  rows: SavingsRow[]
  title: string
  description: string
}

export const salaryPages: SalaryPage[] = SALARIES.map((gross) => {
  const takeHome = takeHomeFor(gross)
  const rows = SAVINGS_RATES.map((r) => rowFor(takeHome, r))
  const label = salaryLabel(gross)
  const range = `${compactTarget(rows[rows.length - 1].target)}–${compactTarget(rows[0].target)}`
  return {
    gross,
    slug: `${gross / 1000}k`,
    label,
    takeHome,
    rows,
    title: `FIRE Number on a ${label} Salary: ${range} & Years to FIRE (${SEO_YEAR})`,
    description: `How much you need to retire early on a ${label} salary: the FIRE number and years to retire at 10% to 50% savings, from estimated take-home pay. An estimate.`,
  }
})

export const getSalaryPage = (slug: string) => salaryPages.find((p) => p.slug === slug)
