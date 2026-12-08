import Link from 'next/link'
import type { PlanLinkGroup } from '@/lib/plan-links'

/**
 * The shared "Plan by..." internal-link block: retire age, salary and place.
 * One component for /retire-at, the salary pages and the city and state
 * pages, so the three programmatic page types link to each other the same
 * way. Link sets come from lib/plan-links.ts; anchors are descriptive.
 * Server component, no client JS.
 */
export default function PlanByLinks({ groups }: { groups: PlanLinkGroup[] }) {
  const shown = groups.filter((g) => g.links.length > 0)
  if (shown.length === 0) return null
  return (
    <nav
      aria-label="Plan by retirement age, salary or place"
      data-testid="plan-by-links"
      style={{
        background: 'var(--uf-card)',
        border: '1px solid var(--uf-border)',
        borderRadius: 'var(--uf-r-card)',
        padding: 'var(--uf-s5)',
        margin: '0 0 var(--uf-s5)',
      }}
    >
      <h2 className="uf-t-h2" style={{ margin: '0 0 var(--uf-s4)' }}>Plan by age, salary or place</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--uf-s4)' }}>
        {shown.map((group) => (
          <div key={group.title}>
            <h3 className="uf-t-label" style={{ margin: '0 0 var(--uf-s2)', color: 'var(--uf-ink-2)' }}>{group.title}</h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--uf-s2)' }}>
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="uf-t-body" style={{ color: 'var(--uf-ink)', fontWeight: 700, textDecoration: 'underline' }}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}
