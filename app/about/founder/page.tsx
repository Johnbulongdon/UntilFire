import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  AUTHOR, AUTHOR_BIO_PLACEHOLDER, AUTHOR_NAME_PLACEHOLDER, AUTHOR_PAGE, authorReady, showAuthorPlaceholder,
} from '@/lib/author'
import { DEFAULT_OG_IMAGE, SITE_URL, siteUrl } from '@/lib/site'

const ready = authorReady()
const TITLE = `${ready ? AUTHOR.name : 'Founder'}, Founder of UntilFire | UntilFire`
const DESCRIPTION = 'Who builds UntilFire, the FIRE planner, and how its calculators are made.'

// Not indexed until the real name and bio are in lib/author.ts.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: siteUrl(AUTHOR_PAGE) },
  robots: ready ? undefined : { index: false, follow: true },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: TITLE,
    description: DESCRIPTION,
    url: siteUrl(AUTHOR_PAGE),
    siteName: 'UntilFire',
    type: 'profile',
  },
}

const link = { color: 'var(--uf-green)', fontWeight: 800, textDecoration: 'none' }
const METHOD_PAGES = [
  { href: '/calculators/4-percent-rule', label: 'FIRE number and the 4% rule' },
  { href: '/calculators/coast-fire', label: 'Coast FIRE' },
  { href: '/calculators/savings-rate', label: 'Savings rate' },
  { href: '/calculators/net-worth-by-age', label: 'Net worth by age' },
  { href: '/fire-number', label: 'FIRE number by city' },
]

export default function FounderPage() {
  if (!ready && !showAuthorPlaceholder()) notFound()
  return (
    <section style={{ background: 'var(--uf-ground)', color: 'var(--uf-ink)', padding: 'var(--uf-s7) var(--uf-s6)' }}>
      <article
        style={{
          maxWidth: 760, margin: '0 auto', background: 'var(--uf-card)', border: '1px solid var(--uf-border)',
          borderRadius: 18, padding: '26px 24px',
        }}
      >
        <h1 className="uf-t-h1" style={{ margin: '0 0 var(--uf-s2)', lineHeight: 1.1 }}>
          {ready ? AUTHOR.name : AUTHOR_NAME_PLACEHOLDER}
        </h1>
        <p style={{ margin: '0 0 var(--uf-s4)', color: 'var(--uf-ink-2)', fontWeight: 700 }}>{AUTHOR.role}</p>
        <p style={{ margin: '0 0 var(--uf-s5)', color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
          {ready ? AUTHOR.bio : AUTHOR_BIO_PLACEHOLDER}
        </p>
        <h2 style={{ margin: '0 0 12px', color: 'var(--uf-green-900)', fontSize: 24 }}>How the calculators are made</h2>
        <p style={{ margin: '0 0 12px', color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.75 }}>
          Each calculator shows its formula, its assumptions and its sources on the page, so you can check the maths yourself.
        </p>
        <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--uf-ink-2)', fontSize: 16, lineHeight: 1.9 }}>
          {METHOD_PAGES.map((p) => (
            <li key={p.href}><Link href={p.href} style={link}>{p.label}</Link></li>
          ))}
        </ul>
      </article>
      {ready && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: AUTHOR.name,
              jobTitle: 'Founder',
              description: AUTHOR.bio,
              url: siteUrl(AUTHOR_PAGE),
              worksFor: { '@type': 'Organization', name: 'UntilFire', url: SITE_URL },
              ...(AUTHOR.links.length ? { sameAs: AUTHOR.links } : {}),
            }),
          }}
        />
      )}
    </section>
  )
}
