import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL, siteUrl, DEFAULT_OG_IMAGE } from '@/lib/site'
import { retireAtPages } from '@/lib/retire-at'
import { calcFIRE } from '@/lib/fire'
import { fireNumber, DEFAULT_RETURN_PCT } from '@/lib/fire-number'
import { coastNumberAt, coastTarget } from '@/lib/coast-fire'
import { formatMoney } from '@/lib/money'
import Byline, { Sources } from '@/app/components/Byline'
import QuickFireStart from './QuickFireStart'
import EmbedSnippet from './EmbedSnippet'
import { salaryPages } from '@/lib/salary-fire'
import { authorSchema } from '@/lib/author'
import { FOUR_PERCENT_RULE_SOURCES } from '@/lib/sources'

// Worked example. Every number comes from the same helpers the calculators use,
// so the text cannot drift from the maths. All figures are in today's money.
const EX = { age: 35, spend: 60_000, saved: 100_000, monthly: 2_000 }
const exTarget = fireNumber({ annualSpending: EX.spend, withdrawalRatePct: 4 }).fireNumber
const exProjection = calcFIRE(EX.monthly, EX.spend, EX.age, EX.saved)
const exYears = exProjection.years === null ? null : Math.round(exProjection.years)
const exRate = DEFAULT_RETURN_PCT / 100
const exCoast = Math.round(coastNumberAt(coastTarget(EX.spend, 0.04, exRate, 65), exRate, EX.age, 65) / 1000) * 1000
const exSavingsRate = Math.round((EX.monthly * 12) / (EX.spend + EX.monthly * 12) * 100)

const pageUrl = siteUrl('/fire-calculator')

/** When the page's content was last reviewed. Update with substantive edits. */
const UPDATED_AT = '2026-12-07'

const TITLE = 'FIRE Calculator: Free Early Retirement Calculator | UntilFire'
const DESCRIPTION =
  'Free FIRE calculator: enter your spending and savings to get your FIRE number and how many years until financial independence. No sign-up. Includes Coast FIRE and savings rate.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    'FIRE calculator, financial independence calculator, retire early calculator, FIRE number calculator, how much money do I need to retire, Coast FIRE calculator, savings rate calculator',
  alternates: { canonical: siteUrl('/fire-calculator') },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: TITLE,
    description: DESCRIPTION,
    url: pageUrl,
    siteName: 'UntilFire',
    type: 'website',
  },
  twitter: {
    images: [DEFAULT_OG_IMAGE.url],
    card: 'summary_large_image',
    title: 'FIRE Calculator | UntilFire',
    description: 'Find your freedom date, your FIRE number, and the monthly moves that bring work-optional life closer.',
  },
}

const calculators = [
  {
    href: '/',
    title: 'Full FIRE date calculator',
    label: 'Best starting point',
    description:
      'Use UntilFire’s main flow to estimate the date work can become optional from income, spending, savings, investments, city, and assumptions.',
  },
  {
    href: '/calculators/4-percent-rule',
    title: 'FIRE number calculator',
    label: 'Retirement target',
    description:
      'Estimate how much you need invested using the 4% rule, 25x expenses, and adjustable withdrawal-rate assumptions.',
  },
  {
    href: '/calculators/coast-fire',
    title: 'Coast FIRE calculator',
    label: 'Compounding milestone',
    description:
      'Find the amount you need saved today for compound growth to carry you toward retirement later, even without new contributions.',
  },
  {
    href: '/calculators/savings-rate',
    title: 'Savings rate calculator',
    label: 'Monthly lever',
    description:
      'Calculate the percentage of income you keep and see why savings rate is often the biggest driver of a FIRE timeline.',
  },
] as const

const steps = [
  {
    title: 'Estimate your FIRE number',
    body: 'A FIRE calculator usually starts with annual spending. Multiply expected retirement spending by 25 for a 4% withdrawal-rate estimate, then adjust for risk tolerance, taxes, healthcare, and location.',
  },
  {
    title: 'Compare your current trajectory',
    body: 'Your retirement date depends on current investments, monthly contributions, savings rate, expected returns, and inflation. Small monthly changes can move the date by years.',
  },
  {
    title: 'Turn the gap into monthly moves',
    body: 'The useful output is not just a giant number. It is the next move: increase savings, lower recurring costs, invest consistently, or choose a timeline where work becomes optional instead of urgent.',
  },
] as const

const faqs = [
  {
    question: 'What is a FIRE calculator?',
    answer:
      'A FIRE calculator estimates when your savings could pay for your spending, so work becomes optional. It uses your spending, savings, investments and an assumed return.',
  },
  {
    question: 'How do I find my FIRE number?',
    answer: `Multiply the yearly spending you want in retirement by 25. For ${formatMoney(EX.spend)} a year, that is about ${formatMoney(exTarget)}. It is an estimate: taxes, healthcare and where you live can change it.`,
  },
  {
    question: 'What is the difference between a FIRE number and a FIRE date?',
    answer:
      'Your FIRE number is the amount you are aiming for. Your FIRE date is when your savings, growth and monthly contributions are projected to reach it.',
  },
  {
    question: 'Is the 4% rule safe for early retirement?',
    answer:
      'No rule is guaranteed. The 4% rule comes from William Bengen\'s 1994 study, which found 4% (adjusted for inflation each year) lasted at least 30 years from every starting year he tested since 1926. It is a starting estimate based on past markets. Early retirees often test 3% to 3.5% because their money has to last longer.',
  },
  {
    question: 'What is Coast FIRE?',
    answer:
      'Coast FIRE is the amount invested today that could grow into your retirement number without new contributions. You still need income to live on until then.',
  },
] as const

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
}

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'UntilFire FIRE Calculator',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any',
  url: pageUrl,
  author: authorSchema(SITE_URL),
  dateModified: UPDATED_AT,
  description:
    'A free FIRE calculator for estimating financial independence, early retirement, FIRE number, savings rate, Coast FIRE milestones, and monthly progress moves.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
}

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'FIRE Calculator', item: pageUrl },
  ],
}

export default function FireCalculatorLandingPage() {
  return (
    <>
      <main style={{ background: 'var(--uf-surface)', minHeight: '100vh', color: 'var(--uf-ink)', fontFamily: "'Inter', sans-serif" }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '56px 24px 88px' }}>
          <nav style={{ fontSize: 13, color: 'var(--uf-ink-3)', marginBottom: 28, display: 'flex', gap: 8 }}>
            <Link href="/" style={{ color: 'var(--uf-ink-2)', textDecoration: 'none', fontWeight: 700 }}>UntilFire</Link>
            <span>›</span>
            <span style={{ color: 'var(--uf-green-900)', fontWeight: 800 }}>FIRE Calculator</span>
          </nav>

          <header style={{ marginBottom: 'var(--uf-s5)', maxWidth: 760 }}>
            <h1 className="uf-t-h1" style={{ margin: '0 0 var(--uf-s3)', lineHeight: 1.1, color: 'var(--uf-green-900)' }}>
              FIRE Calculator
            </h1>
            <p className="uf-t-lead" style={{ margin: 0, color: 'var(--uf-ink-2)' }}>
              Free, no login: enter your spending and savings to see your FIRE number and how many years away it is.
            </p>
            <Byline updatedAt={UPDATED_AT} />
          </header>

          <QuickFireStart initial={{ spending: EX.spend, saved: EX.saved, monthly: EX.monthly }} />

          <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(280px, 0.65fr)', gap: 28, alignItems: 'stretch', marginBottom: 34 }} className="uf-fc-hero">
            <style>{`@media (max-width: 720px) { .uf-fc-hero { grid-template-columns: minmax(0, 1fr) !important; } .uf-fc-hero > div { padding: 26px 20px !important; } }`}</style>
            <div style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 24, padding: '34px 30px' }}>
              <h2 className="uf-t-h2" style={{ margin: '0 0 14px', color: 'var(--uf-green-900)' }}>
                Find when work becomes optional
              </h2>
              <p style={{ margin: '0 0 24px', maxWidth: 720, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
                UntilFire is a free FIRE calculator for people who want more than a retirement number. Estimate your FIRE number, your retire early timeline, your Coast FIRE milestone, and the monthly moves that can pull freedom closer.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link href="/?source=fire-calculator" style={{ textDecoration: 'none', background: 'linear-gradient(135deg, var(--uf-green), var(--uf-green-900))', color: 'var(--uf-card)', padding: '14px 20px', borderRadius: 12, fontWeight: 800, fontSize: 15 }}>
                  Calculate my FIRE date
                </Link>
                <Link href="/calculators/4-percent-rule" style={{ textDecoration: 'none', background: 'var(--uf-green-50)', color: 'var(--uf-green-900)', padding: '14px 20px', borderRadius: 12, fontWeight: 800, fontSize: 15, border: '1px solid var(--uf-green-100)' }}>
                  Find my FIRE number
                </Link>
              </div>
            </div>

            <aside style={{ background: 'linear-gradient(160deg, var(--uf-green-900), var(--uf-green-700))', borderRadius: 24, padding: 26, color: 'var(--uf-card)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 280 }}>
              <div>
                <p style={{ margin: '0 0 10px', opacity: 0.75, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px' }}>
                  What you’ll get
                </p>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 12, fontSize: 15, lineHeight: 1.6 }}>
                  <li>Your FIRE number based on spending</li>
                  <li>Your projected financial independence date</li>
                  <li>Your savings rate and monthly gap</li>
                  <li>Coast FIRE and next-move context</li>
                </ul>
              </div>
              <p style={{ margin: '26px 0 0', color: 'rgba(255,255,255,0.76)', fontSize: 14, lineHeight: 1.7 }}>
                Free, no login required to start. Use the full calculator for the emotional “freedom date,” or the focused tools below for specific FIRE math.
              </p>
            </aside>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, marginBottom: 34 }}>
            {calculators.map((calculator) => (
              <Link key={calculator.href} href={calculator.href} style={{ textDecoration: 'none', background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 18, padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ color: 'var(--uf-green)', fontSize: 11, fontWeight: 800, letterSpacing: '1.4px', textTransform: 'uppercase' }}>{calculator.label}</div>
                <h2 style={{ margin: 0, color: 'var(--uf-ink)', fontSize: 21, lineHeight: 1.2, letterSpacing: '-0.025em' }}>{calculator.title}</h2>
                <p style={{ margin: 0, color: 'var(--uf-ink-2)', fontSize: 14, lineHeight: 1.7 }}>{calculator.description}</p>
                <div style={{ marginTop: 'auto', color: 'var(--uf-green)', fontSize: 13, fontWeight: 800 }}>Open tool →</div>
              </Link>
            ))}
          </section>

          <section style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 22, padding: '30px 26px', marginBottom: 24 }}>
            <h2 className="uf-t-h2" style={{ margin: '0 0 12px', color: 'var(--uf-green-900)' }}>Worked example</h2>
            <p className="uf-t-lead" style={{ margin: '0 0 18px', color: 'var(--uf-ink-2)', maxWidth: 760 }}>
              Sam is {EX.age}. Sam wants to spend {formatMoney(EX.spend)} a year, has {formatMoney(EX.saved)} invested, and adds {formatMoney(EX.monthly)} a month. Here is what the numbers say.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 16 }}>
              {[
                { label: 'FIRE number', value: formatMoney(exTarget), note: `${formatMoney(EX.spend)} × 25 (the 4% rule)` },
                { label: 'Time to get there', value: exYears === null ? 'Over 65 years' : `About ${exYears} years`, note: `${DEFAULT_RETURN_PCT}% yearly growth after inflation` },
                { label: 'Coast FIRE number', value: formatMoney(exCoast), note: 'Invested now, it could reach the target by 65 with no new savings' },
                { label: 'Savings rate', value: `${exSavingsRate}%`, note: 'Saved ÷ (saved + spent), before tax' },
              ].map((item) => (
                <article key={item.label} style={{ background: 'var(--uf-surface)', border: '1px solid var(--uf-border)', borderRadius: 16, padding: 18 }}>
                  <div className="uf-t-label" style={{ color: 'var(--uf-ink-3)', marginBottom: 6 }}>{item.label}</div>
                  <div className="uf-t-h2 uf-t-data" style={{ color: 'var(--uf-ink)', marginBottom: 6 }}>{item.value}</div>
                  <p className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-2)' }}>{item.note}</p>
                </article>
              ))}
            </div>
            <p className="uf-t-small" style={{ margin: 0, color: 'var(--uf-ink-3)' }}>
              An example with round numbers, in today&apos;s money, not advice. Returns are not guaranteed, and taxes, healthcare and fees are not included. Change any input in the <Link href="/?source=fire-calculator-example" style={{ color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' }}>full calculator</Link>.
            </p>
          </section>

          <section style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 22, padding: '30px 26px', marginBottom: 24 }}>
            <h2 style={{ margin: '0 0 12px', fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.035em', color: 'var(--uf-green-900)' }}>
              How a FIRE calculator works
            </h2>
            <p style={{ margin: '0 0 22px', color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.8, maxWidth: 820 }}>
              A good retire early calculator connects the classic financial independence formulas with real monthly behavior. The point is not only “how much money do I need to retire?” It is also “what can I change this month?”
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {steps.map((step, index) => (
                <article key={step.title} style={{ background: 'var(--uf-surface)', border: '1px solid var(--uf-border)', borderRadius: 16, padding: 20 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 12, background: 'var(--uf-green-100)', color: 'var(--uf-green-900)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, marginBottom: 12 }}>{index + 1}</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: 19, color: 'var(--uf-ink)', letterSpacing: '-0.02em' }}>{step.title}</h3>
                  <p style={{ margin: 0, color: 'var(--uf-ink-2)', fontSize: 14, lineHeight: 1.75 }}>{step.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, marginBottom: 24 }}>
            <article style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 18, padding: 24 }}>
              <h2 style={{ margin: '0 0 10px', fontSize: 24, color: 'var(--uf-ink)' }}>Use this if you searched “FIRE number calculator”</h2>
              <p style={{ margin: '0 0 14px', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
                Start with the 4% rule calculator if you want the simplest target: annual spending multiplied by 25. Then come back to the full FIRE calculator to estimate your actual date.
              </p>
              <Link href="/calculators/4-percent-rule" style={{ color: 'var(--uf-green)', textDecoration: 'none', fontWeight: 800 }}>Calculate FIRE number →</Link>
            </article>
            <article style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 18, padding: 24 }}>
              <h2 style={{ margin: '0 0 10px', fontSize: 24, color: 'var(--uf-ink)' }}>Use this if you searched “Coast FIRE calculator”</h2>
              <p style={{ margin: '0 0 14px', color: 'var(--uf-ink-2)', lineHeight: 1.75 }}>
                Coast FIRE shows whether your current portfolio can compound into enough later. It is useful when you want work to feel less urgent before you reach full financial independence.
              </p>
              <Link href="/calculators/coast-fire" style={{ color: 'var(--uf-green)', textDecoration: 'none', fontWeight: 800 }}>Find Coast FIRE number →</Link>
            </article>
          </section>

          <section style={{ margin: '0 0 24px', textAlign: 'center', color: 'var(--uf-ink-2)', fontSize: 15, lineHeight: 1.8 }}>
            <strong style={{ color: 'var(--uf-ink)' }}>Retire at a set age:</strong>{' '}
            {retireAtPages.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ' · '}
                <Link href={`/retire-at/${p.slug}`} style={{ color: 'var(--uf-green)', textDecoration: 'none', fontWeight: 800 }}>Retire at {p.age}</Link>
              </span>
            ))}
          </section>

          <section style={{ margin: '0 0 24px', textAlign: 'center', color: 'var(--uf-ink-2)', fontSize: 15, lineHeight: 1.8 }}>
            <strong style={{ color: 'var(--uf-ink)' }}>FIRE number by salary:</strong>{' '}
            {salaryPages.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ' · '}
                <Link href={`/fire-calculator/salary/${p.slug}`} style={{ color: 'var(--uf-green)', textDecoration: 'none', fontWeight: 800 }}>{p.label}</Link>
              </span>
            ))}
          </section>

          <section style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 22, padding: '30px 26px' }}>
            <h2 style={{ margin: '0 0 18px', fontSize: 30, color: 'var(--uf-green-900)', letterSpacing: '-0.03em' }}>FIRE calculator FAQ</h2>
            <div style={{ display: 'grid', gap: 16 }}>
              {faqs.map((faq) => (
                <article key={faq.question} style={{ borderTop: '1px solid var(--uf-border)', paddingTop: 16 }}>
                  <h3 style={{ margin: '0 0 8px', color: 'var(--uf-ink)', fontSize: 19 }}>{faq.question}</h3>
                  <p style={{ margin: 0, color: 'var(--uf-ink-2)', fontSize: 15, lineHeight: 1.75 }}>{faq.answer}</p>
                </article>
              ))}
            </div>
          </section>

          <section style={{ marginTop: 24, background: 'var(--uf-green-50)', border: '1px solid var(--uf-green-100)', borderRadius: 20, padding: '26px 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 18 }}>
            <div>
              <h2 style={{ margin: '0 0 6px', color: 'var(--uf-green-900)', fontSize: 24 }}>Ready to find your freedom date?</h2>
              <p style={{ margin: 0, color: 'var(--uf-green-700)', fontSize: 15 }}>Free, no login. Start with the full calculator, then use the focused tools when you want to pressure-test assumptions. New to the concept? Read <Link href="/learn/what-is-fire-financial-independence-retire-early" style={{ color: 'var(--uf-green-900)', fontWeight: 800, textDecoration: 'none' }}>what FIRE means</Link> first.</p>
            </div>
            <Link href="/?source=fire-calculator-bottom" style={{ textDecoration: 'none', background: 'var(--uf-green-900)', color: 'var(--uf-card)', padding: '13px 18px', borderRadius: 12, fontWeight: 800 }}>
              Start free
            </Link>
          </section>
          <div style={{ marginTop: 24 }}><EmbedSnippet /></div>
          <Sources keys={FOUR_PERCENT_RULE_SOURCES} />
        </div>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  )
}
