/**
 * "{N} people checked their freedom age this month" on the save step (web and
 * phone). N is real or the line is not shown: the count comes from
 * /api/public/freedom-checks, and anything unavailable or under
 * MIN_PEOPLE_SHOWN hides the line, because a small number reads as the
 * opposite of proof.
 */
export const MIN_PEOPLE_SHOWN = 50
export const FREEDOM_CHECKS_PATH = '/api/public/freedom-checks'

/** The proof line, or null when the count is missing, invalid or too small to show. */
export function peopleLine(count: unknown): string | null {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < MIN_PEOPLE_SHOWN) return null
  return `${Math.floor(count).toLocaleString('en-US')} people checked their freedom age this month`
}
