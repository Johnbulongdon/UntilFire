'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Card, Field, Input, Stat } from '@/components/ui'
import { formatMoney } from '@/lib/money'
import { SEPP_MAX_AGE, SEPP_MIN_AGE, SEPP_RATE_FLOOR_PCT, amortizationPayment, balanceForPayment, lifeExpectancy, rmdPayment, yearsLocked } from '@/lib/sepp-72t'
import styles from '../EarlyFireCalc.module.css'

const num = (s: string) => {
  const n = parseFloat(s)
  return Number.isFinite(n) ? Math.max(0, n) : 0
}
const money = (n: number) => formatMoney(Math.round(n))

export default function SeppCalculator({ byline }: { byline?: ReactNode }) {
  const [balance, setBalance] = useState('500000')
  const [age, setAge] = useState('50')
  const [rate, setRate] = useState(String(SEPP_RATE_FLOOR_PCT))
  const [want, setWant] = useState('40000')

  const r = useMemo(() => {
    const a = Math.min(Math.max(Math.round(num(age)) || 50, SEPP_MIN_AGE), SEPP_MAX_AGE)
    const b = num(balance)
    const ratePct = num(rate)
    const locked = yearsLocked(a)
    return {
      age: a,
      ageClamped: a !== Math.round(num(age)),
      lifeExp: lifeExpectancy(a),
      amort: amortizationPayment(b, a, ratePct),
      rmd: rmdPayment(b, a),
      locked,
      endAge: a + locked,
      needed: balanceForPayment(num(want), a, ratePct),
      want: num(want),
    }
  }, [balance, age, rate, want])

  const max = Math.max(r.amort, r.rmd, 1)

  return (
    <div className={styles.page} style={{ background: 'var(--uf-surface)', minHeight: '100vh', color: 'var(--uf-ink)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 40px' }}>
        <div style={{ marginBottom: 32 }}>
          <div className="uf-t-label" style={{ color: 'var(--uf-green)', marginBottom: 12 }}>FIRE · Early access</div>
          <h1 className="uf-t-display" style={{ fontSize: 'clamp(28px, 5vw, 42px)', margin: '0 0 12px', lineHeight: 1.1 }}>
            72(t) Calculator: SEPP Payments Before 59½
          </h1>
          <p className="uf-t-lead" style={{ color: 'var(--uf-ink-2)', margin: 0 }}>
            How much you can take from an IRA each year with no 10% early withdrawal penalty, using the IRS&apos;s substantially equal periodic payments rules, and how long you are locked in.
          </p>
          {byline}
        </div>

        <Card style={{ marginBottom: 'var(--uf-s5)' }}>
          <div className={styles.inputs}>
            <Field plain label="IRA balance ($)" htmlFor="sepp-balance">
              <Input id="sepp-balance" numeric type="number" min="0" step="1000" value={balance} onChange={(e) => setBalance(e.target.value)} />
            </Field>
            <Field plain label={`Age at first payment (${SEPP_MIN_AGE} to ${SEPP_MAX_AGE})`} htmlFor="sepp-age" hint={r.ageClamped ? `Using ${r.age}.` : undefined}>
              <Input id="sepp-age" numeric type="number" min={SEPP_MIN_AGE} max={SEPP_MAX_AGE} step="1" value={age} onChange={(e) => setAge(e.target.value)} />
            </Field>
            <Field plain label="Interest rate (%)" htmlFor="sepp-rate" hint={`Up to the greater of ${SEPP_RATE_FLOOR_PCT}% or 120% of the federal mid-term rate.`}>
              <Input id="sepp-rate" numeric type="number" min="0" max="10" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
            </Field>
            <Field plain label="Yearly income you want ($)" htmlFor="sepp-want">
              <Input id="sepp-want" numeric type="number" min="0" step="1000" value={want} onChange={(e) => setWant(e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card role="region" aria-labelledby="sepp-result" style={{ marginBottom: 'var(--uf-s5)' }}>
          <h2 id="sepp-result" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s5)' }}>Your 72(t) payments</h2>
          <div className={styles.results} aria-live="polite">
            <Stat label="Fixed amortization" value={`${money(r.amort)}/yr`} tone="freedom" delta={`${money(r.amort / 12)} a month, fixed`} deltaTone="default" />
            <Stat label="RMD method, year one" value={`${money(r.rmd)}/yr`} delta="Recalculated each year" deltaTone="default" />
            <Stat label="Locked in until" value={`Age ${Number.isInteger(r.endAge) ? r.endAge : r.endAge.toFixed(1)}`} delta={`${r.locked} years of payments`} deltaTone="default" />
          </div>

          <div
            role="img"
            aria-label={`Fixed amortization ${money(r.amort)} a year; RMD method ${money(r.rmd)} in year one.`}
            style={{ display: 'grid', gap: 'var(--uf-s3)', borderTop: '1px solid var(--uf-border)', paddingTop: 'var(--uf-s4)' }}
          >
            {[
              { label: 'Amortization', value: r.amort, color: 'var(--uf-chart-1)' },
              { label: 'RMD method', value: r.rmd, color: 'var(--uf-chart-2)' },
            ].map((bar) => (
              <div key={bar.label} aria-hidden className={styles.barRow}>
                <span className="uf-t-small" style={{ color: 'var(--uf-ink-2)' }}>{bar.label}</span>
                <span className={styles.track}><span style={{ width: `${(bar.value / max) * 100}%`, background: bar.color }} /></span>
                <span className="uf-t-data" style={{ fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{money(bar.value)}</span>
              </div>
            ))}
          </div>

          <p className="uf-t-body" style={{ margin: 'var(--uf-s4) 0 0', color: 'var(--uf-ink-2)' }}>
            To take <strong>{money(r.want)}</strong> a year by amortization from age {r.age}, the IRA you split off needs about <strong>{money(r.needed)}</strong>.
            Life expectancy used: {r.lifeExp} years (IRS Single Life Table).
          </p>
        </Card>

        <Card role="region" aria-labelledby="sepp-next" style={{ marginBottom: 'var(--uf-s4)' }}>
          <h2 id="sepp-next" className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>Plan the whole early retirement</h2>
          <p className="uf-t-body" style={{ color: 'var(--uf-ink-2)', margin: '0 0 var(--uf-s4)' }}>
            The UntilFire FIRE planner shows when work becomes optional, from your real income, spending and accounts.
          </p>
          <Link href="/?source=calculator-72t-result" className={styles.primaryLink}>
            Find my freedom date <span aria-hidden="true">→</span>
          </Link>
          <p className="uf-t-small" style={{ color: 'var(--uf-ink-3)', margin: 'var(--uf-s3) 0 0' }}>Free. No account needed to see your result.</p>
        </Card>
      </div>
    </div>
  )
}
