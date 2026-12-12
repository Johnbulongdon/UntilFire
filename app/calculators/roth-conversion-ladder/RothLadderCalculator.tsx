'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Select, Stat } from '@/components/ui'
import { formatMoney } from '@/lib/money'
import { PENALTY_FREE_AGE, bridgeNeeded, federalTax, ladderSchedule, taxFreeConversion, twelvePercentCeiling, type FilingStatus } from '@/lib/roth-ladder'
import styles from '../EarlyFireCalc.module.css'

const num = (s: string) => {
  const n = parseFloat(s)
  return Number.isFinite(n) ? Math.max(0, n) : 0
}
const money = (n: number) => formatMoney(Math.round(n))

export default function RothLadderCalculator({ byline }: { byline?: ReactNode }) {
  const [retireAge, setRetireAge] = useState('45')
  const [spending, setSpending] = useState('40000')
  const [status, setStatus] = useState<FilingStatus>('joint')

  const r = useMemo(() => {
    const age = Math.min(Math.max(Math.round(num(retireAge)) || 45, 30), 59)
    const spend = num(spending)
    const tax = federalTax(spend, status)
    // Show the years up to 59½ (at least six), after which any account is penalty-free.
    const rows = Math.min(Math.max(PENALTY_FREE_AGE - age + 1, 6), 16)
    return {
      age,
      spend,
      tax,
      effective: spend > 0 ? tax / spend : 0,
      bridge: bridgeNeeded(spend, status, age),
      schedule: ladderSchedule(age, spend, status, rows),
      taxFree: taxFreeConversion(status),
      ceiling12: twelvePercentCeiling(status),
    }
  }, [retireAge, spending, status])

  return (
    <div className={styles.page} style={{ background: 'var(--uf-surface)', minHeight: '100vh', color: 'var(--uf-ink)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 40px' }}>
        <div style={{ marginBottom: 32 }}>
          <div className="uf-t-label" style={{ color: 'var(--uf-green)', marginBottom: 12 }}>FIRE · Early access</div>
          <h1 className="uf-t-display" style={{ fontSize: 'clamp(28px, 5vw, 42px)', margin: '0 0 12px', lineHeight: 1.1 }}>
            Roth Conversion Ladder Calculator
          </h1>
          <p className="uf-t-lead" style={{ color: 'var(--uf-ink-2)', margin: 0 }}>
            Your ladder year by year: what to convert, the federal tax on each rung, and how much money you need to bridge the first five years.
          </p>
          {byline}
        </div>

        <Card style={{ marginBottom: 'var(--uf-s5)' }}>
          <div className={styles.inputs}>
            <Field plain label="Age you stop work" htmlFor="roth-age">
              <Input id="roth-age" numeric type="number" min="30" max="59" step="1" value={retireAge} onChange={(e) => setRetireAge(e.target.value)} />
            </Field>
            <Field plain label="Yearly spending from the ladder ($)" htmlFor="roth-spend">
              <Input id="roth-spend" numeric type="number" min="0" step="1000" value={spending} onChange={(e) => setSpending(e.target.value)} />
            </Field>
            <Field plain label="Filing status" htmlFor="roth-status">
              <Select id="roth-status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)}>
                <option value="joint">Married filing jointly</option>
                <option value="single">Single</option>
              </Select>
            </Field>
          </div>
        </Card>

        <Card role="region" aria-labelledby="roth-result" style={{ marginBottom: 'var(--uf-s5)' }}>
          <h2 id="roth-result" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s5)' }}>Your Roth ladder</h2>
          <div className={styles.results} aria-live="polite">
            <Stat label="Convert each year" value={money(r.spend)} delta={`From age ${r.age}`} deltaTone="default" />
            <Stat label="Federal tax per rung" value={money(r.tax)} delta={`${(r.effective * 100).toFixed(1)}% of the conversion`} deltaTone="default" />
            <Stat label="Bridge money needed" value={money(r.bridge)} tone="freedom" delta="Spending plus conversion tax" deltaTone="default" />
          </div>

          <div style={{ borderTop: '1px solid var(--uf-border)', paddingTop: 'var(--uf-s4)', overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 360 }}>
              <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: '8px 0 0', color: 'var(--uf-ink-3)' }}>
                Each rung waits five tax years. Conversions stop once a rung would only be needed after 59½, when the penalty no longer applies.
              </caption>
              <thead>
                <tr>
                  {['Age', 'Convert', 'Federal tax', 'Spending comes from'].map((h, i) => (
                    <th key={h} scope="col" className="uf-t-label" style={{ textAlign: i === 0 || i === 3 ? 'left' : 'right', padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.schedule.map((y) => (
                  <tr key={y.year}>
                    <th scope="row" className="uf-t-data" style={{ textAlign: 'left', fontWeight: 400, padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' }}>{y.age}</th>
                    <td className="uf-t-data" style={{ textAlign: 'right', padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' }}>{money(y.converted)}</td>
                    <td className="uf-t-data" style={{ textAlign: 'right', padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' }}>{money(y.tax)}</td>
                    <td className="uf-t-small" style={{ padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: y.source === 'bridge' ? 'var(--uf-ink-2)' : 'var(--uf-ink)', fontWeight: y.source === 'ladder' ? 700 : 400 }}>
                      {y.source === 'ladder' ? `Rung converted at ${y.age - 5}` : y.source === 'bridge' ? 'Bridge money' : 'Any account (past 59½)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="uf-t-body" style={{ margin: 'var(--uf-s4) 0 0', color: 'var(--uf-ink-2)' }}>
            With no other income, you can convert up to <strong>{money(r.taxFree)}</strong> a year with no federal tax, and up to <strong>{money(r.ceiling12)}</strong> while staying in the 12% bracket (2026 figures).
          </p>
        </Card>

        <Card role="region" aria-labelledby="roth-next" style={{ marginBottom: 'var(--uf-s4)' }}>
          <h2 id="roth-next" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>Plan the whole early retirement</h2>
          <p className="uf-t-body" style={{ color: 'var(--uf-ink-2)', margin: '0 0 var(--uf-s4)' }}>
            The UntilFire FIRE planner shows when work becomes optional, from your real income, spending and accounts.
          </p>
          <Link href="/?source=calculator-roth-ladder-result" className={styles.primaryLink}>
            Find my freedom date <span aria-hidden="true">→</span>
          </Link>
          <p className="uf-t-small" style={{ color: 'var(--uf-ink-3)', margin: 'var(--uf-s3) 0 0' }}>Free. No account needed to see your result.</p>
        </Card>
      </div>
    </div>
  )
}
