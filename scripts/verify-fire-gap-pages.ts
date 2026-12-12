/**
 * Maths and page guards for the Barista FIRE and Fat FIRE calculators.
 * Run: npm run test:fire-gap-pages
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { baristaNumber, fullFireNumber, yearsToBarista, yearsUntilFull } from '../lib/barista-fire.ts'
import { FIRE_TIERS, tierFor, tierTarget, tierTimeline } from '../lib/fire-tiers.ts'
import { yearsToTarget } from '../lib/fire/strategies/traditional.ts'

const R = 0.069
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

// Barista number is the gap at the withdrawal rate.
assert.equal(baristaNumber({ spending: 60_000, partTimeIncome: 20_000, withdrawalRatePct: 4 }), 1_000_000)
assert.equal(baristaNumber({ spending: 30_000, partTimeIncome: 40_000, withdrawalRatePct: 4 }), 0, 'income above spending needs nothing')
assert.equal(baristaNumber({ spending: 60_000, partTimeIncome: 0, withdrawalRatePct: 0 }), 0, 'no rate, no number')
assert.equal(fullFireNumber(60_000, 4), 1_500_000)

// Years to Barista match the shared projection.
const toB = yearsToBarista({ spending: 60_000, partTimeIncome: 20_000, withdrawalRatePct: 4, invested: 100_000, yearlySaving: 30_000, realReturn: R })
assert.equal(toB, yearsToTarget(100_000, 30_000, 1_000_000, R))
assert.ok(toB !== null && toB > 14 && toB < 15.5, `years to Barista ${toB}`)

// Part-time phase: grows to the full number, never when the gap outruns growth.
assert.equal(yearsUntilFull(1_500_000, 60_000, 20_000, 4, R), 0)
const pt = yearsUntilFull(1_000_000, 60_000, 20_000, 4, R)
assert.ok(pt !== null && pt > 10 && pt < 16, `part-time years ${pt}`)
assert.equal(yearsUntilFull(100_000, 60_000, 0, 4, R), null, 'a small balance paying all spending runs out')
// More part-time income, longer part-time stretch from its own (smaller) Barista number.
const p10 = yearsUntilFull(baristaNumber({ spending: 60_000, partTimeIncome: 10_000, withdrawalRatePct: 4 }), 60_000, 10_000, 4, R)!
const p30 = yearsUntilFull(baristaNumber({ spending: 60_000, partTimeIncome: 30_000, withdrawalRatePct: 4 }), 60_000, 30_000, 4, R)!
assert.ok(p30 > p10, 'more part-time income means more part-time years')

// FIRE tiers.
assert.deepEqual(FIRE_TIERS.map((t) => t.id), ['lean', 'regular', 'chubby', 'fat'])
assert.equal(tierFor(39_999).id, 'lean')
assert.equal(tierFor(40_000).id, 'regular')
assert.equal(tierFor(100_000).id, 'chubby')
assert.equal(tierFor(250_000).id, 'fat')
assert.equal(tierTarget(200_000, 4), 5_000_000)
const tl = tierTimeline(250_000, 40_000, 4, R)
for (let i = 1; i < tl.length; i++) assert.ok((tl[i].years ?? 99) > (tl[i - 1].years ?? 0), 'fatter takes longer')

// Pages: canonical, schema, sitemap, hub, no typed growth rate.
for (const [slug, title] of [['barista-fire', 'Barista FIRE'], ['fat-fire', 'Fat FIRE']]) {
  const page = read(`app/calculators/${slug}/page.tsx`)
  assert.match(page, new RegExp(`/calculators/${slug}\``), `${slug} canonical`)
  assert.ok(page.includes("'@type': 'FAQPage'") && page.includes("'@type': 'SoftwareApplication'"), `${slug} schema`)
  assert.ok(page.includes('DEFAULT_RETURN_PCT') && !/\b7%/.test(page), `${slug} uses the shared growth default`)
  const t = page.match(/const TITLE = '([^']+)'/)?.[1] ?? ''
  assert.ok(t.includes(title) && t.length <= 70, `${slug} title: ${t}`)
  const d = page.match(/const DESCRIPTION = '([^']+)'/)?.[1] ?? ''
  assert.ok(d.length > 100 && d.length <= 165, `${slug} description length ${d.length}`)
  assert.ok(read('app/sitemap.ts').includes(`siteUrl('/calculators/${slug}')`), `${slug} in sitemap`)
  assert.ok(read('app/calculators/page.tsx').includes(`'/calculators/${slug}'`), `${slug} on calculators hub`)
}

console.log('fire gap pages: all checks passed')
