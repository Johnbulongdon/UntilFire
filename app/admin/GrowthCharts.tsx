"use client";

// Plain HTML/SVG charts for the admin Growth tab. Colours come from the
// --uf-chart-* tokens so they work in light and dark; series also differ by
// dash and marker, so meaning never depends on colour alone.

const mutedText: React.CSSProperties = { color: "var(--uf-ink-2)", fontSize: 12 };
const box: React.CSSProperties = {
  background: "var(--uf-card)",
  border: "1px solid var(--uf-border)",
  padding: "10px 12px",
  margin: "0 0 8px",
};
const barTrack: React.CSSProperties = { position: "relative", height: 12, marginBottom: 3 };

export interface ChartFunnelRow {
  key: string;
  label: string;
  current: number;
  previous: number;
  /** "% of previous step" label, or null when not applicable */
  rateText: string | null;
  /** "▲ +37%" style change vs the previous period */
  changeText: string;
}

export function FunnelChart({ rows, worstKey }: { rows: ChartFunnelRow[]; worstKey: string | null }) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.current, r.previous)));
  const w = (n: number) => `${(n / max) * 100}%`;
  return (
    <div style={box}>
      <div style={{ ...mutedText, display: "flex", gap: 16, marginBottom: 8 }}>
        <span><Swatch fill="var(--uf-chart-1)" /> This period</span>
        <span><Swatch fill="transparent" border="var(--uf-chart-2)" /> Previous period (outlined)</span>
      </div>
      {rows.map((r) => (
        <div key={r.key} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 10, marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: r.key === worstKey ? 700 : 400 }}>{r.label}</div>
          <div>
            <div style={barTrack}>
              <div style={{ width: w(r.current), minWidth: r.current ? 2 : 0, height: "100%", background: "var(--uf-chart-1)" }} />
            </div>
            <div style={barTrack}>
              {r.previous > 0 && <div style={{ width: w(r.previous), minWidth: 4, height: "100%", border: "2px solid var(--uf-chart-2)", boxSizing: "border-box" }} />}
            </div>
            <div style={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
              <b>{r.current}</b> this period · {r.previous} previous · {r.changeText}
              {r.rateText ? ` · ${r.rateText} of previous step` : ""}
              {r.key === worstKey ? <b> · BIGGEST DROP</b> : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Swatch({ fill, border }: { fill: string; border?: string }) {
  return (
    <span
      style={{
        display: "inline-block", width: 14, height: 10, verticalAlign: "middle",
        background: fill, border: border ? `2px solid ${border}` : undefined, boxSizing: "border-box",
      }}
    />
  );
}

export interface LineSeries {
  name: string;
  color: string;
  dash?: string;
  /** "circle" | "square" | "triangle" */
  marker: "circle" | "square" | "triangle" | "none";
  /** draw thin and semi-transparent (previous period) */
  faint?: boolean;
  values: number[];
}

function Marker({ kind, x, y, color }: { kind: LineSeries["marker"]; x: number; y: number; color: string }) {
  if (kind === "none") return null;
  if (kind === "square") return <rect x={x - 3} y={y - 3} width={6} height={6} fill={color} />;
  if (kind === "triangle") return <polygon points={`${x},${y - 4} ${x + 4},${y + 3} ${x - 4},${y + 3}`} fill={color} />;
  return <circle cx={x} cy={y} r={3.5} fill={color} />;
}

export function LineChart({
  title, labels, series, height = 190, labelPoints = false,
}: {
  title: string;
  labels: string[];
  series: LineSeries[];
  height?: number;
  /** print the value above each point (use for tiny counts) */
  labelPoints?: boolean;
}) {
  const W = 760, L = 34, R = 26, T = 14, B = 26;
  const H = height;
  const n = labels.length;
  const rawMax = Math.max(1, ...series.flatMap((s) => s.values));
  const max = rawMax <= 4 ? rawMax + 1 : Math.ceil(rawMax / 4) * 4;
  const x = (i: number) => L + (n <= 1 ? (W - L - R) / 2 : (i / (n - 1)) * (W - L - R));
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const ticks = max <= 4 ? Array.from({ length: max + 1 }, (_, k) => k) : [0, 1, 2, 3, 4].map((k) => (max * k) / 4);
  const every = Math.ceil(n / 8);
  return (
    <div style={box}>
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{title}</div>
      <div style={{ ...mutedText, display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 4 }}>
        {series.map((s) => (
          <span key={s.name} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width={26} height={10} aria-hidden>
              <line x1={0} x2={26} y1={5} y2={5} stroke={s.color} strokeWidth={s.faint ? 1.5 : 2} strokeDasharray={s.dash} opacity={s.faint ? 0.55 : 1} />
              <Marker kind={s.marker} x={13} y={5} color={s.color} />
            </svg>
            {s.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={title} style={{ display: "block" }}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--uf-chart-grid)" />
            <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--uf-chart-axis)">{t}</text>
          </g>
        ))}
        {labels.map((d, i) =>
          i % every === 0 || i === n - 1 ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--uf-chart-axis)">{d}</text>
          ) : null,
        )}
        {series.map((s) => (
          <g key={s.name} opacity={s.faint ? 0.55 : 1}>
            <polyline
              fill="none" stroke={s.color} strokeWidth={s.faint ? 1.5 : 2} strokeDasharray={s.dash}
              points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            />
            {s.values.map((v, i) => (
              <g key={i}>
                <Marker kind={s.marker} x={x(i)} y={y(v)} color={s.color} />
                {labelPoints && v > 0 ? (
                  <text x={x(i)} y={y(v) - 8} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--uf-ink)">{v}</text>
                ) : null}
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SourceChart({
  rows,
}: {
  rows: { source: string; visitors: number; signups: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  return (
    <div style={box}>
      {rows.map((r) => (
        <div key={r.source} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 10, marginBottom: 6, alignItems: "center" }}>
          <div style={{ fontSize: 13 }}>{r.source}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: `${(r.visitors / max) * 70}%`, minWidth: 2, height: 14, background: "var(--uf-chart-1)" }} />
            <span style={{ fontSize: 12, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              <b>{r.visitors}</b> visitors · {r.signups} sign-ups ({r.visitors ? ((r.signups / r.visitors) * 100).toFixed(1) : "0.0"}%)
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MrrBar({ mrr, goal }: { mrr: number; goal: number }) {
  const p = Math.min(100, (mrr / goal) * 100);
  return (
    <div style={box}>
      <div style={{ fontSize: 13, marginBottom: 6 }}>
        <b>${mrr.toFixed(2)}</b> of ${goal.toLocaleString("en-US")} goal ({((mrr / goal) * 100).toFixed(1)}%)
      </div>
      <div style={{ height: 16, background: "var(--uf-surface-2)", border: "1px solid var(--uf-border)" }}>
        <div style={{ width: `${p}%`, minWidth: mrr > 0 ? 3 : 0, height: "100%", background: "var(--uf-chart-1)" }} />
      </div>
      <div style={{ ...mutedText, marginTop: 4 }}>
        ${Math.max(0, goal - mrr).toFixed(2)} to go
      </div>
    </div>
  );
}

export const SERIES_COLORS = {
  visitors: { color: "var(--uf-chart-1)", marker: "circle" as const },
  calc: { color: "var(--uf-chart-2)", dash: "6 3", marker: "square" as const },
  result: { color: "var(--uf-chart-3)", dash: "2 3", marker: "triangle" as const },
};
