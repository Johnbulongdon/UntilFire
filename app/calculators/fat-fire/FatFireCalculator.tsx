'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Stat } from '@/components/ui'
import GrowthSetting from '@/app/components/GrowthSetting'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { formatMoney } from '@/lib/money'
import { tierFor, tierTarget, tierTimeline } from '@/lib/fire-tiers'
import { yearsToTarget } from '@/lib/fire/strategies/traditional'
import styles from '../EarlyFireCalc.module.css'

const num = (s: string) => {
  const n = parseFloat(s)
  return Number.isFinite(n) ? Math.max(0, n) : 0
}
const yrs = (y: number | null) => (y === null ? '65+ yrs' : y === 0 ? 'Now' : `${y.toFixed(1)} yrs`)
const short = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 2)}M` : formatMoney(Math.round(n / 1000) * 1000))

export default function FatFireCalculator({ byline }: { byline?: ReactNode }) {
  const [spending, setSpending] = useState('120000')
  const [invested, setInvested] = useState('250000')
  const [saving, setSaving] = useState('40000')
  const [rate, setRate] = useState('4')
  const [returnPct, setReturnPct] = useState<number>(DEFAULT_RETURN_PCT)

  const r = useMemo(() => {
    const wr = num(rate) || 4
    const realReturn = returnPct / 100
    const target = tierTarget(num(spending), wr)
    return {
      tier: tierFor(num(spending)),
      target,
      years: yearsToTarget(num(invested), num(saving), target, realReturn),
      tiers: tierTimeline(num(invested), num(saving), wr, realReturn),
    }
  }, [spending, invested, saving, rate, returnPct])

  const maxYears = Math.max(...r.tiers.map((t) => t.years ?? 65), 1)

  return (
    <div className={styles.page} style={{ background: 'var(--uf-surface)', minHeight: '100vh', color: 'var(--uf-ink)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 40px' }}>
        <div style={{ marginBottom: 32 }}>
          <div className="uf-t-label" style={{ color: 'var(--uf-green)', marginBottom: 12 }}>FIRE · Lifestyle</div>
          <h1 className="uf-t-display" style={{ fontSize: 'clamp(28px, 5vw, 42px)', margin: '0 0 12px', lineHeight: 1.1 }}>
            Fat FIRE Calculator: Lean, Chubby and Fat FIRE
          </h1>
          <p className="uf-t-lead" style={{ color: 'var(--uf-ink-2)', margin: 0 }}>
            Your FIRE number for the life you want, and how many years each lifestyle costs you at your savings.
          </p>
          {byline}
        </div>

        <Card style={{ marginBottom: 'var(--uf-s5)' }}>
          <div className={styles.inputs}>
            <Field plain label="Yearly spending in retirement ($)" htmlFor="fat-spending">
              <Input id="fat-spending" numeric type="number" min="0" step="5000" value={spending} onChange={(e) => setSpending(e.target.value)} />
            </Field>
            <Field plain label="Invested now ($)" htmlFor="fat-invested">
              <Input id="fat-invested" numeric type="number" min="0" step="1000" value={invested} onChange={(e) => setInvested(e.target.value)} />
            </Field>
            <Field plain label="Saved a year ($)" htmlFor="fat-saving">
              <Input id="fat-saving" numeric type="number" min="0" step="1000" value={saving} onChange={(e) => setSaving(e.target.value)} />
            </Field>
            <Field plain label="Withdrawal rate (%)" htmlFor="fat-rate">
              <Input id="fat-rate" numeric type="number" min="1" max="10" step="0.25" value={rate} onChange={(e) => setRate(e.target.value)} />
            </Field>
          </div>
          <div style={{ marginTop: 'var(--uf-s5)' }}>
            <GrowthSetting value={returnPct} onChange={setReturnPct} />
          </div>
        </Card>

        <Card role="region" aria-labelledby="fat-result" style={{ marginBottom: 'var(--uf-s5)' }}>
          <h2 id="fat-result" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s5)' }}>Your FIRE number</h2>
          <div className={styles.results} aria-live="polite">
            <Stat label="Your lifestyle" value={r.tier.name} delta={r.tier.band} deltaTone="default" />
            <Stat label="FIRE number" value={formatMoney(Math.round(r.target))} tone="freedom" delta={`${formatMoney(num(spending))} ÷ ${num(rate) || 4}%`} deltaTone="default" />
            <Stat label="Years of saving" value={yrs(r.years)} delta={`${formatMoney(num(saving))} a year`} deltaTone="default" />
          </div>

          <div style={{ borderTop: '1px solid var(--uf-border)', paddingTop: 'var(--uf-s4)' }}>
            <p className="uf-t-small" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-2)', fontWeight: 600 }}>Years to each lifestyle at your savings</p>
            <div
              role="img"
              aria-label={r.tiers.map((t) => `${t.name}, ${formatMoney(t.spending)} a year: ${short(t.target)}, ${yrs(t.years)}`).join('. ')}
              style={{ display: 'grid', gap: 'var(--uf-s3)' }}
            >
              {r.tiers.map((t) => {
                const mine = t.id === r.tier.id
                return (
                  <div key={t.id} aria-hidden className={styles.barRow}>
                    <span className="uf-t-small" style={{ color: mine ? 'var(--uf-ink)' : 'var(--uf-ink-2)', fontWeight: mine ? 700 : 400 }}>
                      {t.name}<br /><span style={{ color: 'var(--uf-ink-3)', fontWeight: 400 }}>{short(t.target)}</span>
                    </span>
                    <span className={styles.track}>
                      <span style={{ width: `${((t.years ?? 65) / maxYears) * 100}%`, background: mine ? 'var(--uf-chart-1)' : 'var(--uf-chart-2)' }} />
                    </span>
                    <span className="uf-t-data" style={{ fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{yrs(t.years)}</span>
                  </div>
                )
              })}
            </div>
            <p className="uf-t-small" style={{ margin: 'var(--uf-s3) 0 0', color: 'var(--uf-ink-3)' }}>
              Each lifestyle at one typical spending level: {r.tiers.map((t) => `${t.name.replace(' FIRE', '')} ${short(t.spending)}`).join(', ')} a year.
            </p>
          </div>
        </Card>

        <Card role="region" aria-labelledby="fat-next" style={{ marginBottom: 'var(--uf-s4)' }}>
          <h2 id="fat-next" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>See your own freedom date</h2>
          <p className="uf-t-body" style={{ color: 'var(--uf-ink-2)', margin: '0 0 var(--uf-s4)' }}>
            The UntilFire FIRE planner uses your real income, spending and city, so you can see what your chosen lifestyle costs where you want to live.
          </p>
          <Link href="/?source=calculator-fat-fire-result" className={styles.primaryLink}>
            Find my freedom date <span aria-hidden="true">→</span>
          </Link>
          <p className="uf-t-small" style={{ color: 'var(--uf-ink-3)', margin: 'var(--uf-s3) 0 0' }}>Free. No account needed to see your result.</p>
        </Card>
      </div>
    </div>
  )
}
