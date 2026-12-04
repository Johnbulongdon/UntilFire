/**
 * Freedom buddy checks: the shared rules, and the privacy contract in the
 * migration (a buddy reads a percent, weeks closer and a step name, nothing
 * else, and cannot write).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUDDY_NEVER, BUDDY_SEES, STEP_LABELS, buddyTodayItems, cheerKey, freedomPct, isStepKind, monthsUntil, stepKey, weeksCloser, type BuddyStatus } from "../lib/buddy-shared.ts";
import { webTodayItems } from "../lib/today-web.ts";

// Same whole percent as Home ("23%").
assert.equal(freedomPct(0), 0);
assert.equal(freedomPct(0.004), 1, "never 0% once something is saved");
assert.equal(freedomPct(0.234), 23);
assert.equal(freedomPct(0.999), 99, "never 100% before it is all there");
assert.equal(freedomPct(1), 100);

// Weeks closer: months moved × 52/12, never negative, no baseline means 0.
assert.equal(weeksCloser(120, 119), 4);
assert.equal(weeksCloser(120, 121), 0);
assert.equal(weeksCloser(null, 100), 0);
assert.equal(weeksCloser(100, null), 0);
assert.equal(monthsUntil(null), null);
assert.equal(monthsUntil(new Date("2026-12-04T00:00:00Z"), new Date("2026-12-04T00:00:00Z")), 0);

// Step names are a fixed list and carry no amounts.
for (const [kind, label] of Object.entries(STEP_LABELS)) {
  assert.ok(isStepKind(kind));
  assert.ok(!/[\d$€£%]/.test(label), `step label has no figures: ${label}`);
}
assert.ok(!isStepKind("anything else") && !isStepKind(null));
assert.deepEqual([...BUDDY_NEVER], ["Dollar amounts", "Accounts", "Spending"]);
assert.equal(BUDDY_SEES.length, 3);

// Today items.
const now = Date.parse("2026-12-04T12:00:00Z");
const ago = (h: number) => new Date(now - h * 3_600_000).toISOString();
const status: BuddyStatus = {
  mePaused: false, paused: false,
  buddy: { name: "Sam", pct: 41, weeksCloser: 3,
    steps: [{ id: "s1", kind: "step_done", label: "Topped up the safety pot", at: ago(2), cheered: false }, { id: "s2", kind: "step_done", label: "Invested this month", at: ago(3), cheered: true }, { id: "s3", kind: "step_done", label: "Funded a goal", at: ago(24 * 5), cheered: false }],
    cheers: [{ id: "c1", kind: "cheer", label: "Funded a goal", at: ago(5) }] },
};
const items = buddyTodayItems(status, new Set(), now);
assert.deepEqual(items.map((i) => i.kind), ["buddy-step", "buddy-cheer"], "only the fresh, uncheered step and the cheer");
assert.equal(items[0].kind === "buddy-step" && items[0].eventId, "s1");
assert.equal(buddyTodayItems(status, new Set([stepKey("s1"), cheerKey("c1")]), now).length, 0, "answered items leave");
assert.equal(buddyTodayItems({ ...status, paused: true }, new Set(), now).length, 0, "nothing while paused");
assert.equal(buddyTodayItems({ buddy: null, mePaused: false, paused: false }, new Set(), now).length, 0, "nothing without a buddy");

// They join the website's list, ahead of the rest, and ack away by key.
const list = webTodayItems({ rows: [], bills: [], progress: { done: [], acks: [] }, buddy: status, now: new Date(now) });
assert.ok(list.items.some((i) => i.kind === "buddy-step") && list.items.some((i) => i.kind === "buddy-cheer"));
const after = webTodayItems({ rows: [], bills: [], progress: { done: [], acks: [stepKey("s1"), cheerKey("c1")] }, buddy: status, now: new Date(now) });
assert.equal(after.items.length, 0);

// The migration: privacy contract.
const sql = readFileSync(new URL("../supabase/migrations/20261204170000_freedom_buddy.sql", import.meta.url), "utf8");
const code = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const policies = [...code.matchAll(/CREATE POLICY[^;]*;/gs)].map((m) => m[0]);
assert.equal(policies.length, 3, "three read policies");
for (const p of policies) {
  assert.match(p, /FOR SELECT/, "policies only read");
  assert.match(p, /ON public\.(buddies|buddy_snapshots|buddy_events)\b/, "policies only on buddy tables");
}
assert.ok(!/FOR (INSERT|UPDATE|DELETE|ALL)/.test(code.replace(/GRANT ALL[^;]*;/g, "")), "no client write policy");
assert.match(code, /GRANT SELECT ON public\.buddies, public\.buddy_snapshots, public\.buddy_events TO authenticated/);
assert.match(code, /REVOKE ALL ON public\.buddy_invites/);
for (const money of ["expenses", "net_worth", "plaid", "accounts", "balance", "amount", "user_budget", "goals"]) {
  assert.ok(!new RegExp(`\b${money}\b`, "i").test(code), `migration never touches ${money}`);
}
assert.match(code, /ENABLE ROW LEVEL SECURITY/g);
for (const t of ["buddy_invites", "buddies", "buddy_snapshots", "buddy_events", "buddy_baselines"]) assert.ok(code.replace(/\s+/g, " ").includes(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY`), `${t} has RLS`);
assert.match(code, /AND NOT b\.a_paused AND NOT b\.b_paused/, "paused pairs are not readable");
assert.match(code, /buddy_events_one_cheer/, "max one cheer per step");

console.log("buddy checks passed");
