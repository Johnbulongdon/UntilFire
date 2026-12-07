import { formatMoney } from '@/lib/money'

/**
 * The year shown in search titles. Change it once, here, each January.
 */
export const SEO_YEAR = 2026

/**
 * Answer-in-title for a place's FIRE number: "Seattle, WA FIRE Number: $1.4M
 * to Retire Early (2026)". `target` must be the same figure the page shows as
 * its main number (25x local annual spending), never a separate estimate.
 */
export function fireNumberTitle(place: string, target: number): string {
  const name = place.charAt(0).toUpperCase() + place.slice(1)
  return `${name} FIRE Number: ${formatMoney(target, { style: 'compact' })} to Retire Early (${SEO_YEAR})`
}
