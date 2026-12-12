import assert from "node:assert/strict";

import { biggestMiss, cardTipText, hasEnoughHistory, monthKey, monthlyMissed, toRewardCards } from "../lib/card-advice.ts";
import { webTodayItems } from "../lib/today-web.ts";
import { bestCardFor, monthSummary, rateFor, rewardCategory, yearlyMissed, type RewardCard, type RewardTx } from "../lib/card-rewards.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

// Category map from the app's own categories.
assert.equal(rewardCategory({ category: "food", sub_category: "Groceries" }), "groceries");
assert.equal(rewardCategory({ category: "food", sub_category: "Restaurants" }), "dining");
assert.equal(rewardCategory({ category: "food", sub_category: "Takeout & Delivery" }), "dining");
assert.equal(rewardCategory({ category: "food", sub_category: "Coffee" }), "dining");
assert.equal(rewardCategory({ category: "food", sub_category: "Other" }), "other");
assert.equal(rewardCategory({ category: "food" }), "other");
assert.equal(rewardCategory({ category: "transport", sub_category: "Gas & Fuel" }), "gas");
assert.equal(rewardCategory({ category: "transport", sub_category: "Parking" }), "other");
assert.equal(rewardCategory({ category: "travel", sub_category: "Hotels" }), "travel");
assert.equal(rewardCategory({ category: "work", sub_category: "Travel" }), "travel");
assert.equal(rewardCategory({ category: "shopping" }), "other");

const flat: RewardCard = { id: "flat", name: "Flat", baseRate: 2, isOn: true, accountId: "acc-flat" };
const food: RewardCard = { id: "food", name: "Food", baseRate: 1, categoryRates: { groceries: 4, dining: 3 }, isOn: true, accountId: "acc-food" };
const off: RewardCard = { id: "off", name: "Off", baseRate: 1, categoryRates: { gas: 9 }, isOn: false };

// rateFor: category rate, else base; "other" is always base.
assert.equal(rateFor(food, "groceries"), 4);
assert.equal(rateFor(food, "gas"), 1);
assert.equal(rateFor(food, "other"), 1);

// bestCardFor: only cards that are on; ties go to the first.
assert.equal(bestCardFor([flat, food, off], "groceries")?.id, "food");
assert.equal(bestCardFor([flat, food, off], "gas")?.id, "flat");
assert.equal(bestCardFor([flat, food], "other")?.id, "flat");
assert.equal(bestCardFor([off], "gas"), null);
assert.equal(bestCardFor([], "dining"), null);
assert.equal(bestCardFor([food, { ...flat, baseRate: 1 }], "gas")?.id, "food");

const tx = (o: Partial<RewardTx> & { amount: number }): RewardTx => ({
  date: "2026-11-10", refund_amount: null, transaction_type: "expense", category: "food", sub_category: "Groceries", plaid_account_id: null, ...o,
});
const rows: RewardTx[] = [
  tx({ amount: 500, plaid_account_id: "acc-flat" }),                                    // groceries on flat: 10 earned, food would earn 20
  tx({ amount: 200, sub_category: "Restaurants", plaid_account_id: "acc-food" }),       // dining on food: 6, best is food
  tx({ amount: 100, category: "transport", sub_category: "Gas & Fuel" }),                // gas, unknown card: 0, flat would earn 2
  tx({ amount: 300, category: "shopping", sub_category: "Clothing", plaid_account_id: "acc-food" }), // other on food: 3, flat would earn 6
  tx({ amount: 1000, transaction_type: "transfer", category: "transfer" }),             // ignored
  tx({ amount: 4000, transaction_type: "income", category: "salary" }),                 // ignored
  tx({ amount: 100, refund_amount: 100 }),                                              // fully refunded: nothing
  tx({ amount: 150, refund_amount: 50, plaid_account_id: "acc-flat" }),                 // groceries net 100 on flat: 2 earned, food 4
];
const s = monthSummary(rows, [flat, food, off]);
const by = Object.fromEntries(s.categories.map((c) => [c.category, c]));
near(by.groceries.spent, 600);
near(by.groceries.usedEarned, 12);
assert.equal(by.groceries.bestCardId, "food");
near(by.groceries.bestEarned, 24);
near(by.groceries.missed, 12);
near(by.dining.spent, 200);
near(by.dining.usedEarned, 6);
near(by.dining.missed, 0);
near(by.gas.spent, 100);
near(by.gas.usedEarned, 0);
assert.equal(by.gas.bestCardId, "flat");
near(by.gas.missed, 2);
near(by.travel.spent, 0);
near(by.travel.missed, 0);
near(by.other.spent, 300);
near(by.other.usedEarned, 3);
near(by.other.missed, 3);
near(s.totalMissed, 12 + 0 + 2 + 0 + 3);

// A card marked off still earns on the account it is linked to, but never competes as best.
const linkedOff: RewardCard = { id: "lo", name: "LO", baseRate: 5, isOn: false, accountId: "acc-lo" };
const s2 = monthSummary([tx({ amount: 100, plaid_account_id: "acc-lo" })], [flat, linkedOff]);
near(s2.categories[0].usedEarned, 5);
assert.equal(s2.categories[0].bestCardId, "flat");
near(s2.categories[0].missed, 0);

// No cards: nothing earned, nothing missed, no best.
const none = monthSummary(rows, []);
near(none.totalMissed, 0);
assert.equal(none.categories[0].bestCardId, null);

// Empty month.
near(monthSummary([], [flat]).totalMissed, 0);

// Yearly: average of the last three months times twelve.
near(yearlyMissed([10, 20, 30]), 240);
near(yearlyMissed([30]), 360);
near(yearlyMissed([]), 0);

// ── Step 3: Insights and Today helpers ──
const now = new Date(2026, 11, 8); // 8 Dec 2026
assert.equal(monthKey(now, 1), "2026-11");
assert.equal(monthKey(new Date(2026, 0, 15), 1), "2025-12");

// The account uuid resolves to the plaid account id; an unlinked card has none.
const resolved = toRewardCards(
  [
    { id: "u1", nickname: "Flat", custom_base_rate: 2, custom_category_rates: null, account_id: "uuid-1", is_on: true },
    { id: "u2", nickname: null, custom_base_rate: 1, custom_category_rates: { gas: 3 }, account_id: null, is_on: true },
  ],
  [{ id: "uuid-1", plaid_account_id: "plaid-1" }],
);
assert.equal(resolved[0].accountId, "plaid-1");
assert.equal(resolved[1].accountId, null);
assert.equal(resolved[1].name, "Your card");

const gtx = (date: string, amount: number, sub: string, acct: string): RewardTx =>
  ({ date, amount, refund_amount: 0, transaction_type: "expense", category: "food", sub_category: sub, plaid_account_id: acct });
const hist = [
  gtx("2026-11-05", 400, "Groceries", "acc-flat"), // flat earns 8, food would earn 16: missed 8
  gtx("2026-10-05", 100, "Groceries", "acc-food"), // used the best: missed 0
  gtx("2026-12-02", 999, "Groceries", "acc-flat"), // this month is not a full month
];
const months = monthlyMissed(hist, [flat, food], now, 3);
assert.deepEqual(months.map((m) => m.month), ["2026-11", "2026-10", "2026-09"]);
near(months[0].missed, 8);
near(months[1].missed, 0);
near(months[2].missed, 0);

// Today: only above 5 dollars, naming the card and the category with the biggest miss.
const tip = biggestMiss(monthSummary(hist.slice(0, 1), [flat, food]), [flat, food]);
assert.equal(tip?.category, "groceries");
assert.equal(tip?.cardName, "Food");
assert.equal(biggestMiss(monthSummary([gtx("2026-11-05", 100, "Groceries", "acc-flat")], [flat, food]), [flat, food]), null); // missed 2
assert.equal(biggestMiss(monthSummary([], [flat, food]), [flat, food]), null);
assert.equal(cardTipText(tip!, (n) => `$${Math.round(n)}`).title, "Use Food for groceries");
assert.equal(cardTipText(tip!, (n) => `$${Math.round(n)}`).body, "You missed $8 last month.");

// Enough history: 30 days of expenses or more.
assert.equal(hasEnoughHistory("2026-11-08", now), true);
assert.equal(hasEnoughHistory("2026-11-09", now), false);
assert.equal(hasEnoughHistory(null, now), false);

// The Today item shows once a month: an ack for that month removes it.
const at = new Date(2026, 11, 8, 12);
const todayCard = { month: "2026-11", tip: tip! };
const todayWith = (acks: string[]) => webTodayItems({ rows: [], bills: [], progress: { done: [], acks }, card: todayCard, now: at }).items;
assert.equal(todayWith([]).filter((i) => i.kind === "card").length, 1);
assert.equal(todayWith(["card:2026-11"]).filter((i) => i.kind === "card").length, 0);

console.log("card rewards ok");
