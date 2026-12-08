"use client";

import { useEffect, useState } from "react";
import { FunnelChart, LineChart, MrrBar, SERIES_COLORS, SourceChart } from "./GrowthCharts";

export interface AdminOverview {
  totalUsers: number;
  newLast7d: number;
  newLast30d: number;
  activePro: number;
  mrr: number;
  waitlistCount: number;
  feedbackCount: number;
}

interface FunnelRow {
  key: string;
  label: string;
  events: string[];
  current: number;
  previous: number;
}
interface TrendCounts {
  visited: number;
  calc: number;
  result: number;
  signup: number;
  shares: number;
}
interface TrendRow extends TrendCounts {
  start: string;
  prev: TrendCounts;
}
interface GrowthData {
  configured: boolean;
  needs?: string[];
  error?: string;
  funnel?: FunnelRow[];
  unit?: number;
  trend?: TrendRow[];
  history?: { period: string; visitors: number; signups: number }[];
  bySource?: {
    source: string;
    visitors: number;
    results: number;
    signups: number;
  }[];
}

const MRR_GOAL = 3000;

const th: React.CSSProperties = {
  border: "1px solid var(--uf-border)",
  padding: "5px 8px",
  textAlign: "right",
  background: "var(--uf-ground)",
  color: "var(--uf-ink)",
  fontWeight: 700,
};
const td: React.CSSProperties = {
  border: "1px solid var(--uf-border)",
  padding: "5px 8px",
  textAlign: "right",
  color: "var(--uf-ink)",
  fontVariantNumeric: "tabular-nums",
};
const first: React.CSSProperties = { textAlign: "left" };

function pct(n: number, d: number, digits = 0): string {
  if (!d) return "—";
  return `${((n / d) * 100).toFixed(digits)}%`;
}
function change(cur: number, prev: number): string {
  const d = cur - prev;
  if (prev === 0 && cur > 0) return "new";
  return d > 0 ? `+${d}` : String(d);
}
/** "▲ +37%", "▼ −17%", "new" (previous was 0) or "0%"; arrows keep it readable without colour. */
function pctChange(cur: number, prev: number): string {
  if (prev === 0) return cur > 0 ? "new" : "—";
  const p = Math.round(((cur - prev) / prev) * 100);
  if (p === 0) return "0%";
  return p > 0 ? `▲ +${p}%` : `▼ −${Math.abs(p)}%`;
}

const MODES: { days: 7 | 30 | 90; label: string; hist: string; unit: string }[] = [
  { days: 7, label: "Week vs last week", hist: "8 weeks", unit: "Week of" },
  { days: 30, label: "Month vs last month", hist: "6 months", unit: "Month" },
  { days: 90, label: "Quarter vs last quarter", hist: "4 quarters", unit: "Quarter" },
];

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          borderCollapse: "collapse",
          width: "100%",
          fontSize: 13,
          background: "var(--uf-card)",
        }}
      >
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} style={{ ...th, ...(i === 0 ? first : {}) }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: 15, margin: "20px 0 6px", color: "var(--uf-ink)" }}>
      {children}
    </h2>
  );
}

export default function GrowthTab({
  token,
  overview,
}: {
  token: string;
  overview: AdminOverview | null;
}) {
  const [days, setDays] = useState<7 | 30 | 90>(7);
  const [data, setData] = useState<GrowthData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    fetch(`/api/admin/growth?days=${days}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => live && setData(d))
      .catch(() => live && setData({ configured: true, error: "Failed to load" }))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [token, days]);

  const funnel = data?.funnel ?? [];
  // Biggest drop = lowest "% of previous step" among steps after the first,
  // ignoring Guest Home (an optional side step, not a gate).
  let worstKey: string | null = null;
  let worstRate = Infinity;
  funnel.forEach((s, i) => {
    if (i === 0 || s.key === "guest") return;
    const prev = funnel.slice(0, i).reverse().find((p) => p.key !== "guest");
    if (!prev || prev.current === 0) return;
    const rate = s.current / prev.current;
    if (rate < worstRate) {
      worstRate = rate;
      worstKey = s.key;
    }
  });

  const note: React.CSSProperties = { color: "var(--uf-ink-2)", fontSize: 12 };
  const mode = MODES.find((m) => m.days === days) ?? MODES[0];
  const trend = data?.trend ?? [];
  const histAll = data?.history ?? [];
  const histStart = Math.max(0, histAll.length - (mode.days === 7 ? 8 : mode.days === 30 ? 6 : 4));
  const weekly = (data?.unit ?? 1) === 7;
  const trendLabels = trend.map((r) => r.start.slice(5));

  return (
    <div style={{ color: "var(--uf-ink)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div role="group" aria-label="Comparison" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {MODES.map((m) => (
            <button
              key={m.days}
              type="button"
              aria-pressed={days === m.days}
              onClick={() => setDays(m.days)}
              style={{
                fontSize: 13,
                padding: "5px 12px",
                borderRadius: 999,
                cursor: "pointer",
                border: "1px solid var(--uf-ink)",
                background: days === m.days ? "var(--uf-ink)" : "var(--uf-card)",
                color: days === m.days ? "var(--uf-card)" : "var(--uf-ink)",
                fontWeight: days === m.days ? 700 : 400,
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span style={note}>
          Unique people. Team (PostHog cohort 582135), bots and data-centre visits (Linux, unknown city, Google cloud cities) removed. Funnel compares the last {days} days with the {days} days before.
        </span>
      </div>

      {data && !data.configured && (
        <p style={{ ...note, marginTop: 16 }}>
          PostHog is not connected for this admin page. Set{" "}
          {(data.needs ?? ["POSTHOG_PERSONAL_API_KEY", "POSTHOG_PROJECT_ID"]).join(" and ")}{" "}
          in the environment (optional: POSTHOG_HOST).
        </p>
      )}
      {data?.error && (
        <p style={{ color: "#DC2626", fontSize: 13 }}>{data.error}</p>
      )}
      {loading && <p style={note}>Loading&hellip;</p>}

      {data?.configured && !data.error && !loading && (
        <>
          <H2>1. Funnel</H2>
          <FunnelChart
            worstKey={worstKey}
            rows={funnel.map((s, i) => {
              const prev =
                i === 0 ? null : funnel.slice(0, i).reverse().find((p) => p.key !== "guest") ?? null;
              return {
                key: s.key,
                label: s.label,
                current: s.current,
                previous: s.previous,
                changeText: pctChange(s.current, s.previous),
                rateText: i === 0 || s.key === "guest" || !prev ? null : pct(s.current, prev.current),
              };
            })}
          />
          <Table
            head={[
              "Step",
              `Last ${days} days`,
              `Previous ${days} days`,
              "Change",
              "% change",
              "% of previous step",
              "% of visitors",
            ]}
          >
            {funnel.map((s, i) => {
              const prev =
                i === 0
                  ? null
                  : funnel.slice(0, i).reverse().find((p) => p.key !== "guest") ?? null;
              const worst = s.key === worstKey;
              return (
                <tr key={s.key} style={worst ? { fontWeight: 700 } : undefined}>
                  <td style={{ ...td, ...first }} title={s.events.join(", ")}>
                    {s.label}
                  </td>
                  <td style={td}>{s.current}</td>
                  <td style={td}>{s.previous}</td>
                  <td style={td}>{change(s.current, s.previous)}</td>
                  <td style={td}>{pctChange(s.current, s.previous)}</td>
                  <td style={td}>
                    {i === 0 || s.key === "guest" || !prev
                      ? "—"
                      : pct(s.current, prev.current)}
                    {worst ? " (biggest drop)" : ""}
                  </td>
                  <td style={td}>{pct(s.current, funnel[0]?.current ?? 0, 1)}</td>
                </tr>
              );
            })}
          </Table>
          <p style={note}>
            Hover a step name to see its PostHog event names. Guest Home is a side step, so
            the next step is compared with the one before it.
          </p>

          <H2>{weekly ? "2. By week" : "2. By day"}</H2>
          <LineChart
            title={`Visitors, calculator starts and results per ${weekly ? "week" : "day"}`}
            labels={trendLabels}
            series={[
              { name: "Visitors (previous period)", color: "var(--uf-chart-1)", dash: "3 4", marker: "none", faint: true, values: trend.map((r) => r.prev.visited) },
              { name: "Visitors", ...SERIES_COLORS.visitors, values: trend.map((r) => r.visited) },
              { name: "Calc starts", ...SERIES_COLORS.calc, values: trend.map((r) => r.calc) },
              { name: "Results", ...SERIES_COLORS.result, values: trend.map((r) => r.result) },
            ]}
          />
          <LineChart
            title={`Sign-ups per ${weekly ? "week" : "day"} (own scale, small numbers)`}
            height={110}
            labelPoints
            labels={trendLabels}
            series={[
              { name: "Sign-ups", color: "var(--uf-chart-1)", marker: "circle", values: trend.map((r) => r.signup) },
            ]}
          />
          <p style={note}>
            {weekly
              ? "Each point is a 7-day block ending today, labelled by its first day. Faint dashed line = the matching block of the previous period."
              : "Faint dashed line = the same days of the previous week."}
          </p>
          <Table
            head={[
              weekly ? "Week from" : "Day",
              "Visitors",
              "vs previous",
              "Calc starts",
              "Results",
              "Sign-ups",
              "Sky shares",
            ]}
          >
            {[...trend].reverse().map((r) => (
              <tr key={r.start}>
                <td style={{ ...td, ...first }}>{r.start}</td>
                <td style={td}>{r.visited}</td>
                <td style={td}>{pctChange(r.visited, r.prev.visited)}</td>
                <td style={td}>{r.calc}</td>
                <td style={td}>{r.result}</td>
                <td style={td}>{r.signup}</td>
                <td style={td}>{r.shares}</td>
              </tr>
            ))}
          </Table>

          <H2>3. History (last {mode.hist})</H2>
          <Table head={[mode.unit, "Visitors", "% change", "Sign-ups", "% change"]}>
            {histAll.slice(histStart).map((h, j, shown) => {
              const p = histAll[histStart + j - 1] ?? null;
              const partial = j === shown.length - 1;
              return (
                <tr key={h.period}>
                  <td style={{ ...td, ...first }}>
                    {h.period}
                    {partial ? " (so far)" : ""}
                  </td>
                  <td style={td}>{h.visitors}</td>
                  <td style={td}>{p ? pctChange(h.visitors, p.visitors) : "—"}</td>
                  <td style={td}>{h.signups}</td>
                  <td style={td}>{p ? pctChange(h.signups, p.signups) : "—"}</td>
                </tr>
              );
            })}
          </Table>
          <p style={note}>
            Calendar {days === 7 ? "weeks (Monday start)" : days === 30 ? "months" : "quarters"}; the
            latest row is still in progress, so its change is not a fair comparison yet.
          </p>

          <H2>4. By source</H2>
          <SourceChart rows={data.bySource ?? []} />
          <Table
            head={["Source", "Visitors", "Results", "Sign-ups", "Sign-up rate"]}
          >
            {(data.bySource ?? []).map((r) => (
              <tr key={r.source}>
                <td style={{ ...td, ...first }}>{r.source}</td>
                <td style={td}>{r.visitors}</td>
                <td style={td}>{r.results}</td>
                <td style={td}>{r.signups}</td>
                <td style={td}>{pct(r.signups, r.visitors, 1)}</td>
              </tr>
            ))}
          </Table>
          <p style={note}>
            Source = our ?source= label, UTM, search engine or referring site at first landing
            in the period; empty = Direct.
          </p>
        </>
      )}

      <H2>5. Money and users</H2>
      {overview && <MrrBar mrr={overview.mrr} goal={MRR_GOAL} />}
      {overview ? (
        <Table
          head={[
            "Total users",
            "New (7d)",
            "New (30d)",
            "Pro",
            "MRR",
            "Goal",
            "Waitlist",
            "Feedback",
          ]}
        >
          <tr>
            <td style={{ ...td, ...first }}>{overview.totalUsers}</td>
            <td style={td}>{overview.newLast7d}</td>
            <td style={td}>{overview.newLast30d}</td>
            <td style={td}>{overview.activePro}</td>
            <td style={td}>${overview.mrr.toFixed(2)}</td>
            <td style={td}>
              ${MRR_GOAL.toLocaleString("en-US")} ({pct(overview.mrr, MRR_GOAL, 1)})
            </td>
            <td style={td}>{overview.waitlistCount}</td>
            <td style={td}>{overview.feedbackCount}</td>
          </tr>
        </Table>
      ) : (
        <p style={note}>Loading&hellip;</p>
      )}
    </div>
  );
}
