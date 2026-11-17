# Recurring payment matching verification — 17 November 2026

Baseline: f7a30c7776928391c75123b0d0de1fe16838769e, verified against GitHub main through the connector.
Branch: codex/recurring-payment-matching. Local only; no push, deployment or production record changes.

Found two independent code defects: settlement required a linked merchant even when the bill and transaction had the same name; BILT PAYMENT was flagged as a potential card repayment even when categorized as Housing. The real imported transaction date was not inspected, so the live account outcome remains unverified.

Validation passed: new recurring matching regressions; 28 spend forecast checks; 17 transaction flag checks; 11 spending range checks; 22 bank/budget reliability scenarios; 38 financial consistency checks; cashflow and matching checks in Asia/Shanghai and America/Los_Angeles; web TypeScript; web production build; diff whitespace check. Web lint completed with existing warnings.

Limits: signed-in browser acceptance at 390px and 1280px remains pending. Phone TypeScript reports the existing /month-story route typing error at mobile/src/app/today.tsx:385; that file was unchanged. Root ESLint ignores mobile files, so phone lint was not verified. Phone uses the shared ambiguity-aware calculation, but this change adds manual-review UI and persisted automatic schedule advancement on the website only; phone-specific review UI and automatic persistence remain a gap. No database migration or durable transaction-allocation ledger was introduced. Automatic matching rejects competing bills conservatively, consumes each transaction once per settlement, separates short-repeat occurrences, and retains conditional due-date writes; historical transaction reassignment after deleting/recreating bills is outside those guarantees.
