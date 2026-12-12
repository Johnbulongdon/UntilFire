/**
 * "Paid back": an expense or income marked paid back becomes a transfer with a
 * tag, and undo puts it back.
 *
 * Run: npm run test:reimbursed
 */
import assert from "node:assert/strict";
import { isPaidBack, paidBackPatch, undoPaidBackPatch } from "../lib/reimbursed.ts";

let n = 0;
const ok = (name: string, fn: () => void) => { fn(); n++; console.log(`✓ ${name}`); };

ok("an expense becomes a transfer tagged reimbursed, keeping its other tags", () => {
  assert.deepEqual(paidBackPatch({ transaction_type: "expense", tags: ["work", "need"] }), { transaction_type: "transfer", tags: ["work", "need", "reimbursed"] });
});
ok("income becomes a transfer tagged reimbursement", () => {
  assert.deepEqual(paidBackPatch({ transaction_type: "income", tags: null }), { transaction_type: "transfer", tags: ["reimbursement"] });
});
ok("a transfer cannot be marked paid back", () => {
  assert.equal(paidBackPatch({ transaction_type: "transfer", tags: [] }), null);
});
ok("marking twice does not repeat the tag", () => {
  assert.deepEqual(paidBackPatch({ transaction_type: "expense", tags: ["reimbursed"] })?.tags, ["reimbursed"]);
});
ok("isPaidBack needs a transfer and a paid-back tag", () => {
  assert.equal(isPaidBack({ transaction_type: "transfer", tags: ["reimbursed"] }), true);
  assert.equal(isPaidBack({ transaction_type: "transfer", tags: ["reimbursement"] }), true);
  assert.equal(isPaidBack({ transaction_type: "transfer", tags: [] }), false);
  assert.equal(isPaidBack({ transaction_type: "expense", tags: ["reimbursed"] }), false);
});
ok("undo restores the type and drops the tag", () => {
  assert.deepEqual(undoPaidBackPatch({ transaction_type: "transfer", tags: ["work", "reimbursed"] }), { transaction_type: "expense", tags: ["work"] });
  assert.deepEqual(undoPaidBackPatch({ transaction_type: "transfer", tags: ["reimbursement"] }), { transaction_type: "income", tags: [] });
  assert.equal(undoPaidBackPatch({ transaction_type: "transfer", tags: ["ok:card_payment"] }), null, "an ordinary transfer is left alone");
});
ok("mark then undo is a round trip", () => {
  const tx = { transaction_type: "expense", tags: ["want"] };
  const back = undoPaidBackPatch({ ...paidBackPatch(tx)! });
  assert.deepEqual(back, tx);
});
console.log(`${n} passed`);
