'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Stat } from '@/components/ui'
import { formatDuration, formatMoney } from '@/lib/money'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { calcFIRE } from '@/lib/fire/strategies/traditional'
import { fireNumber } from '@/lib/fire-number'
import { takeHomeFor } from '@/lib/salary-fire'

const toNumber = (v: string) => {
  const n = Number(v.replace(/[^0-9.]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** Live version of the savings-rate table: same helpers, your own numbers. */
export default function SalaryCalculator({ gross }: { gross: number }) {
  const [salary, setSalary] = useState(String(gross))
  const [rate, setRate] = useState('30')
  const [saved, setSaved] = useState('0')

  const pay = toNumber(salary)
  const pct = Math.min(toNumber(rate), 100)
  const takeHome = pay > 0 ? takeHomeFor(pay) : 0
  const yearlySaved = (takeHome * pct) / 100
  const spending = takeHome - yearlySaved
  const target = fireNumber({ annualSpending: spending }).fireNumber
  const years = spending > 0 ? calcFIRE(yearlySaved / 12, spending, undefined, toNumber(saved)).years : null

  let when: string
  if (spending <= 0 || takeHome <= 0) when = 'Enter a salary and a savings rate below 100%.'
  else if (years === 0) when = 'Your savings already cover this number.'
  else if (years === null) when = 'Not within 65 years at this savings rate.'
  else when = `About ${formatDuration(years)} to get there.`

  return (
    <Card style={{ margin: '0 0 var(--uf-s5)' }}>
      <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s2)' }}>Try your own numbers</h2>
      <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
        Change the three boxes. Figures are in today&apos;s money.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--uf-s3)', margin: '0 0 var(--uf-s4)' }}>
        <Field plain label="Yearly salary (before tax)" htmlFor="sal-gross">
          <Input id="sal-gross" numeric inputMode="numeric" value={salary} onChange={(e) => setSalary(e.target.value)} />
        </Field>
        <Field plain label="Share you save (%)" htmlFor="sal-rate">
          <Input id="sal-rate" numeric inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field plain label="Invested today" htmlFor="sal-saved">
          <Input id="sal-saved" numeric inputMode="numeric" value={saved} onChange={(e) => setSaved(e.target.value)} />
        </Field>
      </div>
      <div aria-live="polite" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--uf-s3)' }}>
        <Card elevation="flat" style={{ background: 'var(--uf-ground)' }}>
          <Stat label="Estimated take-home" value={formatMoney(Math.round(takeHome / 100) * 100)} />
        </Card>
        <Card elevation="flat" style={{ background: 'var(--uf-ground)' }}>
          <Stat label="FIRE number (4%)" value={formatMoney(Math.round(target / 1000) * 1000)} />
        </Card>
        <Card elevation="flat" style={{ background: 'var(--uf-ground)' }}>
          <Stat label="Years to FIRE" value={years === null || spending <= 0 ? '—' : years === 0 ? 'Now' : String(Math.round(years * 10) / 10)} />
        </Card>
      </div>
      <p className="uf-t-body" style={{ margin: 'var(--uf-s3) 0 0', color: 'var(--uf-ink-2)' }}>{when}</p>
      <p className="uf-t-small" style={{ margin: 'var(--uf-s3) 0 0', color: 'var(--uf-ink-3)' }}>
        Take-home is a US estimate (federal tax and FICA, single filer, no state income tax). Assumes {DEFAULT_RETURN_PCT}% yearly growth after inflation.{' '}
        <Link href="/fire-calculator" style={{ color: 'var(--uf-ink)', fontWeight: 700 }}>Use your own tax, city and spending in the full calculator</Link>.
      </p>
    </Card>
  )
}
