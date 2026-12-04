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
