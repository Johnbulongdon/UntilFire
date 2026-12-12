/**
 * "Paid back" (D-159): money an employer reimburses is never the person's own.
 * A paid-back row becomes a transfer, which every calculation already leaves
 * out, plus a tag so the list can say why and the change can be undone.
 * No migration. Not the same as the "work" tag, which is a real cost you pay.
 */

/** An expense that work paid back. */
export const REIMBURSED_TAG = "reimbursed";
/** The money coming in from work that paid it back. */
export const REIMBURSEMENT_TAG = "reimbursement";

type Tx = { transaction_type: string; tags?: string[] | null };
export type PaidBackPatch = { transaction_type: "transfer" | "expense" | "income"; tags: string[] };

const has = (tx: Tx, tag: string) => (tx.tags ?? []).includes(tag);

export const isPaidBack = (tx: Tx): boolean =>
  tx.transaction_type === "transfer" && (has(tx, REIMBURSED_TAG) || has(tx, REIMBURSEMENT_TAG));

const without = (tx: Tx) => (tx.tags ?? []).filter((t) => t !== REIMBURSED_TAG && t !== REIMBURSEMENT_TAG);

/** What to save to mark a row paid back; null when it is not an expense or income. */
export function paidBackPatch(tx: Tx): PaidBackPatch | null {
  if (tx.transaction_type === "expense") return { transaction_type: "transfer", tags: [...without(tx), REIMBURSED_TAG] };
  if (tx.transaction_type === "income") return { transaction_type: "transfer", tags: [...without(tx), REIMBURSEMENT_TAG] };
  return null;
}

/** What to save to put a paid-back row back as it was; null when it is not paid back. */
export function undoPaidBackPatch(tx: Tx): PaidBackPatch | null {
  if (!isPaidBack(tx)) return null;
  return { transaction_type: has(tx, REIMBURSED_TAG) ? "expense" : "income", tags: without(tx) };
}
