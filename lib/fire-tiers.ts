/**
 * Lean, regular, Chubby and Fat FIRE as spending levels.
 *
 * There is no official definition; these are the rough bands the FIRE
 * community uses (Chubby FIRE communities put it around $100k to $200k a
 * year, with Fat FIRE above; older writing calls anything over $100k Fat).
 * Each tier is shown at one representative spending figure so the targets
 * and timelines can be compared side by side. Today's money, real return.
 */
import { yearsToTarget } from './fire/strategies/traditional.ts'

export interface FireTier {
  id: 'lean' | 'regular' | 'chubby' | 'fat'
  name: string
  /** The band in words, for labels. */
  band: string
  /** Representative yearly spending used for the comparison. */
  spending: number
}

export const FIRE_TIERS: FireTier[] = [
  { id: 'lean', name: 'Lean FIRE', band: 'under about $40,000 a year', spending: 40_000 },
  { id: 'regular', name: 'Regular FIRE', band: 'about $40,000 to $100,000 a year', spending: 70_000 },
  { id: 'chubby', name: 'Chubby FIRE', band: 'about $100,000 to $200,000 a year', spending: 120_000 },
  { id: 'fat', name: 'Fat FIRE', band: '$200,000 a year and up (some say $100,000)', spending: 200_000 },
]

/** The tier a yearly spending figure falls in. */
export function tierFor(spending: number): FireTier {
  if (spending < 40_000) return FIRE_TIERS[0]
  if (spending < 100_000) return FIRE_TIERS[1]
  if (spending < 200_000) return FIRE_TIERS[2]
  return FIRE_TIERS[3]
}

/** Target for a yearly spending at a withdrawal rate (percentage). */
export function tierTarget(spending: number, withdrawalRatePct: number): number {
  const rate = withdrawalRatePct / 100
  return rate > 0 && Number.isFinite(spending) ? Math.max(0, spending) / rate : 0
}

/** Each tier's target and years of saving to reach it. */
export function tierTimeline(invested: number, yearlySaving: number, withdrawalRatePct: number, realReturn: number) {
  return FIRE_TIERS.map((tier) => {
    const target = tierTarget(tier.spending, withdrawalRatePct)
    return { ...tier, target, years: yearsToTarget(Math.max(0, invested), Math.max(0, yearlySaving), target, realReturn) }
  })
}
