'use client'

import { useState } from 'react'
import { Button, Card } from '@/components/ui'

// The iframe is the tool; the plain link under it is the credit search engines count.
const SNIPPET =
  '<iframe src="https://www.untilfire.com/embed" title="FIRE calculator by UntilFire" width="100%" height="520" style="border:0;border-radius:12px;max-width:520px" loading="lazy"></iframe>\n' +
  '<p><a href="https://www.untilfire.com/fire-calculator">FIRE calculator by UntilFire</a></p>'

/** "Add this calculator to your site": the iframe code, a copy button and a preview link. */
export default function EmbedSnippet() {
  const [copied, setCopied] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 'var(--uf-s3)', margin: '0 0 var(--uf-s5)' }}>
      <div>
        <h2 className="uf-t-h2" style={{ margin: 0 }}>Add this calculator to your site</h2>
        <p className="uf-t-body" style={{ margin: 'var(--uf-s2) 0 0', color: 'var(--uf-ink-2)' }}>
          Free to use on a blog, newsletter page or course site. Paste this where you want the freedom date calculator to appear.
        </p>
      </div>
      <pre className="uf-t-data" style={{ margin: 0, padding: 'var(--uf-s3)', background: 'var(--uf-surface)', borderRadius: 8, fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{SNIPPET}</pre>
      <div style={{ display: 'flex', gap: 'var(--uf-s3)', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => { navigator.clipboard?.writeText(SNIPPET).then(() => setCopied(true)).catch(() => {}) }}
        >
          {copied ? 'Copied ✓' : 'Copy embed code'}
        </Button>
        <a href="/embed" target="_blank" rel="noopener" className="uf-t-small" style={{ color: 'var(--uf-ink)', fontWeight: 700 }}>Preview</a>
        <span className="uf-t-small" aria-live="polite" style={{ color: 'var(--uf-ink-3)' }}>{copied ? 'Copied to clipboard.' : ''}</span>
      </div>
    </Card>
  )
}
