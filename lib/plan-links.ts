/**
 * Link sets for the shared "Plan by..." block (app/components/PlanByLinks.tsx):
 * retire age, salary and place. Used on /retire-at, /fire-calculator/salary and
 * the indexable city and state pages so the three programmatic page types
 * link to each other with descriptive anchors.
 */

import { CITIES } from '@/lib/fire-data'
import { cityPagePath } from '@/lib/city-pages'
import { RETIRE_AT_AGES } from '@/lib/retire-at'
import { SALARIES, salaryLabel, salaryPages } from '@/lib/salary-fire'
import { isSeoNoindex } from '@/lib/seo-noindex'

export interface PlanLink {
  href: string
  /** Descriptive anchor text. */
  label: string
}

export interface PlanLinkGroup {
  title: string
  links: PlanLink[]
}

/**
 * Places with Search Console impressions, in order of impressions
 * (scripts/data/gsc-pages-2026-12-05.txt). Hidden pages are dropped at read
 * time, so a page that gets noindexed later stops being linked automatically.
 */
const TOP_CITY_KEYS = ['seattle', 'philadelphia', 'cincinnati', 'tucson', 'nyc'] as const

/** The two ages city and state pages link to: the most searched and the common middle. */
const CITY_RETIRE_AGES = [45, 50] as const

/** Salary pages linked from /retire-at: a mid and a higher salary. */
const RETIRE_AT_SALARY_SLUGS = ['60k', '100k'] as const

/**
 * The share of take-home saved when a salary page is matched to a cost of
 * living. 30% is the savings rate the salary pages headline.
 */
export const MATCH_SAVINGS_RATE = 30

/**
 * The salary bucket whose yearly spending is closest to `annualCost`. On a
 * salary page, spending = take-home x (1 - saved share); at the matching rate
 * (MATCH_SAVINGS_RATE) that is the figure compared with the place's local cost
 * of living, so "a city that costs $61.6k a year" lands on the salary that
 * lives on about that much while saving 30%.
 */
export function nearestSalarySlug(annualCost: number): string {
  let best = salaryPages[0]
  let bestGap = Number.POSITIVE_INFINITY
  for (const page of salaryPages) {
    const row = page.rows.find((r) => r.ratePct === MATCH_SAVINGS_RATE)
    if (!row) continue
    const gap = Math.abs(row.spending - annualCost)
    if (gap < bestGap) {
      best = page
      bestGap = gap
    }
  }
  return best.slug
}

const retireAtLink = (age: number): PlanLink => ({ href: `/retire-at/${age}`, label: `How much to retire at ${age}` })
const salaryLink = (slug: string): PlanLink => {
  const gross = SALARIES.find((g) => `${g / 1000}k` === slug)
  return { href: `/fire-calculator/salary/${slug}`, label: `FIRE number on a ${salaryLabel(gross ?? 0)} salary` }
}

/** Indexable top cities, minus `exceptKey`, at most `limit`. */
export function topCityLinks(exceptKey?: string, limit = 5): PlanLink[] {
  const links: PlanLink[] = []
  for (const key of TOP_CITY_KEYS) {
    if (key === exceptKey) continue
    const city = CITIES.find((c) => c.key === key)
    const href = cityPagePath(key)
    if (!city || isSeoNoindex(href)) continue
    links.push({ href, label: `FIRE number in ${city.name}` })
    if (links.length === limit) break
  }
  return links
}

/** City or state page: the nearest salary and two retire-at pages. */
export function planLinksForPlace(annualCost: number): PlanLinkGroup[] {
  return [
    { title: 'By salary', links: [salaryLink(nearestSalarySlug(annualCost))] },
    { title: 'By retirement age', links: CITY_RETIRE_AGES.map(retireAtLink) },
  ]
}

/** Salary page: every retire-at page and a few top cities. */
export function planLinksForSalary(): PlanLinkGroup[] {
  return [
    { title: 'By retirement age', links: RETIRE_AT_AGES.map(retireAtLink) },
    { title: 'By place', links: topCityLinks(undefined, 4) },
  ]
}

/** Retire-at page: two salaries and a few top cities. */
export function planLinksForRetireAt(): PlanLinkGroup[] {
  return [
    { title: 'By salary', links: RETIRE_AT_SALARY_SLUGS.map(salaryLink) },
    { title: 'By place', links: topCityLinks(undefined, 4) },
  ]
}

// Keep the import honest: every age the block links to must have a page.
for (const age of CITY_RETIRE_AGES) {
  if (!(RETIRE_AT_AGES as readonly number[]).includes(age)) throw new Error(`No /retire-at page for ${age}`)
}
