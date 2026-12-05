/**
 * Freedom buddy, the parts the website, the phone and the server share.
 * Client-safe: no node imports, no Supabase.
 *
 * One friend. You cheer each other on. A buddy sees three things and no more:
 * how far you are to freedom (a whole percent), how many weeks closer you moved
 * this month, and the NAME of a step you finished. Never a dollar amount, an
 * account or spending, so nothing in this file carries one.
 */
import { progressPercent } from "./freedom-progress.ts";
import type { RungKind } from "./contribution-waterfall.ts";

export const BUDDY_INVITE_KEY = "uf_buddy_invite";
export const BUDDY_INVITE_TTL_DAYS = 14;
export const BUDDY_SITE = "https://www.untilfire.com";

export const buddyInviteUrl = (token: string) => `${BUDDY_SITE}/buddy/${token}`;

/** What the invite card tells the person a buddy can and cannot see. */
export const BUDDY_SEES = ["% of the way to freedom", "Weeks closer this month", "Steps finished"] as const;
export const BUDDY_NEVER = ["Dollar amounts", "Accounts", "Spending"] as const;

/**
 * Step names, by contribution step. The server picks the label from this list,
 * so a client can never put an amount or any free text into what a buddy sees.
 */
export const STEP_LABELS: Record<RungKind, string> = {
  "emergency-floor": "Started the safety pot",
  "employer-match": "Got the full employer match",
  "high-interest-debt": "Paid extra on expensive debt",
  "emergency-target": "Topped up the safety pot",
  "goals": "Funded a goal",
  "tax-advantaged": "Filled a tax-sheltered account",
  "low-interest-debt": "Overpaid a loan",
  "taxable": "Invested this month",
};
export const isStepKind = (k: unknown): k is RungKind => typeof k === "string" && Object.prototype.hasOwnProperty.call(STEP_LABELS, k);

/** The same whole percent Home shows ("23%" → 23), so both screens and both people read one number. */
export const freedomPct = (share: number): number => parseInt(progressPercent(share), 10);

const WEEKS_PER_MONTH = 52 / 12;
/** Months to freedom, from today's date and a freedom date; null when there is no date. */
export function monthsUntil(date: Date | null | undefined, now = new Date()): number | null {
  if (!date || Number.isNaN(date.getTime())) return null;
  const months = (date.getTime() - now.getTime()) / (30.4375 * 86_400_000);
  return Math.max(0, Math.round(months * 100) / 100);
}
/** Whole weeks the freedom date moved closer since the month began; never negative. */
export function weeksCloser(baselineMonths: number | null, nowMonths: number | null): number {
  if (baselineMonths == null || nowMonths == null) return 0;
  return Math.min(520, Math.max(0, Math.round((baselineMonths - nowMonths) * WEEKS_PER_MONTH)));
}

export interface BuddyEventView {
  id: string;
  kind: "step_done" | "cheer";
  label: string;
  at: string;
  /** step_done only: whether you already cheered this one. */
  cheered?: boolean;
}

export interface BuddyStatus {
  /** Null when there is no buddy yet. */
  buddy: null | {
    name: string;
    /** Their snapshot; null while paused or before their first sync. */
    pct: number | null;
    weeksCloser: number | null;
    /** They finished steps you can cheer. */
    steps: BuddyEventView[];
    /** They cheered you; shown once as a Today item. */
    cheers: BuddyEventView[];
  };
  /** You paused sharing. */
  mePaused: boolean;
  /** Either of you paused: nothing is shown or sent. */
  paused: boolean;
}

export const cheerKey = (id: string) => `buddy-cheer:${id}`;
export const stepKey = (id: string) => `buddy-step:${id}`;

/** The two things your buddy adds to Today. Names only; no amounts anywhere. */
export type BuddyTodayItem =
  | { key: string; kind: "buddy-step"; name: string; label: string; eventId: string }
  | { key: string; kind: "buddy-cheer"; name: string; label: string };

/** Only lately-finished steps and fresh cheers ask for a moment of Today. */
const TODAY_WINDOW_DAYS = 3;

/**
 * Today items from your buddy: a step they finished that you have not cheered
 * (lilac, with "Send a cheer"), and cheers they sent you. Answered items are
 * acked by key like every other Today item, so they leave and stay gone.
 * Nothing while sharing is paused or there is no buddy.
 */
export function buddyTodayItems(status: BuddyStatus | null | undefined, acked: ReadonlySet<string>, now = Date.now()): BuddyTodayItem[] {
  if (!status?.buddy || status.paused) return [];
  const { name, steps, cheers } = status.buddy;
  const fresh = (e: BuddyEventView) => now - new Date(e.at).getTime() < TODAY_WINDOW_DAYS * 86_400_000;
  const out: BuddyTodayItem[] = [];
  for (const e of steps) if (!e.cheered && fresh(e) && !acked.has(stepKey(e.id))) out.push({ key: stepKey(e.id), kind: "buddy-step", name, label: e.label, eventId: e.id });
  for (const e of cheers) if (fresh(e) && !acked.has(cheerKey(e.id))) out.push({ key: cheerKey(e.id), kind: "buddy-cheer", name, label: e.label });
  return out;
}
