import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStatePage, statePages } from '@/lib/state-pages'
import { formatMoney } from "@/lib/money";
import { cityPagePath } from "@/lib/city-pages";
import { getRegionForState } from '@/lib/regions'
import Flag from '@/app/components/Flag'
import { seoRobots } from '@/lib/seo-noindex'
import PlanByLinks from '@/app/components/PlanByLinks'
import { planLinksForPlace } from '@/lib/plan-links'

type Props = {
  params: Promise<{ slug: string }>
}


export async function generateStaticParams() {
  return statePages.map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = getStatePage(slug)

  if (!page) return {}

  return {
    title: page.title,
    description: page.description,
    keywords: `${page.stateName} FIRE number, ${page.stateName} cost of living, FIRE in ${page.stateName}, retirement calculator ${page.stateName}`,
    robots: seoRobots(`/fire-number/states/${page.slug}`),
    alternates: { canonical: page.canonicalUrl },
    twitter: { card: 'summary_large_image', images: [`/api/og/state/${slug}`] },
    openGraph: {
      title: `FIRE Number in ${page.stateName} | UntilFire`,
      description: page.description,
      url: page.canonicalUrl,
      type: 'website',
      images: [
        {
          url: `/api/og/state/${slug}`,
          width: 1200,
          height: 630,
          alt: `FIRE number for ${page.stateName}`,
        },
      ],
    },
  }
}

export default async function StateFireNumberPage({ params }: Props) {
  const { slug } = await params
  const page = getStatePage(slug)

  if (!page) {
    notFound()
  }

  const region = getRegionForState(page.stateKey)

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { background: var(--uf-surface); color: var(--uf-ink); font-family: 'Inter', sans-serif; margin: 0; }
        a { color: inherit; }
        .state-city-card { transition: border-color 0.15s, background 0.15s; }
        .state-city-card:hover { border-color: var(--uf-green) !important; background: var(--uf-green-50) !important; }
        @media(max-width: 640px) {
          .state-hero { padding: 24px 16px !important; }
          .state-stats { grid-template-columns: 1fr !important; }
          .state-city-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* Breadcrumb */}
        <nav style={{ fontSize: 13, color: 'var(--uf-ink-3)', marginBottom: 24, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/" style={{ textDecoration: 'none', color: 'var(--uf-ink-3)' }}>UntilFire</Link>
          <span>›</span>
          <Link href="/fire-number" style={{ textDecoration: 'none', color: 'var(--uf-ink-3)' }}>FIRE Number by City</Link>
          <span>›</span>
          <span style={{ color: 'var(--uf-green-900)', fontWeight: 600 }}>{page.stateName}</span>
        </nav>

        {/* Hero */}
        <div className="state-hero" style={{ marginBottom: 48, padding: '32px 0' }}>
          <h1 style={{ fontSize: 44, fontWeight: 800, color: 'var(--uf-green-900)', letterSpacing: '-0.8px', margin: '0 0 16px', lineHeight: 1.1 }}>
            {page.heroTitle}
          </h1>
          <p style={{ fontSize: 17, color: 'var(--uf-ink-2)', margin: '0 0 32px', lineHeight: 1.65, maxWidth: 700 }}>
            Explore FIRE baselines across {page.cityCountLabel} in {page.stateName}. {page.noIncomeTax ? `No state income tax means more savings turn into invested capital.` : `State taxes affect your take-home, so we show local tax context for each city.`} Find your target and compare retirement timelines.
            {region && <> Compare {page.stateName} with the broader <Link href={`/fire-number/regions/${region.slug}`} style={{ color: 'var(--uf-green)', fontWeight: 700 }}>{region.name} FIRE guide</Link>.</>}
          </p>

          {/* Key stats */}
          <div className="state-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 800 }}>
            {[
              { label: 'Cities covered', value: `${page.cities.length}` },
              { label: 'Avg FIRE target', value: formatMoney(page.fireTarget) },
              { label: 'Avg annual cost', value: formatMoney(page.avgCityColAccross) },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: 'var(--uf-card)', border: '1px solid var(--uf-border)', borderRadius: 12, padding: '18px 20px' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--uf-ink-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--uf-green-900)', letterSpacing: '-0.4px' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cities in state */}
        <section style={{ marginBottom: 48 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--uf-green-900)', margin: '0 0 10px', letterSpacing: '-0.03em' }}>
              All cities in {page.stateName}
            </h2>
            <p style={{ fontSize: 15, color: 'var(--uf-ink-2)', margin: 0, lineHeight: 1.6 }}>
              Ranked by cost of living. Pick a city to see detailed FIRE calculations, tax context, and retirement scenarios specific to that location.
            </p>
          </div>

          <div className="state-city-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
            {page.cities.map((city) => (
              <Link
                key={city.key}
                href={cityPagePath(city.key)}
                className="state-city-card"
                style={{
                  textDecoration: 'none',
                  background: 'var(--uf-card)',
                  border: '1px solid var(--uf-border)',
                  borderRadius: 14,
                  padding: '18px 16px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Flag emoji={city.flag} size={18} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--uf-green-900)' }}>{city.name}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <div style={{ fontSize: 13, color: 'var(--uf-ink-2)' }}>
                    <span style={{ fontWeight: 700 }}>{formatMoney(city.col)}</span>/year baseline
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--uf-ink-2)' }}>
                    {formatMoney(city.col * 25)} FIRE target
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <PlanByLinks groups={planLinksForPlace(page.avgCityColAccross)} />

        {/* Bottom CTA */}
        <div style={{ background: 'linear-gradient(135deg, var(--uf-green-900) 0%, var(--uf-green-700) 100%)', borderRadius: 16, padding: '32px 36px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--uf-card)', margin: '0 0 10px' }}>
            Calculate your FIRE date for any city in {page.stateName}
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.75)', margin: '0 0 20px' }}>
            Use the full calculator to model your specific income, savings rate, and taxes to get an exact retirement date.
          </p>
          <Link
            href="/?source=state-hub"
            style={{
              display: 'inline-block',
              background: 'var(--uf-teal)',
              color: 'var(--uf-green-900)',
              padding: '12px 28px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            Start the FIRE calculator
          </Link>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.untilfire.com/' },
              { '@type': 'ListItem', position: 2, name: 'FIRE Number by City', item: 'https://www.untilfire.com/fire-number' },
              { '@type': 'ListItem', position: 3, name: page.stateName, item: page.canonicalUrl },
            ],
          }),
        }}
      />
    </>
  )
}
