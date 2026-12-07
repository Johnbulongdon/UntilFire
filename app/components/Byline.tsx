import Link from 'next/link'
import { AUTHOR, AUTHOR_FALLBACK_LABEL, AUTHOR_NAME_PLACEHOLDER, AUTHOR_PAGE, authorReady, showAuthorPlaceholder } from '@/lib/author'
import { SOURCES, type SourceKey } from '@/lib/sources'

const linkStyle = { color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' } as const

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-12-07" → "Dec 7, 2026", without a timezone shifting the day. */
function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

/**
 * The trust line under a page heading: "By {founder} · Last updated {date}",
 * Pages that lean on outside research add <Sources /> lower down.
 * Server component: it reads the build environment, so client calculators
 * take it as a prop. Until lib/author.ts has the founder's name it says "By
 * the UntilFire founder" and links to the founder page only where that page
 * exists (preview and local builds); production never links to a 404.
 *
 * `updatedAt` is the date the page's content last changed (YYYY-MM-DD). Learn
 * articles show their own date in the article meta, so they leave it out.
 */
export default function Byline({ updatedAt }: { updatedAt?: string }) {
  const ready = authorReady()
  const linked = ready || showAuthorPlaceholder()
  const name = ready ? AUTHOR.name : linked ? AUTHOR_NAME_PLACEHOLDER : AUTHOR_FALLBACK_LABEL
  return (
    <>
      <p className="uf-t-body" style={{ margin: 'var(--uf-s3) 0 var(--uf-s4)', color: 'var(--uf-ink-2)' }}>
        By{' '}
        {linked ? <Link href={AUTHOR_PAGE} rel="author" style={linkStyle}>{name}</Link> : <span style={{ fontWeight: 700 }}>{name}</span>}
        {ready && <>, {AUTHOR.role}</>}
        {updatedAt && <> · Last updated <time dateTime={updatedAt}>{shortDate(updatedAt)}</time></>}
      </p>
    </>
  )
}

/** A short "Sources" list for pages that use outside research. Place it below the main content. */
export function Sources({ keys }: { keys: SourceKey[] }) {
  return (
    <section className="uf-t-small" style={{ margin: 'var(--uf-s5) 0 0', color: 'var(--uf-ink-2)' }} aria-label="Sources">
      <strong>Sources</strong>
      <ul style={{ margin: 'var(--uf-s2) 0 0', paddingLeft: 20, display: 'grid', gap: 'var(--uf-s1)' }}>
        {keys.map((key) => (
          <li key={key}>
            <a href={SOURCES[key].href} target="_blank" rel="noopener" style={linkStyle}>{SOURCES[key].label}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
