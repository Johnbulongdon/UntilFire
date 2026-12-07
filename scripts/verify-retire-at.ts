import assert from 'node:assert/strict'
import { RETIRE_AT_AGES, monthlySavingToReach, numberNeeded, retireAtPages } from '../lib/retire-at.ts'
import { yearsToTarget } from '../lib/fire/strategies/traditional.ts'

assert.deepEqual([...RETIRE_AT_AGES], [40, 45, 50, 55])
assert.equal(retireAtPages.length, 4)
assert.equal(numberNeeded(60_000, 4), 1_500_000)
assert.ok(Math.abs(numberNeeded(60_000, 3.5) - 1_714_285.7) < 1)

// The closed form must agree with the model every other calculator uses.
for (const [target, saved, years] of [[1_500_000, 0, 30], [1_500_000, 50_000, 30], [2_000_000, 50_000, 15], [1_000_000, 0, 10]] as const) {
  const monthly = monthlySavingToReach(target, saved, years)
  const back = yearsToTarget(saved, monthly * 12, target)
  assert.ok(back !== null && Math.abs(back - years) < 0.01, `years round trip ${target}/${saved}/${years}: ${back}`)
}
assert.equal(monthlySavingToReach(100, 1_000_000, 10), 0)
for (const p of retireAtPages) {
  assert.ok(p.title.length <= 65, `title too long: ${p.title}`)
  assert.ok(p.description.length <= 165, `description too long (${p.description.length}): ${p.description}`)
}
console.log('retire-at checks passed')
