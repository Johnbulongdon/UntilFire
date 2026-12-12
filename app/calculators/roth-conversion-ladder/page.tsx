import { Metadata } from 'next'
import Link from 'next/link'
import RothLadderCalculator from './RothLadderCalculator'
import Byline from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import { BRACKETS, STANDARD_DEDUCTION, bridgeNeeded, federalTax, twelvePercentCeiling } from '@/lib/roth-ladder'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-12'
const PAGE_URL = `${SITE_URL}/calculators/roth-conversion-ladder`

// The worked example: a couple retiring at 45 on $40,000 a year.
const EX = { age: 45, spend: 40_000 }
const exTax = federalTax(EX.spend, 'joint')
const exBridge = bridgeNeeded(EX.spend, 'joint', EX.age)
// Tax on a year of conversions at common spending levels, both filing statuses.
const LEVELS = [30_000, 40_000, 60_000, 80_000, 100_000]
const TAX_ROWS = LEVELS.map((amount) => ({ amount, single: federalTax(amount, 'single'), joint: federalTax(amount, 'joint') }))
const m = (n: number) => formatMoney(Math.round(n))
const pct = (tax: number, amount: number) => `${((tax / amount) * 100).toFixed(1)}%`

const PUB_590B_URL = 'https://www.irs.gov/publications/p590b'
const IRS_2026_URL = 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill'

const faqs = [
  {
    question: 'What is a Roth conversion ladder?',
    answer: 'A way to reach pre-tax retirement money before 59½ without the 10% early withdrawal penalty. Each year you convert part of a traditional IRA (or a 401(k) rolled into one) to a Roth IRA and pay income tax on it. Five years later that converted amount can come out of the Roth with no penalty. Convert a year of spending every year and, after the first five years, each year has a rung ready.',
  },
  {
    question: 'How does the five-year rule work for conversions?',
    answer: 'Each conversion has its own five-year clock, and the clock starts on 1 January of the year you convert. A conversion made any time in 2027 can be withdrawn penalty-free from 1 January 2032. Taking it out sooner, while you are under 59½, brings the 10% penalty on the converted amount. Earnings on the conversion follow separate rules and are best left until 59½.',
  },
  {
    question: 'How much tax do you pay on a Roth conversion?',
    answer: `Ordinary income tax, in the year you convert. With no other income, a married couple can convert ${formatMoney(STANDARD_DEDUCTION.joint)} a year with no federal tax in 2026 (the standard deduction), and up to ${formatMoney(twelvePercentCeiling('joint'))} while staying in the 12% bracket. Converting ${formatMoney(EX.spend)} costs them about ${m(exTax)}, ${pct(exTax, EX.spend)} of the amount. Single filers have half those limits.`,
  },
  {
    question: 'How do you pay for the first five years?',
    answer: `With money outside the pre-tax account: a taxable brokerage account, cash, Roth IRA contributions (which you can withdraw any time), or 72(t) payments. For the couple in the example that bridge is about ${m(exBridge)}: five years of ${formatMoney(EX.spend)} plus the tax on the conversions made in those years.`,
  },
  {
    question: 'Is a Roth ladder better than 72(t)?',
    answer: 'It is more flexible: you choose how much to convert each year, so you can convert more in a cheap year and less in an expensive one. 72(t) pays from the first year but fixes the amount for years. The ladder needs a five-year bridge; 72(t) does not. Many early retirees use 72(t) or taxable savings as the bridge while the ladder builds.',
  },
  {
    question: 'Does converting affect health insurance subsidies?',
    answer: 'It can. Conversions count as income, and marketplace premium tax credits depend on income, so a large conversion can cost you subsidy as well as tax. Early retirees on marketplace plans often size each conversion with both in mind. This calculator shows federal income tax only.',
  },
]

const TITLE = 'Roth Conversion Ladder Calculator: Tax, Rungs and Bridge | UntilFire'
const DESCRIPTION = 'Free Roth conversion ladder calculator. Plan each rung to 59½, see the 2026 federal tax on every conversion, and the bridge money for the first five years.'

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

export default function RothLadderPage() {
  return (
    <>
      <RothLadderCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) 72px' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'grid', gap: 18 }}>
          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>A Roth ladder, worked through</h2>
            <p style={body}>
              A couple stops work at {EX.age} with most of their savings in 401(k)s, rolled into a traditional IRA, and plans to spend {formatMoney(EX.spend)} a year.
              In the first year they convert {formatMoney(EX.spend)} to a Roth IRA. With no other income, {formatMoney(STANDARD_DEDUCTION.joint)} of it is covered by the standard deduction and the other {formatMoney(EX.spend - STANDARD_DEDUCTION.joint)} is taxed at 10%: about <strong>{m(exTax)}</strong> of federal tax.
            </p>
            <p style={body}>
              They do the same every year. The rung converted at {EX.age} becomes available at {EX.age + 5}, the one from {EX.age + 1} at {EX.age + 6}, and so on.
              From {EX.age + 5} each year&apos;s spending comes from a rung; until then they live on about <strong>{m(exBridge)}</strong> of bridge money from a taxable account.
            </p>
            <p style={{ ...body, margin: 0 }}>
              The last rung they need is converted at 54, for spending at 59. From 59½ any retirement account can be used without the penalty, so the ladder ends there.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Tax on a year of conversions, 2026</h2>
            <p style={body}>Federal income tax on a conversion when it is your only income, with the 2026 standard deduction and brackets. Living on less keeps each rung in the low brackets, which is why the ladder suits lean and moderate budgets best.</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 380 }}>
                <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: '8px 0 0', color: 'var(--uf-ink-3)' }}>
                  Federal only. State income tax, if your state has one, comes on top.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th, textAlign: 'left' }}>Converted in the year</th>
                    <th scope="col" style={th}>Single</th>
                    <th scope="col" style={th}>Married filing jointly</th>
                  </tr>
                </thead>
                <tbody>
                  {TAX_ROWS.map((r) => (
                    <tr key={r.amount}>
                      <th scope="row" className="uf-t-data" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{formatMoney(r.amount)}</th>
                      <td className="uf-t-data" style={td}>{m(r.single)} <span style={{ color: 'var(--uf-ink-3)' }}>({pct(r.single, r.amount)})</span></td>
                      <td className="uf-t-data" style={{ ...td, fontWeight: 700 }}>{m(r.joint)} <span style={{ color: 'var(--uf-ink-3)', fontWeight: 400 }}>({pct(r.joint, r.amount)})</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>How this calculator works</h2>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li>Each year you convert the spending you want from the ladder. Each rung is spent five years after it is converted.</li>
              <li>Conversions stop once a rung would only be needed after 59½. The table runs to 60.</li>
              <li>Tax uses the 2026 standard deduction ({formatMoney(STANDARD_DEDUCTION.single)} single, {formatMoney(STANDARD_DEDUCTION.joint)} joint) and brackets (12% up to {formatMoney(BRACKETS.single[1][0])} of taxable income single, {formatMoney(BRACKETS.joint[1][0])} joint), with the conversion as your only income. Dividends, part-time pay or a spouse&apos;s wages would push conversions into higher brackets.</li>
              <li>Amounts are in today&apos;s dollars; brackets rise with inflation each year. Investment growth is not modelled; what matters for the rule is the amount converted.</li>
              <li>A planning estimate, not tax advice.</li>
            </ul>
            <p style={{ ...body, margin: '12px 0 0', fontSize: 14 }}>
              Sources: IRS, <a href={PUB_590B_URL} target="_blank" rel="noopener" style={link}>Publication 590-B</a> (Roth IRA distributions and the five-year period for conversions);
              IRS, <a href={IRS_2026_URL} target="_blank" rel="noopener" style={link}>2026 tax inflation adjustments</a>.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Roth conversion ladder FAQ</h2>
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
              <li><Link href="/calculators/72t" style={link}>72(t) calculator</Link>: penalty-free IRA payments from the first year, to bridge the wait.</li>
              <li><Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link>: how much you need in total.</li>
              <li><Link href="/learn/roth-ira-vs-401k-for-fire" style={link}>Roth IRA vs 401(k) for FIRE</Link>: which accounts to fill while you work.</li>
              <li><Link href="/learn/sequence-of-returns-risk" style={link}>Sequence of returns risk</Link>: why the first years of retirement matter most.</li>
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
            name: 'Roth Conversion Ladder Calculator',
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
                { '@type': 'ListItem', position: 3, name: 'Roth Conversion Ladder Calculator', item: PAGE_URL },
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
