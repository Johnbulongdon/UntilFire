import { Metadata } from 'next'
import Link from 'next/link'
import FatFireCalculator from './FatFireCalculator'
import Byline from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/site'
import { formatMoney } from '@/lib/money'
import { DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { FIRE_TIERS, tierTarget, tierTimeline } from '@/lib/fire-tiers'
import { monthlySavingToReach } from '@/lib/retire-at'

/** When this page's content last changed (YYYY-MM-DD). Update with substantive edits. */
const UPDATED_AT = '2026-12-12'
const PAGE_URL = `${SITE_URL}/calculators/fat-fire`

/**
 * Every figure below comes from the same helpers as the calculator, so the
 * text cannot drift from the maths.
 */
const R = DEFAULT_RETURN_PCT / 100
const RATES = [4, 3.5, 3]
const TIER_ROWS = FIRE_TIERS.map((t) => ({ ...t, targets: RATES.map((rate) => tierTarget(t.spending, rate)) }))
// The same household at four lifestyles: $250,000 invested, $40,000 saved a year.
const EX = { invested: 250_000, saving: 40_000 }
const EX_TIMELINE = tierTimeline(EX.invested, EX.saving, 4, R)
// Monthly saving to reach each lifestyle in 15 years from $250,000.
const IN_YEARS = 15
const MONTHLY = FIRE_TIERS.map((t) => ({ ...t, monthly: monthlySavingToReach(tierTarget(t.spending, 4), EX.invested, IN_YEARS, R) }))
const y1 = (y: number | null) => (y === null ? '65+' : y.toFixed(1))
const fat = EX_TIMELINE[3]
const chubby = EX_TIMELINE[2]
const lean = EX_TIMELINE[0]

const faqs = [
  {
    question: 'How much do you need for Fat FIRE?',
    answer: `There is no official line. At $200,000 a year, the level many Fat FIRE planners use today, a 4% withdrawal rate needs ${formatMoney(tierTarget(200_000, 4))}, or ${formatMoney(tierTarget(200_000, 3.5))} at a more cautious 3.5%. People who call anything over $100,000 a year Fat FIRE need ${formatMoney(tierTarget(100_000, 4))} at 4%.`,
  },
  {
    question: 'What is Chubby FIRE?',
    answer: `Chubby FIRE sits between regular and Fat FIRE: roughly $100,000 to $200,000 a year of spending, comfortable without being lavish. At $120,000 a year it needs ${formatMoney(tierTarget(120_000, 4))} at 4%. The term grew because many high earners found "Fat" too far and "Lean" too tight.`,
  },
  {
    question: 'What is Lean FIRE?',
    answer: `Lean FIRE means retiring on a tight budget, usually under about $40,000 a year. At $40,000 the 4% rule needs ${formatMoney(tierTarget(40_000, 4))}. It is the fastest route but leaves little room for surprises such as health costs, so many lean planners keep some flexible income.`,
  },
  {
    question: 'Should Fat FIRE use a lower withdrawal rate?',
    answer: 'Often yes, for two reasons. Fat FIRE usually means retiring early, so the money has to last longer than the 30 years the 4% rule was tested for. And a large budget usually has more optional spending, which you can cut after a bad year, so some people pair a 3.5% starting rate with flexible spending.',
  },
  {
    question: 'Is the FIRE number before or after tax?',
    answer: 'The calculator divides the spending you enter by the withdrawal rate. If withdrawals will be taxed, add the tax to your spending, or use the 4% rule calculator, which adds a tax rate for you. At Fat FIRE budgets taxes are usually large enough to matter.',
  },
  {
    question: 'How do I pick the right lifestyle?',
    answer: 'Start from the life you want rather than the label. Price a normal year: housing, food, travel, healthcare and the things you would never give up. Then compare the years each level costs at your savings rate. Many people choose a Chubby target and keep a Lean floor in mind as a fallback if markets disappoint.',
  },
]

const TITLE = 'Fat FIRE Calculator: Lean, Chubby & Fat FIRE Numbers | UntilFire'
const DESCRIPTION = 'Free Fat FIRE calculator. Compare Lean, regular, Chubby and Fat FIRE numbers at 3% to 4%, and see how many years of saving each lifestyle costs you.'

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

export default function FatFirePage() {
  return (
    <>
      <FatFireCalculator byline={<Byline updatedAt={UPDATED_AT} />} />
      <section style={{ background: 'var(--uf-ground)', padding: '0 var(--uf-s6) 72px' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'grid', gap: 18 }}>
          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Lean, Chubby and Fat FIRE numbers</h2>
            <p style={body}>
              The labels describe how much you plan to spend each year once work is optional. Nobody owns the definitions, and the bands have crept up with prices, so read them as rough guides.
              Your FIRE number is that yearly spending divided by your withdrawal rate: 25 times spending at 4%, about 28.6 times at 3.5% and 33.3 times at 3%.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 460 }}>
                <caption className="uf-t-small" style={{ captionSide: 'bottom', textAlign: 'left', padding: '8px 0 0', color: 'var(--uf-ink-3)' }}>
                  Each lifestyle at one typical spending level, in today&apos;s dollars, before tax on withdrawals.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th, textAlign: 'left' }}>Lifestyle</th>
                    <th scope="col" style={th}>Spending a year</th>
                    {RATES.map((rate) => <th key={rate} scope="col" style={th}>At {rate}%</th>)}
                  </tr>
                </thead>
                <tbody>
                  {TIER_ROWS.map((t) => (
                    <tr key={t.id}>
                      <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{t.name}<br /><span className="uf-t-small" style={{ color: 'var(--uf-ink-3)' }}>{t.band}</span></th>
                      <td className="uf-t-data" style={td}>{formatMoney(t.spending)}</td>
                      {t.targets.map((target, i) => <td key={RATES[i]} className="uf-t-data" style={{ ...td, fontWeight: i === 0 ? 700 : 400 }}>{formatMoney(Math.round(target))}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>What Fat FIRE costs in years</h2>
            <p style={body}>
              Take a household with {formatMoney(EX.invested)} invested that saves {formatMoney(EX.saving)} a year, at a {DEFAULT_RETURN_PCT}% real return and a 4% withdrawal rate.
              Lean FIRE is about {y1(lean.years)} years away, Chubby FIRE about {y1(chubby.years)} and Fat FIRE about <strong>{y1(fat.years)} years</strong>.
              Every extra $10,000 a year of planned spending adds $250,000 to the target at 4%, so the jump from Chubby to Fat costs about {(fat.years !== null && chubby.years !== null ? fat.years - chubby.years : 0).toFixed(1)} more years of saving.
            </p>
            <p style={body}>Or turn it around: to retire in {IN_YEARS} years from the same {formatMoney(EX.invested)}, you would need to save each month:</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 320 }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th, textAlign: 'left' }}>Lifestyle</th>
                    <th scope="col" style={th}>Target at 4%</th>
                    <th scope="col" style={th}>Monthly saving for {IN_YEARS} years</th>
                  </tr>
                </thead>
                <tbody>
                  {MONTHLY.map((t) => (
                    <tr key={t.id}>
                      <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>{t.name}</th>
                      <td className="uf-t-data" style={td}>{formatMoney(tierTarget(t.spending, 4))}</td>
                      <td className="uf-t-data" style={{ ...td, fontWeight: 700 }}>{formatMoney(Math.round(t.monthly / 10) * 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ ...body, margin: '12px 0 0' }}>
              Where you live moves these numbers as much as the label. The same comfortable life can be Chubby in one city and Fat in another; compare places with the <Link href="/fire-number" style={link}>FIRE number by city</Link> pages.
            </p>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>How this calculator works</h2>
            <p className="uf-t-data" style={{ margin: '0 0 12px', color: 'var(--uf-ink)', fontSize: 15, lineHeight: 1.7 }}>
              FIRE number = yearly spending ÷ withdrawal rate
            </p>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
              <li>Everything is in today&apos;s dollars. Growth is after inflation: {DEFAULT_RETURN_PCT}% a year by default, the S&amp;P 500&apos;s average since 1928. You can change it.</li>
              <li>Years of saving use the same projection as the UntilFire freedom date: the balance grows once a year and the year&apos;s savings are added at the end.</li>
              <li>The lifestyle bands follow common FIRE community usage: Lean under about $40,000, Chubby about $100,000 to $200,000, Fat above that. Older writing, including our <Link href="/learn/lean-fire-vs-fat-fire" style={link}>Lean FIRE vs Fat FIRE guide</Link>, puts Fat FIRE at $100,000 and up.</li>
              <li>Tax on withdrawals, Social Security and part-time income are not included here. The <Link href="/calculators/4-percent-rule" style={link}>4% rule calculator</Link> adds tax and other income.</li>
            </ul>
          </article>

          <article style={card}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px' }}>Fat FIRE FAQ</h2>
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
              <li><Link href="/calculators/barista-fire" style={link}>Barista FIRE calculator</Link>: go part time sooner and let the portfolio pay the gap.</li>
              <li><Link href="/calculators/coast-fire" style={link}>Coast FIRE calculator</Link>: when you could stop saving and let growth finish.</li>
              <li><Link href="/calculators/savings-rate" style={link}>Savings rate calculator</Link>: how your savings rate sets your timeline.</li>
              <li><Link href="/learn/lean-fire-vs-fat-fire" style={link}>Lean FIRE vs Fat FIRE</Link>: how to choose your retirement lifestyle.</li>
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
            name: 'Fat FIRE Calculator',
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
                { '@type': 'ListItem', position: 3, name: 'Fat FIRE Calculator', item: PAGE_URL },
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
