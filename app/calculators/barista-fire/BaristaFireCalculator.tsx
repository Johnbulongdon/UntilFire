'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Stat } from '@/components/ui'
import GrowthSetting from '@/app/components/GrowthSetting'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { formatMoney } from '@/lib/money'
import { baristaNumber, fullFireNumber, yearsToBarista, yearsUntilFull } from '@/lib/barista-fire'
import { yearsToTarget } from '@/lib/fire/strategies/traditional'
import styles from '../EarlyFireCalc.module.css'

const num = (s: string) => {
  const n = parseFloat(s)
  return Number.isFinite(n) ? Math.max(0, n) : 0
}
const yrs = (y: number | null) => (y === null ? '60+ yrs' : y === 0 ? 'Now' : `${y.toFixed(1)} yrs`)

export default function BaristaFireCalculator({ byline }: { byline?: ReactNode }) {
  const [spending, setSpending] = useState('60000')
  const [partTime, setPartTime] = useState('20000')
  const [invested, setInvested] = useState('100000')
  const [saving, setSaving] = useState('30000')
  const [rate, setRate] = useState('4')
  const [returnPct, setReturnPct] = useState<number>(DEFAULT_RETURN_PCT)

  const r = useMemo(() => {
    const input = { spending: num(spending), partTimeIncome: num(partTime), withdrawalRatePct: num(rate) || 4 }
    const realReturn = returnPct / 100
    const target = baristaNumber(input)
    const full = fullFireNumber(input.spending, input.withdrawalRatePct)
    const toBarista = yearsToBarista({ ...input, invested: num(invested), yearlySaving: num(saving), realReturn })
    const toFull = yearsToTarget(num(invested), num(saving), full, realReturn)
    // Part-time years start from the Barista number (or today's balance if it is already past it).
    const partTimeYears = toBarista === null ? null : yearsUntilFull(Math.max(target, num(invested)), input.spending, input.partTimeIncome, input.withdrawalRatePct, realReturn)
    return { target, full, toBarista, toFull, partTimeYears, coversAll: input.partTimeIncome >= input.spending }
  }, [spending, partTime, invested, saving, rate, returnPct])

  // The two paths on one scale: full-time until full FIRE, or full-time until Barista then part time.
  const pathMax = Math.max(r.toFull ?? 0, (r.toBarista ?? 0) + (r.partTimeYears ?? 0), 1)
  const pct = (y: number | null) => `${((y ?? 0) / pathMax) * 100}%`

  return (
    <div className={styles.page} style={{ background: 'var(--uf-surface)', minHeight: '100vh', color: 'var(--uf-ink)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 40px' }}>
        <div style={{ marginBottom: 32 }}>
          <div className="uf-t-label" style={{ color: 'var(--uf-green)', marginBottom: 12 }}>FIRE · Semi-retirement</div>
          <h1 className="uf-t-display" style={{ fontSize: 'clamp(28px, 5vw, 42px)', margin: '0 0 12px', lineHeight: 1.1 }}>
            Barista FIRE Calculator
          </h1>
          <p className="uf-t-lead" style={{ color: 'var(--uf-ink-2)', margin: 0 }}>
            How much you need invested to swap full-time work for a part-time job, how soon you get there, and how long the part-time job has to last.
          </p>
          {byline}
        </div>

        <Card style={{ marginBottom: 'var(--uf-s5)' }}>
          <div className={styles.inputs}>
            <Field plain label="Yearly spending ($)" htmlFor="barista-spending">
              <Input id="barista-spending" numeric type="number" min="0" step="1000" value={spending} onChange={(e) => setSpending(e.target.value)} />
            </Field>
            <Field plain label="Part-time income a year, after tax ($)" htmlFor="barista-parttime">
              <Input id="barista-parttime" numeric type="number" min="0" step="1000" value={partTime} onChange={(e) => setPartTime(e.target.value)} />
            </Field>
            <Field plain label="Invested now ($)" htmlFor="barista-invested">
              <Input id="barista-invested" numeric type="number" min="0" step="1000" value={invested} onChange={(e) => setInvested(e.target.value)} />
            </Field>
            <Field plain label="Saved a year while full time ($)" htmlFor="barista-saving">
              <Input id="barista-saving" numeric type="number" min="0" step="1000" value={saving} onChange={(e) => setSaving(e.target.value)} />
            </Field>
            <Field plain label="Withdrawal rate (%)" htmlFor="barista-rate">
              <Input id="barista-rate" numeric type="number" min="1" max="10" step="0.25" value={rate} onChange={(e) => setRate(e.target.value)} />
            </Field>
          </div>
          <div style={{ marginTop: 'var(--uf-s5)' }}>
            <GrowthSetting value={returnPct} onChange={setReturnPct} />
          </div>
        </Card>

        <Card role="region" aria-labelledby="barista-result" style={{ marginBottom: 'var(--uf-s5)' }}>
          <h2 id="barista-result" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s5)' }}>Your Barista FIRE plan</h2>
          {r.coversAll ? (
            <p className="uf-t-body" style={{ margin: 0, color: 'var(--uf-ink-2)' }}>
              Your part-time income covers all your spending, so the portfolio does not need to pay anything yet. Lower the part-time income to see how much you would need invested.
            </p>
          ) : (
            <>
              <div className={styles.results} aria-live="polite">
                <Stat label="Barista FIRE number" value={formatMoney(Math.round(r.target))} tone="freedom" delta={`vs ${formatMoney(Math.round(r.full))} for full FIRE`} deltaTone="default" />
                <Stat label="Full time until Barista" value={yrs(r.toBarista)} delta={`Full FIRE: ${yrs(r.toFull)}`} deltaTone="default" />
                <Stat label="Then part time for" value={yrs(r.partTimeYears)} delta="until work is optional" deltaTone="default" />
              </div>

              <div
                role="img"
                aria-label={`Full time to full FIRE: ${yrs(r.toFull)}. Barista path: ${yrs(r.toBarista)} full time, then ${yrs(r.partTimeYears)} part time.`}
                style={{ display: 'grid', gap: 'var(--uf-s3)', borderTop: '1px solid var(--uf-border)', paddingTop: 'var(--uf-s4)' }}
              >
                <div aria-hidden className={styles.barRow}>
                  <span className="uf-t-small" style={{ color: 'var(--uf-ink-2)' }}>Full FIRE path</span>
                  <span className={styles.track}><span style={{ width: pct(r.toFull), background: 'var(--uf-chart-1)' }} /></span>
                  <span className="uf-t-data" style={{ fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{yrs(r.toFull)}</span>
                </div>
                <div aria-hidden className={styles.barRow}>
                  <span className="uf-t-small" style={{ color: 'var(--uf-ink-2)' }}>Barista path</span>
                  <span className={styles.track}>
                    <span style={{ width: pct(r.toBarista), background: 'var(--uf-chart-1)' }} />
                    <span style={{ width: pct(r.partTimeYears), background: 'var(--uf-chart-2)' }} />
                  </span>
                  <span className="uf-t-data" style={{ fontSize: 13, textAlign: 'right', fontWeight: 700 }}>
                    {r.toBarista === null || r.partTimeYears === null ? '60+ yrs' : `${(r.toBarista + r.partTimeYears).toFixed(1)} yrs`}
                  </span>
                </div>
                <p aria-hidden className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-3)' }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: 'var(--uf-chart-1)', marginRight: 6 }} />Full-time work
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: 'var(--uf-chart-2)', margin: '0 6px 0 16px' }} />Part-time work, portfolio pays the gap
                </p>
              </div>
            </>
          )}
        </Card>

        <Card role="region" aria-labelledby="barista-next" style={{ marginBottom: 'var(--uf-s4)' }}>
          <h2 id="barista-next" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>See your own freedom date</h2>
          <p className="uf-t-body" style={{ color: 'var(--uf-ink-2)', margin: '0 0 var(--uf-s4)' }}>
            The UntilFire FIRE planner uses your real income, spending and city to show when work becomes optional, with or without a part-time phase.
          </p>
          <Link href="/?source=calculator-barista-fire-result" className={styles.primaryLink}>
            Find my freedom date <span aria-hidden="true">→</span>
          </Link>
          <p className="uf-t-small" style={{ color: 'var(--uf-ink-3)', margin: 'var(--uf-s3) 0 0' }}>Free. No account needed to see your result.</p>
        </Card>
      </div>
    </div>
  )
}
