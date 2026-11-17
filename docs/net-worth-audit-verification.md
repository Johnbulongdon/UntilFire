# Net worth audit repair verification — 17 November 2026

Local branch: codex/home-networth-parity. Includes the previous Home parity fix 9e8cdd8 on baseline fdc2b68129809cfa3689b8ff1ded5c5d8c95227c.

Implemented: unknown vs zero Coinbase state; retained last confirmed balances on refresh errors; no new net-worth snapshot when Coinbase valuation is unknown/incomplete; query failures no longer masquerade as disconnected accounts; failed disconnects preserve client balances; missing rates, malformed amounts and truncated pagination reject the valuation. Website and phone share net-worth arithmetic. Phone loads the Coinbase view-only API alongside its other reads with an eight-second bound and a per-user cached fallback. Home and phone charts read net-worth history, retaining signed values and the last daily reading. Website breakdown includes negative balances in both the total and legend.

Passed: web production build, web TypeScript, 41 financial consistency checks, mocked Coinbase route failure cases, unknown/zero/stale valuation regressions, missing-rate/pagination/malformed-payload tests, changed-file web and phone lint (existing warnings only), diff check. New tests are included in financial-consistency CI.

Phone TypeScript still reports the pre-existing /month-story route typing error in mobile/src/app/today.tsx:385; no new diagnostics were reported. Browser, device, offline UI and live-account acceptance are not verified. Tests use generated keys and mocked services; no user secrets were printed and no production records were manually modified. Existing potentially incorrect historical readings are preserved; cleanup needs a separate evidence-backed plan.

Release order, if authorized: deploy website/API first, then publish the phone update so the shared response quality fields are available. No migration is needed. User authorized implementation, not deployment in this turn.
