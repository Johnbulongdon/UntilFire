import Bean from '@/components/ui/Bean'
import './public-sky-band.css'

/**
 * The night-sky band at the top of the public calculator pages (taste audit,
 * 8 Dec 2026): the same sky as the landing, with Bean, the page's own H1 and
 * its one main number in logo yellow. It is always night, in light and dark.
 * Server component: pass the live number from a client wrapper if it moves.
 */
export default function PublicSkyBand({ title, lead, eyebrow, big, sub }: {
  /** The page's H1 element, kept as the page's real heading. */
  title: React.ReactNode
  lead?: React.ReactNode
  eyebrow: string
  big: React.ReactNode
  sub?: React.ReactNode
}) {
  return (
    <section className="psb" aria-label="Summary">
      <div className="psb-bean"><Bean mood="happy" size={72} /></div>
      <div className="psb-title">{title}</div>
      {lead && <p className="psb-lead">{lead}</p>}
      <div className="psb-eb">{eyebrow}</div>
      <div className="psb-big" aria-live="polite">{big}</div>
      {sub && <div className="psb-sub" aria-live="polite">{sub}</div>}
    </section>
  )
}
