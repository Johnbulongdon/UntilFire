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
  AND NOT match(coalesce(properties.$browser, ''), '(?i)bot|crawl|spider|headless')`;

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

  const daySql = `
    SELECT toString(toDate(timestamp)) AS day,
      ${GROWTH_STEPS.map(
        (s) => `uniqIf(person_id, event IN ${q(s.events)}) AS ${s.key}`,
      ).join(",")},
      uniqIf(person_id, event = '${E.SKY_CARD_SHARED}') AS shares
    FROM events
    WHERE timestamp >= now() - INTERVAL ${days} DAY
      AND event IN ${q(allEvents)}
      AND ${REAL_PEOPLE}
    GROUP BY day ORDER BY day DESC`;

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
    const [funnelRows, dayRows, sourceRows] = await Promise.all([
      hogql(funnelSql, "admin growth funnel"),
      hogql(daySql, "admin growth by day"),
      hogql(sourceSql, "admin growth by source"),
    ]);

    const f = funnelRows[0] ?? [];
    const funnel = GROWTH_STEPS.map((s, i) => ({
      key: s.key,
      label: s.label,
      events: s.events,
      current: Number(f[i * 2] ?? 0),
      previous: Number(f[i * 2 + 1] ?? 0),
    }));

    const byDay = dayRows.map((r) => ({
      day: String(r[0]),
      visited: Number(r[1]),
      calc: Number(r[2]),
      result: Number(r[3]),
      signup: Number(r[6]),
      shares: Number(r[8]),
    }));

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

    return NextResponse.json({ configured: true, days, funnel, byDay, bySource });
  } catch (e) {
    return NextResponse.json(
      { configured: true, error: e instanceof Error ? e.message : "PostHog query failed" },
      { status: 502 },
    );
  }
}
