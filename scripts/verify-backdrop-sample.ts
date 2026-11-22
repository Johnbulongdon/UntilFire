import assert from 'node:assert/strict'
import { backdropMove, isoFrom, SAMPLE } from '../lib/backdrop-sample.ts'

// Safety pot already full (results said "Invest $2,000 a month"): the backdrop says invest, pot 6 of 6.
const full = backdropMove({ monthlySpend: 4000, monthlySavings: 2000, saved: 100000 })
assert.equal(full.kind, 'invest')
assert.equal(full.amount, 2000)
assert.equal(full.potMonths, 6)
assert.ok(!full.split.some((s) => /401/.test(s.label)), 'no made-up 401(k) match')

// Already free (results said "Keep spending near $4,000 a month"): the backdrop says the same, no invest split.
const free = backdropMove({ monthlySpend: 4000, monthlySavings: 2000, saved: 1500000, alreadyFree: true })
assert.equal(free.kind, 'free')
assert.equal(free.amount, 4000)
assert.deepEqual(free.split, [])
assert.equal(free.potMonths, 6)

// Pot not full: the pot gets what it still needs, the rest is invested, and the parts add up to the monthly saving.
const pot = backdropMove({ monthlySpend: 3000, monthlySavings: 2000, saved: 17000 })
assert.equal(pot.kind, 'pot')
assert.deepEqual(pot.split, [{ label: 'Safety pot', amount: 1000 }, { label: 'Invest', amount: 1000 }])
assert.equal(pot.split.reduce((t, s) => t + s.amount, 0), 2000)

// Spending above income: the move is the gap, with no split.
const gap = backdropMove({ monthlySpend: 4500, monthlySavings: -500, saved: 2000 })
assert.equal(gap.kind, 'gap')
assert.equal(gap.amount, 500)
assert.deepEqual(gap.split, [])

// No answers: the sample agrees with itself (4.2 months, all savings to the pot).
const sample = backdropMove(null)
assert.equal(sample.kind, 'pot')
assert.equal(sample.amount, SAMPLE.monthlySavings)
assert.equal(Math.round(sample.potMonths * 10) / 10, 4.2)
assert.equal(sample.split.reduce((t, s) => t + s.amount, 0), SAMPLE.monthlySavings)

// Sample dates move with today, so payday is never in the past.
assert.equal(isoFrom(new Date(2026, 10, 22), 11), '2026-12-03')
assert.equal(isoFrom(new Date(2026, 10, 22), -20), '2026-11-02')
console.log('Backdrop: next move and safety pot follow the first step; sample dates follow today.')
