'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Card, Field, Input } from '@/components/ui'
import { calcFIRE, REAL_RETURN } from '@/lib/fire'
import { fireNumber } from '@/lib/fire-number'
import { formatMoney } from '@/lib/money'
import PublicSkyBand from '@/app/components/PublicSkyBand'

const num = (raw: string) => (raw.trim() === '' ? 0 : Number(raw) || 0)

/**
 * The start of the calculator, first on /fire-calculator: three numbers in,
 * the FIRE number and the years to it out. It uses the same helpers as the
 * full flow (lib/fire-number.ts, lib/fire) and changes no maths; the full
 * freedom date, with city, tax and assumptions, continues on the homepage.
 */
export default function QuickFireStart({ initial, title, intro }: { initial: { spending: number; saved: number; monthly: number }; title: React.ReactNode; intro?: React.ReactNode }) {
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
    <>
    <PublicSkyBand
      title={title}
      lead="Free, no login: enter your spending and savings to see your FIRE number and how many years away it is."
      eyebrow="Your FIRE number, in today's dollars"
      big={formatMoney(result.target)}
      sub={yearsLabel}
    />
    {intro}
    <div className="uf-calc ph-no-capture" style={{ marginBottom: 'var(--uf-s6)' }}>
      <div className="uf-calc-inputs">
        <Card style={{ display: 'grid', gap: 'var(--uf-s4)' }}>
          <Field plain label="Yearly spending" htmlFor="qf-spending">
            <Input id="qf-spending" numeric type="number" inputMode="decimal" min={0} step={1000} value={spendingRaw} onChange={(e) => setSpendingRaw(e.target.value)} />
          </Field>
          <Field plain label="Invested today" htmlFor="qf-saved">
            <Input id="qf-saved" numeric type="number" inputMode="decimal" min={0} step={1000} value={savedRaw} onChange={(e) => setSavedRaw(e.target.value)} />
          </Field>
          <Field plain label="Added each month" htmlFor="qf-monthly">
            <Input id="qf-monthly" numeric type="number" inputMode="decimal" min={0} step={100} value={monthlyRaw} onChange={(e) => setMonthlyRaw(e.target.value)} />
          </Field>
        </Card>
      </div>
      <div className="uf-calc-results" style={{ background: 'var(--uf-surface)' }}>
        <Card>
          <p className="uf-t-small" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
            25 × yearly spending (the 4% rule), with {+(REAL_RETURN * 100).toFixed(1)}% yearly growth after inflation. An estimate, not advice.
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
    </>
  )
}
