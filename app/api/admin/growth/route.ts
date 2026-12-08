import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import { FunnelEvents as E } from "@/lib/analytics-events";

/**
 * Admin Growth tab data: unique people per funnel step from PostHog (HogQL),
 * for the chosen period and the previous period of equal length.
 * Env: POSTHOG_PERSONAL_API_KEY, POSTHOG_PROJECT_ID, optional POSTHOG_HOST.
 */

const INTERNAL_COHORT_ID = 582135;
const DAY_OPTIONS = [7, 30, 90];

// Step order matters: the funnel table renders in this order.
const GROWTH_STEPS = [
  { key: "visited", label: "Visited site", events: [E.LANDING_VIEWED] },
  {
    key: "calc",
    label: "Started calculator",
    events: [E.CALCULATOR_STEP_VIEWED, E.CITY_PLAN_STARTED],
  },
  { key: "result", label: "Saw result", events: [E.CALCULATOR_REVEALED] },
  {
    key: "cta",
    label: "Clicked save / sign up",
    events: [E.REVEAL_CTA_CLICKED],
  },
  {
    key: "guest",
    label: "Peeked at Home (guest)",
    events: [E.GUEST_HOME_VIEWED],
  },
  { key: "signup", label: "Signed up (new account)", events: [E.SIGNUP_NEW_USER] },
  { key: "pro", label: "Started Pro", events: [E.CHECKOUT_SUCCEEDED] },
] as const;

function host(): string {
  const explicit = process.env.POSTHOG_HOST;
  if (explicit) return explicit.replace(/\/$/, "");
  // NEXT_PUBLIC_POSTHOG_HOST is the ingestion host (us.i.posthog.com); the
  // query API lives on the app host (us.posthog.com).
  const pub = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (pub) return pub.replace(/\/$/, "").replace(".i.posthog.com", ".posthog.com");
  return "https://us.posthog.com";
}

const q = (events: readonly string[]) =>
  "(" + events.map((e) => `'${e}'`).join(",") + ")";

const REAL_PEOPLE = `
  person_id NOT IN COHORT ${INTERNAL_COHORT_ID}
  AND NOT match(coalesce(properties.$raw_user_agent, ''), '(?i)bot|crawl|spider|headless|lighthouse|preview|monitor')
  AND NOT match(coalesce(properties.$browser, ''), '(?i)bot|crawl|spider|headless')
  AND coalesce(properties.$os, '') != 'Linux'
  AND properties.$geoip_city_name IS NOT NULL
  AND properties.$geoip_city_name NOT IN ('Council Bluffs', 'The Dalles', 'Boardman', 'Ashburn', 'Santa Clara')`;

async function hogql(query: string, name: string): Promise<unknown[][]> {
  const res = await fetch(
    `${host()}/api/projects/${process.env.POSTHOG_PROJECT_ID}/query/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
      },
      body: JSON.stringify({ name, query: { kind: "HogQLQuery", query } }),
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new Error(`PostHog ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const json = (await res.json()) as { results?: unknown[][] };
  return json.results ?? [];
}

function sourceLabel(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (!s || s === "$direct" || s === "direct") return "Direct";
  if (s === "share-sky") return "Save my sky share";
  if (s.startsWith("organic-")) return `Search: ${s.slice(8)}`;
  if (s.startsWith("referral-")) return s.slice(9);
  return s;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  if (!process.env.POSTHOG_PERSONAL_API_KEY || !process.env.POSTHOG_PROJECT_ID) {
    return NextResponse.json({
      configured: false,
      needs: ["POSTHOG_PERSONAL_API_KEY", "POSTHOG_PROJECT_ID"],
    });
  }

  const requested = Number(req.nextUrl.searchParams.get("days"));
  const days = DAY_OPTIONS.includes(requested) ? requested : 7;

  // One query per table, run in parallel.
  const stepCols = GROWTH_STEPS.map(
    (s) => `
    uniqIf(person_id, event IN ${q(s.events)} AND timestamp >= now() - INTERVAL ${days} DAY) AS cur_${s.key},
    uniqIf(person_id, event IN ${q(s.events)} AND timestamp < now() - INTERVAL ${days} DAY) AS prev_${s.key}`,
  ).join(",");
  const allEvents = [
    ...GROWTH_STEPS.flatMap((s) => s.events),
    E.SKY_CARD_SHARED,
  ];

  const funnelSql = `
    SELECT ${stepCols}
    FROM events
    WHERE timestamp >= now() - INTERVAL ${days * 2} DAY
      AND event IN ${q(allEvents)}
      AND ${REAL_PEOPLE}`;

  // Trend: unit = 1 day (week view) or 7-day buckets (month, quarter), counted
  // back from today so the previous period lines up bucket for bucket.
  const unit = days === 7 ? 1 : 7;
  const buckets = days === 7 ? 7 : days === 30 ? 4 : 13;
  const trendSql = `
    SELECT intDiv(dateDiff('day', toDate(timestamp), toDate(now())), ${unit}) AS idx,
      ${GROWTH_STEPS.map(
        (s) => `uniqIf(person_id, event IN ${q(s.events)}) AS ${s.key}`,
      ).join(",")},
      uniqIf(person_id, event = '${E.SKY_CARD_SHARED}') AS shares
    FROM events
    WHERE timestamp >= now() - INTERVAL ${buckets * 2 * unit + 1} DAY
      AND event IN ${q(allEvents)}
      AND ${REAL_PEOPLE}
    GROUP BY idx HAVING idx >= 0 AND idx < ${buckets * 2}
    ORDER BY idx`;

  // History: last N calendar weeks / months / quarters (+1 older row so the
  // oldest shown row also has a % change).
  const hist =
    days === 7
      ? { fn: "toStartOfWeek(timestamp, 1)", now: "toStartOfWeek(now(), 1)", back: "9 WEEK", rows: 9 }
      : days === 30
        ? { fn: "toStartOfMonth(timestamp)", now: "toStartOfMonth(now())", back: "7 MONTH", rows: 7 }
        : { fn: "toStartOfQuarter(timestamp)", now: "toStartOfQuarter(now())", back: "15 MONTH", rows: 5 };
  const historySql = `
    SELECT toString(toDate(${hist.fn})) AS period,
      uniqIf(person_id, event IN ${q(GROWTH_STEPS[0].events)}) AS visited,
      uniqIf(person_id, event IN ${q(GROWTH_STEPS[5].events)}) AS signup
    FROM events
    WHERE timestamp >= ${hist.now} - INTERVAL ${hist.back}
      AND event IN ${q([...GROWTH_STEPS[0].events, ...GROWTH_STEPS[5].events])}
      AND ${REAL_PEOPLE}
    GROUP BY period ORDER BY period`;

  // Source is taken from the visitor's landing event: our own source label
  // (landing_source: ?source=, utm, search engine, referral host), else the
  // referring domain, else direct.
  const sourceSql = `
    SELECT src, count() AS visitors, sum(r) AS results, sum(s) AS signups
    FROM (
      SELECT person_id,
        anyIf(coalesce(nullIf(toString(properties.landing_source), ''), nullIf(toString(properties.$referring_domain), ''), '$direct'), event = '${E.LANDING_VIEWED}') AS src,
        max(if(event IN ${q(GROWTH_STEPS[2].events)}, 1, 0)) AS r,
        max(if(event IN ${q(GROWTH_STEPS[5].events)}, 1, 0)) AS s,
        max(if(event = '${E.LANDING_VIEWED}', 1, 0)) AS v
      FROM events
      WHERE timestamp >= now() - INTERVAL ${days} DAY
        AND event IN ${q([E.LANDING_VIEWED, ...GROWTH_STEPS[2].events, ...GROWTH_STEPS[5].events])}
        AND ${REAL_PEOPLE}
      GROUP BY person_id
      HAVING v = 1
    )
    GROUP BY src ORDER BY visitors DESC LIMIT 40`;

  try {
    const [funnelRows, trendRows, sourceRows, historyRows] = await Promise.all([
      hogql(funnelSql, "admin growth funnel"),
      hogql(trendSql, "admin growth trend"),
      hogql(sourceSql, "admin growth by source"),
      hogql(historySql, "admin growth history"),
    ]);

    const f = funnelRows[0] ?? [];
    const funnel = GROWTH_STEPS.map((s, i) => ({
      key: s.key,
      label: s.label,
      events: s.events,
      current: Number(f[i * 2] ?? 0),
      previous: Number(f[i * 2 + 1] ?? 0),
    }));

    // Oldest first. Position p: current bucket idx = N-1-p, previous = 2N-1-p.
    const byIdx = new Map<number, number[]>();
    for (const r of trendRows) byIdx.set(Number(r[0]), r.slice(1).map(Number));
    const cell = (idx: number, col: number) => byIdx.get(idx)?.[col] ?? 0;
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const trend = Array.from({ length: buckets }, (_, p) => {
      const cur = buckets - 1 - p;
      const prev = 2 * buckets - 1 - p;
      const start = new Date(today.getTime() - (cur * unit + unit - 1) * 86400000);
      const row = (idx: number) => ({
        visited: cell(idx, 0),
        calc: cell(idx, 1),
        result: cell(idx, 2),
        signup: cell(idx, 5),
        shares: cell(idx, 7),
      });
      return {
        start: start.toISOString().slice(0, 10),
        ...row(cur),
        prev: row(prev),
      };
    });

    const history = historyRows
      .map((r) => ({ period: String(r[0]), visitors: Number(r[1]), signups: Number(r[2]) }))
      .slice(-hist.rows);

    // Merge labels that collapse to the same name (e.g. direct variants).
    const merged = new Map<string, { visitors: number; results: number; signups: number }>();
    for (const r of sourceRows) {
      const label = sourceLabel(String(r[0] ?? ""));
      const m = merged.get(label) ?? { visitors: 0, results: 0, signups: 0 };
      m.visitors += Number(r[1]);
      m.results += Number(r[2]);
      m.signups += Number(r[3]);
      merged.set(label, m);
    }
    const bySource = [...merged.entries()]
      .map(([source, v]) => ({ source, ...v }))
      .sort((a, b) => b.visitors - a.visitors);

    return NextResponse.json({ configured: true, days, unit, funnel, trend, history, bySource });
  } catch (e) {
    return NextResponse.json(
      { configured: true, error: e instanceof Error ? e.message : "PostHog query failed" },
      { status: 502 },
    );
  }
}
