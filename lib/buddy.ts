import type { SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { BUDDY_INVITE_TTL_DAYS, weeksCloser, type BuddyEventView, type BuddyStatus } from "./buddy-shared";

/**
 * Freedom buddy, server side. Every write goes through the service-role client
 * behind /api/buddy/*; those routes take the caller from their own session and
 * never from the request body. See supabase/migrations/20261204170000_freedom_buddy.sql
 * for what a buddy may read (a percent, weeks closer, a step name).
 */
type Admin = SupabaseClient<any, any, any>;

export interface Pair { id: string; user_a: string; user_b: string; a_paused: boolean; b_paused: boolean; created_at: string }

export const mintBuddyToken = () => randomBytes(24).toString("base64url");
export const buddyInviteExpiry = () => new Date(Date.now() + BUDDY_INVITE_TTL_DAYS * 86_400_000).toISOString();

export async function pairFor(admin: Admin, userId: string): Promise<Pair | null> {
  const { data } = await admin.from("buddies").select("id, user_a, user_b, a_paused, b_paused, created_at")
    .or(`user_a.eq.${userId},user_b.eq.${userId}`).maybeSingle();
  return (data as Pair | null) ?? null;
}
export const otherOf = (pair: Pair, me: string) => (pair.user_a === me ? pair.user_b : pair.user_a);
export const mePaused = (pair: Pair, me: string) => (pair.user_a === me ? pair.a_paused : pair.b_paused);

/** First name only: that is all a buddy is told about who you are. */
export async function firstName(admin: Admin, userId: string): Promise<string> {
  const { data } = await admin.from("profiles").select("display_name").eq("user_id", userId).maybeSingle();
  const name = String((data as { display_name?: string } | null)?.display_name ?? "").trim().split(/\s+/)[0] ?? "";
  return name.slice(0, 24) || "Your buddy";
}

const RECENT_DAYS = 7;

/** Everything the screens need, in one trip. Reads only the three buddy tables. */
export async function buddyStatus(admin: Admin, me: string): Promise<BuddyStatus> {
  const pair = await pairFor(admin, me);
  if (!pair) return { buddy: null, mePaused: false, paused: false };
  const paused = pair.a_paused || pair.b_paused;
  const other = otherOf(pair, me);
  const name = await firstName(admin, other);
  if (paused) return { buddy: { name, pct: null, weeksCloser: null, steps: [], cheers: [] }, mePaused: mePaused(pair, me), paused };

  // Only what happened since you became buddies, and lately.
  const since = new Date(Math.max(new Date(pair.created_at).getTime(), Date.now() - RECENT_DAYS * 86_400_000)).toISOString();
  const [{ data: snap }, { data: theirs }, { data: mine }] = await Promise.all([
    admin.from("buddy_snapshots").select("pct_to_freedom, weeks_closer_month").eq("user_id", other).maybeSingle(),
    admin.from("buddy_events").select("id, kind, label, created_at").eq("user_id", other).gte("created_at", since).order("created_at", { ascending: false }).limit(20),
    admin.from("buddy_events").select("ref_event_id").eq("user_id", me).eq("kind", "cheer").gte("created_at", since),
  ]);
  const cheered = new Set((mine ?? []).map((r: { ref_event_id: string }) => r.ref_event_id));
  const view = (e: { id: string; kind: "step_done" | "cheer"; label: string; created_at: string }): BuddyEventView =>
    ({ id: e.id, kind: e.kind, label: e.label, at: e.created_at, ...(e.kind === "step_done" ? { cheered: cheered.has(e.id) } : {}) });
  const events = (theirs ?? []).map(view);
  return {
    buddy: {
      name,
      pct: snap ? (snap as { pct_to_freedom: number }).pct_to_freedom : null,
      weeksCloser: snap ? (snap as { weeks_closer_month: number }).weeks_closer_month : null,
      steps: events.filter((e) => e.kind === "step_done").slice(0, 3),
      cheers: events.filter((e) => e.kind === "cheer").slice(0, 3),
    },
    mePaused: mePaused(pair, me),
    paused: false,
  };
}

/**
 * Store the caller's own snapshot. `monthsToFreedom` stays in a table no buddy
 * can read; only the weeks it moved this month goes in the shared snapshot.
 */
export async function writeSnapshot(admin: Admin, userId: string, pct: number, monthsToFreedom: number | null): Promise<number> {
  const month = new Date().toISOString().slice(0, 7);
  let weeks = 0;
  if (monthsToFreedom != null) {
    const { data: base } = await admin.from("buddy_baselines").select("month, months_to_freedom").eq("user_id", userId).maybeSingle();
    const b = base as { month: string; months_to_freedom: number } | null;
    if (!b || b.month !== month) {
      await admin.from("buddy_baselines").upsert({ user_id: userId, month, months_to_freedom: monthsToFreedom, updated_at: new Date().toISOString() });
    } else {
      weeks = weeksCloser(Number(b.months_to_freedom), monthsToFreedom);
    }
  }
  await admin.from("buddy_snapshots").upsert({ user_id: userId, pct_to_freedom: pct, weeks_closer_month: weeks, updated_at: new Date().toISOString() });
  return weeks;
}
