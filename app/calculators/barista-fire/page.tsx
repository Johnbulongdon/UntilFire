import { Metadata } from 'next'
import Link from 'next/link'
import BaristaFireCalculator from './BaristaFireCalculator'
import Byline from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { baristaNumber, fullFireNumber, yearsToBarista, yearsUntilFull } from '@/lib/barista-fire'
import { yearsToTarget } from '@/lib/fire/strategies/traditional'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-12'
const PAGE_URL = `${SITE_URL}/calculators/barista-fire`

/**
 * The worked example and the table, from the same helpers as the calculator,
 * so the text cannot drift from the maths. $60,000 a year, $100,000 invested,
 * $30,000 saved a year while full time, 4% withdrawals, the default real return.
 */
const R = DEFAULT_RETURN_PCT / 100
const EX = { spending: 60_000, invested: 100_000, saving: 30_000, rate: 4 }
const row = (partTimeIncome: number) => {
  const input = { spending: EX.spending, partTimeIncome, withdrawalRatePct: EX.rate }
  const target = baristaNumber(input)
  const fullTime = yearsToBarista({ ...input, invested: EX.invested, yearlySaving: EX.saving, realReturn: R })
  const partTime = partTimeIncome === 0 ? 0 : yearsUntilFull(target, EX.spending, partTimeIncome, EX.rate, R)
  return { partTimeIncome, target, fullTime, partTime }
}
const ROWS = [0, 10_000, 20_000, 30_000].map(row)
const FULL = fullFireNumber(EX.spending, EX.rate)
const FULL_YEARS = yearsToTarget(EX.invested, EX.saving, FULL, R)
const MAIN = ROWS[2]
const y1 = (y: number | null) => (y === null ? '60+' : y.toFixed(1))
const yearsSooner = FULL_YEARS !== null && MAIN.fullTime !== null ? FULL_YEARS - MAIN.fullTime : 0

const faqs = [
  {
    question: 'What is Barista FIRE?',
    answer: 'Barista FIRE means leaving full-time work once your investments are big enough that part-time income covers the rest of your spending. The portfolio pays the gap, the part-time job pays the rest, and you no longer need a full-time salary. The name comes from the idea of working a few shifts at a coffee shop, often for the health insurance, but any part-time or freelance income counts.',
  },
  {
    question: 'How do you calculate your Barista FIRE number?',
    answer: `Subtract your yearly part-time income from your yearly spending, then divide by your withdrawal rate. At ${formatMoney(EX.spending)} of spending and ${formatMoney(MAIN.partTimeIncome)} of part-time income, the gap is ${formatMoney(EX.spending - MAIN.partTimeIncome)}. At a 4% withdrawal rate that needs ${formatMoney(MAIN.target)} invested (25 times the gap), against ${formatMoney(FULL)} for full FIRE.`,
  },
  {
    question: 'How long do you have to keep working part time?',
    answer: `Until the portfolio grows to your full FIRE number. In the example on this page, reaching the Barista number takes about ${y1(MAIN.fullTime)} years of full-time saving, then about ${y1(MAIN.partTime)} years of part-time work while the portfolio pays the gap and keeps growing, at a ${DEFAULT_RETURN_PCT}% real return. Earning more part time shortens the job but means a smaller head start; earning less does the opposite.`,
  },
  {
    question: 'Is Barista FIRE the same as Coast FIRE?',
    answer: 'No. In Coast FIRE you stop adding to your investments and your work income pays all of your spending; the portfolio is not touched until retirement. In Barista FIRE the portfolio already pays part of your spending each year and part-time income covers the rest. Coast FIRE needs a smaller balance but more work income; Barista FIRE needs a bigger balance and less work.',
  },
  {
    question: 'Should part-time income be before or after tax?',
    answer: 'After tax. The calculator compares it with your spending, which is money you actually spend. If you have to buy your own health insurance, include the premium in your spending rather than taking it off the income.',
  },
  {
    question: 'What about health insurance before 65?',
    answer: 'It is one of the main reasons people choose Barista FIRE in the US: some part-time jobs offer health coverage. Without it, budget for a marketplace plan, which can be expensive for older early retirees. Put the premium in your yearly spending so the Barista number includes it.',
  },
]

const TITLE = 'Barista FIRE Calculator: Your Number and Part-Time Years | UntilFire'
const DESCRIPTION = 'Free Barista FIRE calculator. See how much you need invested to go part time, how soon you get there, and how many years the part-time job has to last.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { images: [DEFAULT_OG_IMAGE], title: TITLE, description: DESCRIPTION, url: PAGE_URL, siteName: 'UntilFire', type: 'website' },
  twitter: { images: [DEFAULT_OG_IMAGE.url], card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const card = { background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 18, padding: '26px 24px' }
const body = { margin: '0 0 12px', color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }
const th = { textAlign: 'right' as const, padding: '8px', borderBottom: '1px solid var(--uf-border)', color: 'var(--uf-ink-2)', fontSize: 13 }
const td = { padding: '8px', borderBottom: '1px solid var(--uf-border)', fontSize: 15, textAlign: 'right' as const }
const link = { color: 'var(--uf-green)', fontWeight: 800, textDecoration: 'none' }

export default function BaristaFirePage() {
  return (
    <>
      <BaristaFireCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) 72px' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'grid', gap: 18 }}>
          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Barista FIRE, worked through</h2>
            <p style={body}>
              Say you spend {formatMoney(EX.spending)} a year, have {formatMoney(EX.invested)} invested and save {formatMoney(EX.saving)} a year.
              Full FIRE at 4% needs {formatMoney(FULL)}, about {y1(FULL_YEARS)} years away. Now plan on a part-time job that pays {formatMoney(MAIN.partTimeIncome)} a year after tax.
              The portfolio only has to cover {formatMoney(EX.spending - MAIN.partTimeIncome)}, so the target drops to <strong>{formatMoney(MAIN.target)}</strong>, and you reach it in about {y1(MAIN.fullTime)} years: {yearsSooner.toFixed(1)} years sooner.
            </p>
            <p style={body}>
              The catch most Barista FIRE calculators leave out: the part-time job is not optional yet. While you work it, the portfolio pays the {formatMoney(EX.spending - MAIN.partTimeIncome)} gap and keeps growing.
              At a {DEFAULT_RETURN_PCT}% real return it reaches {formatMoney(FULL)} after about <strong>{y1(MAIN.partTime)} years</strong>. That is when work becomes fully optional.
            </p>
            <p style={{ ...body, margin: 0 }}>
              So Barista FIRE does not usually get you to full freedom sooner. It trades some full-time years for more part-time years, which is the point for people who would rather work less, sooner.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>How part-time income changes the plan</h2>
            <p style={body}>Same person, different part-time income. More part-time income means a smaller number and an earlier exit from full-time work, but a longer part-time stretch.</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 420 }}>
                <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: '8px 0 0', color: 'var(--uf-ink-3)' }}>
                  {formatMoney(EX.spending)} spending, {formatMoney(EX.invested)} invested, {formatMoney(EX.saving)} saved a year, 4% withdrawal rate, {DEFAULT_RETURN_PCT}% real return.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th, textAlign: 'left' }}>Part-time income</th>
                    <th scope="col" style={th}>Number needed</th>
                    <th scope="col" style={th}>Full-time years</th>
                    <th scope="col" style={th}>Then part time</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.partTimeIncome}>
                      <th scope="row" className="uf-t-data" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{r.partTimeIncome ? `${formatMoney(r.partTimeIncome)} a year` : 'None (full FIRE)'}</th>
                      <td className="uf-t-data" style={{ ...td, fontWeight: 700 }}>{formatMoney(r.target)}</td>
                      <td className="uf-t-data" style={td}>{y1(r.fullTime)} yrs</td>
                      <td className="uf-t-data" style={td}>{r.partTimeIncome ? `${y1(r.partTime)} yrs` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>How this calculator works</h2>
            <p className="uf-t-data" style={{ margin: '0 0 12px', color: 'var(--uf-ink)', fontSize: 15, lineHeight: 1.7 }}>
              Barista FIRE number = (yearly spending − part-time income) ÷ withdrawal rate
            </p>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li>Everything is in today&apos;s dollars. Growth is after inflation: {DEFAULT_RETURN_PCT}% a year by default, the S&amp;P 500&apos;s average since 1928. You can change it.</li>
              <li>Years until Barista use the same projection as the UntilFire freedom date: the balance grows once a year and the year&apos;s savings are added at the end.</li>
              <li>The part-time phase takes the gap out at the start of each year and grows the rest, until the balance reaches the full FIRE number (spending ÷ withdrawal rate).</li>
              <li>Returns are smooth. Real markets are not, and a bad run early in the part-time years matters most. Read about <Link href="/learn/sequence-of-returns-risk" style={link}>sequence of returns risk</Link>.</li>
            </ul>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Barista FIRE FAQ</h2>
            {faqs.map(({ question, answer }, i) => (
              <div key={question}>
                <h3 className="uf-t-h3" style={{ margin: '0 0 8px' }}>{question}</h3>
                <p style={{ ...body, margin: i === faqs.length - 1 ? 0 : '0 0 14px' }}>{answer}</p>
              </div>
            ))}
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Related calculators and guides</h2>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.9 }}>
              <li><Link href="/calculators/coast-fire" style={link}>Coast FIRE calculator</Link>: when you could stop saving and let growth finish the job.</li>
              <li><Link href="/calculators/fat-fire" style={link}>Lean, Chubby and Fat FIRE calculator</Link>: the target and timeline for each lifestyle.</li>
              <li><Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link>: your full FIRE number at different withdrawal rates.</li>
              <li><Link href="/learn/barista-fire" style={link}>Barista FIRE guide</Link>: who it suits and how it compares with Semi-FIRE.</li>
            </ul>
          </article>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            author: authorSchema(SITE_URL),
            dateModified: UPDATED_AT,
            name: 'Barista FIRE Calculator',
            description: DESCRIPTION,
            url: PAGE_URL,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            breadcrumb: {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${SITE_URL}/calculators` },
                { '@type': 'ListItem', position: 3, name: 'Barista FIRE Calculator', item: PAGE_URL },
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
            mainEntity: faqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
          }),
        }}
      />
    </>
  )
}
