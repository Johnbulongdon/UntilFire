/**
 * Card helper: what the right card would have earned on a month's spending.
 * Pure functions, no IO. Rates are percent cash-back equivalent (2 = 2%).
 *
 * Rules:
 *  - Spending is expenses only, net of refunds (netAmount). Transfers (card
 *    payments, moves between own accounts) and income are ignored, as in
 *    Cashflow.
 *  - The card used is the one linked to the transaction's account
 *    (plaid_account_id). Unknown account = no card = earned 0.
 *  - Only cards that are on compete to be "best".
 *  - Missed is never negative: using the best card is not a loss.
 *  - Callers pass one month of transactions and cards with rates already
 *    resolved (custom rates over the reference card's), keeping this pure.
 */
import { netAmount, type RangeTx } from "./spend-range.ts";

export const REWARD_CATEGORIES = ["groceries", "dining", "gas", "travel", "other"] as const;
export type RewardCategory = (typeof REWARD_CATEGORIES)[number];

export interface RewardCard {
  id: string;
  name: string;
  /** Percent back on everything without its own rate. */
  baseRate: number;
  /** Percent back by category; a missing key falls back to baseRate. */
  categoryRates?: Partial<Record<Exclude<RewardCategory, "other">, number>> | null;
  isOn: boolean;
  /** plaid_account_id of the account this card is paid with, when linked. */
  accountId?: string | null;
}

export type RewardTx = Pick<RangeTx, "date" | "amount" | "refund_amount" | "transaction_type" | "category"> & {
  sub_category?: string | null;
  plaid_account_id?: string | null;
};

/**
 * The app's transaction categories (lib/categories.ts) onto the four that
 * cards reward. Food splits by sub-category: groceries vs eating out; food
 * with no clear sub-category is "other" rather than a guess. Travel is the
 * Travel category plus Work trips. Gas is fuel under Transport.
 */
export function rewardCategory(t: { category?: string | null; sub_category?: string | null }): RewardCategory {
  const cat = (t.category ?? "").toLowerCase();
  const sub = (t.sub_category ?? "").toLowerCase();
  if (cat === "food") {
    if (/grocer|supermarket/.test(sub)) return "groceries";
    if (/restaurant|takeout|delivery|drinks|bar|coffee|fast food/.test(sub)) return "dining";
    return "other";
  }
  if (cat === "transport") return /gas|fuel/.test(sub) ? "gas" : "other";
  if (cat === "travel") return "travel";
  if (cat === "work" && sub === "travel") return "travel";
  return "other";
}

/** Percent back this card gives on a category. */
export function rateFor(card: Pick<RewardCard, "baseRate" | "categoryRates">, cat: RewardCategory): number {
  if (cat === "other") return card.baseRate;
  return card.categoryRates?.[cat] ?? card.baseRate;
}

/** The card (that is on) with the highest rate for a category; the first wins a tie. Null with none on. */
export function bestCardFor(cards: RewardCard[], cat: RewardCategory): RewardCard | null {
  let best: RewardCard | null = null;
  for (const c of cards) {
    if (!c.isOn) continue;
    if (!best || rateFor(c, cat) > rateFor(best, cat)) best = c;
  }
  return best;
}

export interface CategorySummary {
  category: RewardCategory;
  spent: number;
  /** What the cards actually used earned. */
  usedEarned: number;
  bestCardId: string | null;
  bestEarned: number;
  /** bestEarned less usedEarned; never negative. */
  missed: number;
}

export interface MonthSummary {
  categories: CategorySummary[];
  totalMissed: number;
}

export function monthSummary(transactions: RewardTx[], cards: RewardCard[]): MonthSummary {
  const byAccount = new Map<string, RewardCard>();
  for (const c of cards) if (c.accountId) byAccount.set(c.accountId, c);

  const spent = new Map<RewardCategory, number>();
  const used = new Map<RewardCategory, number>();
  for (const t of transactions) {
    if (t.transaction_type !== "expense") continue;
    const amount = netAmount(t);
    if (!(amount > 0)) continue;
    const cat = rewardCategory(t);
    spent.set(cat, (spent.get(cat) ?? 0) + amount);
    const card = t.plaid_account_id ? byAccount.get(t.plaid_account_id) : undefined;
    const earned = card ? (amount * rateFor(card, cat)) / 100 : 0;
    used.set(cat, (used.get(cat) ?? 0) + earned);
  }

  let totalMissed = 0;
  const categories = REWARD_CATEGORIES.map((category): CategorySummary => {
    const s = spent.get(category) ?? 0;
    const best = bestCardFor(cards, category);
    const bestEarned = best ? (s * rateFor(best, category)) / 100 : 0;
    const usedEarned = used.get(category) ?? 0;
    const missed = Math.max(0, bestEarned - usedEarned);
    totalMissed += missed;
    return { category, spent: s, usedEarned, bestCardId: best?.id ?? null, bestEarned, missed };
  });
  return { categories, totalMissed };
}

/** A year's missed rewards from the last three months' missed totals: their average times 12. */
export function yearlyMissed(last3MonthsMissed: number[]): number {
  if (!last3MonthsMissed.length) return 0;
  return (last3MonthsMissed.reduce((a, b) => a + b, 0) / last3MonthsMissed.length) * 12;
}
