/**
 * The "sky" drawn behind free days: one tiny star for each day of a year (365),
 * of which `days` are gold, lying along a soft diagonal band (the galaxy).
 * Positions come from a fixed seed, so the same free days draw the same sky on
 * every render, on the website and on the phone. Pure geometry: the free days
 * number itself comes from lib/freedom-progress (freeDays), never from here.
 */

export const SKY_W = 340
export const SKY_H = 280
export const SKY_STARS = 365

export interface SkyStar {
  x: number
  y: number
  /** Twinkle delay in seconds, gold stars only. */
  delay: number
}

export interface Sky {
  gold: SkyStar[]
  dim: { x: number; y: number }[]
}

export function starSky(days: number): Sky {
  const gold = Math.max(0, Math.min(SKY_STARS, Math.floor(Number.isFinite(days) ? days : 0)))
  let seed = 7
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  const sky: Sky = { gold: [], dim: [] }
  for (let i = 0; i < SKY_STARS; i++) {
    const isGold = i < gold
    let x = rand() * SKY_W
    let y = rand() * SKY_H
    if (isGold) {
      // Along the band: bottom left to top right, with some scatter either side.
      const t = rand()
      x = t * SKY_W
      y = Math.min(SKY_H - 4, Math.max(4, 270 - t * 230 + (rand() - 0.5) * 70))
      sky.gold.push({ x, y, delay: rand() * 2.6 })
    } else {
      sky.dim.push({ x, y })
    }
  }
  return sky
}
