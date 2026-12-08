import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import ts from 'typescript'

// Same TS loader as verify-city-map.mjs, so lib/fire/tax (extensionless imports) loads.
const cache = new Map()
function load(file) {
  file = path.resolve(file)
  if (cache.has(file)) return cache.get(file)
  const exports = {}
  cache.set(file, exports)
  const code = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  const require = (name) => {
    if (name.startsWith('@/')) return load(`${name.slice(2)}.ts`)
    const base = path.resolve(path.dirname(file), name)
    return load(base.endsWith('.ts') ? base : `${base}.ts`)
  }
  vm.runInNewContext(code, { exports, require, console, Intl }, { filename: file })
  return exports
}

const { planLinksForPlace, planLinksForSalary, planLinksForRetireAt, nearestSalarySlug, topCityLinks } = load('lib/plan-links.ts')
const { isSeoNoindex } = load('lib/seo-noindex.ts')
const { salaryPages } = load('lib/salary-fire.ts')
const { CITIES } = load('lib/fire-data.ts')
const { cityPagePath } = load('lib/city-pages.ts')

// Nearest salary: the bucket whose 30%-saved spending is closest to the cost.
const spendAt30 = (slug) => salaryPages.find((p) => p.slug === slug).rows.find((r) => r.ratePct === 30).spending
for (const city of CITIES.filter((c) => c.key === 'seattle' || c.key === 'tucson' || c.key === 'nyc')) {
  const slug = nearestSalarySlug(city.col)
  const gap = Math.abs(spendAt30(slug) - city.col)
  for (const p of salaryPages) assert.ok(gap <= Math.abs(spendAt30(p.slug) - city.col), `${city.key}: ${slug} is not the nearest salary`)
}
assert.equal(nearestSalarySlug(1), '40k', 'cheapest cost maps to the lowest salary')
assert.equal(nearestSalarySlug(1_000_000), '150k', 'highest cost maps to the highest salary')

// Every set links only to real, indexable pages, with descriptive anchors.
const all = [...planLinksForPlace(61_600), ...planLinksForSalary(), ...planLinksForRetireAt()].flatMap((g) => g.links)
for (const l of all) {
  assert.ok(!isSeoNoindex(l.href), `${l.href} is hidden from search and must not be linked from the plan block`)
  assert.ok(l.label.split(' ').length >= 4, `anchor "${l.label}" should be descriptive`)
  assert.match(l.href, /^\/(retire-at\/\d+|fire-calculator\/salary\/\d+k|fire-number\/[a-z0-9_-]+)$/)
}
assert.equal(planLinksForPlace(61_600).find((g) => g.title === 'By retirement age').links.length, 2, 'place pages link to two retire-at pages')
assert.ok(topCityLinks().length >= 3, 'top cities should mostly be indexable')
assert.ok(!topCityLinks('seattle').some((l) => l.href === cityPagePath('seattle')), 'a page does not link to itself')

console.log('Plan-by link checks passed')
