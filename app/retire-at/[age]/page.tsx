import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import PublicSkyBand from '@/app/components/PublicSkyBand'
import Byline, { Sources } from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { FOUR_PERCENT_RULE_SOURCES, type SourceKey } from '@/lib/sources'

const RETIRE_AT_SOURCES: SourceKey[] = [...FOUR_PERCENT_RULE_SOURCES, 'ssaClaimingAge', 'irsEarlyWithdrawal']

const UPDATED_AT = RETIRE_AT_UPDATED_AT
import PlanByLinks from '@/app/components/PlanByLinks'
import { planLinksForRetireAt } from '@/lib/plan-links'
import { siteUrl } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import {
  EARLY_RATE, LAST_AGE, RETIRE_AT_UPDATED_AT, SAVED_EXAMPLES, SPENDING_EXAMPLES, STANDARD_RATE,
  getRetireAtPage, monthlySavingToReach, numberNeeded, retireAtPages, roundMonthly, roundNeeded,
} from '@/lib/retire-at'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import RetireAtCalculator from './RetireAtCalculator'

export const dynamicParams = false

export function generateStaticParams() {
  return retireAtPages.map((p) => ({ age: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ age: string }> }): Promise<Metadata> {
  const page = getRetireAtPage((await params).age)
  if (!page) return {}
  const url = siteUrl(`/retire-at/${page.slug}`)
  const ogImage = siteUrl(`/api/og/retire-at/${page.slug}`)
  const shortDescription = `A plain estimate of the money needed to retire at ${page.age}, and the monthly saving to get there.`
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      images: [{ url: ogImage, width: 1200, height: 630, alt: `How much you need to retire at ${page.age}` }],
      title: page.title,
      description: shortDescription,
      url,
      siteName: 'UntilFire',
      type: 'website',
    },
    twitter: { images: [ogImage], card: 'summary_large_image', title: page.title, description: shortDescription },
  }
}

const m = (n: number) => formatMoney(roundNeeded(n))
const link = { color: 'var(--uf-ink)', fontWeight: 700, textDecoration: 'underline' } as const
const bodyStyle = { margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 } as const
const th = (align: 'left' | 'right') => ({
  textAlign: align, padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)',
}) as const
const td = { padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' } as const

export default async function RetireAtPage({ params }: { params: Promise<{ age: string }> }) {
  const page = getRetireAtPage((await params).age)
  if (!page) notFound()
  const { age, startAge, retirementYears } = page

  const low = SPENDING_EXAMPLES[0]
  const mid = SPENDING_EXAMPLES[1]
  const high = SPENDING_EXAMPLES[2]
  const years = age - startAge
  const monthlyAt = (spend: number, saved: number, rate = STANDARD_RATE) =>
    roundMonthly(monthlySavingToReach(numberNeeded(spend, rate), saved, years))
  const otherAges = retireAtPages.filter((p) => p.age !== age)

  const faqs = [
    {
      question: `How much do I need to retire at ${age}?`,
      answer: `A common rule of thumb is 25 times your yearly spending, which is a 4% first-year withdrawal. At ${formatMoney(mid)} a year that is ${m(numberNeeded(mid, STANDARD_RATE))}. Retiring at ${age} means the money may need to last about ${retirementYears} years, so some people plan on ${EARLY_RATE}%, which is ${m(numberNeeded(mid, EARLY_RATE))}. It is an estimate, not a promise.`,
    },
    {
      question: `Is the 4% rule safe if I retire at ${age}?`,
      answer: `The 4% rule comes from William Bengen's 1994 study, which found that withdrawing 4% in the first year, then adjusting for inflation, lasted at least 30 years from every starting year he tested since 1926. At ${age} your money may need to last ${retirementYears} years or more, so a lower rate such as ${EARLY_RATE}% leaves more room. Nothing is guaranteed: markets, inflation and your spending will all differ from any example.`,
    },
    {
      question: `How much should I save each month to retire at ${age}?`,
      answer: `It depends on your spending, what you have saved and how many years you have. Starting at ${startAge} with nothing saved, reaching ${m(numberNeeded(mid, STANDARD_RATE))} by ${age} takes about ${formatMoney(monthlyAt(mid, 0))} a month at ${DEFAULT_RETURN_PCT}% yearly growth after inflation. With ${formatMoney(50_000)} saved it is about ${formatMoney(monthlyAt(mid, 50_000))}. Use the calculator on this page with your own numbers.`,
    },
    {
      question: `What about health insurance and Social Security if I retire at ${age}?`,
      answer: `These numbers cover spending only. Retiring at ${age} is before Medicare (65) and before most Social Security claiming ages (benefits can start at 62, permanently reduced, and full retirement age is 67 for anyone born in 1960 or later), so you may need to pay for health insurance yourself and fund the years before benefits start. Include those costs in your yearly spending. Withdrawals from most retirement accounts before age 59½ can also carry an extra 10% federal tax unless an exception applies.`,
    },
  ]

  const pageUrl = siteUrl(`/retire-at/${page.slug}`)
  const cell = { ...td } as const

  return (
    <>
      <section style={{ background: 'var(--uf-ground)', padding: 'var(--uf-s6) var(--uf-s4) var(--uf-s7)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <nav aria-label="Breadcrumb" className="uf-t-small" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-3)' }}>
            <Link href="/calculators" style={{ color: 'inherit' }}>Calculators</Link> / Retire at {age}
          </nav>
          <PublicSkyBand
            title={<h1 className="uf-t-h1">How much do I need to retire at {age}?</h1>}
            eyebrow={`At ${formatMoney(mid)} a year of spending (4% rule)`}
            big={m(numberNeeded(mid, STANDARD_RATE))}
            sub={`${m(numberNeeded(mid, EARLY_RATE))} at the more careful ${EARLY_RATE}%`}
          />
          <Byline updatedAt={UPDATED_AT} />

          <p className="uf-t-lead" style={{ margin: 'var(--uf-s4) 0 var(--uf-s3)', color: 'var(--uf-ink)' }}>
            If you spend {formatMoney(mid)} a year, the usual 4% rule points to about{' '}
            <strong>{m(numberNeeded(mid, STANDARD_RATE))}</strong> invested. For {formatMoney(low)} a year it is{' '}
            {m(numberNeeded(low, STANDARD_RATE))}, and for {formatMoney(high)} it is {m(numberNeeded(high, STANDARD_RATE))}.
          </p>
          <p className="uf-t-lead" style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-2)' }}>
            Retiring at {age} means the money may need to last about {retirementYears} years, to age {LAST_AGE}.
            That is longer than the 30 years the 4% rule was tested on, so many early retirees plan on {EARLY_RATE}%.
            At {formatMoney(mid)} a year that is {m(numberNeeded(mid, EARLY_RATE))}. These are estimates, not guarantees.
          </p>

          <article style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 'var(--uf-r-card)', padding: 'var(--uf-s5)', margin: '0 0 var(--uf-s5)' }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>What you need at {age}</h2>
            <p className="uf-t-body" style={bodyStyle}>
              Yearly spending multiplied by 25 gives the 4% number. Dividing by 0.035 gives the more careful 3.5% number.
            </p>
            <div style={{ overflowX: 'auto', margin: '0 0 var(--uf-s2)' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 300 }}>
                <caption className="uf-t-label" style={{ textAlign: 'left', padding: '0 0 var(--uf-s2)', color: 'var(--uf-ink-2)' }}>
                  Money needed by yearly spending
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="uf-t-label" style={th('left')}>Yearly spending</th>
                    <th scope="col" className="uf-t-label" style={th('right')}>At {STANDARD_RATE}%</th>
                    <th scope="col" className="uf-t-label" style={th('right')}>At {EARLY_RATE}%</th>
                  </tr>
                </thead>
                <tbody>
                  {SPENDING_EXAMPLES.map((spend) => (
                    <tr key={spend}>
                      <th scope="row" className="uf-t-data" style={{ ...cell, textAlign: 'left', fontWeight: 400 }}>{formatMoney(spend)}</th>
                      <td className="uf-t-data" style={{ ...cell, textAlign: 'right', fontWeight: 700 }}>{m(numberNeeded(spend, STANDARD_RATE))}</td>
                      <td className="uf-t-data" style={{ ...cell, textAlign: 'right', fontWeight: 700 }}>{m(numberNeeded(spend, EARLY_RATE))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-3)' }}>
              Today&apos;s money, before tax on withdrawals. Learn more on the{' '}
              <Link href="/calculators/4-percent-rule" style={link}>4% rule page</Link>.
            </p>
          </article>

          <article style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 'var(--uf-r-card)', padding: 'var(--uf-s5)', margin: '0 0 var(--uf-s5)' }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s3)' }}>Can you get there?</h2>
            <p className="uf-t-body" style={bodyStyle}>
              Say you start at {startAge}, with {years} years to go. This is the monthly saving needed to reach the 4% number by {age},
              with growth of {DEFAULT_RETURN_PCT}% a year after inflation (the S&amp;P 500&apos;s average since 1928). Real returns will differ.
            </p>
            <div style={{ overflowX: 'auto', margin: '0 0 var(--uf-s2)' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 300 }}>
                <caption className="uf-t-label" style={{ textAlign: 'left', padding: '0 0 var(--uf-s2)', color: 'var(--uf-ink-2)' }}>
                  Monthly saving from age {startAge}
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="uf-t-label" style={th('left')}>Yearly spending</th>
                    {SAVED_EXAMPLES.map((saved) => (
                      <th key={saved} scope="col" className="uf-t-label" style={th('right')}>
                        {saved === 0 ? 'From $0' : `With ${formatMoney(saved)}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SPENDING_EXAMPLES.map((spend) => (
                    <tr key={spend}>
                      <th scope="row" className="uf-t-data" style={{ ...cell, textAlign: 'left', fontWeight: 400 }}>{formatMoney(spend)}</th>
                      {SAVED_EXAMPLES.map((saved) => (
                        <td key={saved} className="uf-t-data" style={{ ...cell, textAlign: 'right', fontWeight: 700 }}>
                          {formatMoney(monthlyAt(spend, saved))}/mo
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-3)' }}>
              For the {EARLY_RATE}% number at {formatMoney(mid)} a year, from $0: about {formatMoney(monthlyAt(mid, 0, EARLY_RATE))} a month.
              Saving more or starting earlier lowers the monthly figure; see how in the{' '}
              <Link href="/calculators/coast-fire" style={link}>Coast FIRE calculator</Link>.
            </p>
          </article>

          <RetireAtCalculator retireAge={age} />

          <div style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 'var(--uf-r-card)', padding: 'var(--uf-s5)', margin: '0 0 var(--uf-s5)', textAlign: 'center' }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s2)' }}>Find your own date</h2>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
              Add your income, spending and savings to see when work could become optional. Free, no login.
            </p>
            <Link
              href="/"
              style={{ display: 'inline-block', background: 'var(--uf-green)', color: 'var(--uf-card)', padding: '14px 28px', borderRadius: 999, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}
            >
              Open the free calculator
            </Link>
          </div>

          <article style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 'var(--uf-r-card)', padding: 'var(--uf-s5)', margin: '0 0 var(--uf-s5)' }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>Retire at {age}: common questions</h2>
            {faqs.map(({ question, answer }) => (
              <div key={question}>
                <h3 className="uf-t-h3" style={{ margin: '0 0 var(--uf-s2)' }}>{question}</h3>
                <p className="uf-t-body" style={bodyStyle}>{answer}</p>
              </div>
            ))}
          </article>

          <PlanByLinks groups={planLinksForRetireAt()} />

          <nav aria-label="Related pages" className="uf-t-body" style={{ color: 'var(--uf-ink-2)', lineHeight: 1.9 }}>
            <strong style={{ color: 'var(--uf-ink)' }}>Other ages:</strong>{' '}
            {otherAges.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ' · '}
                <Link href={`/retire-at/${p.slug}`} style={link}>Retire at {p.age}</Link>
              </span>
            ))}
            <br />
            <strong style={{ color: 'var(--uf-ink)' }}>Related:</strong>{' '}
            <Link href="/calculators/coast-fire" style={link}>Coast FIRE calculator</Link>
            {' · '}
            <Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link>
            {' · '}
            <Link href="/fire-calculator" style={link}>FIRE calculator</Link>
            <br />
            {/* Retiring before 59½ means reaching retirement accounts early. */}
            <strong style={{ color: 'var(--uf-ink)' }}>Reaching your money before 59½:</strong>{' '}
            <Link href="/calculators/roth-conversion-ladder" style={link}>Roth conversion ladder calculator</Link>
            {' · '}
            <Link href="/calculators/72t" style={link}>72(t) SEPP calculator</Link>
          </nav>
          <Sources keys={RETIRE_AT_SOURCES} />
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
            name: `How much do I need to retire at ${age}?`,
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
              { '@type': 'ListItem', position: 2, name: 'Calculators', item: siteUrl('/calculators') },
              { '@type': 'ListItem', position: 3, name: `Retire at ${age}`, item: pageUrl },
            ],
          }),
        }}
      />
    </>
  )
}
