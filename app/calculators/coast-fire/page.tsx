import { Metadata } from 'next'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import Link from 'next/link'
import CoastFireCalculator from './CoastFireCalculator'
import Byline, { Sources } from '@/app/components/Byline'
import { FOUR_PERCENT_RULE_SOURCES } from '@/lib/sources'
import { authorSchema } from '@/lib/author'
import { SITE_URL as SEO_SITE_URL } from '@/lib/site'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-12'
import { DEFAULT_OG_IMAGE } from '@/lib/site'
import { coastNumberAt, coastTarget } from '@/lib/coast-fire'
import { formatMoney } from '@/lib/money'

/**
 * The page's examples use the calculator's own default return (the S&P 500
 * since 1928 after inflation), so the numbers here are the ones a reader gets
 * by typing the same inputs into the calculator above. They used a typed 7%
 * while the calculator opened on 6.9%, and the two disagreed.
 */
const R = DEFAULT_RETURN_PCT / 100
const pct = (r: number) => `${Math.round(r * 1000) / 10}%`

/**
 * The Social Security example, from the same maths as the calculator: the
 * worked example below (35, $50,000 a year, 4%) plus a benefit from 67.
 * Computed rather than typed in, so the text cannot drift from the model.
 */
const SS = { age: 35, spend: 50_000, wr: 0.04, r: R, benefit: 24_000, benefitAge: 67 }
const k = (n: number) => formatMoney(Math.round(n / 1000) * 1000)
const ssIncome = (annual: number) => (annual > 0 ? [{ annual, startAge: SS.benefitAge }] : [])
const coastWith = (retire: number, annual: number) =>
  coastNumberAt(coastTarget(SS.spend, SS.wr, SS.r, retire, ssIncome(annual)), SS.r, SS.age, retire)
const ssLasting = (SS.spend - SS.benefit) / SS.wr
const ssTarget = coastTarget(SS.spend, SS.wr, SS.r, 65, ssIncome(SS.benefit))
const SS_ROWS = [0, 12_000, 24_000, 36_000].map((annual) => ({
  annual,
  at65: coastWith(65, annual),
  at55: coastWith(55, annual),
}))

/**
 * The plain worked example and the chart, from the same helpers as the
 * calculator, so the text cannot drift from the model.
 */
const EX = { age: 35, retire: 65, spend: 50_000, wr: 0.04, r: R }
const exTarget = coastTarget(EX.spend, EX.wr, EX.r, EX.retire)
const exYears = EX.retire - EX.age
const exFactor = Math.pow(1 + EX.r, exYears)
const exCoast = coastNumberAt(exTarget, EX.r, EX.age, EX.retire)
const scenarioAt = (r: number) => k(coastNumberAt(exTarget, r, EX.age, EX.retire))

/**
 * The Coast FIRE chart people search for: the number you need invested today,
 * by your age now and the age you want to retire, for the same $1,250,000
 * target. Ages past the retirement age are blank.
 */
const CHART_RETIRE = [50, 55, 60, 65]
// Thousands, so five columns fit a phone without scrolling sideways.
const kShort = (n: number) => `$${Math.round(n / 1000).toLocaleString('en-US')}k`
const CHART_AGES = [25, 30, 35, 40, 45, 50, 55, 60]
const CHART_ROWS = CHART_AGES.map((age) => ({
  age,
  cells: CHART_RETIRE.map((retire) =>
    age < retire ? kShort(coastNumberAt(coastTarget(EX.spend, EX.wr, R, retire), R, age, retire)) : null,
  ),
}))
const SS_MAX = Math.max(...SS_ROWS.map((row) => Math.max(row.at65, row.at55)))

// The rendered FAQ and structured answers share one source.
const faqs = [
  {
    question: 'What is my Coast FIRE number?',
    answer: 'Your Coast FIRE number is the amount invested today that could grow to your retirement target without further contributions. It depends on annual retirement spending, withdrawal rate, years until retirement, and assumed real return. Current investments and monthly contributions determine when you might reach that threshold.',
  },
  {
    question: 'Does this Coast FIRE calculator account for inflation?',
    answer: "Yes, through the return you enter. Use an after-inflation (real) annual return and spending in today's money. Do not enter a nominal return and assume inflation will be subtracted automatically. For example, 7% nominal growth with 3% inflation is about 3.9% real growth: (1.07 / 1.03) - 1. Fees and taxes are not deducted automatically either.",
  },
  {
    question: 'Can I stop saving now, or only at my Coast FIRE age?',
    answer: 'Those are different questions. The Coast number is the threshold for stopping contributions today. The calculator also uses your existing savings and monthly contributions to estimate the earliest age you could reach that threshold. Moving Stop paying in at compares a chosen plan with continuing to contribute until retirement. You still need income to cover living costs during the coasting years; this model assumes no portfolio withdrawals until retirement.',
  },
  {
    question: 'Is Coast FI the same as Coast FIRE?',
    answer: 'Yes, both refer to the same milestone. Reaching it means retirement contributions could become optional under your assumptions; it does not mean work is already optional or retirement is guaranteed.',
  },
  {
    question: 'Is Coast FIRE the same as Barista FIRE?',
    answer: 'No. Coast FIRE assumes the retirement portfolio stays invested without withdrawals while other income covers living costs. Barista FIRE usually combines part-time work with portfolio income or other resources to cover current spending. Working part time can fit either approach, but drawing from the portfolio before retirement changes the Coast FIRE calculation.',
  },
  {
    question: 'Does this Coast FIRE calculator include Social Security?',
    answer: "Yes. Enter your expected Social Security or pension in today's money and the age it starts. Income that starts at retirement lowers the spending your portfolio must cover. Income that starts later leaves a gap: your portfolio pays everything until then, and the calculator adds the cost of bridging those years to your target. Your Social Security statement at ssa.gov shows estimates by claiming age.",
  },
  {
    question: 'How does Coast FIRE work for couples?',
    answer: "Choose Two of us and enter the household's combined savings, contributions and retirement spending, plus each person's Social Security or pension. Enter the age a partner's benefit starts in your age: if your partner is three years younger and claims at 67, that is 64 for you. A second benefit usually lowers the Coast number, and a later start raises the bridge cost.",
  },
  {
    question: 'What inputs matter most for Coast FIRE?',
    answer: `All four target assumptions matter. Spending changes the target proportionally; a lower withdrawal rate raises it. Return and years to retirement compound together. For a ${formatMoney(exTarget)} retirement target in ${exYears} years, the Coast number is about ${scenarioAt(R)} at ${pct(R)} real return, ${scenarioAt(0.05)} at 5%, or ${scenarioAt(0.03)} at 3%. These are scenarios, not predicted returns.`,
  },
]

// One title for search, social cards and X.
const TITLE = 'Coast FIRE Calculator with Social Security & Pensions | UntilFire'

export const metadata: Metadata = {
  title: TITLE,
  description:
    'Find your Coast FIRE number and the age you could stop saving. Includes Social Security, pensions and couples, with inflation-adjusted returns. Free, no login.',
  keywords:
    'coast FIRE calculator, coast FIRE calculator with social security, coast FI calculator, coast fire number, coast FI number, barista FIRE calculator, semi-retirement calculator, how much to save to coast',
  alternates: { canonical: 'https://www.untilfire.com/calculators/coast-fire' },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: TITLE,
    description: 'Estimate when you could stop retirement contributions and compare the assumptions behind your Coast FIRE plan.',
    url: 'https://www.untilfire.com/calculators/coast-fire',
    siteName: 'UntilFire',
    type: 'website',
  },
  twitter: {
    images: [DEFAULT_OG_IMAGE.url],
    card: 'summary_large_image',
    title: TITLE,
    description: 'Estimate when you could stop retirement contributions and compare the assumptions behind your Coast FIRE plan.',
  },
}

export default function CoastFirePage() {
  return (
    <>
      <CoastFireCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      {/* One h1 per page. The calculator owns it — this section used to open
          with a second one, and its intro paragraph repeated what the
          calculator now says above the fold. The FAQ stays because it is the
          text behind the FAQPage schema below and answers things the
          calculator does not. */}
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) var(--uf-s7)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <article
            style={{
              background: 'var(--uf-card)', border: '1px solid var(--uf-border)',
              borderRadius: 20, padding: 'var(--uf-s5)',
            }}
          >
            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>How Coast FIRE is calculated</h2>

            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              Coast FIRE is one division. Work out the portfolio you need at retirement, then
              discount it back to today at whatever return you expect to earn between now and
              then. What comes out is the amount that, left alone, grows into the full number
              without further contributions, if those assumptions hold.
            </p>

            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              <strong>Coast number = (annual spending ÷ withdrawal rate) ÷ (1 + return)<sup>years to retirement</sup></strong>
            </p>

            <h3 className="uf-t-h3" style={{ margin: '0 0 var(--uf-s2)' }}>A worked example</h3>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              You are {EX.age}, you expect to spend {formatMoney(EX.spend)} a year in retirement, and
              you plan to stop at {EX.retire}. At a {Math.round(EX.wr * 100)}% withdrawal rate the full target is{' '}
              {formatMoney(exTarget)}. You have {exYears} years of growth ahead, so at a{' '}
              {pct(EX.r)} real return the discount factor is {(1 + EX.r).toFixed(3)}<sup>{exYears}</sup>, or about{' '}
              {exFactor.toFixed(1)}. Divide and you get roughly <strong>{k(exCoast)}</strong>. Reach
              that, and you could stop contributing today and still land on {formatMoney(exTarget)} at{' '}
              {EX.retire}, provided the assumed growth is achieved. This is a scenario, not a
              guaranteed outcome.
            </p>

            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>Coast FIRE chart by age and retirement age</h2>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              How much you need invested today to coast to {formatMoney(exTarget)} ({formatMoney(EX.spend)} a
              year at a {Math.round(EX.wr * 100)}% withdrawal rate), by your age now and the age you want to
              retire, at a {pct(R)} real return. Read across to see what retiring earlier costs; read down to
              see what waiting costs: every year you wait, the number you need today climbs. The ratio is
              what matters, not the currency, so read it in whatever you spend in.
            </p>
            <div style={{ overflowX: 'auto', margin: '0 0 var(--uf-s3)' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: 'var(--uf-s2) 0 0', color: 'var(--uf-ink-3)' }}>
                  Coast FIRE number by current age (rows) and retirement age (columns), {formatMoney(exTarget)} target, {pct(R)} real return.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="uf-t-label" style={{ textAlign: 'left', padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)' }}>Age now</th>
                    {CHART_RETIRE.map((retire) => (
                      <th key={retire} scope="col" className="uf-t-label" style={{ textAlign: 'right', padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)' }}>Retire {retire}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CHART_ROWS.map((row) => (
                    <tr key={row.age}>
                      <th scope="row" className="uf-t-data" style={{ textAlign: 'left', fontWeight: 400, padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)' }}>{row.age}</th>
                      {row.cells.map((cell, i) => (
                        <td key={CHART_RETIRE[i]} className="uf-t-data" style={{ padding: 'var(--uf-s2)', borderBottom: '1px solid var(--uf-border)', textAlign: 'right', fontWeight: cell ? 700 : 400, color: cell ? undefined : 'var(--uf-ink-3)' }}>
                          {cell ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="uf-t-small" style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-3)', lineHeight: 1.7 }}>
              A dash means you are already past that retirement age. For your own spending, savings,
              Social Security and return, use the calculator above.
            </p>

            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>Coast FIRE with Social Security</h2>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              Social Security or a pension pays part of your spending for you, so your portfolio needs
              less. Take the same example and add {formatMoney(SS.benefit)} a year of Social Security
              from {SS.benefitAge}, in today&apos;s money. Your portfolio now covers{' '}
              {formatMoney(SS.spend - SS.benefit)} a year for good, which needs {formatMoney(ssLasting)} at
              4%. It also pays the full {formatMoney(SS.spend)} from 65 until the benefit starts at{' '}
              {SS.benefitAge}, which adds about {k(ssTarget - ssLasting)}. The target falls to about{' '}
              {k(ssTarget)}, and the Coast number at {SS.age} falls from {k(SS_ROWS[0].at65)} to{' '}
              <strong>{k(SS_ROWS[2].at65)}</strong>.
            </p>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s3)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              Retiring early weakens that help: your portfolio has to bridge every year before the
              benefit starts. The chart shows the Coast number at {SS.age} for different benefits
              starting at {SS.benefitAge}.
            </p>
            <div
              role="img"
              aria-label={`Coast FIRE number at ${SS.age} by yearly Social Security from ${SS.benefitAge}. ${SS_ROWS.map((row) => `${row.annual ? formatMoney(row.annual) : 'None'}: ${k(row.at65)} retiring at 65, ${k(row.at55)} at 55`).join('. ')}.`}
              style={{ display: 'grid', gap: 'var(--uf-s3)', margin: '0 0 var(--uf-s3)' }}
            >
              {SS_ROWS.map((row) => (
                <div key={row.annual} aria-hidden>
                  <div className="uf-t-small" style={{ fontWeight: 700, color: 'var(--uf-ink)', margin: '0 0 4px' }}>
                    {row.annual ? `${formatMoney(row.annual)} a year` : 'No Social Security'}
                  </div>
                  {[
                    { label: 'Retire at 65', value: row.at65, color: 'var(--uf-teal)' },
                    { label: 'Retire at 55', value: row.at55, color: 'var(--uf-chart-2)' },
                  ].map((bar) => (
                    <div key={bar.label} style={{ display: 'grid', gridTemplateColumns: '84px minmax(0, 1fr) 72px', alignItems: 'center', gap: 8, margin: '0 0 4px' }}>
                      <span className="uf-t-small" style={{ color: 'var(--uf-ink-3)' }}>{bar.label}</span>
                      <span style={{ display: 'block', height: 12, borderRadius: 6, background: 'var(--uf-border)' }}>
                        <span style={{ display: 'block', height: '100%', width: `${(bar.value / SS_MAX) * 100}%`, borderRadius: 6, background: bar.color }} />
                      </span>
                      <span className="uf-t-data" style={{ fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{k(bar.value)}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="uf-t-small" style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-3)', lineHeight: 1.7 }}>
              $50,000 a year, 4% withdrawal rate, {pct(R)} real return, age {SS.age} today. Use the estimate on
              your own Social Security statement in the calculator above; these are scenarios, not advice.
            </p>

            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>How to choose your Coast FIRE inputs</h2>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              Keep savings, contributions and spending in the same currency. Count the investments
              intended to fund retirement, rather than money reserved for near-term bills or an
              emergency fund. Enter annual retirement spending in today&apos;s money, including
              costs the portfolio must cover such as housing, healthcare and withdrawal taxes.
            </p>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              The monthly contribution is converted to an annual amount and added at the end of
              each projected year. Social Security and pensions are entered with their start
              ages; investment fees and taxes are not modelled separately. The return (the S&amp;P 500&apos;s {DEFAULT_RETURN_PCT}% a year after inflation since 1928) and 4% withdrawal defaults are
              editable assumptions; compare lower returns and different spending before relying
              on the result. Even small{' '}
              <a href="https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/updated" style={{ color: 'var(--uf-green)', textDecoration: 'underline' }}>
                investment fees reduce long-term growth
              </a>.
            </p>
            <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              The chart uses constant annual growth and shows ten years after retirement. It is
              not a lifetime sustainability test. Learn how{' '}
              <Link href="/learn/sequence-of-returns-risk" style={{ color: 'var(--uf-green)', textDecoration: 'underline' }}>
                the order of investment returns affects retirement withdrawals
              </Link>{' '}
              before treating a smooth projection as a promise.
            </p>

            <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>Coast FIRE FAQ</h2>

            {faqs.map(({ question, answer }) => (
              <div key={question}>
                <h3 className="uf-t-h3" style={{ margin: '0 0 var(--uf-s2)' }}>{question}</h3>
                <p className="uf-t-body" style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
                  {answer}
                </p>
              </div>
            ))}

            <h3 className="uf-t-h3" style={{ margin: '0 0 var(--uf-s2)' }}>Plan the next step</h3>
            <p className="uf-t-body" style={{ margin: 0, color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
              Use the{' '}
              <Link href="/fire-calculator" style={{ color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' }}>
                FIRE calculator
              </Link>{' '}
              for the full number and a date, then{' '}
              <Link href="/calculators/4-percent-rule" style={{ color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' }}>
                pressure-test the withdrawal rate
              </Link>
              . Coast FIRE is the milestone between where you are and either of those. If you would
              rather go part time and let your portfolio pay part of the bills, use the{' '}
              <Link href="/calculators/barista-fire" style={{ color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' }}>
                Barista FIRE calculator
              </Link>
              .
            </p>
          </article>
          <Sources keys={FOUR_PERCENT_RULE_SOURCES} />
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            author: authorSchema(SEO_SITE_URL),
            dateModified: UPDATED_AT,
            name: 'Coast FIRE Calculator',
            description: 'Estimate your Coast FIRE number and when retirement contributions could become optional under your assumptions.',
            url: 'https://www.untilfire.com/calculators/coast-fire',
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            breadcrumb: {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.untilfire.com' },
                { '@type': 'ListItem', position: 2, name: 'Calculators', item: 'https://www.untilfire.com/calculators' },
                { '@type': 'ListItem', position: 3, name: 'Coast FIRE Calculator', item: 'https://www.untilfire.com/calculators/coast-fire' },
              ],
            },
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
    </>
  )
}
