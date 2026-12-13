/**
 * Card helper, step 3: what Insights and Today say about it. Pure functions.
 * Builds on lib/card-rewards.ts; the screens only fetch and draw.
 */
import { monthSummary, rateFor, type MonthSummary, type RewardCard, type RewardCategory, type RewardTx } from "./card-rewards.ts";

/** Today only speaks up when last month's miss is more than this, in dollars. */
export const TODAY_MIN_MISSED = 5;
/** A row says "Missed $Z" only above this. */
export const ROW_MIN_MISSED = 0.5;
/** Fewer days of expenses than this and the answer would be a guess. */
export const MIN_HISTORY_DAYS = 30;

export interface UserCardRow {
  id: string;
  nickname: string | null;
  custom_base_rate: number | null;
  custom_category_rates: Partial<Record<Exclude<RewardCategory, "other">, number>> | null;
  /** plaid_accounts.id (uuid), not the Plaid account id. */
  account_id: string | null;
  is_on: boolean;
}

/** User cards as the lib wants them: the account uuid is resolved to plaid_account_id. */
export function toRewardCards(rows: UserCardRow[], accounts: { id: string; plaid_account_id: string | null }[]): RewardCard[] {
  const plaidId = new Map(accounts.map((a) => [a.id, a.plaid_account_id] as const));
  return rows.map((r) => ({
    id: r.id,
    name: r.nickname || "Your card",
    baseRate: r.custom_base_rate ?? 0,
    categoryRates: r.custom_category_rates,
    isOn: r.is_on,
    accountId: r.account_id ? plaidId.get(r.account_id) ?? null : null,
  }));
}

/** "2026-11" for the month `back` months before `now`'s month. */
export function monthKey(now: Date, back: number): string {
  const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Missed rewards for each of the last `n` full months, newest first. */
export function monthlyMissed(txs: RewardTx[], cards: RewardCard[], now: Date, n: number): { month: string; missed: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const month = monthKey(now, i + 1);
    return { month, missed: monthSummary(txs.filter((t) => t.date.slice(0, 7) === month), cards).totalMissed };
  });
}

/** True when expenses reach back at least MIN_HISTORY_DAYS from today. */
export function hasEnoughHistory(earliestExpense: string | null, now: Date): boolean {
  if (!earliestExpense) return false;
  const start = new Date(`${earliestExpense.slice(0, 10)}T12:00:00`).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime();
  return Math.round((today - start) / 864e5) >= MIN_HISTORY_DAYS;
}

export interface CardTip { category: RewardCategory; cardName: string; missed: number }

/** The category with the biggest miss, and the card to use for it. Null when nothing is worth saying. */
export function biggestMiss(summary: MonthSummary, cards: RewardCard[], min = TODAY_MIN_MISSED): CardTip | null {
  if (summary.totalMissed <= min) return null;
  const top = [...summary.categories].sort((a, b) => b.missed - a.missed)[0];
  const card = cards.find((c) => c.id === top?.bestCardId);
  return top && card && top.missed > 0 ? { category: top.category, cardName: card.name, missed: top.missed } : null;
}

export const CATEGORY_WORDS: Record<RewardCategory, { label: string; phrase: string }> = {
  groceries: { label: "Groceries", phrase: "groceries" },
  dining: { label: "Eating out", phrase: "eating out" },
  gas: { label: "Gas", phrase: "gas" },
  travel: { label: "Travel", phrase: "travel" },
  other: { label: "Everything else", phrase: "everything else" },
};

/** "Use Chase for groceries" and "You missed $12 last month." */
export function cardTipText(tip: CardTip, money: (n: number) => string): { title: string; body: string } {
  return {
    title: `Use ${tip.cardName} for ${CATEGORY_WORDS[tip.category].phrase}`,
    body: `You missed ${money(tip.missed)} last month.`,
  };
}

/** The percent the best card pays on a category, for "Use X · N% back". */
export function bestRate(cards: RewardCard[], id: string | null, cat: RewardCategory): number | null {
  const c = cards.find((x) => x.id === id);
  return c ? rateFor(c, cat) : null;
}
