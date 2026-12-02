import Link from 'next/link'
import { AUTHOR, AUTHOR_NAME_PLACEHOLDER, AUTHOR_PAGE, authorReady, showAuthorPlaceholder } from '@/lib/author'

/**
 * "By {name}, Founder, UntilFire" under a page heading. Server component: it
 * reads the build environment, so client calculators take it as a prop.
 * Renders nothing in production until lib/author.ts is filled in.
 */
export default function Byline() {
  const ready = authorReady()
  if (!ready && !showAuthorPlaceholder()) return null
  return (
    <p style={{ margin: 'var(--uf-s3) 0 var(--uf-s4)', color: 'var(--uf-ink-2)', fontSize: 14, lineHeight: 1.5 }}>
      By{' '}
      <Link href={AUTHOR_PAGE} rel="author" style={{ color: 'var(--uf-green)', fontWeight: 700, textDecoration: 'none' }}>
        {ready ? AUTHOR.name : AUTHOR_NAME_PLACEHOLDER}
      </Link>
      , {AUTHOR.role}
    </p>
  )
}
