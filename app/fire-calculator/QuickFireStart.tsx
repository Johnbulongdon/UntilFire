'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Card, Field, Input } from '@/components/ui'
import { calcFIRE } from '@/lib/fire'
import { fireNumber } from '@/lib/fire-number'
import { formatMoney } from '@/lib/money'

const num = (raw: string) => (raw.trim() === '' ? 0 : Number(raw) || 0)

/**
 * The start of the calculator, first on /fire-calculator: three numbers in,
 * the FIRE number and the years to it out. It uses the same helpers as the
 * full flow (lib/fire-number.ts, lib/fire) and changes no maths; the full
 * freedom date, with city, tax and assumptions, continues on the homepage.
 */
export default function QuickFireStart({ initial }: { initial: { spending: number; saved: number; monthly: number } }) {
  const [spendingRaw, setSpendingRaw] = useState(String(initial.spending))
  const [savedRaw, setSavedRaw] = useState(String(initial.saved))
  const [monthlyRaw, setMonthlyRaw] = useState(String(initial.monthly))

  const spending = num(spendingRaw)
  const saved = num(savedRaw)
  const monthly = num(monthlyRaw)

  const result = useMemo(() => {
    const target = fireNumber({ annualSpending: spending, withdrawalRatePct: 4 }).fireNumber
    const years = spending > 0 ? calcFIRE(monthly, spending, undefined, saved).years : null
    return { target, years }
  }, [spending, saved, monthly])

  const yearsLabel = spending <= 0
    ? 'Enter your yearly spending'
    : result.target <= saved
      ? 'You are already there'
      : result.years === null
        ? 'Over 65 years at this pace'
        : `About ${Math.max(1, Math.round(result.years))} ${Math.round(result.years) === 1 ? 'year' : 'years'}`

  return (
    <div className="uf-calc ph-no-capture" style={{ marginBottom: 'var(--uf-s6)' }}>
      <div className="uf-calc-inputs">
        <Card style={{ display: 'grid', gap: 'var(--uf-s4)' }}>
          <Field label="Yearly spending once work is optional (USD)" htmlFor="qf-spending">
            <Input id="qf-spending" numeric type="number" inputMode="decimal" min={0} step={1000} value={spendingRaw} onChange={(e) => setSpendingRaw(e.target.value)} />
          </Field>
          <Field label="Invested today (USD)" htmlFor="qf-saved">
            <Input id="qf-saved" numeric type="number" inputMode="decimal" min={0} step={1000} value={savedRaw} onChange={(e) => setSavedRaw(e.target.value)} />
          </Field>
          <Field label="Added each month (USD)" htmlFor="qf-monthly">
            <Input id="qf-monthly" numeric type="number" inputMode="decimal" min={0} step={100} value={monthlyRaw} onChange={(e) => setMonthlyRaw(e.target.value)} />
          </Field>
        </Card>
      </div>
      <div className="uf-calc-results" style={{ background: 'var(--uf-surface)' }}>
        <Card>
          <div className="uf-t-label" style={{ color: 'var(--uf-ink-2)' }}>Your FIRE number · today&apos;s dollars</div>
          <div className="uf-t-data" aria-live="polite" style={{ fontSize: 40, fontWeight: 700, margin: 'var(--uf-s1) 0 var(--uf-s3)' }}>
            {formatMoney(result.target)}
          </div>
          <div className="uf-t-label" style={{ color: 'var(--uf-ink-2)' }}>Time to get there</div>
          <div className="uf-t-h2" aria-live="polite" style={{ margin: 'var(--uf-s1) 0 var(--uf-s4)' }}>{yearsLabel}</div>
          <p className="uf-t-small" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
            25 × yearly spending (the 4% rule), with 7% yearly growth after inflation. An estimate, not advice.
          </p>
          <Link
            href="/?source=fire-calculator"
            style={{ display: 'inline-block', textDecoration: 'none', background: 'var(--uf-green)', color: 'var(--uf-card)', padding: '12px 22px', borderRadius: 999, fontWeight: 700, fontSize: 14 }}
          >
            See my full freedom date →
          </Link>
        </Card>
      </div>
    </div>
  )
}
