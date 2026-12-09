import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Byline, { Sources } from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { FOUR_PERCENT_RULE_SOURCES, type SourceKey } from '@/lib/sources'
import PlanByLinks from '@/app/components/PlanByLinks'
import { planLinksForSalary } from '@/lib/plan-links'
import { siteUrl } from '@/lib/site'
import { formatDuration, formatMoney } from '@/lib/money'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { SALARY_UPDATED_AT, SAVINGS_RATES, TAX_YEAR, getSalaryPage, salaryPages } from '@/lib/salary-fire'
import SalaryCalculator from './SalaryCalculator'
import PublicSkyBand from '@/app/components/PublicSkyBand'

const SALARY_SOURCES: SourceKey[] = [...FOUR_PERCENT_RULE_SOURCES, 'irsBrackets']

const UPDATED_AT = SALARY_UPDATED_AT

export const dynamicParams = false

export function generateStaticParams() {
  return salaryPages.map((p) => ({ amount: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ amount: string }> }): Promise<Metadata> {
  const page = getSalaryPage((await params).amount)
  if (!page) return {}
  const url = siteUrl(`/fire-calculator/salary/${page.slug}`)
  const ogImage = siteUrl(`/api/og/salary/${page.slug}`)
  const shortDescription = `The FIRE number and years to retire early on a ${page.label} salary, by savings rate.`
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      images: [{ url: ogImage, width: 1200, height: 630, alt: `FIRE number and years to FIRE on a ${page.label} salary` }],
      title: page.title,
      description: shortDescription,
      url,
      siteName: 'UntilFire',
      type: 'website',
    },
    twitter: { images: [ogImage], card: 'summary_large_image', title: page.title, description: shortDescription },
  }
}

const m = (n: number) => formatMoney(Math.round(n / 1000) * 1000)
const m100 = (n: number) => formatMoney(Math.round(n / 100) * 100)
const link = { color: 'var(--uf-ink)', fontWeight: 700, textDecoration: 'underline' } as const
const bodyStyle = { margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 } as const
const th = (align: 'left' | 'right') => ({
  textAlign: align, padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)',
}) as const
const td = { padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' } as const
const card = { background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 'var(--uf-r-card)', padding: 'var(--uf-s5)', margin: '0 0 var(--uf-s5)' } as const

export default async function SalaryFirePage({ params }: { params: Promise<{ amount: string }> }) {
  const page = getSalaryPage((await params).amount)
  if (!page) notFound()
  const { gross, label, takeHome, rows } = page
  const row = (pct: number) => rows.find((r) => r.ratePct === pct)!
  const r20 = row(20)
  const r30 = row(30)
  const r50 = row(50)
  const others = salaryPages.filter((p) => p.gross !== gross)
  const neighbours = others.slice().sort((a, b) => Math.abs(a.gross - gross) - Math.abs(b.gross - gross)).slice(0, 2)
  const pageUrl = siteUrl(`/fire-calculator/salary/${page.slug}`)
  const h1 = `How much do I need to retire early on a ${formatMoney(gross)} salary?`

  const faqs = [
    {
      question: `What is the FIRE number on a ${label} salary?`,
      answer: `It depends on how much of your pay you spend, not on the salary alone. A ${formatMoney(gross)} salary leaves about ${m100(takeHome)} a year after federal tax and FICA. If you save 30% and live on the rest (${m100(r30.spending)}), the 25x rule gives a FIRE number of ${m(r30.target)}. Saving 50% brings it down to ${m(r50.target)}, and saving 10% pushes it up to ${m(row(10).target)}.`,
    },
    {
      question: `How long to retire early on ${label} a year?`,
      answer: `The time depends on the share you save, and on nothing else in this model. Starting from zero and investing at ${DEFAULT_RETURN_PCT}% a year after inflation, saving 20% takes about ${formatDuration(r20.years ?? 0)}, 30% about ${formatDuration(r30.years ?? 0)}, and 50% about ${formatDuration(r50.years ?? 0)}. A higher salary does not shorten the time unless you save a bigger share of it. Real returns will differ.`,
    },
    {
      question: `Can I reach FIRE on ${label} a year?`,
      answer: `Yes, the maths works at any salary if the savings rate is high enough: ${formatMoney(Math.round(r50.saved))} a year at a 50% rate reaches ${m(r50.target)} in about ${formatDuration(r50.years ?? 0)}. The harder part is the rate itself. Where you live, rent and family costs change how much of ${label} is left to save, so check your own spending in the calculator on this page.`,
    },
    {
      question: `How is take-home pay estimated here?`,
      answer: `The ${formatMoney(gross)} salary is converted to take-home pay (${m100(takeHome)}) with ${TAX_YEAR} US federal income tax brackets for a single filer, the standard deduction, and Social Security and Medicare (FICA). It assumes no state income tax, so it is closest to a state like Texas or Florida. It ignores 401(k) contributions, health premiums, local taxes and anything else on your payslip, so use your real take-home in the full calculator.`,
    },
  ]

  return (
    <>
      <section style={{ background: 'var(--uf-ground)', padding: 'var(--uf-s6) var(--uf-s4) var(--uf-s7)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <nav aria-label="Breadcrumb" className="uf-t-small" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-3)' }}>
            <Link href="/calculators" style={{ color: 'inherit' }}>Calculators</Link> / <Link href="/fire-calculator" style={{ color: 'inherit' }}>FIRE calculator</Link> / {label} salary
          </nav>
          <PublicSkyBand
            title={<h1 className="uf-t-h1">{h1}</h1>}
            eyebrow="Your FIRE number if you save 30% of take-home"
            big={m(r30.target)}
            sub={`About ${formatDuration(r30.years ?? 0)} away, starting from zero`}
          />
          <Byline updatedAt={UPDATED_AT} />

          <p className="uf-t-lead" style={{ margin: 'var(--uf-s4) 0 var(--uf-s3)', color: 'var(--uf-ink)' }}>
            On a {formatMoney(gross)} salary, saving 30% of take-home puts your FIRE number at about{' '}
            <strong>{m(r30.target)}</strong> and your retirement date about <strong>{formatDuration(r30.years ?? 0)}</strong> away,
            starting from zero.
          </p>
          <p className="uf-t-lead" style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-2)' }}>
            Take-home on {formatMoney(gross)} is about {m100(takeHome)} a year (US federal tax and FICA, no state income tax).
            Save half of it and the number falls to {m(r50.target)}, about {formatDuration(r50.years ?? 0)} away. These are estimates, not guarantees.
          </p>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>FIRE number and years to retire on {label}</h2>
            <p className="uf-t-body" style={bodyStyle}>
              Whatever you do not save, you spend. The FIRE number is 25 times that yearly spending (the 4% rule), and the years assume you start with nothing and invest at {DEFAULT_RETURN_PCT}% a year after inflation.
            </p>
            <div style={{ overflowX: 'auto', margin: '0 0 var(--uf-s2)' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 0 }}>
                <caption className="uf-t-label" style={{ textAlign: 'left', padding: '0 0 var(--uf-s2)', color: 'var(--uf-ink-2)' }}>
                  By share of take-home saved, from $0
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="uf-t-label" style={th('left')}>Saved</th>
                    <th scope="col" className="uf-t-label" style={th('right')}>Spend / yr</th>
                    <th scope="col" className="uf-t-label" style={th('right')}>FIRE number</th>
                    <th scope="col" className="uf-t-label" style={th('right')}>Years</th>
                  </tr>
                </thead>
                <tbody>
                  {SAVINGS_RATES.map((pct) => {
                    const r = row(pct)
                    return (
                      <tr key={pct}>
                        <th scope="row" className="uf-t-data" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{pct}%</th>
                        <td className="uf-t-data" style={{ ...td, textAlign: 'right' }}>{m100(r.spending)}</td>
                        <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{m(r.target)}</td>
                        <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{formatDuration(r.years ?? 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-3)' }}>
              Today&apos;s money, before tax on withdrawals. The years depend only on the share you save, which is why they match on every salary page; the salary sets the size of the numbers. See the{' '}
              <Link href="/calculators/4-percent-rule" style={link}>4% rule page</Link> and{' '}
              <Link href="/calculators/savings-rate" style={link}>savings rate calculator</Link>.
            </p>
          </article>

          <SalaryCalculator gross={gross} />

          <div style={{ ...card, textAlign: 'center' }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s2)' }}>Find your own date</h2>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
              Add your real take-home, spending, city and savings to see when work could become optional. Free, no login.
            </p>
            <Link
              href="/fire-calculator"
              style={{ display: 'inline-block', background: 'var(--uf-green)', color: 'var(--uf-card)', padding: '14px 28px', borderRadius: 999, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}
            >
              Open the FIRE calculator
            </Link>
          </div>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>FIRE on {label}: common questions</h2>
            {faqs.map(({ question, answer }) => (
              <div key={question}>
                <h3 className="uf-t-h3" style={{ margin: '0 0 var(--uf-s2)' }}>{question}</h3>
                <p className="uf-t-body" style={bodyStyle}>{answer}</p>
              </div>
            ))}
          </article>

          <PlanByLinks groups={planLinksForSalary()} />

          <nav aria-label="Related pages" className="uf-t-body" style={{ color: 'var(--uf-ink-2)', lineHeight: 1.9 }}>
            <strong style={{ color: 'var(--uf-ink)' }}>Nearby salaries:</strong>{' '}
            {neighbours.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ' · '}
                <Link href={`/fire-calculator/salary/${p.slug}`} style={link}>{p.label} salary</Link>
              </span>
            ))}
            <br />
            <strong style={{ color: 'var(--uf-ink)' }}>All salaries:</strong>{' '}
            {others.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ' · '}
                <Link href={`/fire-calculator/salary/${p.slug}`} style={link}>{p.label}</Link>
              </span>
            ))}
            <br />
            <strong style={{ color: 'var(--uf-ink)' }}>Related:</strong>{' '}
            <Link href="/calculators/coast-fire" style={link}>Coast FIRE calculator</Link>
            {' · '}
            <Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link>
            {' · '}
            <Link href="/fire-calculator" style={link}>FIRE calculator</Link>
          </nav>
          <Sources keys={SALARY_SOURCES} />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            '@id': pageUrl,
            url: pageUrl,
            name: h1,
            author: authorSchema(siteUrl()),
            dateModified: UPDATED_AT,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl() },
              { '@type': 'ListItem', position: 2, name: 'FIRE calculator', item: siteUrl('/fire-calculator') },
              { '@type': 'ListItem', position: 3, name: `${label} salary`, item: pageUrl },
            ],
          }),
        }}
      />
    </>
  )
}
