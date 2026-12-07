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
interface GrowthData {
  configured: boolean;
  needs?: string[];
  error?: string;
  funnel?: FunnelRow[];
  byDay?: {
    day: string;
    visited: number;
    calc: number;
    result: number;
    signup: number;
    shares: number;
  }[];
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
  const label = days === 7 ? "week" : `${days} days`;

  return (
    <div style={{ color: "var(--uf-ink)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <label style={{ fontSize: 13 }}>
          Range:{" "}
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value) as 7 | 30 | 90)}
            style={{ fontSize: 13, padding: "4px 8px" }}
          >
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
          </select>
        </label>
        <span style={note}>
          Unique people. Team (PostHog cohort 582135) and bots removed. Compared with the {days} days before.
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
                rateText: i === 0 || s.key === "guest" || !prev ? null : pct(s.current, prev.current),
              };
            })}
          />
          <Table
            head={[
              "Step",
              `This ${label}`,
              `Previous ${days} days`,
              "Change",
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

          <H2>2. By day</H2>
          <LineChart
            title="Visitors, calculator starts and results per day"
            days={(data.byDay ?? []).map((r) => r.day)}
            series={[
              { name: "Visitors", ...SERIES_COLORS.visitors, values: (data.byDay ?? []).map((r) => r.visited) },
              { name: "Calc starts", ...SERIES_COLORS.calc, values: (data.byDay ?? []).map((r) => r.calc) },
              { name: "Results", ...SERIES_COLORS.result, values: (data.byDay ?? []).map((r) => r.result) },
            ]}
          />
          <LineChart
            title="Sign-ups per day (own scale, small numbers)"
            height={110}
            labelPoints
            days={(data.byDay ?? []).map((r) => r.day)}
            series={[
              { name: "Sign-ups", color: "var(--uf-chart-1)", marker: "circle", values: (data.byDay ?? []).map((r) => r.signup) },
            ]}
          />
          <Table
            head={["Day", "Visitors", "Calc starts", "Results", "Sign-ups", "Sky shares"]}
          >
            {(data.byDay ?? []).map((r) => (
              <tr key={r.day}>
                <td style={{ ...td, ...first }}>{r.day}</td>
                <td style={td}>{r.visited}</td>
                <td style={td}>{r.calc}</td>
                <td style={td}>{r.result}</td>
                <td style={td}>{r.signup}</td>
                <td style={td}>{r.shares}</td>
              </tr>
            ))}
          </Table>

          <H2>3. By source</H2>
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

      <H2>4. Money and users</H2>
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
