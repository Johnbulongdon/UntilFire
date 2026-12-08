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

const { SALARIES, SAVINGS_RATES, salaryPages, takeHomeFor, rowFor, getSalaryPage } = load('lib/salary-fire.ts')
const { fireNumber } = load('lib/fire-number.ts')
const { yearsToTarget } = load('lib/fire/strategies/traditional.ts')
const { calcTakeHome } = load('lib/fire/tax/index.ts')

assert.deepEqual([...SALARIES], [40_000, 50_000, 60_000, 75_000, 80_000, 100_000, 120_000, 150_000])
assert.equal(salaryPages.length, 8)
assert.equal(getSalaryPage('60k').gross, 60_000)

let lastTakeHome = 0
for (const page of salaryPages) {
  const t = calcTakeHome(page.gross, 'tx', 2025)
  assert.equal(page.takeHome, t.takeHome)
  assert.ok(page.takeHome < page.gross && page.takeHome > page.gross * 0.6, `take-home plausible for ${page.gross}`)
  assert.ok(page.takeHome > lastTakeHome)
  lastTakeHome = page.takeHome
  assert.ok(page.title.length <= 65, `title too long (${page.title.length}): ${page.title}`)
  assert.ok(page.description.length <= 165, `description too long: ${page.description.length}`)
  let prevYears = Infinity
  let prevTarget = Infinity
  for (const row of page.rows) {
    assert.ok(Math.abs(row.saved + row.spending - page.takeHome) < 0.01, 'saved + spending = take-home')
    assert.equal(row.target, fireNumber({ annualSpending: row.spending, withdrawalRatePct: 4 }).fireNumber)
    assert.ok(Math.abs(row.target - row.spending * 25) < 0.01)
    const back = yearsToTarget(0, row.saved, row.target)
    assert.ok(back !== null && Math.abs(back - row.years) < 1e-9)
    assert.ok(row.years < prevYears, 'higher savings rate reaches FIRE sooner')
    assert.ok(row.target < prevTarget, 'higher savings rate lowers the target')
    prevYears = row.years
    prevTarget = row.target
  }
}
// Known anchor: $60k gross, 2025 federal single + FICA, no state tax.
// taxable 45,000 -> 1,192.50 + 12% x 33,075 = 5,161.50 fed; FICA 7.65% = 4,590.
assert.equal(takeHomeFor(60_000), 60_000 - 5_162 - 4_590)
assert.equal(rowFor(takeHomeFor(60_000), 20).ratePct, 20)
if (process.env.DUMP) for (const p of salaryPages) console.log(p.title, p.title.length, Math.round(p.takeHome), p.rows.map((r) => `${Math.round(r.target)}:${r.years.toFixed(1)}`).join(" "))
console.log("salary-fire checks passed")
