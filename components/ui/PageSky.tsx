/**
 * The sky at the top of a page (new look, Dec 2026): a page label, one
 * eyebrow, one big number and a line under it. The first card after it
 * overlaps the sky by 56px (`.uf-sky-wrap + *` in globals.css), so give the
 * parent's row gap as `gap`. Same shape as Home's sky; Home uses its own
 * (HomeCards.tsx FreedomCard) for the greeting and Bean.
 * Mocks: docs/design/redesign-2026-12/yellow/.
 *
 * Yellow means freedom (taste audit, 8 Dec 2026): only `tone="freedom"`, used by
 * the Freedom Date, is yellow. Every other page gets the plain card (`tone="plain"`,
 * the default): the card surface, with charcoal in dark mode.
 */
export default function PageSky({ label, eyebrow, big, sub, center, gap = 0, overlap = true, small, tone = "plain", children }: {
  label?: string;
  eyebrow?: string;
  big?: React.ReactNode;
  sub?: React.ReactNode;
  center?: boolean;
  /** The parent's row gap in px, so the overlap stays 56px. */
  gap?: number;
  /** A word or a name rather than a number: a smaller headline. */
  small?: boolean;
  /** False when the next element is not a card: the sky then ends with ordinary spacing. */
  overlap?: boolean;
  /** "freedom" is the yellow card, for the Freedom Date only. Everything else is "plain". */
  tone?: "freedom" | "plain";
  children?: React.ReactNode;
}) {
  return (
    <div className="uf-sky-wrap" style={{ marginBottom: overlap ? -(56 + gap) : 24 }}>
      <section className={tone === "freedom" ? "uf-sky" : "uf-sky uf-sky--plain"} aria-label={label ?? eyebrow} style={{ paddingBottom: overlap ? 84 : 26 }}>
        {label && <div className="uf-sky-top"><h2 className="uf-sky-hello">{label}</h2></div>}
        {(eyebrow || big != null) && (
          <div className="uf-sky-hero" style={{ paddingRight: 0, textAlign: center ? "center" : undefined, marginTop: label ? 22 : 0 }}>
            {eyebrow && <div className="uf-sky-eb">{eyebrow}</div>}
            {big != null && <div className="uf-sky-big" style={small ? { fontSize: "clamp(40px, 11vw, 56px)", letterSpacing: "-.04em" } : center ? { fontSize: "clamp(72px, 26vw, 120px)" } : undefined}>{big}</div>}
            {sub && <div className="uf-sky-sub">{sub}</div>}
          </div>
        )}
        {children && <div style={{ position: "relative", zIndex: 1, marginTop: 18 }}>{children}</div>}
      </section>
    </div>
  );
}
