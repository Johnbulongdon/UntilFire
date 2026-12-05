/**
 * The Free days starfield (new look, Dec 2026): one star per day of a year, laid
 * out once by a seeded best-candidate (blue-noise) sampler so the stars never
 * move between renders, between phone and web, or as the count grows.
 *
 * The first `lit` stars in the returned order are the free days, drawn as tiny
 * gold stars in a soft galaxy band that sweeps from the top left; the rest are
 * faint cool stars. Adding a free day lights the next star in a fixed order.
 * Port of docs/design/redesign-2026-12/yellow/starlight.html. Presentation
 * only: it takes a count and returns positions, no money maths.
 */

export const STAR_W = 360;
export const STAR_H = 220;
const YEAR = 365;

export interface Star {
  x: number;
  y: number;
  /** 0 to 1, a per-star random used for size and brightness. */
  v: number;
}

let cache: Star[] | null = null;

/** All 365 stars, in the order they light up. Computed once; identical every time. */
export function starfield(): Star[] {
  if (cache) return cache;
  let seed = 5;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pts: { x: number; y: number; rank: number }[] = [];
  while (pts.length < YEAR) {
    let best = { x: 0, y: 0 }, bestD = -1;
    for (let k = 0; k < 24; k++) {
      const x = 4 + rnd() * (STAR_W - 8), y = 4 + rnd() * (STAR_H - 8);
      let d = 1e9;
      for (const p of pts) { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) d = q; }
      if (d > bestD) { bestD = d; best = { x, y }; }
    }
    pts.push({ ...best, rank: 0 });
  }
  // The free days are a band sweeping from the top left, like a galaxy arm.
  for (const p of pts) {
    const t = p.x / STAR_W, band = Math.abs(p.y - (40 + t * 150)) / 60;
    p.rank = t * 1.2 + band * 0.55 + rnd() * 0.35;
  }
  pts.sort((a, b) => a.rank - b.rank);
  cache = pts.map((p) => ({ x: p.x, y: p.y, v: rnd() }));
  return cache;
}

/** "+3 days this month" source: whole days when there are any, else whole hours, null under an hour. */
export function monthGain(hoursPerMonth: number | null): string | null {
  if (hoursPerMonth == null || hoursPerMonth < 1) return null;
  if (hoursPerMonth >= 24) return `+${Math.floor(hoursPerMonth / 24)} this month`;
  return `+${Math.floor(hoursPerMonth)}h this month`;
}
