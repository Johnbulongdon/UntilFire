import { Metadata } from 'next'
import Link from 'next/link'
import SeppCalculator from './SeppCalculator'
import Byline from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import { SEPP_RATE_FLOOR_PCT, amortizationPayment, balanceForPayment, lifeExpectancy, rmdPayment, yearsLocked } from '@/lib/sepp-72t'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-12'
const PAGE_URL = `${SITE_URL}/calculators/72t`

// The IRS's own example in its SEPP guidance: age 50, $400,000, 4%.
const IRS = { balance: 400_000, age: 50, rate: 4 }
const irsRmd = rmdPayment(IRS.balance, IRS.age)
const irsAmort = amortizationPayment(IRS.balance, IRS.age, IRS.rate)
// The table: $500,000 at the 5% floor, by age at the first payment.
const TABLE_BALANCE = 500_000
const AGES = [40, 45, 50, 55]
const ROWS = AGES.map((age) => ({
  age,
  life: lifeExpectancy(age),
  amort: amortizationPayment(TABLE_BALANCE, age, SEPP_RATE_FLOOR_PCT),
  rmd: rmdPayment(TABLE_BALANCE, age),
  locked: yearsLocked(age),
}))
const m = (n: number) => formatMoney(Math.round(n))
const need40at50 = balanceForPayment(40_000, 50, SEPP_RATE_FLOOR_PCT)

const IRS_SEPP_URL = 'https://www.irs.gov/retirement-plans/substantially-equal-periodic-payments'

const faqs = [
  {
    question: 'What is a 72(t) distribution?',
    answer: 'Section 72(t) of the tax code adds a 10% tax to retirement account withdrawals before age 59½, with exceptions. One exception is a series of substantially equal periodic payments (SEPP): a fixed schedule, worked out by an IRS-approved method, that you keep taking for years. The payments are still income tax, but the 10% penalty does not apply.',
  },
  {
    question: 'How is a 72(t) payment calculated?',
    answer: `The IRS accepts three methods. The RMD method divides the balance by your life expectancy and is recalculated every year. Fixed amortization pays the balance out evenly over your life expectancy at an interest rate you choose. Fixed annuitization divides by an annuity factor from IRS mortality rates. In the IRS's own example (age 50, $400,000, 4%) they give ${m(irsRmd)}, ${m(irsAmort)} and $22,030 a year.`,
  },
  {
    question: 'What interest rate can I use for 72(t)?',
    answer: `Any rate up to the greater of ${SEPP_RATE_FLOOR_PCT}% or 120% of the federal mid-term rate for either of the two months before your first payment (IRS Notice 2022-6). The IRS publishes the mid-term rate monthly. Because ${SEPP_RATE_FLOOR_PCT}% is always allowed, it is a common choice; a higher rate gives a larger payment.`,
  },
  {
    question: 'How long do 72(t) payments last?',
    answer: 'Until the later of five years after the first payment or the day you reach 59½. Start at 50 and you are committed until 59½; start at 57 and you are committed for five years, until 62. Changing the amount in that time is a modification.',
  },
  {
    question: 'What happens if I break a 72(t) plan?',
    answer: 'If you change the payments (other than for death or disability), the 10% tax applies to that year and is recaptured on every earlier payment in the plan, with interest. One change is allowed without penalty: a one-time switch from fixed amortization or annuitization to the RMD method, which usually lowers the payment.',
  },
  {
    question: 'Can I set up 72(t) from part of my IRA?',
    answer: `Yes, and many people do. The schedule applies to the account it is taken from, so you can split off a separate IRA holding just enough for the payment you want and leave the rest alone. For ${formatMoney(40_000)} a year from 50 at ${SEPP_RATE_FLOOR_PCT}%, that is about ${m(need40at50)}. Payments from a 401(k) can also qualify once you have left that employer, but most people roll it to an IRA first; check your plan.`,
  },
  {
    question: '72(t) or a Roth conversion ladder?',
    answer: 'A Roth ladder is flexible but makes you wait five years for each conversion, so you need other money for the first five years. 72(t) pays from the first year but locks you into a fixed amount. Many early retirees use both: 72(t) to cover the waiting years while a ladder builds.',
  },
]

const TITLE = '72(t) Calculator: SEPP Payments With No 10% Penalty | UntilFire'
const DESCRIPTION = 'Free 72(t) SEPP calculator. See your penalty-free IRA payment by the amortization and RMD methods, how long you are locked in, and the balance you need.'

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

export default function SeppPage() {
  return (
    <>
      <SeppCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) 72px' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'grid', gap: 18 }}>
          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>72(t) payments by age</h2>
            <p style={body}>
              What {formatMoney(TABLE_BALANCE)} in an IRA pays each year under 72(t), by your age at the first payment, at the {SEPP_RATE_FLOOR_PCT}% rate that is always allowed.
              The younger you start, the longer your life expectancy and the smaller each payment, and the longer you are locked in.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 440 }}>
                <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: '8px 0 0', color: 'var(--uf-ink-3)' }}>
                  {formatMoney(TABLE_BALANCE)} balance, IRS Single Life Table, {SEPP_RATE_FLOOR_PCT}% for amortization. RMD shows year one; it then changes with the balance.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th, textAlign: 'left' }}>Age at start</th>
                    <th scope="col" style={th}>Life expectancy</th>
                    <th scope="col" style={th}>Amortization</th>
                    <th scope="col" style={th}>RMD method</th>
                    <th scope="col" style={th}>Locked in</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.age}>
                      <th scope="row" className="uf-t-data" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{r.age}</th>
                      <td className="uf-t-data" style={td}>{r.life} yrs</td>
                      <td className="uf-t-data" style={{ ...td, fontWeight: 700 }}>{m(r.amort)}</td>
                      <td className="uf-t-data" style={td}>{m(r.rmd)}</td>
                      <td className="uf-t-data" style={td}>{r.locked} yrs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>The three 72(t) methods</h2>
            <ul style={{ margin: '0 0 12px', paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li><strong>Fixed amortization:</strong> the balance paid out like a mortgage over your life expectancy, at your chosen rate. The same amount every year. This calculator&apos;s main figure.</li>
              <li><strong>RMD method:</strong> balance ÷ life expectancy, recalculated each year. The smallest payment, and it rises or falls with the market.</li>
              <li><strong>Fixed annuitization:</strong> balance ÷ an annuity factor from IRS mortality rates. Usually a little above amortization; in the IRS example $22,030 against {m(irsAmort)}. Not computed here.</li>
            </ul>
            <p style={{ ...body, margin: 0 }}>
              Worked example from the IRS: at 50 with {formatMoney(IRS.balance)} and a {IRS.rate}% rate, life expectancy is {lifeExpectancy(IRS.age)} years. RMD gives {formatMoney(IRS.balance)} ÷ {lifeExpectancy(IRS.age)} = {m(irsRmd)}. Amortization gives {m(irsAmort)} a year. This calculator reproduces both.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Where 72(t) fits in an early retirement</h2>
            <p style={body}>
              Most FIRE plans need money between the day work stops and 59½. The usual sources are a taxable brokerage account, Roth IRA contributions (which you can take out any time), a <Link href="/calculators/roth-conversion-ladder" style={link}>Roth conversion ladder</Link>, and 72(t).
              72(t) is the one that pays from year one without a five-year wait, at the cost of a fixed amount you cannot easily change.
            </p>
            <p style={{ ...body, margin: 0 }}>
              That rigidity is the main risk. If markets fall, the payment does not, so a large 72(t) can drain the account in a bad decade. Taking a modest amount from a split-off IRA, and covering the rest from flexible money, keeps options open.
              Size the rest of the plan with the <Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link>.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>How this calculator works</h2>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li>Life expectancy comes from the IRS Single Life Table that applies from 2022. The IRS also allows the Uniform Lifetime and Joint and Last Survivor tables, which give different payments.</li>
              <li>Amortization payment = balance × r ÷ (1 − (1 + r)<sup>−n</sup>), with r the interest rate and n the life expectancy.</li>
              <li>Locked-in years are the later of five years or until 59½, from your age at the first payment.</li>
              <li>Payments are taxed as ordinary income; this calculator does not estimate the tax. It is a planning estimate, not tax advice. Many custodians want the schedule set up with them; confirm the numbers with them or a tax professional before the first payment.</li>
            </ul>
            <p style={{ ...body, margin: '12px 0 0', fontSize: 14 }}>
              Source: IRS, <a href={IRS_SEPP_URL} target="_blank" rel="noopener" style={link}>Substantially equal periodic payments</a> (Notice 2022-6).
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>72(t) FAQ</h2>
            {faqs.map(({ question, answer }, i) => (
              <div key={question}>
                <h3 className="uf-t-h3" style={{ margin: '0 0 8px' }}>{question}</h3>
                <p style={{ ...body, margin: i === faqs.length - 1 ? 0 : '0 0 14px' }}>{answer}</p>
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
            author: authorSchema(SITE_URL),
            dateModified: UPDATED_AT,
            name: '72(t) SEPP Calculator',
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
                { '@type': 'ListItem', position: 3, name: '72(t) Calculator', item: PAGE_URL },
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
