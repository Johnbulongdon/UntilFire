'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Stat } from '@/components/ui'
import { formatMoney } from '@/lib/money'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import {
  EARLY_RATE, START_YEARS_BEFORE, STANDARD_RATE, monthlySavingToReach, numberNeeded,
} from '@/lib/retire-at'

const toNumber = (v: string) => {
  const n = Number(v.replace(/[^0-9.]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** Live version of the tables above it: same helpers, your own numbers. */
export default function RetireAtCalculator({ retireAge }: { retireAge: number }) {
  const [spending, setSpending] = useState('60000')
  const [saved, setSaved] = useState('50000')
  const [age, setAge] = useState(String(retireAge - START_YEARS_BEFORE))

  const spend = toNumber(spending)
  const savedNow = toNumber(saved)
  const ageNow = Math.floor(toNumber(age))
  const years = retireAge - ageNow
  const validAge = ageNow >= 18 && years > 0

  const rows = [STANDARD_RATE, EARLY_RATE].map((rate) => {
    const target = numberNeeded(spend, rate)
    return { rate, target, monthly: validAge ? monthlySavingToReach(target, savedNow, years) : null }
  })

  return (
    <Card style={{ margin: '0 0 var(--uf-s5)' }}>
      <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s2)' }}>Try your own numbers</h2>
      <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
        Change the three boxes. Figures are in today&apos;s money.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--uf-s3)', margin: '0 0 var(--uf-s4)' }}>
        <Field plain label="Yearly spending" htmlFor="ra-spend">
          <Input id="ra-spend" numeric inputMode="numeric" value={spending} onChange={(e) => setSpending(e.target.value)} />
        </Field>
        <Field plain label="Saved so far" htmlFor="ra-saved">
          <Input id="ra-saved" numeric inputMode="numeric" value={saved} onChange={(e) => setSaved(e.target.value)} />
        </Field>
        <Field
          plain
          label="Your age now"
          htmlFor="ra-age"
          error={age !== '' && !validAge ? `Enter an age from 18 to ${retireAge - 1}.` : undefined}
        >
          <Input id="ra-age" numeric inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
        </Field>
      </div>
      <div
        aria-live="polite"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--uf-s3)' }}
      >
        {rows.map((row) => (
          <Card key={row.rate} elevation="flat" style={{ background: 'var(--uf-ground)' }}>
            <Stat label={`Needed at ${row.rate}%`} value={formatMoney(Math.round(row.target / 1000) * 1000)} />
            <div className="uf-t-small" style={{ margin: 'var(--uf-s2) 0 0', color: 'var(--uf-ink-2)' }}>
              {row.monthly === null
                ? 'Add your age to see the monthly saving.'
                : row.monthly === 0
                  ? `Your savings alone could reach this by ${retireAge}.`
                  : (
                    <>
                      Save about <strong className="uf-t-data" style={{ color: 'var(--uf-ink)' }}>{formatMoney(Math.round(row.monthly / 10) * 10)}</strong> a
                      month for {years} years to reach it by {retireAge}.
                    </>
                  )}
            </div>
          </Card>
        ))}
      </div>
      <p className="uf-t-small" style={{ margin: 'var(--uf-s4) 0 0', color: 'var(--uf-ink-3)' }}>
        Assumes about {DEFAULT_RETURN_PCT}% yearly growth after inflation, the S&amp;P 500&apos;s average since 1928. Real returns vary.{' '}
        <Link href="/" style={{ color: 'var(--uf-ink)', fontWeight: 700 }}>Use your income and city in the full calculator</Link>.
      </p>
    </Card>
  )
}
