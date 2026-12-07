import { Metadata } from 'next'
import Link from 'next/link'
import FourPercentRuleCalculator from './FourPercentRuleCalculator'
import Byline from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { SITE_URL as SEO_SITE_URL } from '@/lib/site'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-07'
import { DEFAULT_OG_IMAGE } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import { fireNumber } from '@/lib/fire-number'

/**
 * Sequence risk, worked from one set of returns: three bad years (−10% after
 * inflation) and 27 good ones (+7%), in two orders. Same returns, same average,
 * only the order differs. $1,000,000, the withdrawal taken at the start of each
 * year and raised with prices (everything is in today's dollars). Computed
 * here rather than typed in, so the text cannot drift from the maths.
 */
const SEQ_START = 1_000_000
const BAD_FIRST = [...Array(3).fill(-0.1), ...Array(27).fill(0.07)] as number[]
const BAD_LAST = [...BAD_FIRST].reverse()

function runSequence(returns: number[], withdrawal: number) {
  let balance = SEQ_START
  let afterThree = 0
  let ranOutInYear: number | null = null
  returns.forEach((r, i) => {
    balance = Math.max(0, balance - withdrawal) * (1 + r)
    if (i === 2) afterThree = balance
    if (balance <= 0 && ranOutInYear === null) ranOutInYear = i + 1
  })
  return { end: balance, afterThree, ranOutInYear }
}

const k = (n: number) => formatMoney(Math.round(n / 1000) * 1000)
const seq4 = { first: runSequence(BAD_FIRST, 40_000), last: runSequence(BAD_LAST, 40_000) }
const seq5 = { first: runSequence(BAD_FIRST, 50_000), last: runSequence(BAD_LAST, 50_000) }
const outcome5 = (s: { end: number; ranOutInYear: number | null }) =>
  s.ranOutInYear ? `Runs out in year ${s.ranOutInYear}` : k(s.end)

// The worked example: $60,000 a year at each common withdrawal rate.
const EXAMPLE_SPENDING = 60_000
const RATE_ROWS = [5, 4, 3.5, 3].map((rate) => ({
  rate,
  multiple: 100 / rate,
  target: fireNumber({ annualSpending: EXAMPLE_SPENDING, withdrawalRatePct: rate }).fireNumber,
}))
// 12,000 of other income and 10% tax on withdrawals, from the same helper as the calculator.
const EXAMPLE_ADJUSTED = fireNumber({ annualSpending: EXAMPLE_SPENDING, otherIncome: 12_000, taxRatePct: 10, withdrawalRatePct: 4 })
const yearTwo = EXAMPLE_SPENDING * 1.03
const yearThree = yearTwo * 1.03

// The rendered FAQ and the structured answers share one source.
const faqs = [
  {
    question: 'What is the 4% rule?',
    answer: 'The 4% rule says you can take 4% of your portfolio in your first year of retirement, then raise that dollar amount with inflation each year, and historically the money lasted at least 30 years. Turned around, it means you need about 25 times your yearly spending invested.',
  },
  {
    question: 'Is the 25x rule the same as the 4% rule?',
    answer: 'Yes. The 25x rule says you need about 25 times annual expenses invested. That is the inverse of a 4% withdrawal rate.',
  },
  {
    question: 'Where does the 4% rule come from?',
    answer: "From William Bengen's 1994 study of US market history, later extended by the Trinity Study (1998). Both tested a first-year withdrawal raised with inflation against past stock and bond returns over 30-year retirements. They describe what happened in the past, not a promise about the future.",
  },
  {
    question: 'Do you take 4% of the balance every year?',
    answer: `No. You take 4% once, in the first year, then raise that dollar amount with prices. On ${formatMoney(RATE_ROWS[1].target)} that is ${formatMoney(EXAMPLE_SPENDING)} in year one and about ${formatMoney(Math.round(yearTwo))} in year two after 3% inflation, whatever the market did.`,
  },
  {
    question: 'Should early retirees use less than 4%?',
    answer: 'Many early retirees model 3% to 3.5% because their retirement horizon can be much longer. Taxes, healthcare, market timing, flexibility, and part-time income all matter.',
  },
  {
    question: 'What is sequence of returns risk?',
    answer: `It is the risk that bad years come early, while you are withdrawing. Two retirees with the same returns in a different order can end far apart: in the example on this page, ${k(seq4.first.end)} against ${k(seq4.last.end)} after 30 years at 4%. Average returns hide it, so plan for it with a lower rate, a cash buffer, or flexible spending.`,
  },
  {
    question: 'Does the 4% rule include taxes and Social Security?',
    answer: 'Not by itself. This calculator adds both as factors: tax on withdrawals raises the number, and other income lowers it if it starts when you stop working. Income that starts later, like Social Security at 67, needs a year-by-year projection, which the freedom date calculator does.',
  },
]

// Primary sources for the 4% rule, linked from "How this calculator works".
const BENGEN_URL = 'https://www.financialplanningassociation.org/sites/default/files/2021-04/MAR04%20Determining%20Withdrawal%20Rates%20Using%20Historical%20Data.pdf'
const TRINITY_URL = 'https://www.aaii.com/journal/article/retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable'

// One title for search, social cards and X, so the page reads the same everywhere.
const TITLE = '4% Rule Calculator — Find Your FIRE Number (25× Expenses) | UntilFire'

export const metadata: Metadata = {
  title: TITLE,
  description:
    'Free FIRE number calculator. Enter your annual retirement expenses and see exactly how much you need to retire. Compare withdrawal rates from 3% to 5% using the 4% rule.',
  keywords:
    'FIRE number calculator, 4 percent rule calculator, safe withdrawal rate calculator, how much do I need to retire, retirement number calculator, 25x rule calculator, SWR calculator, sequence of returns risk',
  alternates: { canonical: 'https://www.untilfire.com/calculators/4-percent-rule' },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: TITLE,
    description: 'Calculate your FIRE number using the safe withdrawal rate. Adjust the rate and see the impact.',
    url: 'https://www.untilfire.com/calculators/4-percent-rule',
    siteName: 'UntilFire',
    type: 'website',
  },
  twitter: {
    images: [DEFAULT_OG_IMAGE.url],
    card: 'summary_large_image',
    title: TITLE,
    description: 'Calculate exactly how much you need to retire. Adjust the withdrawal rate and see how it changes your target.',
  },
}

const card = { background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 18, padding: '26px 24px' }
const h2 = { margin: '0 0 12px', color: 'var(--uf-green-900)', fontSize: 24 }
const body = { margin: '0 0 12px', color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }
const th = { textAlign: 'left' as const, padding: '8px', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)', fontSize: 13 }
const td = { padding: '8px', borderBottom: '1px solid var(--uf-border)', fontSize: 15 }

export default function FourPercentRulePage() {
  return (
    <>
      <FourPercentRuleCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) 72px' }}>
        <div style={{ maxWidth: 1040, margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
          <article style={card}>
            <h2 style={{ margin: '0 0 12px', color: 'var(--uf-green-900)', fontSize: 28, letterSpacing: '-0.03em' }}>
              How much do you need to retire?
            </h2>
            <p style={body}>
              Your FIRE number is the portfolio target that could support your annual spending without traditional work. A common starting point is the 4% rule: annual spending multiplied by 25. For a more conservative early-retirement plan, compare 3%, 3.5%, and 4% withdrawal rates instead of treating one number as final.
            </p>
            <p style={{ ...body, margin: 0 }}>
              After you estimate the target, use the <Link href="/fire-calculator" style={{ color: 'var(--uf-green)', fontWeight: 800, textDecoration: 'none' }}>FIRE calculator</Link> to turn it into a projected freedom date, or compare your compounding milestone with the <Link href="/calculators/coast-fire" style={{ color: 'var(--uf-green)', fontWeight: 800, textDecoration: 'none' }}>Coast FIRE calculator</Link>.
            </p>
          </article>

          <article style={card}>
            <h2 style={h2}>The 4% rule, worked through</h2>
            <p style={body}>
              Say you spend {formatMoney(EXAMPLE_SPENDING)} a year. At 4% you need {formatMoney(RATE_ROWS[1].target)} invested ({formatMoney(EXAMPLE_SPENDING)} × 25).
              In year one you take {formatMoney(EXAMPLE_SPENDING)}. If prices rise 3%, year two is {formatMoney(Math.round(yearTwo))} and year three {formatMoney(Math.round(yearThree))}.
              You keep raising the dollar amount with prices, not taking 4% of whatever the balance is.
            </p>
            <p style={body}>The rate you pick moves the target more than anything else:</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 280 }}>
                <thead>
                  <tr>
                    <th style={th}>Withdrawal rate</th>
                    <th style={th}>Multiple</th>
                    <th style={{ ...th, textAlign: 'right' }}>Target for {formatMoney(EXAMPLE_SPENDING)} a year</th>
                  </tr>
                </thead>
                <tbody>
                  {RATE_ROWS.map((row) => (
                    <tr key={row.rate}>
                      <td className="uf-t-data" style={td}>{row.rate}%</td>
                      <td className="uf-t-data" style={{ ...td, color: 'var(--uf-ink-2)' }}>{Number(row.multiple.toFixed(1))}×</td>
                      <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{formatMoney(Math.round(row.target))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article style={card}>
            <h2 style={h2}>Sequence of returns risk: why the order matters</h2>
            <p style={body}>
              The 4% rule is tested against real history, not an average. That matters because when bad years arrive changes the result even if the average stays the same.
              Take two retirees with {formatMoney(SEQ_START)} each. Both get the same 30 years of returns after inflation: three years of −10% and 27 years of +7%. One gets the bad years first, the other last.
            </p>
            <div style={{ overflowX: 'auto', margin: '0 0 12px' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 300 }}>
                <thead>
                  <tr>
                    <th style={th}></th>
                    <th style={{ ...th, textAlign: 'right' }}>Bad years first</th>
                    <th style={{ ...th, textAlign: 'right' }}>Bad years last</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={td}>After 3 years, taking $40,000 a year</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right' }}>{k(seq4.first.afterThree)}</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right' }}>{k(seq4.last.afterThree)}</td>
                  </tr>
                  <tr>
                    <td style={td}>After 30 years, taking $40,000 (4%)</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{k(seq4.first.end)}</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{k(seq4.last.end)}</td>
                  </tr>
                  <tr>
                    <td style={td}>After 30 years, taking $50,000 (5%)</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700, color: 'var(--uf-red, var(--uf-ink))' }}>{outcome5(seq5.first)}</td>
                    <td className="uf-t-data" style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{outcome5(seq5.last)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={body}>
              Withdrawals taken in a falling market sell more shares at low prices, and those shares are not there for the recovery. The early years of retirement carry most of the risk.
            </p>
            <p style={{ ...body, margin: 0 }}>
              Ways people soften it: a lower starting rate (3% to 3.5% for long early retirements), a year or two of spending in cash, or spending less after a bad year.
              Read more about <Link href="/learn/sequence-of-returns-risk" style={{ color: 'var(--uf-green)', fontWeight: 800, textDecoration: 'none' }}>sequence of returns risk</Link>.
              These are illustrations, not predicted returns.
            </p>
          </article>

          <article style={card}>
            <h2 style={h2}>How this calculator works</h2>
            <p className="uf-t-data" style={{ margin: '0 0 12px', color: 'var(--uf-ink)', fontSize: 15, lineHeight: 1.7 }}>
              FIRE number = (yearly spending − other income) ÷ (1 − tax on withdrawals) ÷ withdrawal rate
            </p>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li>Everything is in today&apos;s dollars. The withdrawal rate is the first year&apos;s share; after that the amount rises with prices.</li>
              <li>It starts at the plain rule (4%, no tax, no other income) so the first number matches the familiar 25×. Each factor shows our recommendation and what it changes.</li>
              <li>The recommended withdrawal rate follows how long the money has to last, planning to age 95: 4% for up to 30 years (what the <a href={TRINITY_URL} target="_blank" rel="noopener" style={{ color: 'var(--uf-green)', fontWeight: 800 }}>Trinity Study</a> tested), 3.5% for up to 45 and 3% beyond.</li>
              <li>Other income only counts if it starts when you stop working. Income that starts later, like Social Security, needs a projection over time, which the <Link href="/?source=calculator-4-percent-rule" style={{ color: 'var(--uf-green)', fontWeight: 800 }}>freedom date calculator</Link> does.</li>
              <li>Worked example: {formatMoney(EXAMPLE_SPENDING)} a year at 4% is {formatMoney(RATE_ROWS[1].target)}. With $12,000 of other income and 10% tax, it is {formatMoney(EXAMPLE_ADJUSTED.portfolioSpending)} ÷ 0.9 ÷ 4% = {formatMoney(Math.round(EXAMPLE_ADJUSTED.fireNumber))}.</li>
            </ul>
            <p style={{ ...body, margin: '12px 0 0', fontSize: 14 }}>
              Sources: William P. Bengen, <a href={BENGEN_URL} target="_blank" rel="noopener" style={{ color: 'var(--uf-green)', fontWeight: 800 }}>&ldquo;Determining Withdrawal Rates Using Historical Data&rdquo;</a>, Journal of Financial Planning, October 1994.
              Cooley, Hubbard and Walz, <a href={TRINITY_URL} target="_blank" rel="noopener" style={{ color: 'var(--uf-green)', fontWeight: 800 }}>&ldquo;Retirement Savings: Choosing a Withdrawal Rate That Is Sustainable&rdquo;</a> (the Trinity Study), AAII Journal, February 1998.
            </p>
          </article>

          <article style={card}>
            <h2 style={h2}>4% rule FAQ</h2>
            {faqs.map(({ question, answer }, i) => (
              <div key={question}>
                <h3 style={{ margin: '0 0 8px', color: 'var(--uf-ink)', fontSize: 18 }}>{question}</h3>
                <p style={{ margin: i === faqs.length - 1 ? 0 : '0 0 14px', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>{answer}</p>
              </div>
            ))}
          </article>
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
            name: 'FIRE Number Calculator',
            description: 'Calculate exactly how much you need to retire using safe withdrawal rates from 3% to 5%.',
            url: 'https://www.untilfire.com/calculators/4-percent-rule',
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            breadcrumb: {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.untilfire.com' },
                { '@type': 'ListItem', position: 2, name: 'Calculators', item: 'https://www.untilfire.com/calculators' },
                { '@type': 'ListItem', position: 3, name: 'FIRE Number Calculator', item: 'https://www.untilfire.com/calculators/4-percent-rule' },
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
