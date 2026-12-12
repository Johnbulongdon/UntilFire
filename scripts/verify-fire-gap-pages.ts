/**
 * Maths and page guards for the Barista FIRE, Fat FIRE, 72(t) and Roth
 * conversion ladder calculators.
 * Run: npm run test:fire-gap-pages
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { baristaNumber, fullFireNumber, yearsToBarista, yearsUntilFull } from '../lib/barista-fire.ts'
import { FIRE_TIERS, tierFor, tierTarget, tierTimeline } from '../lib/fire-tiers.ts'
import { yearsToTarget } from '../lib/fire/strategies/traditional.ts'
import { amortizationPayment, balanceForPayment, lifeExpectancy, rmdPayment, yearsLocked } from '../lib/sepp-72t.ts'
import { bridgeNeeded, federalTax, ladderSchedule, taxFreeConversion, twelvePercentCeiling } from '../lib/roth-ladder.ts'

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

// 72(t): the IRS's own example (age 50, $400,000, 4%): RMD $11,050, amortization $21,102.
assert.equal(lifeExpectancy(50), 36.2)
assert.equal(lifeExpectancy(55), 31.6)
assert.equal(Math.round(rmdPayment(400_000, 50)), 11_050)
assert.equal(Math.round(amortizationPayment(400_000, 50, 4)), 21_102)
assert.ok(Math.abs(amortizationPayment(balanceForPayment(40_000, 50, 5), 50, 5) - 40_000) < 0.01, 'balance for payment round trip')
assert.equal(yearsLocked(50), 9.5, 'start at 50: until 59½')
assert.equal(yearsLocked(57), 5, 'start at 57: five years')

// Roth ladder: 2026 federal tax with the standard deduction.
assert.equal(federalTax(16_100, 'single'), 0)
assert.equal(federalTax(40_000, 'single'), 2_620)
assert.equal(federalTax(40_000, 'joint'), 780)
assert.equal(taxFreeConversion('joint'), 32_200)
assert.equal(twelvePercentCeiling('single'), 66_500)
const lad = ladderSchedule(45, 40_000, 'joint', 16)
assert.deepEqual(lad.slice(0, 6).map((y) => y.source), ['bridge', 'bridge', 'bridge', 'bridge', 'bridge', 'ladder'])
assert.equal(lad.find((y) => y.age === 54)!.converted, 40_000, 'last rung at 54, spent at 59')
assert.equal(lad.find((y) => y.age === 55)!.converted, 0, 'no rung needed after 59½')
assert.equal(lad.find((y) => y.age === 60)!.source, 'any-account')
assert.ok(40_000 - taxFreeConversion('joint') <= 24_800, 'Roth page example: the taxed part stays in the 10% bracket')
assert.equal(bridgeNeeded(40_000, 'joint', 45), 5 * (40_000 + 780))
assert.equal(bridgeNeeded(40_000, 'joint', 57), 3 * 40_000, 'three waiting years, no conversions needed')

// Pages: canonical, schema, sitemap, hub, no typed growth rate.
for (const [slug, title] of [['barista-fire', 'Barista FIRE'], ['fat-fire', 'Fat FIRE'], ['72t', '72(t)'], ['roth-conversion-ladder', 'Roth Conversion Ladder']]) {
  const page = read(`app/calculators/${slug}/page.tsx`)
  assert.match(page, new RegExp(`/calculators/${slug}\``), `${slug} canonical`)
  assert.ok(page.includes("'@type': 'FAQPage'") && page.includes("'@type': 'SoftwareApplication'"), `${slug} schema`)
  if (slug === 'barista-fire' || slug === 'fat-fire') assert.ok(page.includes('DEFAULT_RETURN_PCT') && !/\b7%/.test(page), `${slug} uses the shared growth default`)
  const t = page.match(/const TITLE = '([^']+)'/)?.[1] ?? ''
  assert.ok(t.includes(title) && t.length <= 70, `${slug} title: ${t}`)
  const d = page.match(/const DESCRIPTION = '([^']+)'/)?.[1] ?? ''
  assert.ok(d.length > 100 && d.length <= 165, `${slug} description length ${d.length}`)
  assert.ok(read('app/sitemap.ts').includes(`siteUrl('/calculators/${slug}')`), `${slug} in sitemap`)
  assert.ok(read('app/calculators/page.tsx').includes(`'/calculators/${slug}'`), `${slug} on calculators hub`)
}

console.log('fire gap pages: all checks passed')
