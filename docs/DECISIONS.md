# UntilFire — decision log

### Automatic prospect discovery — 12 November 2026

John requested a lookup button that automatically fetches new emails without JSON or manually supplied websites. Supersedes PR #403's seed-only collection interface. Use free, bounded discovery from public finance reading lists and their linked websites, with rotating browser-local progress and source evidence. Preserve U.S./relevance review, opt-out exclusion, duplicate-safe import and sending guards. This is on-demand discovery, not an unlimited search index or a scheduled volume promise. Merge and release remain pending.

Reconciled 23 September 2026. This records why a choice exists, not just what
shipped. [Project memory](KNOWLEDGE.md) defines maintenance and document ownership.
Sources and both vault branch snapshots are recorded in
[the reconciliation record](history/vault-reconciliation.md).

## Active decisions

### D-15 — September 24: flexible tasks, Claude integrates ready handoffs

**Status:** Superseded by D-91 (whoever codes it merges it). Was active workflow direction, as authorized by the user; publication of
this instruction change is itself a PR handoff.
**Decision:** Either agent can work on any task, using separate worktrees and
branches during concurrent work. Codex prepares explicit ready PR handoffs;
Claude is the default integration owner and checks them during publishing tasks.
Claude can ship independent verified work first, then refresh, verify and
integrate eligible PRs one at a time. The user may reassign the role per task.
**Why:** Preserve the user's Claude-to-live-site testing workflow while allowing
parallel work, without requiring the user to resolve Git conflicts.
**Supersedes:** Mandatory permanent file ownership in the former collaboration
rule. D-06's latest-main baseline, history preservation and publication
authorization requirements remain in force.
**Trade-off:** PRs are durable handoffs, not a live inter-app channel or an idle
session wake-up mechanism. A ready marker is not blanket publication permission;
blocked PRs wait while independent work can ship. Automatic Git merges still
need checks for incompatible behavior.
**Source:** User's September 24 collaboration discussion and request to record
the agreed workflow; [AGENTS.md](../AGENTS.md#codex-and-claude-handoff-sop) owns the SOP.
**Revisit:** Explicit user reassignment or a separately configured and authorized
automation mechanism; do not silently introduce a second publisher.

### D-01 — 2026-09-23: one maintained home in the app repository

**Status:** Active project direction; user authorized direct publication to main on September 24.
**Decision:** Keep public-safe agent rules, product direction, decision history,
feature/design contracts, roadmap and changelog together in this repo.
**Why:** Separate vault updates and branches were missed by agents. The user
wants the path to a conclusion retained so future sessions do not reverse it
without understanding why.
**Supersedes:** The May 20 repo/vault split and cleanup plan, which proposed
moving most documentation out of the repo. Do not execute that old deletion plan.
**Trade-off:** A public repo cannot store all raw research or personal notes.
Keep sensitive originals private and retain safe conclusions and provenance here.
**Revisit only if:** a replacement has a reliable mandatory read/update workflow
and explicit user approval; convenience alone is not a reason to split again.
**Source:** User's September 23 reconciliation request; vault Operating Log,
Repo and Vault Boundary, and May 28 structure audit.

### D-02 — May 2026, clarified July 16: freedom and guidance after free value

**Status:** Active experience constraints; headline and positioning emphasis superseded by [D-109](#d-109--october-27-see-beyond-your-balance-open-up-your-life).
**Decision (historical positioning emphasis):** Lead with freedom date, useful next move and work optionality.
City/tax precision supports trust; no login, bank or payment barrier before value.
**Why:** Early qualitative feedback asked for clarity and practical guidance,
not another tracking surface. Treat that small sample as directional evidence.
**Rejected:** Calculator-only positioning, early commitment asks, and the older
Duolingo/streak analogy. The July update explicitly chooses monthly continuity
without daily gamification.
**Superseded in part:** D-73 (October 2026) makes the cadence daily, counted
and never streaked.
**Trade-off / revisit:** Fewer early lead captures; evaluate post-result
continuation with current evidence instead of hiding first value.
**Source:** Vault Decision Log (May), Product Positioning (July 16),
Gentle Onboarding Principles; current [requirements](PRD.md).

**September 25 SEO clarification:** Lead homepage search and social titles with
UntilFire while retaining the FIRE calculator and financial-freedom purpose.
The user's brand-search report motivates clearer identity, not a finding that
Google has penalised or excluded the homepage. Record the spoken variant
"Until Fire" in the existing entity markup, remove unsupported search actions
and unverified usage claims, and keep the visible product flow unchanged.
Measure after deployment; metadata and sameAs are not ranking guarantees.
See [SEO work plan](seo-workplan.md) for evidence gaps and next steps.

### D-03 — July 16: deterministic guidance before an AI adviser

**Status:** Active sequencing; named allocation recommendations unresolved.
**Decision:** Build useful guidance from real inputs and transparent calculations
before adding AI advice. User-chosen allocation execution is distinct from
recommending what assets someone should own.
**Why:** Earlier AI recommendations were reported as generic. More automation
does not fix a weak underlying model.
**Rejected:** Treating the old AI-chat sprint or an acceptance disclosure as
approval to ship personalised asset recommendations.
**Revisit only if:** real guidance quality and a separately approved product scope
justify it; resolve the recorded legal-input question before named suggestions.
**Source:** Vault Product Positioning; [Next contribution](design/next-contribution.md).
No legal determination is made by this log.

### D-04 — August 27: v3 Warm with a stable visual vocabulary

**Status:** Active; supersedes the April white/green and older dark/orange defaults.
**Decision:** Follow [design-system.md](design/design-system.md): warm light/dark,
green primary actions, neutral secondary controls, red destructive actions,
teal freedom/progress. Financial data uses DM Mono; a prominent freedom-date
display may use Fraunces. Reuse primitives and their bounded sizing exceptions.
**Why:** Approximating the last screen produced inconsistent sizes, colors and
controls. Shared primitives reduce drift; teal preserves a specific meaning.
**Trade-off:** Adopt on touch instead of a broad reskin. Tokens still require
visual/accessibility verification. Marketing exceptions are explicit.
**Source:** App `c941388` and design contract. Revisit with an explicit design
decision and visual evidence, not an older branch screenshot.

### D-05 — August–September: input ownership and navigation

**Status:** Active.
**Decision:** Money owns actual finances and operational budgeting/upcoming
payments; Plan owns projections and assumptions; Home synthesises both with
customisable layout but no independent financial inputs. Profile keeps account,
household setup and FIRE personality/type.
**Why:** Mixed placement created links out to Profile just to edit planning
inputs, and duplicate navigation lists made existing tabs unreachable.
**Supersedes:** Older Home/Money/Freedom maps and Profile-as-planning-input-owner.
**Trade-off / revisit:** Split cross-cutting features by responsibility; change
placement only with an explicit need and updates to arrays and deep links.
**Source:** [App structure](design/app-structure.md), September 18 changelog.

### D-06 — April baseline rule; July deployment lesson; September review workflow

**Status:** Active.
**Decision:** Latest pushed `origin/main` is the default baseline; preserve local
drift. Baseline does not mean direct-to-main publishing. Use a review branch/PR
when requested; inspect deployment configuration before any push.
**Why:** Vault Development Log records a July 7 incident where promoting an
unrelated preview restored an older design. App merge `1eff2d8` records the
subsequent integration; the incident itself is a source report, not newly audited
deployment evidence.
**Rejected:** Arbitrary preview promotion, silently overwriting history through
full-file connectors, and a standing instruction to impersonate an owner.
**Trade-off / revisit:** Use environment-authorized access and diagnose failures;
do not bypass permissions, hooks, or divergence protection.
**Source:** [AGENTS.md](../AGENTS.md), historical vault development log.
This supersedes the old universal-preview and forced-author-identity guidance below.

### D-07 — August 16 / September 2: honest projection assumptions

**Status:** Active.
**Decision:** Monte Carlo Confidence Check was removed; do not recreate it from
the April probability-score proposal. Keep projection periods, currencies,
real/nominal assumptions and boundaries explicit and consistent.
**Why:** The removed feature overstated its simulation count and used a horizon
disconnected from the user's target age. Later code unified mixed 10%/7% return
assumptions to one 7% real assumption.
**Trade-off / revisit:** Any confidence model needs an approved redesign and
focused regression checks, not a resurrected historical plan.
**Update (D-24):** the 7% is now measured rather than typed: the S&P 500's
return after inflation since 1928, 6.9% through 2025, and people can choose
other stretches of history.
**Source:** App `15acd8d` (August 17 commit; changelog records August 16),
`f79d688`; [changelog](../CHANGELOG.md).
The March fixed-starting-balance and mixed-default details below are superseded.

### D-08 — September 22–24: a contribution plan that fits real money

**Status:** Active implementation contract; live verification remains separate.
**Decision:** Normalise tilted allocations to the available budget, use 5/25
bands with overrides, share Home/Plan derivation, select emergency-fund accounts
explicitly, and snapshot on visits. Separate payday from buy-in frequency.
Derive the safe contribution from the cycle's lowest projected balance, with a
traceable dated ledger; count overdue bills but exclude overdue income. Compare
budget spending against expected payments without inventing dated transactions.
*(The last sentence is refined by D-10: budget spending is now included, as a
labelled estimate rather than as invented dated transactions.)*
**Why:** The source spreadsheet could allocate more than the available budget;
a flat band distorted small targets; cash reserved for spending/investing is
not automatically emergency savings. Duplicate derivations can disagree.
A balance only on contribution day missed bills immediately afterward; ignoring
income and counting recurring bills once also misrepresented available cash.
**Trade-off:** Unvisited months have no snapshot; user overrides must stay distinct
from following account values. Email is a separate unfinished return channel.
*(Where the accounts are selected is refined by D-12: in Money → Net Worth, not
on the Contributions page.)*
**Source:** [Next contribution](design/next-contribution.md), app
`96e9d63` through `2af3cb8`. Preserve its rationale before changing the algorithm.

### D-09 — September launch planning: prove retention before expanding

**Status:** Conditional plan, not approval to launch or send outreach.
**Decision:** Prioritise activation and useful monthly continuity; retain a
readiness gate for the proposed January relaunch and bound country SEO as an
experiment rather than endlessly adding pages.
**Why:** The source reports traffic without reliable ongoing use; launch traffic
alone does not establish a product that retains.
**Trade-off / revisit:** Refresh dated analytics and eligibility before action.
The older sprint sequence and first-launch checklist are historical.
**Source:** [Launch context](planning/launch-context.md), vault Launch Runway.

### D-10 — September 24: plan the month from dated payments, estimate the rest

**Status:** Active. Authorised by the founder on 2026-09-24. **The allowance's
source is superseded by [D-11](#d-11--september-24-day-to-day-spending-from-last-months-needs):**
it is now last month's need-tagged spending, with this Budget-based figure as the
fallback. The month view, labelled estimate lines and no-double-counting rule stand.
**Decision:** Expected payments are the dated half of a month's budget. Money →
Expected opens on a month view in date order: every expected payment in and out,
repeats included, then one **day-to-day spending** line for the budget's spending
that has no date, then In / Out / Left for the month. The contribution forecast
includes the same allowance, spread evenly per day, as its own labelled estimate
lines between dated payments. The allowance is the Budget's monthly spending less
the repeating bills already on the Expected list, so no bill is counted twice.
The category Budget remains the source of the monthly total.
**Why:** Budget totals have no dates; expected payments do. Without the
allowance, the forecast's balance only fell on bill days, so the safe figure
overstated what was spare by everything spent in between — the same
overstatement D-08 exists to prevent, one step removed.
**Rejected:** (a) Dated items only — honest but kept overstating for anyone who
spends from the connected accounts. (b) Replacing the Budget with Expected, entering
groceries as a weekly item — one source, but it retires the monthly category
Budget users already maintain and asks every user to date their groceries. (The
category Budget has no decision entry of its own; the log's only recorded reasoning
on the unit is "[2026-03] Custom city fallback": monthly is the unit people think in.)
**Trade-off:** An even daily spread is an estimate; real spending is lumpy, and
card spending leaves the connected account on the statement date, not the day of
purchase. Every estimate line is labelled, shows its days × rate, and moves onto a
real date as soon as the payment is added to Expected.
**Evidence:** `npm run test:cashflow-forecast` (UTC+8 and UTC−7): every ledger line
still accounts exactly for its change in balance with the allowance included;
dated bills plus the allowance equal the Budget's spending, so the month's surplus
matches the Budget's. Browser checks of both surfaces. Live behaviour not yet
observed with a real account.
**Revisit when:** users routinely pay day-to-day spending by card (the even
spread then lands on the wrong days — model the card statement instead); or
Expected lists most spending, making the allowance small enough to drop; or users
ask to set the allowance directly rather than derive it from the Budget.
**Source:** [Next contribution](design/next-contribution.md) · `lib/cashflow-forecast.ts`.

### D-11 — September 24: day-to-day spending from last month's needs

**Status:** Revised by [D-62](#d-62--october-10-day-to-day-spending-from-the-budget-first-calendar-shows-all-cash) on 2026-10-10: the Budget now comes first and these needs are the fallback. Authorised by the founder on 2026-09-24. Supersedes D-10's
allowance source. *One-off months are handled by per-category exclusions
(D-14) rather than the multi-month median listed under "Revisit when".*
**Decision:** The day-to-day line in the contribution forecast and in the Expected
month view is last complete month's **need-tagged** spending divided by that
month's days, less any need already on the Expected list. A need is left out when
its name matches an expense on the list, when its category is the category of a
repeating bill on the list, or when its category's total is within 5% of an
unclaimed repeating bill's monthly amount (rent paid as transfers to a person has
no merchant name to match). Each bill accounts for at most one category. Wants
and untagged spending are not counted, but they are reported beside the figure.
With no tagged needs last month, the D-10 figure (Budget spending less repeating
bills) is the fallback. With neither, there is no estimate.
**Why:** The founder's Budget total included one-off and discretionary spending,
so the daily estimate ran several times higher than their actual daily needs.
Travel dominated last month's untagged spending. A daily rate built from it
charged every future day for a trip that happened once, so the safe contribution
understated what could go in. Needs are the part of spending that recurs.
**Rejected:** (a) All of last month's spending per day, which counts the trip
every day. (b) Keeping the Budget figure, which is a plan, not what was spent, and
includes the same dated bills in another form. (c) A multi-month needs average,
which smooths lumpy months but lags a real change such as a rent rise. Last month
matches what "what I spend" usually means and the Emergency Fund's default month.
**Trade-off:** Accuracy depends on tagging. An untagged grocery run is left out
and understates the estimate, so the note names the untagged total and says to
tag it. The amount match can remove a category that coincidentally equals a bill.
The note lists every exclusion with its reason so a wrong one is visible. Matching
names needed Unicode-aware tokens: the old a–z tokenizer reduced Chinese merchant
names to nothing, so they never matched.
**Evidence:** `npm run test:cashflow-forecast` (UTC+8 and UTC−7) covers name,
category and amount exclusions, one bill per category, one-offs and the null case.
`test:contribution-ladder` covers the needs source, wants and untagged excluded,
the budget fallback, and the forecast using the same rate. A browser preview with a
fixture shaped like a real month showed the ledger note and a month line agreeing
at $11.36/day. Live behaviour on a real account has not been observed yet.
**Revisit when:** users rarely tag needs (consider a suggested need/want split
first); a lumpy month makes the figure swing noticeably (consider a two- or
three-month median); or users ask to set the day-to-day figure themselves.
**Source:** [Next contribution](design/next-contribution.md) ·
`lib/cashflow-forecast.ts` (`needsAllowance`) · `lib/contribution-ladder.ts`
(`dayToDayAllowance`).

### D-12 — September 24: choose emergency-fund accounts where accounts are organised

**Status:** Active. Authorised by the founder on 2026-09-24. Refines D-08's account
selection.
**Decision:** Each cash account on the Money → Net Worth "Connected Bank Accounts"
card has an **Emergency fund** tick. Plan → Contributions, the Home card and the
Emergency Fund card all read that one saved choice. Contributions shows where its
figure comes from and links to Net Worth instead of keeping its own picker. The
choice stays in the stored contribution plan (`ladder.efAccountIds`), so no
migration is needed. Saving it patches only that field, creating an empty plan if
none exists. `null` still means "my savings accounts". An explicitly empty list
now means none: unticking every account is honoured, rather than falling back to
savings. The relink fallback remains, so stale IDs matching no account still read
as savings.
**Why:** The founder asked for one place to organise bank accounts. Which account
is a buffer is a fact about the account, not a planning assumption (D-05: Money
owns actual finances). A picker on Contributions changed a figure on three pages
from a page about something else. The old empty-list fallback re-ticked savings
the moment the last box was cleared and overstated the fund, the one direction it
must not be wrong in.
**Rejected:** (a) Keeping the picker on Contributions, which is the second place
the founder asked to avoid. (b) Having both, which gives two controls for one fact.
(c) A new column on `plaid_accounts`, which is cleaner storage but needs a
migration and a second source during rollout. The plan field already syncs
through local and account storage.
**Trade-off:** The choice lives in the contribution plan rather than on the
account, so it will not reach any future surface that doesn't read the plan. If
another surface needs it, move it to the account.
**Evidence:** `test:contribution-plan` covers creating a plan, changing nothing
else, the `null` reset and copying the list. `test:emergency-fund-accounts` covers
empty meaning none and the relink fallback. A browser preview of the real Net Worth
component, in light and dark at 1280 and 390, confirmed that ticking updates the
card's summary and the saved plan, that Contributions reads it after remounting,
and that reset, keyboard toggling and focus rings work. The signed-in dashboard
itself was not exercised.
**Revisit when:** a second feature needs "is this account a buffer?" (move it to
the account row), or households need per-person emergency funds.
**Source:** [Next contribution](design/next-contribution.md) ·
`lib/contribution-store.ts` (`saveEmergencyAccountIds`) · `app/dashboard/page.tsx`
(Net Worth).

### D-13 — September 24: the FIRE Type quiz stays off onboarding; the homepage links to it

**Status:** Active. Authorised by the founder on 2026-09-24.
**Decision:** The homepage hero offers "Take the FIRE Type quiz" as a secondary
link beside "Find my freedom date" (`/fire-type?source=homepage-secondary`). The
quiz is not added to the calculator's onboarding, in full or in part.
**Why:** The quiz result does not feed the product yet. It changes no projection
and no guidance, so questions before the result would only add steps before
first value, against D-02 and CLAUDE.md's required-inputs rule. On the homepage
it is an optional, shareable way in for visitors who are curious but not ready
to enter numbers. The link had been in the hero (`c81693d`) and was lost without
a recorded reason when the landing page was redesigned (`274a215`).
**Rejected:** Three quiz questions in onboarding. The type is four letters from
eight questions, two per trait, so three questions leave at least one letter a
guess and the rest resting on a single answer. That is less accurate than the
quiz people share, and it costs activation.
**Trade-off:** A second button in the hero competes a little with the primary
one. It is styled as the secondary variant and placed after the start button.
**Evidence:** `test:seo` checks that the rendered hero carries the link, after
the start button. Browser check at 390 and 1280 px in both themes: the link
stacks under the start button on phones, is keyboard-reachable with a visible
focus ring, has at least 14.9:1 text contrast, and opens the quiz with its source.
**Revisit when:** the quiz result starts to shape the product (for example
personalised guidance or defaults). Integrate it after the first result then,
not before it.
**Source:** `app/components/landing/AnimatedHero.tsx`, `app/fire-type/quiz-data.ts`.

### D-14 — September 24: let people leave a one-off out of the day-to-day estimate

**Status:** Active. Authorised by the founder on 2026-09-24. Refines D-11.
**Decision:** The per-day figure opens a breakdown of last month's counted needs
by category, with amount and share. Each category has a **Leave out** tick.
Ticking asks: **just this month** or **always**. "Just this month" is stored
with the basis month it was made for (`2026-08`) and stops applying once
another month becomes the basis. It lapses by itself, and stale entries are
dropped on the next change. "Always" stays until the category is ticked back
in. Exclusions live in the saved ladder (`allowanceExclusions`), so
Contributions, the Home card and the Expected month view take the same figure.
They apply only to categories that would otherwise be counted; needs already
dated on the Expected list stay attributed to their bill.
**Why:** One month is the basis (D-11), so one unusual month moves the whole
figure. The founder's example was travel booked as a need that won't recur.
The person knows which spending was a one-off; the app can't tell.
**Rejected:** (a) A three-month median per category: automatic, but slower to
reflect a real change, and it hides why the figure moved. (b) "Always" only:
simpler, but a real recurring cost could stay hidden long after the one-off.
(c) "This month" only: a category someone never counts, such as a quarterly
bill already budgeted elsewhere, would need ticking every month.
**Trade-off:** The estimate depends on the person's judgement. The breakdown
shows every exclusion with its scope and a way to undo it, and the explanation
note under the ledger repeats them, so nothing is left out silently.
**Evidence:** `test:cashflow-forecast` covers month scope, lapse the next month,
always, always winning over month, bill attribution and leaving everything out.
`test:contribution-plan` covers save/reload and malformed entries.
`test:contribution-ladder` covers the forecast and the Home card using the
stored choice. Browser check (light/dark, 390/1280, keyboard): hover, click and
tap open the breakdown; the dialog offers both scopes; the choice saves, and
the Expected month view agrees after a reload.
**Revisit when:** people exclude the same category month after month (offer
"always" first), or exclusions become common enough that a median would serve
most people without ticking.
**Source:** `app/dashboard/AllowanceBreakdown.tsx`, `lib/cashflow-forecast.ts`
(`needsAllowance`), `lib/contribution.ts` (`allowanceExclusions`).

### D-16 — September 24: refresh connected banks daily; ask only investment connections for holdings

**Status:** Active. Authorised by the founder on 2026-09-24, from the audit of
the same day.
**Decision:** (1) A Vercel cron (`/api/cron/plaid-sync`, 09:00 UTC, an hour
before the retention email) syncs every Plaid connection once a day. It
runs the same code as the Sync button (`lib/plaid-sync.ts`): transactions,
cached balances from `accountsGet`, and the person's need/want rules. It
takes the longest-unsynced connection first, and stops starting new ones
near the time limit, so leftovers go first the next day. Each run is
logged in `job_runs` as `plaid_sync` and expected daily. A connection
waiting for its owner to log in again is listed there without failing the
run. Any other failure fails it.
(2) Holdings are requested only from connections that hold an investment
account. "Reconnect" is shown only for errors that reconnecting fixes. Data
that is not ready, or not offered, is quiet.
(3) Migration `0042_function_security`: `rls_auto_enable()` is no longer
callable through the API, and `update_updated_at_column()` has a fixed empty
`search_path`.
**Why:** Balances only moved when someone pressed Sync, so the safe-to-contribute
figure, the emergency fund and last month's needs were as old as the last press,
which was months for some connections. The holdings request went to every bank, and a bank with only
current and savings accounts was refused for lack of investments consent,
so Net Worth told people to reconnect a working bank on every visit. The
advisor showed a SECURITY DEFINER function callable by signed-out visitors.
**Rejected:** (a) Plaid webhooks (`SYNC_UPDATES_AVAILABLE`): fresher, but they
need a verified public endpoint and the webhook URL set on every existing
connection, and daily is enough for a monthly plan. (b) Syncing on dashboard
load: it only helps people who open the app, and the email and Home card
would still read stale balances for everyone else. (c) Real-time
`/accounts/balance/get` or `/transactions/refresh`: both are billed per call.
Plaid's cached balances are refreshed on its own schedule.
**Deferred:** Supabase leaked-password protection needs the Pro plan; the
founder chose to wait. The household functions (`household_has_pro`,
`is_household_peer`, `my_household_id`) stay SECURITY DEFINER for signed-in
users on purpose: row level security calls them, and anon was already revoked
in `0035`.
**Trade-off:** One run a day means a balance can be up to a day old. It adds
no Plaid cost: Transactions is billed per connection per month however often
it syncs, and `accountsGet` is free (checked against the team's Pay as you go
rates, D-17). The stale-balance warning in the ledger now means a refresh
failed rather than that nobody pressed Sync.
**Evidence:** `test:plaid-refresh` (18 checks: which connections are asked for
holdings, what each error means, how a run is summarised, the schedule, the
cron secret, `job_runs` logging and the shared sync code). End to end against a
stubbed database: a missing or wrong secret gets 401, and the right one opens a
`plaid_sync` run, pages through connections oldest first and records each
failure by name. On production, after `0042`: `anon` and `authenticated` can no
longer execute `rls_auto_enable()` while `service_role` can; a new table still
gets row level security; `updated_at` still moves on update (both checked
inside rolled-back transactions); the advisor lists only the deferred items above.
**Revisit when:** a day is too slow (move to webhooks), connections grow past
what one run finishes (the deferred count in `job_runs` shows it), or the
project moves to Supabase Pro (turn on leaked-password protection).
**Source:** `app/api/cron/plaid-sync/route.ts`, `lib/plaid-sync.ts`,
`lib/plaid-errors.ts`, `lib/plaid-holdings.ts`, `app/api/plaid/holdings/route.ts`,
`supabase/migrations/0042_function_security.sql`.

### D-17 — September 24: stop paying Plaid for connections nobody uses; keep Pro at $3 for now

**Status:** Active. Authorised by the founder on 2026-09-24, after reviewing
the team's Plaid rates.
**Decision:** (1) A bank connection's row is deleted only once Plaid confirms
the connection is gone (`lib/plaid-remove.ts`). Deleting an account, whether
by the person or from admin, disconnects every bank first. If Plaid refuses,
the account is not deleted and the person is told which bank to retry.
Disconnect keeps the connection listed with an error instead of dropping the
row. (2) New connections require Transactions only, and ask for Investments
through `required_if_supported_products`. Investments is then added, and
billed, only when the person picks an investment account. (3) Pro stays at
$3 a month or $30 a year. **Superseded by D-26** (2026-09-26): $9 a month or
$79 a year, with a 30-day trial.
**Why:** Plaid bills Transactions and Investments monthly for each connection
it still has, used or not, and only `/item/remove` ends that. It needs the
access token, which only our row holds. Account deletion cascaded the rows
away without calling it, so each deleted account would have kept billing
with nothing left to stop it. The person would also have believed their bank
was disconnected. Disconnect dropped the row even when Plaid refused.
Listing Investments in `products` billed it on every connection. It also
limited Link to banks that offer both products, with an account for each.
**Pricing:** Each connection's monthly fees are small next to $3, but Pro
allows unlimited connections, the 90-day trial pays Plaid before Stripe pays
anything, and a free user's one bank earns nothing. With no paying users,
price is not the constraint. Fix the leaks first.
**Rejected:** (a) Raise the price now: no conversion data to price against,
and the leaks cost money at any price. (b) Delete the account anyway when
Plaid refuses: it leaves a connection billing with no token to remove it.
(c) `additional_consented_products` for Investments: it also avoids the fee
until first use, but `required_if_supported_products` is Plaid's documented
choice for keeping every bank listed while still loading investments where
they exist.
**Trade-off:** A Plaid outage can hold up an account deletion until a retry.
Investment connections still pay the Investments fee, as they should.
**Evidence:** `test:plaid-billing`: removal outcomes, both deletion routes
disconnecting before deleting the user, disconnect keeping a refused
connection, and the Link products. On the code before this fix, six of its
checks fail. End to end against a stubbed database with Plaid unreachable:
deletion returns 502 naming both banks and deletes nothing. A user with no
banks is deleted without calling Plaid. Plaid's usage records for the team
showed no billable connections through 2026-09-24, and its Link analytics
were too few to show whether anyone was turned away.
**Revisit when:** 20–50 people pay, Plaid costs pass about 40% of what a Pro
subscriber nets, or a Pro user regularly holds more than about five connections.
Price is then a positioning question for the $3k MRR goal as much as a margin one.
**Source:** `lib/plaid-remove.ts`, `app/api/user/delete/route.ts`,
`app/api/admin/users/[id]/route.ts`, `app/api/plaid/disconnect/route.ts`,
`app/api/plaid/create-link-token/route.ts`, `lib/pricing.ts`.

### D-18 — September 24: email sign-in with a code, alongside Google

**Status:** Active and switched on in production on 2026-09-24, after the
founder set up Resend SMTP and the templates. Authorised by the founder on
2026-09-24 as step 2 of the activation work. First live check the same day:
a new address received the code and signed in, and PostHog recorded
`signup_started` and `signup_completed` as `email`, with `is_new_user: true`.
The code length is Supabase's "Email OTP Length" setting; the founder chose 6
digits. The form accepts 6 to 10.
**Decision:** The sign-in page offers "Email me a sign-in code" under
"Continue with Google". The person types a 6-digit code from the email on
the same page (`signInWithOtp`, then `verifyOtp` with `type: 'email'`), and
both ways in finish through one function (`lib/auth-finish.ts`). It shows
only when `NEXT_PUBLIC_EMAIL_SIGNIN=on`.
**Why:** In the September 24 funnel review, most people who went from their
result to sign-in left the Google-only page within seconds without clicking
anything. Some people will not attach a Google account to their finances,
or don't use one on that device.
**Why a code, not a link:** the calculator result waiting to be saved lives
in the browser tab that produced it, and Supabase's PKCE sign-in link only
works in the browser that asked for it. A link opened from a phone's mail app,
or on another device, would fail or lose the result. If the email also
carries the link, it still works in the same browser and returns through
`/auth/callback?via=email`.
**Also changed:** `funnel_signup_completed.is_new_user` now uses when the
email was first confirmed, because an emailed code creates the account when
the code is sent. `auth_provider` is recorded on both signup events.
**Rejected:** (a) Magic link only, for the reason above. (b) Passwords: more
to build, reset and secure, for a free calculator's save step. (c) More OAuth
providers first: Apple needs a paid developer account, and it doesn't help
people who want no third party at all.
**Switching it on (founder, in the Supabase dashboard, then Vercel):**
1. Authentication → Emails → SMTP settings: turn on custom SMTP with Resend
   (host `smtp.resend.com`, port 465, username `resend`, password a Resend
   API key with sending access) and a sender on the domain already verified
   in Resend. Supabase's built-in sender is for testing only and is heavily
   rate-limited.
2. Authentication → Emails → Templates: put the code, `{{ .Token }}`, in the
   "Magic Link" template, and in "Confirm signup" too, because a first-time
   address can be sent that one instead.
3. Authentication → Rate limits: raise emails per hour from the default.
4. Vercel: set `NEXT_PUBLIC_EMAIL_SIGNIN=on` for Production and redeploy.
5. Sign in once with a fresh address to confirm the email arrives with a code.
**Trade-off:** One more sign-in path to support, and deliverability becomes
ours. A code costs a switch to the mail app and back, which Google doesn't.
**Evidence:** `test:email-signin` (16 checks: new-user timing, method, email
and code handling, and the wiring). In a browser against stand-in Supabase
and PostHog servers:
- A typo is caught before sending, and a rate limit and a wrong code each
  show a plain message.
- The right code, pasted with a space, signs in. The signup is recorded as
  `email` and new even though the account was made two minutes before the
  code was used, and the calculator result is still in the browser when the
  dashboard opens.
- Phone and desktop in both themes, with a long address: no sideways
  scrolling, and the text measures at least 4.8:1.
**Revisit when:** the new step events show where people stop between result
and signup, or email sign-ins outnumber Google.
**Source:** `app/login/page.tsx`, `lib/auth-finish.ts`, `lib/auth-user.ts`,
`app/auth/callback/page.tsx`.

### D-19 — September 24: net worth against US households of the same age

**Status:** Built in PR #136 with the real table; publishing to main waits on
the founder.
**Decision:** The free result's "How you stack up" screen, and a Home card
"How you compare" after Freedom date, say what share of US households in the
person's age group have less net worth: "Your net worth is ahead of 52% of US
households aged 35–44", with a line marking their position and the median.
Without an age it compares with all households and offers to add one. Home
uses the net worth it already shows and the age from Plan → Freedom Date.
**Why:** A comparison against a published standard means something to the
first visitor, with no other users to compare with, the way a strength app
scores a lift against bodyweight. It adds a second reason to care about the
result besides the date.
**The standard:** the Federal Reserve's 2022 Survey of Consumer Finances
summary extract (`SCFP2022.csv`), all five implicates pooled and weighted by
`WGT`, grouped by age of the reference person in the Fed's bands. The table
(`lib/net-worth-benchmarks.ts`) holds cutpoints at 1% … 99% and is generated
by `scripts/build-net-worth-benchmarks.mjs`. That script refuses to write
unless every median is within 2% of the Fed's published Table 2
("Changes in U.S. Family Finances from 2019 to 2022", October 2023), copied
into `scripts/scf-published-medians.json`. The extract itself is not
committed.
**Rules:** US dollars only: a US distribution says nothing true about money
in another currency, so other currencies see no comparison. Always phrased as
how many have less, never as "behind". Shares round down; ties do not count
as ahead, so a zero net worth isn't said to beat the others at zero. Below
1% it reads "at the start line"; past the 99th cutpoint, "more than 99%".
**Trade-offs:** (a) The survey is in 2022 dollars and is compared with
today's figure unadjusted, which flatters the person somewhat. On
2026-09-24 the founder chose to adjust it with the BLS consumer price index,
consistent with D-07's real-terms rule. The code is in place: today's
net worth is divided by `lib/net-worth-inflation.ts` (CPI-U for the latest
month over the 2022 average, generated by
`scripts/build-net-worth-inflation.mjs`) before it is placed, and both
screens say "adjusted for inflation to <month>". The first figure, generated
on 2026-09-24 with a registered BLS key, is **1.1446 through August 2026**
(CPI-U 334.980 over the 2022 average of 292.655, which matches BLS's published
annual figure). Rerun the script when a newer month is wanted. (b) The survey measures a
family's whole net worth; the calculator's figure is whatever the person
entered as savings or net worth, which may leave out a home. (c) Visitors
outside the US get nothing here yet.
**Evidence:** Generated medians against the Fed's (all, under 35, 35–44,
45–54, 55–64, 65–74, 75+): 192,700 / 192,900; 39,040 / 39,000; 135,300 /
135,600; 246,700 / 247,200; 364,270 / 364,500; 410,000 / 409,900; 334,700 /
335,600, all within 0.3%. `test:net-worth-compare` (21 checks: maths,
wording, wiring, and the table against the Fed's medians). In a browser
(production build) through the real no-login calculator, at 390 and 1280 px
in both themes, with an age, without one, at zero and at $25M: the expected
shares (52%, 45%, 17%, more than 99%), no sideways scrolling and no page
errors. The Home card was checked in isolation (the sandbox has no sign-in)
with the dashboard's card styles, including a negative net worth ("at the
start line") and a non-US currency. The comparison made step 5 taller
than the screen on short viewports (Continue 124–173 px below the fold at
375 × 667, 52–81 px at 1280 × 720; main fits at both). On viewports up to
820 px tall that one screen now tightens its spacing and scales all three
savings bars by the same factor (never clamping one, which would misstate
the comparison); at 700 px or less it also drops the sentence restating the
bars. Continue then fits without scrolling at 1280 × 800, 1366 × 768,
1280 × 720, 1440 × 900, 390 × 844 and 375 × 667, in both themes.
**Revisit when:** the Fed publishes the 2025 survey; or a comparable
standard exists for another large visitor country.
**Source:** `lib/net-worth-compare.ts`, `lib/weighted-percentiles.ts`,
`lib/net-worth-benchmarks.ts` (generated), `app/components/PercentileTrack.tsx`,
`app/components/RevealFlow.tsx`, `app/dashboard/CompareCard.tsx`.

### D-20 — September 25: a net worth by age page, as a way in from search

**Status:** Active. Authorised by the founder on 2026-09-25.
**Decision:** `/calculators/net-worth-by-age` puts D-19's comparison on a page
of its own: age and net worth in, "ahead of X% of US households your age" out,
then the median and 25th–99th percentiles for every age group, how the
numbers were made, and a FAQ. It hands on to the freedom date
(`/?source=net-worth-by-age`). It is a page rather than another card because
a card inside the calculator or behind sign-in can't rank or be linked to.
**Why:** Search Console shows the site ranking on page one only where
competition is thin, and far down for head terms. "Net worth by age" is a
larger search than Coast FIRE, and a table of the Fed's figures in today's
dollars is the kind of source other sites link to, which the domain lacks.
**Guardrails:** The same `compareNetWorth`, generated table and inflation
factor as the result, so the page cannot disagree with it. The table and FAQ
amounts come from the generated data, not typed-in figures. The inputs and
result are marked `ph-no-capture`, so session recordings never hold what
someone types about their money; the page says so. US households only.
**Trade-off:** Established sites rank for the head term; expect this page to
start on pages two to four and win longer queries first. It widens the entry
points beyond the freedom date, so it must keep handing on to it.
**Revisit when:** 28 days of Search Console data after deployment, or the
Fed's 2025 survey (the table regenerates from the same scripts).
**Source:** `app/calculators/net-worth-by-age/`, `percentileToday` in
`lib/net-worth-compare.ts`, `test:net-worth-compare`.

### D-21 — September 25: five-year age groups now; single years from UntilFire's own users later

**Status:** Active. Authorised by the founder on 2026-09-25. Refines D-19's
age groups; D-19 and D-20 otherwise stand.
**Decision:** The net worth comparison (result screen, Home card and the net
worth by age page) compares with US households in five-year age groups
(18–24, 25–29 … 70–74, 75+) instead of the Fed's ten-year groups. The page
table shows the households surveyed in each group and drops the top-1%
column. The founder wants single years once UntilFire has enough users of
its own; that is recorded below as a future direction, not built.
**Why:** "Under 35" put a 26-year-old against people up to 34, when the
survey's median is about $35k at 25–29 and $103k at 30–34 (today's dollars):
the wide group made young users look further behind than they are. Single
years from the same survey are not honest: it has about 4,600 households in
all and only 40–90 at each age, so single-year medians swing wildly (26:
$27k, 27: $73k, 29: $44k; 31: $122k, 32: $50k). Five-year groups have 111 to
536 households each, the finest split the data supports.
**Guardrails:** The Fed publishes ten-year medians only, so the build script
also builds those from the same rows and refuses to write unless each is
within 2% of the Fed's Table 2 (all are within 0.3%); it also refuses a group
under 100 households. The generated file records both (`households`,
`fedCheck`), and `test:net-worth-compare` checks them. 18–24 (111 households)
is the thinnest group; the page says small groups are less precise.
**Future direction — single years from UntilFire's users:** revisit once
UntilFire holds enough users' net worth by age. That is a different comparison,
not a finer version of this one: it would compare with other UntilFire users,
who skew towards savers, rather than with US households, so the wording must
say "UntilFire users aged 26", never "US households". It also needs, before
any build: a minimum number of users per single year (on the order of a few
hundred, like the survey groups here) and a fallback to the five-year survey
groups below it; only aggregates, never an individual's figure; the privacy
policy and consent covering this use of saved net worth; and internal/test
accounts excluded. Until each single year clears the minimum, keep the survey.
**Revisit when:** UntilFire has a few hundred users with a saved net worth at
each single age being shown; or the Fed's 2025 survey is published (rerun
`scripts/build-net-worth-benchmarks.mjs`).
**Source:** `scripts/build-net-worth-benchmarks.mjs`, `lib/net-worth-benchmarks.ts`,
`lib/net-worth-compare.ts`, `app/calculators/net-worth-by-age/`.

### D-22 — September 25: share where you stand, never what you have

**Status:** Active. Authorised by the founder on 2026-09-25.
**Decision:** The net worth by age result has a "Share your result" button.
It shares a link to `/calculators/net-worth-by-age/share?a=<age group>&p=<percent>`
(`p=top` for "more than 99%") whose preview image (`/api/og/net-worth`) reads
"Ahead of 72% of US households aged 25–29". The link, image and landing page
carry only the age group and the whole percentage, never an amount, and the
landing page leads to the calculator. Nothing is offered at the start line
(under 1%). On phones it opens the share sheet; elsewhere it copies the link.
**Why:** A standing people are glad to post is distribution the site lacks
(see D-20); an amount is private and would make sharing feel unsafe.
**Guardrails:** `lib/net-worth-share.ts` accepts only a known age group and
a whole percentage from 1 to 99, so a hand-edited link can't put other text
on the image. The share page is noindex and canonical to the net worth page,
so shared links don't compete with it in search. `test:net-worth-compare`
covers the parsing, that a link never contains the amount, the noindex and
canonical, and that the image reads the same validated values.
**Measure:** landings on the share path are ordinary pageviews in PostHog; no
new event. Compare them with views of the net worth page after 28 days.
**Source:** `app/calculators/net-worth-by-age/ShareResult.tsx`,
`app/calculators/net-worth-by-age/share/page.tsx`, `app/api/og/net-worth/route.tsx`.

### D-23 — September 25: the FIRE number shows every factor, with a recommendation for each

**Status:** Active. Authorised by the founder on 2026-09-25 ("you can autopilot
for the calculator first, just tell me what your decisions are").
**Decision:** The FIRE number calculator (`/calculators/4-percent-rule`, which
already targets "FIRE number calculator") names each factor that moves the
number — yearly spending, withdrawal rate, tax on withdrawals, other income —
with what it means, a control, and our recommendation, one tap to take it.
Formula: (spending − other income) ÷ (1 − tax) ÷ withdrawal rate, in today's
dollars. It starts at the plain rule (4%, no tax, no other income), so the
first number matches the familiar 25× and the "What does FIRE mean?" article.
Recommendations: withdrawal rate by years to age 95 (up to 30 → 4%, the
Trinity Study horizon; up to 45 → 3.5%; beyond → 3%; no age → 4%); tax 10% if
savings are mostly traditional 401(k)/IRA or unknown, 0% if mostly Roth; other
income only if reliable and starting when work stops, and Social Security left
out when stopping before 62, because income that starts later needs the
freedom date projection. The working shows under the number.
**Why:** FIRE calculators disagree because each picks factors silently. Showing
them, with a default and a recommendation, is the start of a published standard
other sites can check against and cite (the traffic plan), and lets readers see
what their number means.
**Alternatives:** Defaulting to the recommendations was rejected for now: the
first number would differ from the 25× every other source quotes. A new URL was
rejected: the existing one already carries the "FIRE number calculator" title.
**Guardrails:** Maths lives in `lib/fire-number.ts`, shared with the article's
quick box. `test:fire-number` pins the worked examples published on the page.
**Revisit:** if readers mostly take the recommendations, consider starting there.
**Source:** `lib/fire-number.ts`, `app/calculators/4-percent-rule/`.

### D-24 — September 26: growth after inflation is chosen from S&P 500 history, 6.9% recommended

**October 6 scope update (D-30):** Keep this methodology and recommendation,
but omit growth editing from the initial onboarding and its reveal. The result
still states its real-return basis; other assumption editors remain unchanged.

**Status:** Active. Authorised by the founder on 2026-09-26: "Make the return an
adjustable factor with a recommendation", then "tell the user how we got this
number … are you more comfortable using S&P since the start, which is lower, or
… the past 20 years or past 50 years". Refines D-07's 7%; does not reverse it.
**Decision:** The growth assumption is a choice among stretches of S&P 500
history, not a number to take on trust. Each choice shows the return before and
after inflation, and how often every 30-year stretch since 1928 did at least as
well. Figures are through 2025, with dividends reinvested:

| Choice | Why this start | Before inflation | After | 30-year stretches that did as well |
|---|---|---|---|---|
| Since 1928 (default, recommended) | The full record | 10.2% | 6.9% | 62% |
| Since 1946 | After World War II | 11.2% | 7.3% | 51% |
| Since 1972 | After the gold standard ended | 11.1% | 7.0% | 59% |
| Since 1982 | The long bull market as inflation fell | 12.1% | 9.0% | 10% |
| Since 2000 | Starting at the dot-com peak | 8.1% | 5.4% | 80% |
| Since 2009 | Starting just after the 2008 crash | 15.0% | 12.1% | 0% |
| Cautious (extra margin) | A margin below the average | ≈8.2% | 5.0% | 86% |
| Worst 30 years (1965–1994) | High inflation ate the gains | 9.9% | 4.3% | 100% |

Start years are events with a reason, chosen with the founder instead of
rolling "last 10/20/50 years". The start changes the answer: from the 2000 peak
it is 5.4%, from just after the 2008 crash 12.1%. Every long, neutral start
(1928, 1946, 1957, 1972) lands between 6.7% and 7.3%.

The picker switches between before inflation (what an account statement shows)
and after inflation (what the date uses), and explains the gap. The free
result's freedom number switches between today's dollars and the freedom
year's dollars. Its inflation is the chosen stretch's, or the long-run 3.0%.
It says the date does not change: only the size of the number does.

The default is the measured since-1928 figure, now the engine's `REAL_RETURN`
(6.9%, where D-07's typed 7% came from). Default dates move one to three months
later. The recommendation is the same figure. The founder chose this on
2026-09-26, after an earlier version recommended 5% while defaulting to 6.9%
and people asked why the default wasn't the recommendation. The full record is
the most neutral figure. The cautious 5% stays one tap away as extra margin:
86% of 30-year stretches did at least that well, against 62% for 6.9%.
**Where:**
- The free result says what it assumes and where it comes from. It switches to
  5% in one tap, and "Where does this come from?" opens the history.
- Plan's assumptions card and the savings rate calculator state growth in one
  line and open the history picker behind Change (#156, #157). Coast FIRE shows
  the picker under its return slider.
- The dashboard's saved `fire_profile.growthRate` could not be changed before.
  Every profile saved the typed 0.07, so 0.07 is read as "never chosen" and
  shows today's default. The choice made on the free result carries into the
  dashboard at sign-up.
**Why:** The return moves the date more than any other assumption (20.7 years
at 7%, 24.2 at 5% for one example). A bare "7%, or 5% if cautious" invites
"why not 4? why not 3?". History answers that, and shows why recent decades
(8–11%) are the optimistic choice.
**Data:** `scripts/build-sp500-history.mjs` generates `lib/sp500-history.ts`.
- Sources: Robert Shiller's monthly S&P 500 data (the github.com/datasets
  republication) and BLS CPI-U. BLS replaces Shiller's CPI wherever it has a
  month, since his latest months are estimates.
- Dividends after June 2023 are held at the last reported level, which errs
  cautious.
- The script refuses to write if the settled CPI months disagree, or if the
  since-1928 figure leaves the 9.5–10.8% range published series agree on.
- Damodaran's NYU table, the usual citation, was unreachable from the build
  environment. Rebuild from it when available.
**Alternatives:** Making 5% both default and recommended was rejected: every
date would move 2–4 years later. So was keeping a separate default and
recommendation, which read as contradictory.
**Guardrails:** `test:fire-number` checks the default equals the since-1928
figure, the ordering (a higher rate is never beaten more often), and the
wiring. `test:fire-projection` checks the engine's default.
**Revisit:** yearly, when a new full year of data exists. If most people take
5%, consider making it the default.
**Source:** `lib/sp500-history.ts`, `lib/fire-number.ts`,
`app/components/GrowthChoicePicker.tsx`, `app/components/RevealFlow.tsx`.

### D-25 — September 26: Coast FIRE leads with the number and counts Social Security

**Status:** Active. Authorised by the founder on 2026-09-26: "Go Coast FIRE",
after Search Console showed the calculator at position 44 for about twenty
Coast FIRE searches, including "with social security" and "for couples".
**Decision:** The Coast FIRE calculator's first result is the Coast FIRE number
itself (what you need invested today to stop paying in now) and how much of it
you have. It was previously only implied by "Stop paying in at". The calculator
takes Social Security or a pension, a year in today's money, with the age it
starts. A "Two of us" option adds a partner's benefit. Its start age is entered
in the user's age, so one set of ages drives the chart.
**Model** (`lib/coast-fire.ts`): the target at retirement is the lasting share,
(spending − all income) ÷ withdrawal rate, plus the cost of bridging each
benefit until it starts: benefit × (1 − (1 + r)^−years) ÷ r at the same real
return. The chart's drawdown subtracts each benefit from spending once it has
started, so a pot of exactly the target spends the bridge share by the start
age. Benefits default to zero, so a first visit still sees the classic number
and the page's worked example.
**Why:** People search for the number ("what is my coast fire number"), not
for a stop age. Competing calculators mostly ignore benefits, although for
someone retiring at 55 a $24,000 Social Security benefit from 67 changes the
target more than any other input.
**Alternatives:** Treating benefits as starting at retirement was rejected: it
understates the target for early retirees, which is who uses Coast FIRE. So
was separate ages for each partner: two age axes on one chart confuse more
than they add.
**Guardrails:** `test:coast-fire` checks the target against the drawdown the
chart draws, the page's worked example, the edges, and the wiring.
**Revisit:** when Search Console shows where the page settles, about four
weeks after release.
**Source:** `lib/coast-fire.ts`, `app/calculators/coast-fire/`.

### D-26 — September 26: Pro is $9 a month or $79 a year, with a 30-day trial

**Status:** Active. Authorised by the founder on 2026-09-26: "change the deal
to 9 dollars per month and 79 per year. And change it to a 30-day trial
period." Supersedes D-17's third point (Pro stays at $3).
**Decision:** Pro is $9 a month or $79 a year ($6.58 a month, 27% less). The
free trial is 30 days, down from 90. Subscribers on the old $3 and $30 prices
keep them: the old Stripe prices stay active and existing subscriptions are
not migrated. The calculator and the free dashboard stay free.
**Why:** The margin, worked through with the founder while designing a creator
referral program. Each payment loses Stripe's 2.9% + $0.30, and each Pro
account costs about $1.50 a month to run (mostly bank connections):

| Price | Kept per month | Share kept |
|---|---|---|
| $3 / month | $1.11 | 37% |
| $30 / year | $0.90 | 36% |
| $9 / month | $6.94 | 77% |
| $79 / year | $4.87 | 74% |

Typical SaaS keeps 75–80%. At $3, any creator commission above about 36%
lost money on every customer, and even 20% left a creator about $0.60 a
month. At $9, a 30% commission for 12 months is affordable. Comparable apps
with bank sync or FIRE planning (Monarch, YNAB, Copilot, ProjectionLab)
charge about $95–120 a year, so $79 stays the cheaper option. The $3k MRR
goal needs about 335 subscribers instead of 1,000. D-17 rejected a rise for
lack of conversion data; there is still none, and there were no paying
customers to protect, which makes this the cheapest time to test the price.
The 30-day trial brings the first payment, and any creator commission, two
months sooner, and a month is enough to connect a bank and see a monthly
next move.
**Where:** `lib/pricing.ts` holds the display prices and `TRIAL_DAYS`. Every
page, the upgrade modal, Profile and the pricing structured data read it.
Stripe charges the price IDs in `STRIPE_PRICE_IDS`, in the same file, so the
promise and the charge change in one commit. They used to be Vercel settings
(`STRIPE_PRO_PRICE_ID`, `STRIPE_PRO_ANNUAL_PRICE_ID`), which could drift from
the page and needed a separate step at release; those are no longer read. The trial reminder email reads
the price from the subscription itself, so grandfathered subscribers see $3.
**Revisit:** once 30 or more trials have ended: trial-to-paid rate and the
monthly/annual split. If almost nobody converts, test $6 before assuming the
product needs to be free.

### D-27 — September 26: creators earn 30% of what their referrals pay for 12 months

**Status:** Active. Authorised by the founder on 2026-09-26: "build the
referral program at thirty percent for twelve months … the invite page to the
dashboard … in my admin view … manual monthly PayPal or Wise payouts."
Replaces the larger plan in Codex's #160 for now.
**Decision:** A creator gets a link, `untilfire.com/r/<code>`, from
`/invite`. A new account created within 60 days of a click is attributed to
them for good. They earn 30% of each payment that customer makes, excluding
tax, for the 12 months from the customer's first payment. Only collected money
counts (`invoice.paid`); a free trial earns nothing. Earnings are held 30 days
and reversed by a refund or dispute in that time. The founder pays by PayPal
or Wise, monthly, once $20 is payable, and records the transfer id in
`/admin` → Referrals.
**Improvements, same day** (after the founder asked what successful
referral programs do differently; "I like one, two, three, four, five"):
- *Two-sided:* readers who sign up through a creator's link get Pro 60 days
  free instead of 30 (`REFERRED_TRIAL_DAYS`), so the creator has something to
  announce. It costs a trial account's running cost, not cash.
- *Momentum before money:* the creator dashboard counts readers in their
  free trial and what they would earn on the yearly plan, and a creator's
  first payout goes out at any amount (the $20 minimum applies after).
- *Growth steps:* 40% from a creator's 10th paying customer on, and 10% of
  each payment after a customer's first year, for as long as they pay. At
  $9 the business keeps $3.34 a month at 40% and $6.04 at 10%.
**Embed and friends, the next day** (founder: "one, two, five, three, and
four"; the leaderboard and contest are on hold):
- *Embeddable calculator:* `/embed/<code>` is a three-input freedom-year
  calculator for a creator's own post (`lib/quick-freedom.ts`, the same 25×
  target and shared projection as the free result). Only `/embed/` may be
  framed (`frame-ancestors *`); every other page keeps `X-Frame-Options:
  DENY`. Every link out goes through `/r/<code>`, and the snippet on the
  creator dashboard adds a plain link under the frame, which is what search
  engines count. The embed sets no cookie; browsers block cookies in a
  third-party frame, so attribution happens on the click through.
- *Give a month, get a month:* any user can get a link from Profile. It is a
  partner row of kind `friend` (no payout details) on the same `/r/` link,
  claim and 60-day trial. The friend's first payment earns the sharer one
  month ($9, `FRIEND_CREDIT_CENTS`) as a Stripe customer-balance credit,
  once per friend (`referral_credits`, unique per referred user, idempotency
  key per credit). A sharer without a Stripe customer yet gets it at their
  checkout. Joining the creator program upgrades the same row, so friends
  already invited count toward creator earnings.
- *Streaks, leaderboards and contests:* the founder overrode the
  no-engagement-mechanics rule for them, then put the creator leaderboard and
  contest on hold. Nothing of either is built yet.

**Why 30%:** at $9 a month the business keeps about $6.94 a month per
customer (D-26). 30% is $2.70, leaving $4.24 in year one and the full $6.94
after. At the old $3 price even 20% left a creator about $0.60 a month. A
creator earns about $20–30 per paying customer in year one.
**Why this size:** #160 proposed about ten tables, an application review
queue, an outreach CRM and four PRs for five partners. This keeps what money
needs to be right (collected-invoice commissions, idempotency by invoice id,
refunds, integer cents, a snapshotted rate, an amount check on payout) and
drops what can wait (applications, outreach tracking, statements, automated
payouts). Anyone signed in can join; the founder can pause a creator.
**Privacy:** five service-role-only tables (RLS on, no policies). A creator's
dashboard shows counts and sums, never who they referred. Visits store only
the creator and the time. `landing_source = ref-<code>` gives each creator's
funnel in PostHog without new events.
**Where:** rules and numbers in `lib/referrals.ts`; writes in
`lib/referrals-server.ts`; `app/r/[code]`, `app/invite`, `/invite/terms`,
`/api/referrals/{claim,me}`, `/api/admin/referrals`, the Stripe webhook's
`invoice.paid`, `charge.refunded` and `charge.dispute.created` cases.
**Release steps:** apply `0043_referrals.sql`, and add the three events to
the Stripe webhook endpoint.
**Limits:** attribution is per browser (a cookie); a click on a phone and a
signup on a laptop is not attributed. A partial refund reverses the whole
commission for that invoice. The terms page is plain-language and should be
reviewed for the founder's jurisdiction before the first payout.
**Guardrails:** `test:referrals` runs the rules and the claim, commission and
reversal paths against an in-memory database, and checks RLS, the closed
redirect and the admin checks.
**Revisit:** after the first three paying referrals, or if a creator asks for
self-serve statements.
**Amended September 27 (impersonation):** a code can't contain "untilfire",
"until-fire", "official", "support", "staff" or "admin", so no link reads as
ours. The founder can **remove** a creator who breaks the terms: the link
stops, the code is renamed `removed-…` so its real owner can take it, unpaid
commissions are reversed and their existing customers earn nothing more
(pausing stays a temporary hold that keeps earning). For outreach the founder
can **hold** a code for a pitched creator; only an account with that email can
join with it. Squatting famous creators' names in advance was rejected: too
many to guess, and manual monthly payouts already put every creator in front
of the founder before money moves. Terms version `2026-09-27`; migration
`0045_referral_removal_and_holds.sql`.

### D-28 — September 27: judge SEO in settled 28-day windows and carry organic source into activation

**Status:** Active.
**Decision:** The admin SEO view compares the latest 28 complete Search Console
days available with the preceding 28 days. It reports clicks, impressions, CTR
and impression-weighted position, with branded queries separate from generic
queries. Search-engine attribution is captured as a coarse `organic-<engine>`
landing source and carried into the existing calculator/signup funnel. Full
referrer URLs and search terms are never stored.
**Why:** Rankings, search clicks and activated users answer three different
questions. Before this change Search Console data existed but was hard to read,
and organic arrivals without an internal `?source=` label looked direct in the
funnel. That made later SEO work impossible to judge by users rather than page
counts.
**Crawl hygiene:** sitemap modification dates must be truthful. Omit the field
when no content date exists; learning articles use their recorded review or
publication date. Private utility routes use noindex and their own canonical.
**Revisit:** after one complete post-deployment 28-day window plus reporting
lag. If clicks rise without calculator completions, improve the landing path;
if impressions stay flat, prioritize authority and demand rather than snippets.

### D-29 — October 2: Free to spend is the lower of cash after bills and budget left, until payday

**Status:** Active.
**Decision:** Money → Cashflow → Budget opens with "Free to spend until
payday": checking balance less every bill in Upcoming due before the next
paycheck (overdue ones included, any due on payday excluded), against what is
left in the flexible budget (categories without a repeating bill). The lower
side is shown, with the reason and a per-day figure. Payday is the next date of
a repeating paycheck in Upcoming (weekly, every two weeks or monthly; the
sooner of two), else the month end, labelled. Checking counts by default, other
deposit accounts only when switched on (saved in
`profiles.free_to_spend_accounts`). Credit cards never count as cash: their
payment is a bill in Upcoming, and the live balance is context only. Money
shows the runway (the balance stepping down as bills leave); Home will show the
one-sentence version.
**Why:** The founder wants UntilFire to cover day-to-day budgeting as well as
the long-term plan. The common question ("how much of my balance is actually
mine before rent?") is answered by neither the balance nor the budget alone.
**Not:** streaks, reminders or notifications; it is checked when needed.
Plaid Liabilities (statement amounts and due dates) is not enabled.
**Revisit:** if people ask for exact card due dates, or if paychecks are often
missing from Upcoming so the month-end fallback is common.

## How to add or supersede a decision

Use a stable D-number, date, status, decision, rationale, alternatives/trade-offs,
evidence, and revisit conditions. Update both the old status and replacement
link when superseding. Update the relevant contract in the same PR. Do not invent
historical approval or infer correctness from tests alone.

## Original March–April record — retained history

The original record follows unchanged so the reasoning is not lost. Its
implementation descriptions, numerical claims, providers, and operational
instructions are historical, not current requirements or verified advice.

| Original choice | Current interpretation |
| --- | --- |
| No login wall; searchable city input | Core intent retained in D-02 and PRD; old screen counts are historical |
| USD custom-city fallback; fixed starting balance / 7% assumptions | Implementation details superseded; inspect current calculator and D-07 |
| All wizard state in app/page.tsx with no persistence | Historical architecture; now consult HomeClient and journey helpers |
| DM Mono versus Syne; white/green palette; inline styling | D-04 and the current design system supersede old styling defaults |
| All city data static, no admin/database path | Historical; current source rationale is in cost-of-living.md |
| Auth/database platform selection | Rationale retained; use current code/setup docs for implementation |
| Vercel previews for every PR; prescribed commit identity | Superseded by D-06 and AGENTS.md; deployment exclusions/access controls apply |
| Latest pushed main as baseline | Retained and clarified by D-06 |

---

### Original decision log
Last updated: April 2026

> This file records **why** we chose X over Y. Critical context for any AI or new team member.

---

## Product Decisions

### [2026-03] No login wall on the calculator
**Decision**: Users can complete the full 5-screen wizard and see their FIRE number without creating an account or providing an email.

**Rationale**:
- The core insight (your FIRE number) is the hook 鈥?gating it destroys the viral loop
- ProjectionLab's free tier (no save) converts users because they see value first
- Reddit and social sharing only works if the experience is frictionless end-to-end
- First-time visitors from referral links have zero trust 鈥?don't ask for anything before delivering value

**Trade-off**: Harder to capture leads from single-visit users. Mitigated by waitlist form at bottom of page.

---

### [2026-03] Search-as-you-type city (not country 鈫?state 鈫?city cascade)
**Decision**: Single text input that filters 263 cities in real time. A "custom city" option always appears at the bottom of the dropdown.

**Rationale**:
- Country 鈫?State 鈫?City requires 3 interactions and doesn't work well for international cities (no "state" in most countries)
- Search-as-you-type is familiar (Google, Airbnb, every modern app)
- 263 cities covers ~95% of FIRE-relevant user locations 鈥?the long tail is handled by custom fallback
- Validated with user: confirmed preference over cascade approach

**Trade-off**: Users in truly obscure cities get the custom fallback 鈥?requires them to know their monthly expenses. Acceptable 鈥?these users are more financially aware than average.

---

### [2026-03] Custom city fallback uses monthly expenses in USD
**Decision**: When a city isn't in the list, users enter their estimated monthly expenses in USD. We multiply by 12 to get `state.col` (annual expenses), then apply the 25脳 FIRE rule.

**Rationale**:
- Monthly spend is the most intuitive unit for most people ("I spend about $2,500/month")
- Annual figures feel abstract; monthly is how people budget
- No good alternative: asking for annual is worse, asking for a COL multiplier is too technical
- For international users, USD is the lingua franca of FIRE community

**Trade-off**: Loses city-level tax accuracy (defaults to `tx` 鈥?no state income tax). Acceptable trade-off as custom city users are typically international anyway where US state tax is irrelevant.

---

### [2026-03] 25脳 rule with 7% real return
**Decision**: FIRE target = annual expenses 脳 25. Years to FIRE calculated with 7% annual compound return.

**Rationale**:
- 25脳 / 4% withdrawal rate is the FIRE community standard (Trinity Study)
- 7% real return (after inflation) is the historical S&P 500 average 鈥?widely cited and accepted in FIRE circles
- Using the community standard builds trust 鈥?FIRE-literate users will recognise it
- Deviating would require explanation and create doubt

**Trade-off**: Ignores existing savings balance (assumes starting from ~$27,400). Will add as a P1 input in Phase 2.

---

### [2026-03] All wizard state in app/page.tsx, not URL params
**Decision**: City, income, and savings values live in React `useState` inside `app/page.tsx`. Not stored in URL params, localStorage, or global state.

**Rationale**:
- Simplicity 鈥?no routing complexity for a 5-screen wizard
- No need for deep linking into specific wizard steps
- State doesn't need to persist between sessions (calculator is designed to be re-run)
- URL params would expose user financial data in browser history

**Trade-off**: Browser back button doesn't work within the wizard. Mitigated by "Back" button on each screen.

---

### [2026-03] DM Mono for the FIRE number, not Syne
**Decision**: The big FIRE number on the reveal screen uses `DM Mono` (monospace), not `Syne` (the display/headline font).

**Rationale**:
- Syne is wide and heavy 鈥?at large font sizes, a 7-digit number like "$1,375,000" overflows the container on most screens
- DM Mono is narrower per character by design 鈥?monospace fonts allocate equal width to each character, so long numbers stay contained
- Monospace also feels "calculated" and "precise" 鈥?appropriate for a financial number
- Already loaded via Google Fonts (no extra load)

**Trade-off**: Less "dramatic" visually than Syne at large sizes. Compensated by the slam animation and glow effect.

---

## Architecture Decisions

### [2026-03] All city data in lib/fire-data.ts, not a database
**Decision**: City COL data, tax rates, and FIRE calculation logic are hardcoded TypeScript in `lib/fire-data.ts`, not stored in Supabase.

**Rationale**:
- 263 cities is manageable as a static file 鈥?no database query latency
- No need for admin UI to update city data at this scale
- TypeScript typing catches errors at build time (wrong key names, missing fields)
- Zero infrastructure cost 鈥?no DB reads for every calculator use
- COL data doesn't change frequently 鈥?quarterly manual updates are fine

**Trade-off**: Updating city data requires a code deploy. Acceptable at current scale.

---

### [2026-03] CSS-in-JS via template literal in page.tsx, not Tailwind-only classes
**Decision**: The calculator wizard styles are written as a `<style>` tag with a template literal inside `page.tsx`, not as Tailwind utility classes.

**Rationale**:
- The wizard was converted from a standalone HTML prototype 鈥?keeping styles co-located with components reduces context switching
- Custom CSS variables (`--bg`, `--accent`, `--teal`) are deeply embedded in the design system 鈥?hard to replicate with Tailwind alone
- Complex animations (`revealSlam`, `fireGlow`, `pulseBorder`) are cleaner in raw CSS keyframes
- Tailwind v4 (in use) has different configuration from v3 鈥?existing Tailwind in the project uses v4 conventions

**Trade-off**: Not consistent with Tailwind used in the rest of the app. Acceptable for now 鈥?will standardise in Phase 3 if needed.

---

### [2026-03] Supabase for auth + database
**Decision**: Supabase handles Google OAuth and user data storage.

**Rationale**:
- Row Level Security (RLS) out of the box 鈥?no custom auth middleware needed
- `@supabase/ssr` integrates cleanly with Next.js App Router
- Generous free tier for early stage
- Open source 鈥?can self-host if needed later
- Auth UI React components speed up login page development

**Trade-off**: Vendor dependency. Mitigated by open-source nature and SQL portability.

---

### [2026-03] Vercel for hosting
**Decision**: Deployed on Vercel with automatic GitHub deployments.

**Rationale**:
- Zero-config Next.js deployment
- Preview deployments for every PR
- Edge network for global performance
- Vercel Analytics already integrated

**Trade-off**: Vercel Hobby plan doesn't support collaboration from non-owner GitHub committers. Solution: all commits must use the `Johnbulongdon` GitHub identity (`126181192+Johnbulongdon@users.noreply.github.com`).

---

### [2026-04] `origin/main` is the canonical implementation baseline
**Decision**: For future work, the latest pushed GitHub version on `origin/main` is the default baseline. Local unpushed workspace changes are not baseline by default.

**Rationale**:
- The product is edited from multiple machines, so local workspace state on one machine is not a reliable source of truth
- Vercel auto-deploys from GitHub, which means pushed remote state is the most consistent cross-machine implementation reference
- Using local history as the baseline caused design regressions by reviving an older dark/orange branch that did not match the intended pushed state

**Trade-off**: A local machine may contain newer exploratory work that is intentionally not yet pushed. In those cases, the user must explicitly state that local work should override the remote baseline.

**Operational rule**:
- fetch `origin/main` before starting
- compare local workspace drift against `origin/main`
- reason from `origin/main` unless the user explicitly names another base
- treat deployment/build IDs such as `6Tb7dySgE` as deployment references unless verified as git revisions


### [2026-04] White/green product system is the active UI baseline
**Decision**: Visible product routes should align to the white/green UntilFire system rather than the older dark/orange calculator prototype styling.

**Rationale**:
- The current brand direction uses white app frames, green actions, and dark green hero sections
- Multiple visual systems in one repo made routine UI work error-prone and caused accidental regressions
- Shared colors and page shells make it easier to extend dashboard, calculators, and learning content consistently

**Trade-off**: Some legacy inline styles still remain in route files, but future work should move toward shared tokens and reusable shells instead of introducing another page-specific palette.

### D-30 — October 6: onboarding uses direct choices and meaningful feedback

**Status:** Active direction, approved after interactive preview review. This
record describes the reviewed implementation; it does not certify deployment.

**Decision:** Offer exact tap choices for income, savings/spending and net worth,
with optional precise entry. On narrow coarse-pointer screens (up to 600px), use
an optional centred age wheel; fine-pointer computers retain the native dropdown,
even at a narrow width. Both controls share the same age, with no preselected age.
Preserve drafts on Back and convert retained money when currency changes.

Motion confirms actions: short press feedback, bounded selection springs,
coordinated step entry and progress, derived-number settling, and year cubes
flipping in place. Avoid lateral wobble. Inputs and calculations update immediately;
respect reduced motion and expose final numbers to assistive technology.

**Why:** The founder found growth choices overwhelming and keyboard-first inputs
unnecessarily demanding. Premium motion should explain a selection or a result,
not decorate the page or delay completing it. Growth editing is removed from
onboarding and its initial reveal, refining D-24's placement rather than changing
its sourced default. The result still explains its assumed growth after inflation.

**Boundary:** Build mobile web first. This browser implementation is not a native
Apple/Android component; portable interaction rules can inform a future app.
Browser-native animation is a bounded implementation choice, not a new dependency
or a mandate to animate every website element. Preset values are experiment
anchors, not population-income claims. Completion improvement remains unmeasured.

### D-31 — October 6: Transactions shows any range as graphics, and asks before correcting the numbers

**Status:** Active. Built in four batches on one PR after mocks the founder reviewed.

**Decision:** Transactions reads one range at a time instead of one month: a
single date pill (`‹ Jul – Sep 2026 ▾ ›`) with This month, last 3, 6 or 12
months, This year and a custom span; the arrows step by the range's own
length. Above the list:

- a review bar (filed / need you), whose green part starts the review;
  bank sync collapses to one line under it;
- a summary card with Spent/Earned, saved and savings rate, three views that
  keep their meaning at every range (Line = running total against usual pace,
  Bars = each day/week/month against usual, Calendar = days shaded by money
  out, up to 6 months on a phone and 12 on desktop), and category bars with
  a usual tick that filter the list;
- "Worth a look" flags for card payments, possible duplicates and
  unusually large rows, each resolved by the person in one tap.

Usual is the median of past months to the same day, absent below three
months (`lib/spend-range.ts`). Categories use eight hues checked for
colour-blind separation and contrast on both themes; custom colours map to
the nearest. Explanations sit behind `InfoTip`, not in sentences on the page.

**Why:** The founder found the month-by-month view frustrating ("every month
everything changes") and the old top of the page (a Connected banks card and
a collapsed trend) not informative. Competitors studied (Monarch, Copilot,
Lunch Money, YNAB, Rocket Money) converge on a review queue plus a ledger
whose summary follows the filters; their common failures are categories that
are wrong without explanation, reviewing everything, and paid-back or
pending money inflating totals. Graphics over sentences follows the founder's
standing direction (AGENTS.md, "Show, don't tell").

**Boundary:** Card payments are flagged, never excluded silently; linked
banks already drop them at import. Linking a paying account to a card, so
both sides match automatically, is future work. History-based review is
free; asking the model about new merchants stays Pro. Range and view are
remembered per browser only.

**Addendum (same day):** the founder asked to compare against the budget as
well as the past, with all three on screen rather than a switch. The
references are named for where they come from: the period itself ("This
month" or "Jul – Sep 2026"), "Past months" (renamed from "usual pace",
which read as the person's current pace) and "Budget". The budget line is
the monthly budget shaped by past months' spread, falling back to an even
line; category bars draw the budget as a track behind the spent bar. Gaps
to each reference sit as chips above the chart, not as labels inside it.

**Addendum (forecast):** shaping the forecast and budget line from past
months double-counted rent whose day moved (past months on the 28th, this
month on the 1st). Both now come from Upcoming (`lib/spend-forecast.ts`):
the forecast is spent so far, plus listed bills still due, plus everyday
(non-bill) spending at the median daily rate of past months; the budget
line places monthly bills on their day and spreads the rest evenly. Past
months stays as recorded history. A running month's saved compares a full
month's expected income with the forecast ("On track to save"). With
everything filed, the review bar shows Free to spend (D-29) beside the
month's expenses; a needs/wants split read as noise early in a month. Bills
are Upcoming plus monthly, quarterly and annual payments detected in the
history (lib/recurring-detect), so rent the founder never listed in Upcoming
was still forecast once, not twice.

**Addendum (linking bills, October 7):** the founder's $1,500 "Rent" in
Upcoming had no category (the form never asked), so it did not merge with the
bank's "BILT PAYMENT" ($1,380, housing): rent was counted twice, and because
the budget line scaled bills to fit the budget, rent day showed $1,113.
Bills are now drawn at full size and a "Bills exceed budget by $X" chip says
when they don't fit. Upcoming asks for a category (guessed from the name)
and an optional sub-category, the same lists as transactions; rows without
one get the guess. A payment in the bill's category within 10% of its amount
and 5 days of its date is asked about once in Worth a look ("Upcoming bill?
→ Rent"); yes stores the bank's name on the bill (`match_merchant`,
migration 0047), after which it matches by name. Matching on name alone was
rejected because nobody types the bank's name when listing rent. A linked
bill then settles itself: a payment under that name within 5 days of its due
date moves a repeat to its next date or completes a one-off, as "Mark paid"
does, with a toast saying so (`paidBills`, `markPaid`). The everyday rate also
recognises a past bill payment by category and amount (within 10%, one per
date the bill falls on), not only by name: the founder's rent paid to
"陈玲" and through "BILT PAYMENT" stayed in the daily rate, so the forecast
added John Rent on its date and again inside the rate (about $430).

**Addendum (repeating bills, October 7):** a repeating bill is never
completed; legacy rows completed before "Mark paid" rolled dates were
reopened at their next due date (migration 0048), and the form, list and
forecast treat completion as one-off only. A bill can be linked from
Upcoming by picking the past payment that was it ("Link payment", the last
120 days' expenses, same category and closest amount first). Once linked,
a payment under that name settles the due date whose period it falls in
(periods back to back, starting 10 days before each monthly date) when it is
within 5 days of the date or 15% of the amount, catching up several periods
at once (`paymentFor`, `settleBill`). The forecast only adds a bill's dates
from its stored due date on, since earlier ones are paid.

**Addendum (math audit, October 7):** one set of definitions across the
card, Free to spend and the Budget tab.
- Saved: the running month's income is the expected income until all of it
  has arrived, so a full month of forecast expenses is not set against one
  paycheck.
- With no usual yet, the forecast's daily rate leaves this month's bills
  out (`rateSoFar`); including them spread a new user's rent across every
  remaining day.
- A typical month means the last six complete months, at least three, for
  both the Past months line and the everyday rate (`USUAL_LOOKBACK`).
- Over or under budget compares the budgeted categories (and their bills)
  with their budget; spending in categories without one shows as its own
  "+$X not budgeted" chip. The "Bills exceed budget" chip from the linking
  addendum had not rendered (an edit that silently did not apply); it does now.
- A category's "left" takes off bills in Upcoming still due this month,
  drawn as a striped "Still due" segment, matching Free to spend.
- Uncategorised bills take the category their name suggests everywhere,
  including Free to spend's fixed categories and the Budget tab's committed
  totals, instead of "other".
- Linked bills also settle where the dashboard loads Upcoming, so Free to
  spend stops counting rent that is already paid.

### D-32 — October 7: Home's math matches the freedom date and Transactions

**Status:** Active. From a math audit of Home the founder asked for.

**Decision:**
- **Debt comes out of savings.** The projection pays debt from savings
  (up to 30% of them) and invests only what is left. It used to invest all
  savings and pay debt from the same money again, which brought the freedom
  date forward for anyone with debt.
- **One set of inputs.** Home's "what if" moves, the spending warning, the
  city-average and contribution-gap tasks all start from the freedom date's
  own inputs (`projectionInputs`) and change one thing. They left the tax
  settings out, so every move looked better by that difference.
- **Connected replaces manual** (the founder's call). A connected account
  replaces the typed balance of the same kind (`effectiveBalances`):
  retirement accounts replace 401(k) and Roth, other investment accounts
  replace taxable, and bank accounts replace cash. The freedom date, progress,
  net worth, the money-mix ring and the Net Worth tab all use it. Adding both
  counted a linked 401(k) twice for anyone who had typed its balance first.
  Rejected: keeping the sum, which needed people to zero their typed
  balances by hand after linking.
- **This month reads like Transactions (D-31).**
  - The plan to date puts Upcoming bills on their days.
  - The month's forecast is spent so far, plus bills still due, plus
    everyday spending at the usual rate. Spent-so-far ÷ share of the month
    spread rent across every day.
  - "Reduce spending by" is the forecast overrun.
  - "Left" subtracts bills still due.
- **Only finished months are judged** in the consistency streak, after
  refunds. This month's savings so far against a whole month's goal read
  "needs a reset" whenever rent went out.

**Not changed:** cash still grows at the market return in the projection,
and the status pill still reads the planned savings rate. The founder can
revisit either.

### D-33 — October 7: Plan's tools use the freedom date's numbers

**Status:** Active. From a math audit of Plan the founder asked for.

**Decision:** Plan computes the freedom date's facts once (`planFacts`) and
hands them to the tools around the date:
- **Shared facts:**
  - the target;
  - balances, with connected accounts replacing typed ones (D-32);
  - the savings actually invested in year one, after mortgage and debt;
  - growth, withdrawal rate and the tax gross-up;
  - the "use my history" budget when it is on.
- **Purchase impact** ("What would this cost your freedom?") used typed
  balances only, current budget × 25 and savings before the mortgage.
- **The Tax Profile card** worked its "+$X for taxes" on current budget × 25.
  It now uses the retirement target (retirement city, minus work costs).
- **Expat FIRE** added typed and connected balances, ignored the mortgage,
  debt, withdrawal rate and taxes, and grew the timeline at the default
  rate while each city's years used the chosen one. A city's target is now
  its cost × lifestyle × tax gross-up ÷ withdrawal rate, so the person's
  retirement city matches their freedom date.

**Kept separate:** goal savings are not subtracted from FIRE savings
(the founder's call).

### D-34 — October 7: Contributions math, and one definition with Home

**Status:** Active. From a math audit of Contributions the founder asked for.

**Decision:**
- **Weekly pay.** Money that arrives weekly is a week's money. The
  allocation divides it by purchases per contribution, not per month
  (`budgetFrequency`): a week's $500 bought weekly is one $500 purchase,
  where it used to be $115. The monthly match and loan overpayment are
  scaled to the cycle (`monthsPerCycle`), so a $200 match is about $46 a
  week, not $200 every week.
- **Debt threshold before inflation.** A loan's rate is before inflation and
  the growth assumption is after it. The threshold is now
  (1 + real) × (1 + inflation) − 1, using the S&P history's inflation by
  default: 9.6% at the 6.9% default. An 8% loan used to count as expensive
  against 6.9%, when after inflation it costs about 5%.
- **One emergency fund.** Home's safety runway uses the Contributions
  definition (`emergencyFundFromPlan`): the accounts chosen there (savings
  accounts by default) against the needs basis chosen there. Home used to
  count every bank account against average needs.
- **One "invest this month".** Home's investing line states the plan's
  assumption ("Your plan assumes about $X a month"). The amount to put in
  is the Next contribution card's, from cash actually free.
- **One debt list.** Contributions offers the debts Liabilities and
  connected loan and card accounts know of as rows (balances; rates are
  typed), and blank rates read "add rate", not "cheap".

### D-35 — October 7: Money's math, one rule for debts and bills

**Status:** Active. From a math audit of Money the founder asked for.

**Decision:**
- **Debts follow the balances rule (D-32)** (`effectiveDebts`):
  - A connected mortgage replaces the typed mortgage.
  - Other connected loans replace typed "other debt".
  - Credit cards count toward net worth, because they are owed. They stay
    out of the projection's debt, because a card balance is this month's
    spending and is already in expenses.
  - Home's net worth, the Net Worth page, the Debts page totals, the freedom
    date and the debts offered on Contributions all use it. Home left
    connected debts out; the Net Worth page added them to typed ones.
- **The Net Worth page's progress** uses the freedom date's target and years,
  not its own older projection.
- **Insights:**
  - Averages are over finished months only; the running month is still
    charted.
  - Categories include custom ones, and unknown keys count under Other, so
    the slices add up.
- **Budget:**
  - Savings are after the mortgage payment, as on Home and Plan.
  - "Over" and "left" count spent plus bills still due this month, as on
    Transactions.
  - Bills still due count every date from each bill's stored due date to
    month end, so a weekly bill counts weekly. Free to spend's committed
    totals use the same rule.
- **Upcoming and Insights FIRE-target lines** use the freedom date's multiple
  (withdrawal rate and tax gross-up), not a fixed 25×.

### D-36 — October 7: Expat FIRE shows the person's numbers, globe included

**Status:** Active. From a math audit of Expat FIRE the founder asked for.

**Decision:**
- **The globe uses the dashboard's numbers.** Its dot colours, ready
  rings and hover card ("X yrs sooner") had their own fixed 25× target and
  5% growth. On the dashboard it now takes the freedom date's multiple and
  the chosen growth. The public calculator keeps its defaults.
- **No invented city.** An unlisted profile city used to mean New York for
  the globe and $60,000 a year in the detail view. "Here" is now the
  person's own yearly spending, labelled "Your spending".
- **Costs at your lifestyle.** The detail card's annual cost and "Moving
  saves $X/mo" include the lifestyle multiple, so cost × the multiple is the
  FIRE number on the same card.
- **Display currency.** The globe, timeline and detail view format money in
  the display currency instead of always dollars.

**Not modelled:** each country's own tax on retirement income (the home tax
setting applies everywhere), and healthcare, visas or travel beyond the
city cost averages.

### D-37 — October 7: The public calculators and the rest of the app agree

**Status:** Active. From an audit of every remaining page the founder asked
for.

**Decision:**
- **Free result abroad cards in dollars.** The free result's "retire abroad"
  cards convert the visitor's spending, savings and portfolio to dollars
  before comparing them with city costs, which are in dollars. HK$15,000 a
  month was being read as $15,000.
- **One rounding.** The embeddable calculator rounds the freedom year down
  and the years to the nearest, like the free result and the dashboard
  (lib/fire). Rounding up put it a year later than the page it links to
  (D-27).
- **One emergency fund.** The Assets tab's "months covered" uses the needs
  basis and any hand-set amount from Contributions, as Home does (D-34).
- **One default growth.** The public purchase-impact calculator starts at the
  sourced default (6.9%), not 7%.
- **Tests match D-30.** Two `fire-number` checks still expected a growth
  picker in onboarding, which D-30 removed. They now check the sourced
  default, and the whole test suite passes.

### D-38 — October 7: Copy and labels follow the rules

**Status:** Active. From a copy audit the founder asked for.

**Decision:**
- **Tour:** rewritten for the current menus (Home, Money, Plan, Profile).
  It named old tabs, promised a Monte Carlo feature that does not exist, and
  placed assumptions in Profile.
- **Home:**
  - The "what if" moves show amounts in the display currency. The garbled
    "from spending to" line is fixed.
  - The consistency card counts months on plan ("4 of 6 months on plan")
    instead of a "3-month run" streak.
- **Money words (design-system rule 8):**
  - Upcoming says Income/Expense, not Incoming/Outgoing.
  - Insights says "Expenses this month", and the Budget key says "expenses".
  - Home's heading is "This month's expenses".
- **One name per thing:**
  - FIRE number, not FIRE target or freedom number.
  - Upcoming payment, not expected payment.
  - Total debts, not liabilities.
- **Sentence case** for about 30 labels, headings and buttons.
- **Design system:** rule 8 is extended; new rules 9 (sentence case, one
  name, no typed "$") and 10 (counts, not streaks).
- The eight orphaned components in `components/` were deleted. Nothing
  imported them, they used the dropped `user_plans` and `stash_history`
  tables, and they still carried the old wording. Only `components/ui/`
  remains.

### D-39 — October 7: A calm Home that shows progress

**Status:** Superseded in part by D-89 (October 18): the card set, the chart and
"months on plan". The colour rules and "no months sooner line" still hold.

**Decision:**
- **Three answers and one row.** A fresh Home shows the freedom date with its
  chart, this month's contribution, this month's spending, and one row with net
  worth, safety runway and months on plan. The other eight cards ship hidden,
  not deleted; Edit adds them back. Layouts saved before this keep what they
  had and gain the two new cards.
- **Progress is drawn, not described.** Each card leads with one number and the
  bar it fills: invested against the FIRE number, the contribution's steps,
  spending by category against the budget, runway against its target with the
  floor marked, finished months on plan.
- **Colour has one job per role.** Category colours appear only in "This
  month". Teal is freedom and progress. Green is the button and links. The
  forced-dark hero, its metric tiles, milestone bubbles and the contributions
  and returns breakdown are gone from Home.
- **The chart opens on 5Y**, so real history fills part of it. The FIRE number
  line shows once the range reaches it.
- **The contribution bar shows the split, not completion.** Nothing records a
  contribution as made, so a bar that filled would be invented. Recording one
  is a separate feature.
- **No "months sooner" line.** The freedom date has no history to compare with.

**Why:** Home had twelve cards. Each was reasonable, but together they had no
order and repeated the same pattern, so nothing stood out. The Transactions
page reads well because colour means one thing and each block answers one
question. Home now borrows that restraint, not its density.

### D-40 — October 7: Money pages in the calm style, and what each debt started at

**Status:** Active. From a Money mock the founder approved, with "add original balance".

**Decision:**
- **One shape for every Money page.** A headline card with one big number, a
  line under it and the bar it fills, then a list of rows: a dot, a name with
  one line of detail, the value on the right, a bar under the name where there
  is something to fill. The pieces live in `app/dashboard/MoneyCards.tsx`.
- **Cashflow sub-pages are pills**, as on Home. The green underline tabs used
  hard-coded colours outside the system.
- **Budget:** spent against the budget, with free to spend under it, one bar
  by category, then one row per category with bills still due drawn striped.
  Over-budget categories lead the list. Income is edited from the headline.
- **Upcoming:** what is still to go out and still to come in, and the next 30
  days as dots on a strip. Rows open into their actions (mark paid, link,
  edit, delete) instead of carrying chips and buttons on every row.
- **Net worth:** the total, assets and debts, one bar by account type, then a
  row per type saying whether it is connected or typed. It now uses the
  connected-replaces-typed balances everywhere; its old table used typed
  figures. FIRE progress left this page: it is on Home and in Plan (D-39).
- **Debts:** total debts, how much is paid off, and a row per debt, highest
  rate first where Plan → Contributions knows the rate.
- **What a debt started at** is stored per debt in `profiles.debt_originals`
  (migration 0049), keyed by connected account or by the typed figure it
  belongs to. A loan with a starting balance shows a paid-off bar; a card
  shows its balance against its limit instead, because revolving credit has
  no starting balance.
- **Colour:** category colours on Budget and Upcoming, account-type colours on
  Net worth (they are categories there), teal for progress, red only for over.

**Not changed:** Transactions, which was the reference; Categories and
Insights, which come next; the account cards and inputs under Net worth.

### D-41 — October 7: A focused Budget, and the audit that followed

**Status:** Active. From a competitor review (Monarch, Copilot, Rocket Money,
YNAB) and an audit the founder asked to have fixed in full.

**Decision:**
- **Budget is monthly, and leads with one number:** what is left to spend
  this month, after spending and bills still due. The first build led with
  free to spend until payday, which mixed an 8-day window into a monthly
  page; the founder caught it. Free to spend stays a line under it, shown
  only when checking is tighter than the budget before payday.
- **A pace bar, not a strip.** After four options (weeks strip, pace bar,
  month calendar, just the number) the founder chose the pace bar: everyday
  spending against its budget, with a line where an even pace would be today,
  and "ahead of pace" in amber or "under pace" in green. Bills are left out,
  because they are set aside. No verdict in the first five days, when one
  grocery shop would read as a trend. Red stays for over budget.
- **The month calendar is a tap away** ("See October"): days gone shaded by
  everyday spending, days ahead with their even share, bills as dots on their
  day. Rent would set the shading scale, so bills are dots, not shading.
- **Free to spend shares the budget by day.** When the budget is the limit,
  free to spend until payday is the month's remainder times the days to
  payday over the days left in the month, not the whole remainder. Before,
  $360 left for 24 days read as $45 a day until a payday 8 days away. Over
  budget is not shared out, and a window to the month's end takes it all.
  This corrects D-29's budget side; Home and Transactions use the same result.
- **Only what needs attention is listed:** categories over (spent plus still
  due, D-35) or heading over. Heading over means spending is more than the
  share of the month gone plus a fifth of the budget; projecting from a week
  of data flagged half the categories on the 7th. Bill categories are never
  projected, because rent on the 1st is not a daily rate.
- **Bills are one row.** A category is a bill category when an Upcoming bill
  is in it. Everyday categories on track fold into one row. Edit budget opens
  the full list, with income and guided setup.
- **A missing bill is named, not blamed.** When an over category holds a
  payment that repeats last month's (same name, within 10%), the row asks
  whether it is a bill and links to Upcoming.
- **Savings rate and needs/wants left Budget.** They are on Home, in Plan and
  in Transactions.
- **The shared row (D-40) changed for every Money page:** a tinted circle with
  the category emoji instead of a dot, words in the body font and only
  amounts in DM Mono, status words bold and plain amounts regular, and rows on
  the page instead of inside a second card.
- **Fixes from the audit:** deleting an upcoming payment asks first; account
  type colours come from one list in `lib/categories.ts`; the remaining Net
  worth account cards, Categories and Insights use system tokens, and the
  dark Insights cards became normal cards; the sidebar no longer repeats
  Cashflow's sub-pages, which the pills now show.

### D-42 — October 7: Plan in the calm style

**Status:** Active. From a Plan mock the founder approved ("build all").

**Decision:**
- **Freedom date** leads with the date in Fraunces and a bar to the FIRE
  number. Under it, **what moves it most**: the same three moves as Home
  (save $500 more, spend 10% less, earn 10% more), worked out from Plan's own
  inputs so their dates match the one above, as rows with years sooner and
  the month each lands.
- **Assumptions are rows**, each opening its own editor: age, retire in,
  lifestyle, tax home, growth, and tax in retirement (the tax card, which was
  a separate card, opens from its row). The lifestyle hint no longer shows a
  "×25" FIRE number, which disagreed with the freedom date's own multiple.
- **Before you buy** is one sentence: "A $3,000 purchase today moves your
  freedom date 1 month later", with what it would have grown to under it.
  The dark two-box result is gone.
- **Goals:** saved toward every goal, one bar split by goal, and what a month
  keeps the dated ones on time; then a row per goal with its date and monthly
  amount. Delete asks first. Goals already stored a target date, so no new
  field.
- **Contributions** leads with the next amount, your mix now against your
  target as two bars, and the steps as numbered rows; the inputs follow as
  before.
- **Rows** show word values ("Lisbon ›") in the body font and amounts in DM
  Mono.

**Not changed:** Expat FIRE, Citizenship and Learn.

### D-43 — October 8: city guides answer first, then offer a personal plan

**Status:** Active product direction approved by the user; implementation is
integrated October 8 (PR #186).
**Decision:** Apply the approved Austin mobile preview to existing city guides.
Lead with the estimate and meaningful qualifiers, use a geographic comparison
with published nearby city guides, and keep detailed scenarios and methodology
under native disclosures. Offer one primary plan action with city context.
**Why:** The user observed overly verbose mobile city pages in sessions and
approved the simpler map-based preview. SEO is not a reason to repeat math or
make users read every assumption before finding their answer.
**Trade-offs:** Maps show approximate city centers and depend on best-effort
tiles. Keep text comparisons, visible attribution, sources and uncertainty.
International source amounts remain explicitly USD; do not imply a local quote.
No conversion lift is established until post-integration measurement.
**Contract:** [City guide layout](design/city-guide-layout.md).
**Revisit:** Mobile completion evidence, missing data, tile reliability or an
explicitly authorized local-currency data refresh.

### D-44 — October 8: one location explorer, piloted on Austin and the public Expat FIRE calculator

Use one client-only map component for city comparisons and public Expat FIRE,
backed by the existing CITIES catalog and CITY_COORDS. City targets use the
shared fire-number helper; public Expat timelines use calcFIRE and the existing
calculator's projected portfolio. Preserve D-36 and the dashboard globe's
lifestyle, target multiple, growth and currency behavior.

Pilot on Austin before broad city rollout. Keep the existing crawlable city
links, figures and source text. PR #186 shipped the city-guide layout;
on Austin the explorer takes the place of that
guide's comparison map (integrated October 8, PR #201), so the page has one map.
Other city guides keep the PR #186 map until the pilot is reviewed.

The default phone flow is lookup and details, with an optional map. Desktop
shows map, nearby cities and details together. A bounded set of cities follows
the settled viewport; a zoom does not invent a new city price. Missing cities
remain missing. US references and international illustrative USD estimates
have different evidence labels. No native-app portability claim: the catalog
and financial helpers are reusable, while the web canvas is a renderer.

Bundle Natural Earth land and US state boundaries locally with licenses. No
paid map provider, API key or runtime tile requests. Motion follows the device
preference by default and can be reduced; ordinary page scrolling is preserved.

### D-45 — October 8: Expat FIRE in the calm style

**Status:** Active. From an Expat FIRE mock the founder approved ("build expat
fire").

**Decision:**
- **The answer first.** The headline is the soonest place work becomes
  optional, the year in Fraunces, how many years before the plan's city, and
  a bar to that place's FIRE number. The full-screen globe with floating
  panels opened on exploration, not an answer.
- **When each place opens up** is a list: the soonest place in each of six
  countries (cheap cities cluster by country, and six Indian cities in a row
  tell you less than six countries), plus the plan's city, always shown. "See all"
  lists every place. Years and FIRE numbers use the same engine and target
  multiple as the freedom date (D-36).
- **The timeline is one sentence and a slider**: "By 2034, 40 of 392 places
  are in reach". The play button, the 🟢 badges and the chip strip are gone.
- **The globe is a view, not the page**, behind a List / Globe switch, and
  still follows the slider.
- **A city's page** leads with the years it moves your date (teal when
  sooner, warning ink when later), then living costs, the monthly difference
  and the FIRE number against the plan's city as rows. It says what isn't
  counted (visas, healthcare, local tax).
- **Plan for a city** is the next move: it sets the retirement city, as
  Freedom date's Retire in row does, so the freedom date follows. Citizenship
  options is the second button.

**Not changed:** the globe's own colours (it still marks places not yet in
reach in red), Citizenship and Learn. The public calculator uses the location
explorer (D-44).

### D-46 — October 8: Citizenship in the calm style

**Status:** Active. From a Citizenship mock the founder approved ("build all").

**Decision:**
- **Ask first.** Without a passport set, the page opens on "Which passport do
  you hold?" with the picker, instead of a nine-line explanation above it.
- **Your passport's score first**: the score out of 100, its band in words,
  its rank and its weakest part, and one bar split into tax (40), retirement
  accounts (30) and investing (30), each part with one colour.
- **What it means** as rows (retirement accounts, capital gains, income tax,
  with their part scores), then the watch-outs and strengths as sentences
  with ✓ and !, so meaning does not rest on colour.
- **Compare passports** is a list with sort pills (Top, Tax, Accounts,
  Invest, A–Z), the top six plus yours, and "See all". A passport's page has
  the same shape and "This is my passport".
- **The caveat stays visible** as one line (general, simplified guidance, not
  tax or legal advice); how it's scored moves under a disclosure.

**Why:** the scores carry trust risk. A calm layout makes "62 / 100" more
prominent, so the caveat is kept on screen rather than removed.

**Open question:** a passport ranking does not move the freedom date. It
matters most beside Expat FIRE (a US passport is taxed in Lisbon too); folding
a passport row into Expat FIRE's city page is the likely next step.

### D-47 — October 8: Learn in the calm style

**Status:** Active. From a Learn mock the founder approved ("build all").

**Decision:**
- **Where you are first**: the stage name, why (share of the FIRE number and
  years to go, from the same projection that picks the stage), a four-step
  bar and "Stage 2 of 4 · next: Pressure-test".
- **Read next** is one article: the first in your stage you haven't opened.
- **Reading by stage**: pills for the four stages (yours marked "you"), what
  matters at that stage in one sentence, and its articles as rows whose titles
  wrap. "All articles" and "Topics" lead to the public library.
- **Opened, not read.** Which articles you opened from here is kept in this
  browser only (`uf_learn_read`), a convenience rather than a record, so the
  rows say "Opened ✓". Saving it to the account would need a table and is
  not worth it for this page.
- **Try it on your numbers** opens the matching Plan page (Freedom date,
  Contributions, Expat FIRE) instead of the public calculators, which repeat
  what the dashboard already works out from the person's own data.
- The dashboard's own copy of the stage list is gone; Learn reads
  `lib/learn.ts`, the same stages as the public `/learn`.

**Also:** `MoneyRow` names truncate inside the row instead of widening it (grid
tracks are `minmax(0, 1fr)`), and `wrap` lets a long name wrap.

### D-48 — October 8: Profile in the calm style

**Status:** Active. From a Profile mock the founder approved ("build all").

**Decision:**
- **Who and which plan first.** The headline is your name, email and plan.
  On Free it carries "Try Pro" with the price under it; on Pro, "Manage
  billing". Profile is opened on purpose after value, so this is not a
  surprise payment prompt, and it is the only upgrade ask on the page.
- **Settings are rows** (name, household, currency, currency shortlist) that
  show their current value and open their editor in place. Household keeps
  its own logic (`HouseholdSection bare`) and reports one word for its row.
- **Banks, FIRE type and planning assumptions** are rows; FIRE type opens the
  quiz, assumptions open Plan (app-structure rule 2).
- **Give a month and the creator program** are rows that open their existing
  cards in place, instead of two cards.
- **Delete account** is one row; the email confirmation appears only after
  tapping it. The red "Danger zone" card is gone.

### D-49 — October 8: a likely rent payment counts as paid while we ask

**Status:** Active. From the founder's October: Housing "$1,540 over" and
"Over by $2,020" after rent was paid.

**What happened:** "Sirui Rent" ($1,500, due Oct 1) was never linked to its
bank name. BILT paid $1,380 on Oct 2. Only linked bills are marked paid
(D-31), so the $1,380 counted as spent and the $1,500 as still due: rent
twice. The Housing "Past months" mark compared spending up to today, and
with rent paid on the 6th, 8th, 11th or 16th, most past months had $0 of
housing by the 8th.

**Decision:**
- **Presumed paid while asked.** A payment that `unlinkedBillPayments` would
  ask about (same category, within 10% of the amount, within 5 days of the due
  date) counts as paying that date of the bill everywhere the numbers are
  worked out: Transactions' still due and forecast, Home, Budget, Free to
  spend and Contributions (`presumePaid`). Nothing is written; "Upcoming
  bill?" still asks, "yes" links it as before, and "no" brings the bill back.
  This keeps D-31's rule (ask before changing stored data) while the numbers
  stop counting rent twice.
- **Bill categories compare whole months.** A category with a listed or
  spotted bill shows its Past months mark for the whole month, not "by
  today", since the day rent lands moves.

**Not changed:** the Past months value is still the middle of the last six
months, so a new, higher rent takes a few months to show as usual.

### D-50 — October 8: onboarding is five one-answer steps under a rising sun

**Status:** Active. Chosen by the founder from mocked options ("Style A",
the landscape), with the Paper Shaders sky.

**Why:** the old four steps put several inputs on a screen (net worth and age
together), offered fixed amounts ($2,000–$8,000) that ignored the city just
chosen, hid the exact field behind an underlined link, and used a plus/minus
style age control on phones. Apps that onboard well (Duolingo, Liftoff) ask one
thing at a time and show progress as something you can see.

**Decision:**
- **Five steps, one answer each:** city, take-home pay, savings or spending,
  net worth, age. Required inputs are unchanged; age and city stay skippable,
  and Skip lives in the header next to a back arrow and the progress bar.
- **A scene, not decoration for its own sake:** a landscape (`OnboardingScene`)
  where the sun rises one step per answer and a path fills from home. A tag
  repeats the current answer. It is `aria-hidden`; the controls carry meaning.
- **Shader sky with a fallback:** `@paper-design/shaders-react` (Apache-2.0,
  pinned to 0.0.81) draws a slow mesh gradient when WebGL2 is available and
  motion is allowed; otherwise an SVG gradient moves the same way.
- **Sun colour is illustration only:** `--uf-sun` and `--uf-sun-soft` are for
  the scene. Never buttons, text or numbers; green still acts and teal still
  means progress (the progress bar is teal).
- **Suggestions follow earlier answers:** pay at 1.1×, 1.4×, 1.9× and 2.6× the
  city's living costs (the 1.4× tile is marked "Common"), saving at 10–50% of
  pay, and net worth at 0, 6, 12 and 36 months of pay. Amounts keep two
  significant figures so a labelled share stays true. The number field is
  always visible as the fifth tile.
- **City step:** search over the city list, a near-you guess from the device
  time zone (read locally, never sent), and popular cities. A town we don't
  list is accepted and uses the user's own spending, as Skip does; the
  separate monthly-spending box on this step is gone because the savings step
  already takes spending and its answer replaces any city average.
- **Age wheel:** scroll-snapped, swipe on phones, mouse wheel, click, arrow
  keys or two typed digits on a computer; 16–85, starting at 32.
- **Analytics:** `age` is a new `calculator_step_viewed` step (index 6).

**Not changed:** the reveal, the calculation, currencies, gross-pay modes (in
"Change currency, or use gross pay"), and the landing page.

### D-51 — October 9: an empty amount is not zero

**Status:** Active. From a city-page replay showing "0140000" and "025" in the
old city calculator, and a review of the live onboarding it was replaced by.

**Decision:**
- **Empty waits.** A cleared pay, savings or net worth field disables Continue
  instead of becoming $0; zero stays a valid answer (D-50's "Starting fresh").
- **Format on leaving the field, not while typing** (`MoneyField`): typed text
  is left alone so the caret never jumps and select-all or paste replaces it;
  on blur, leading zeros go and thousands separators appear.
- **No silent caps.** Savings above pay is still capped (b2344b8) but says so.
- **Net worth counts cash as invested**, which is what the projection does,
  and says so on the step.

**Not changed:** city pages still hand off with one link (D-43) rather than
gaining inputs; age keeps the wheel on computers (D-50).

### D-52 — October 9: past months as a band, budgets on one line

**Status:** Active. From the founder's October Transactions: Housing's Past
months mark sat near $240 against $1,380 rent, and the bars were hard to read.

**What happened:** most of the six months behind the mark were rent paid in
yuan (¥1,600–¥3,050) before moving to the US. D-49 noted that a new, higher
rent "takes a few months to show as usual"; in practice that is up to six.
Separately, spent, still due, the budget pill and the thin tick all sat in
one small pill, so a $40 gap was invisible.

**Decision:**
- **Bills reset history.** For a category with listed repeating bills, a
  typical month is each past month in which one of them was paid, counted
  at today's bill amounts plus that month's other spending in the category
  (`typicalMonth`). Months before the first paid bill drop out; with none
  yet, the bills alone. Other categories keep the last six months by this
  day. One-offs and bills only spotted in history do not count as listed.
- **A band, not a tick.** Past months show as a shaded band from low to high,
  dropping the single highest and lowest month when there are four or more.
  Chosen by the founder from four treatments (caret, band, dotted shadow,
  ghost outline) as option C2.
- **Budgets on one line.** Every budget sits at the same point on its bar
  (70%), drawn as a black line, the one solid stop. Over is amber hatching
  past it, so it never depends on the category colour. Without a budget the
  bar scales to its own values; a ▸ marks anything running past the end.
  Chosen from five designs (bullet, two bars, budget-anchored, ghost, dots).

**Not changed:** the chart's dashed Past months line still uses all
categories' last six months.

### D-53 — October 9: Net Worth in the calm style, each balance once

**Status:** Active. From the October design review: Net Worth was a calm
headline over six older cards, and its numbers disagreed.

**What happened:** the headline uses `effectiveBalances` (a connected kind
replaces what was typed), but the typed-balance boxes and the summary strip
showed the typed figures anyway, so Cash read $2,528 at the top and $660
below. Bank tiles and a second connected-accounts grid listed the same
banks twice.

**Decision:**
- **One row per account** with its bank's Plaid logo (on a white disc so
  dark marks show in dark mode; the initial on the bank's colour without
  one). Savings rows open their APY.
- **Typed only where nothing is connected:** Cash & savings, 401(k), Roth
  IRA and Taxable brokerage appear as typed rows only for a kind with no
  connected account, matching the headline. No balance shows twice.
- **What you owe** lists cards by account and typed loans and mortgage;
  their history stays on Debts.
- **Emergency fund is one row** with a bar to the 6-month target; it opens
  to the floor, target and the accounts that hold it (same saved choice as
  Contributions and Home).
- **Banks are rows** (`PlaidConnect layout="rows"`); Manage opens Sync now
  and Disconnect. Transactions keeps the tiles.
- Holdings show only when there are holdings, are loading or need a
  reconnect. The four-figure summary strip is removed.

**Not changed:** the net worth calculation, the emergency fund rules, and the
Debts page. A history line under the headline waits until snapshots hold net
worth rather than invested assets.

### D-54 — October 9: fixes shared across the dashboard

**Status:** Active. From the October design review.

**Decision:**
- **Phone top bar:** the logo already says UntilFire, so the title is the
  page (Home, Money, Freedom Date…), with the freedom date under it when
  known. Feedback moves into the top bar as an icon on phones; the floating
  button stays on desktop. Feedback is still only ever user-initiated.
- **Over is ink, not a colour.** Over-budget hatching on the category bars
  (D-52) was amber, the same as Utilities' default colour, so a bill still
  due there read as overspending; red would clash with Healthcare. Dark ink
  stripes past the black budget line clash with no category.
- **Pill tabs:** tighter padding on narrow screens; when they still overflow
  they fade at the side with more and scroll the chosen tab into view.

### D-55 — October 9: Cashflow's pages are in the desktop sidebar

**Status:** Active. From the founder: the Categories page could not be found.

**What happened:** D-41 moved Cashflow's pages (Transactions, Upcoming,
Categories, Budget) to pills on the page and stopped the sidebar at Cashflow.
An older rule hides those pills on desktop because "the sidebar carries all
three levels". Together they left desktop with no way to Upcoming, Categories
or Budget except links inside other pages.

**Decision:** on desktop the sidebar lists Money's pages on one level:
Transactions, Upcoming, Categories, Budget, Net Worth, Debts, Insights. A
Cashflow level with its own sub-list was tried and read as too many layers.
The four Cashflow pages come from `CASHFLOW_SUB_TABS`, so sidebar and pills
stay one list; phones keep the pills. The desktop pills stay hidden so the
page does not show the same choice twice.

**Mini icons:** every second-level page in the sidebar (Money's seven and
Plan's seven) has a small line icon instead of a dot, chosen by the founder
from a mock against dots and grouped dots. Icons sit in ink-3; only the
selected page's icon turns green, on a soft tint, so the top level still
reads as the top level.

### D-56 — October 9: export your data, free, anytime

**Status:** Active. From the founder: people should feel comfortable joining
because leaving is easy.

**Decision:**
- **Two files from Profile → Your data.** Transactions as CSV (oldest first,
  one row each, a byte-order mark for Excel, formula-looking text neutralised)
  and everything as one JSON document (transactions, upcoming payments,
  budget, goals, accounts, banks, net worth history, category rules and
  this device's category settings, plan scenarios and assumptions,
  contribution history, FIRE type).
- **Free, whether or not you are on Pro.** "Your data is yours" has to hold
  for someone who stopped paying, or the promise is hollow.
- **Built in the browser** from what the signed-in account can already read
  (`lib/data-export.ts`); no server route makes or keeps a copy. Bank
  connection tokens are never read; accounts come from the routes that
  already omit them.
- **Said where people decide:** sign-in, pricing, the bank connect step
  (read-only access) and the landing FAQ.
- **Measured without contents:** `funnel_data_exported` with the file kind
  and whether it worked.

**Not changed:** account deletion, which already lives in Profile. A household
export holds only the rows this account can see.

### D-57 — October 9: honest Insights rates, a calm Freedom Date bottom, goals first

**Status:** Active. From the design review's two visible bugs and the
founder's "fix, then measure, then the post-onboarding page".

**Decision:**
- **Insights rate column.** The month in progress shows "· so far" and no
  rate: pay may not have landed, so a rate there is noise (it read −999%).
  A finished month that spent over twice its income shows "< −100%", not
  a clamped three-digit figure. Averages already left this month out (D-35).
- **Before you buy.** The price is its own field under "Thinking of buying
  something?", and the result is the sentence below it. The field no
  longer sits mid-sentence reading "A [$0] purchase…". It now comes before
  More tools, since it uses your own numbers.
- **More tools** is three rows (investing simulator, FIRE type, all
  calculators) in the shared row style, replacing cards with gradient
  buttons and large emoji. The separate purchase impact link went: Before
  you buy above it does the same with your numbers.
- **Goals come first.** Your why moved below your goals and folds into one
  "Find your why" row that opens the prompts, so five prompt cards no
  longer push your goals down the page.

**Measured:** an early PostHog read showed 10–50 weekly visitors since
September and 4 of 36 landing visitors starting the calculator in the two
weeks before D-50. Too few to judge the onboarding change; traffic, not
onboarding, is the current bottleneck.

### D-58 — October 9: Explore, every city on one map

**Status:** Active. From the founder's Zillow and Nomad List direction, after
mocks V1 and V2. Built while city pages get about 30 outside visitors a month;
recorded so the cost is visible: this serves people who arrive to browse,
while search traffic still lands on city pages.

**Decision:**
- **One public page, `/explore`, beside the city pages, not instead of them.**
  City pages stay the ones that rank, one per city. Each card links
  to its city page, or for a city abroad without one, to its country page.
- **The map is drawn, not tiled:** US state outlines, and a draggable globe
  with national borders (world-atlas, ISC). Borders are thin and pale.
  Abroad, the globe shows one pin per country (the median city) until you
  zoom in, then one per city.
- **Numbers only inside pins** (Zillow): pills placed biggest-first, trying
  above, below, right, left; no room means a dot you can still tap.
- **Pins and cards switch between $ / month, your year and your age.** Your
  year keeps your savings and monthly saving as they are and retires on each
  city's typical cost (`freedomIn`, using the calculator's `yearsToTarget`).
  It is not a claim that your pay would stay the same if you moved. Your
  numbers come from the calculator in this browser (USD only), or two fields
  on the page; age is optional, and the Age switch waits for it.
- **Stars** keep a city's pill on the map whatever the crowding, and fill a
  Starred filter. Stars and numbers stay in this browser.
- **Cards are Nomad List style:** star and rank, a tax fact, the name, the
  other value, and your value as the badge. The backdrop is the city's own
  state or country outline with the city marked, so each card is specific
  without photos. The card is a picture surface: deep green and white text in
  both themes.

**Not built, on purpose:**
- **Climate and healthcare** wait for real data. Sources chosen: NOAA
  1991–2020 normals (US) and ERA5 (abroad, licence to confirm) for climate;
  CMS hospital star ratings near each city (US) and the WHO UHC index (abroad,
  CC BY 4.0) for healthcare, labelled for what each is. Open-Meteo's free tier
  (non-commercial) and IHME's HAQ index (non-commercial) are ruled out.
- **Photos** need a one-off pick per city with its credit (Unsplash requires
  hotlinking and attribution).
- **City panel over the map with its own URL** (Zillow's pattern): for now a
  chosen city offers "Open {city}" and "Plan {city}".

**Known:** several international costs look low beside each other (Jaipur
$583/mo); Explore puts every city side by side, so those need review.

**Update, October 9 (same day), from the founder:**
- **Explore replaces Expat FIRE**, in Plan and on the public site
  (`/calculators/expat-fire` redirects permanently to `/explore`). This
  supersedes D-45's Expat FIRE list. In the app, Explore takes the plan's
  balances, monthly saving, growth and target multiple (lifestyle × tax
  gross-up ÷ withdrawal), so a city's year matches the freedom date engine.
- **Your numbers carry over.** The calculator writes them for Explore when the
  result appears (`lib/explore-store.ts`), in USD, with a target multiple of
  25 × your spending ÷ your city's typical cost (clamped 0.3–3), so your own
  city gives the result's year. Only an age you entered is saved; the assumed
  30 never is.
- **The year follows the calculator's rule:** this calendar year plus whole
  years. A check compares the two across 64 cases.
- **Tax is an effective-rate range.** US: federal, payroll and state together
  on $50k–$150k earned, from the take-home engine, so the brackets show.
  Abroad the data holds one effective rate, shown as "~N%". The state rate is
  still flat in that engine, so the range comes from federal brackets.

**Update 2, October 9, from the founder:**
- **One globe for US and abroad.** The US Albers view is gone. Zoomed out,
  one pin per country, grouped by country (flag), not tax region, so the US
  and Canada are one pin each; zoomed in, every city, with US state lines.
  All / US / Abroad filter the list and turn the globe to that region.
- **Map left, cards right** on a computer; on a phone the controls, then the
  map, then the cards.
- **Money in your currency:** the app's default currency and rates in Plan;
  on the public page, the currency the calculator was used in (else USD),
  at the fallback rates. Amounts are still held in USD.
- **Flags are drawn** (country-flag-icons SVG strings, MIT): Windows renders
  flag emoji as letters.

#### Update (October 9): map and list follow each other
- **One selection, both sides:** a pin scrolls its card into view; a card
  turns the globe to its city. Zoomed in, the list narrows to the cities in
  view, with "Show all" to escape. Starred and Show all ignore the view.
- **Start in a region, not the whole globe:** US by default, the world when
  the currency isn't USD, since a world view has one pin per country and
  shows almost nothing.
- **Compact cards** (one line of name and value, one of facts) and actions
  inside the chosen card, so the list is scannable beside the globe.
- **No open form before value:** without numbers, one collapsed line offers
  to add them.

### D-59 — October 9: an exact plan after a simple start
A real r/financialindependence post (28, $125k, $70k a year saved with a 15%
employer contribution, wanting $100–125k a year once free) showed the gap: the
four-question onboarding said free at about 31, the truth is the late 40s.
Spending was take-home less savings (so employer and pre-tax money made it look
tiny), there was nowhere to say what you want to spend once free, saving was
split by a fixed 40/20/rest rule, and 401(k) money counted as if it could be
spent at 45.
- **Onboarding stays simple.** No new questions or nudges; the savings screen
  says what counts (stocks, funds, retirement accounts, cash savings).
- **Accuracy lives in the dashboard**, each fact once, where it belongs:
  Money → Income (salary, pension before tax, tax, take-home, employer adds);
  Plan → Freedom Date "Your goal" (spend once free, pay growth, pension access);
  Plan → Contributions (where saving goes: tax-free first, the rest taxable).
- **The engine:** the goal sets the FIRE number; pension and employer money
  count as saving outside take-home; saving follows your own split once you set
  one; pay growth saves raises; the mortgage uses its rate. Unset, every plan
  computes as before.
- **Pension access is confirmed, not assumed.** A per-country suggestion
  (59½ US, 57 UK, 60 Japan/Australia, 55 Singapore, 62 Germany; Canada's RRSP
  any age) the person confirms. Once confirmed you are free only when money you
  can reach before then (taxable, cash, Roth contributions; ISA/NISA/TFSA in
  full) covers the years until it opens.
- **Pay growth is off until chosen**, with presets (flat, 1%, 2%, 3%, own), so
  the dashboard date matches the onboarding result until the person opts in.

### D-60 — October 9: a one-page plan anyone can share
Every user can save their plan as one page (Plan → Freedom Date → Share
one-page plan → Save as PDF), with or without the UntilFire name.
- **Built to be trusted, not to impress.** It says it is built only from the
  numbers entered, shows them, shows the formula (spending ÷ withdrawal rate),
  the path to the target, the bridge to the pension age when confirmed, a
  spending × growth grid of ages, what is kept conservative and what is left
  out, and that it is an estimate, not advice.
- **Branding is the person's choice.** Reddit and similar places read a logo
  as an ad; the unbranded page keeps everything except the name and the link.
- **PDF through the browser's print,** so nothing about the plan leaves the
  device and no new dependency is added. A public link (a saved snapshot) can
  come later if sharing shows demand. The page keeps its light palette in both
  themes because it is a printed page.
- **Three more formats, always unbranded:** a poster (1080×1350) and a life
  timeline (1200×800: today, free, the bridge, the pension opening) as PNGs
  drawn on a canvas so the preview is the file, and a Reddit comment in
  Markdown, since many subs don't take images in comments. On phones the PNG
  goes to the share sheet.
- **Measured:** `funnel_freedom_report_exported` with `format` and `branded` only.

### D-61 — October 9: mortgages each with their own rate; Calendar replaces Upcoming
- **As many mortgages as a person has** (Money → Debts), each with a name,
  balance, rate and monthly payment. Each is amortised at its own rate in the
  freedom date, and its payment goes to saving once it is paid off. A mortgage
  without a rate is projected at 6.5%, what the single-mortgage plan always
  used, and says so ("6.5% (assumed)"). A connected mortgage keeps its balance
  from the bank; its rate and payment are typed and saved by account. Older
  profiles' single mortgage loads as the first entry, so nothing is lost. This
  is what made D-59's "the mortgage uses its rate" true: before it, the rate
  could not be set from the app.
- **Upcoming became Calendar** (Money → Cashflow). Upcoming and Contributions
  told one story twice: what comes in and out, and when there is money to
  invest. The Month view shows every payment on its day and the cash at the
  end of each day up to the next contribution; the List view is the old page.
  Tap a day to add a payment on it; repeats work as before.
- **Calendar balances are cash only,** outside the emergency fund. Investing
  moves money out of day-to-day reach, so the invest day is a marker, not a
  dip, and day-to-day spending is never mixed with invested money. The lowest
  point shown is the true low, including a dip below zero before payday.
- **Mark as done (option B).** Once a contribution is marked as made, nothing
  more is safe to invest until the next contribution date, on Home,
  Contributions and Calendar, even before the bank balance shows it. This
  stops the same money being invested twice. The mark is saved with the
  profile, applies to that cycle only, and can be undone.
- The 30-day dot strip on Upcoming was removed: it was unclear on its own,
  and the Month view shows the same thing with amounts.

### D-62 — October 10: day-to-day spending from the Budget first; Calendar shows all cash
**Status:** Active for the day-to-day estimate. The freedom date's spending
moved to real spending in [D-86](#d-86--october-16-one-money-model-freedom-date-from-real-spending).
Authorised by the founder on 2026-10-10. **Revises
[D-11](#d-11--september-24-day-to-day-spending-from-last-months-needs):** the
order of the two sources is reversed.
- **Budget first.** The day-to-day estimate in the contribution forecast, the
  Calendar and the month list is the Budget's monthly spending less repeating
  listed bills, spread per day (D-10's figure). Last month's need-tagged spending
  is used only when no budget is set. *Why:* the Budget is the long-term plan;
  last month can carry a trip or a one-off. D-11's figure depended on tagging,
  and with few needs tagged it fell to about $5 a day, so the Calendar and the
  safe-to-invest figure understated what goes out. D-11 rejected the Budget
  because the founder's then-budget held one-offs; the founder now keeps those
  out of the Budget instead. Per-category exclusions (D-14) still apply to the
  needs fallback.
- **Calendar balances are all cash**, savings included, still never
  investments. D-61 started them from cash outside the emergency fund, which
  read near $0 for anyone whose money sits in savings. What is safe to invest
  is unchanged and still keeps the emergency fund aside; when spending money
  would run out but savings cover it, the lowest-cash card says "uses
  emergency fund" instead of showing red. A line names today's cash by account.
- **Calendar totals are the month shown** (from today for this month), not the
  whole cycle to the day before the next-but-one invest day, which counted two
  paydays and two months of bills.
- **Bills already paid are not counted again.** The Calendar uses the same
  presumed-paid dates as Free to spend and Contributions (D-49): a bill matched
  to a payment moves to its next date instead of landing on today as overdue.
**Evidence:** `test:contribution-ladder` covers budget first, the needs
fallback without a budget, and no estimate with neither. A browser check with
checking and savings accounts and a paid rent showed cash today $2,528, coming
in $3,000 for the rest of October, and the paid rent moved to Nov 1.
**Revisit when:** someone's Budget is far from what they spend (consider showing
both figures), or users ask to set the day-to-day figure directly.

### D-63 — October 10: the Calendar month tints each day by its cash
Chosen by the founder from three mocks (cash line over a grid; days tinted by
cash; an agenda with a mini month) as more vibrant and modern than D-61's
plain grid.
- **Each day is tinted by its closing cash** against a month of going out
  (listed bills plus day-to-day spending): Tight (below zero), Low (under a
  quarter), OK (under half), Good (under a month), Plenty (a month or more).
  Relative to the person's own spending, so "Plenty" means the same for any
  income. Tints mix existing tokens with the card colour, so both themes hold.
- **Colour never carries meaning alone:** each day shows its balance, its label
  names the level, and a legend sits above the grid.
- Payments are dots (green in, ink out) with names in the day's label; today
  has an ink ring and dot, the invest day a green ring and diamond. Stat tiles
  gain small icons. Mark as done sits in one bar under the grid.
- Rejected: the cash line (A) and the agenda (C), kept as options if names on
  the grid are missed; an absolute-dollar scale, which would read "Tight" for
  every modest income.

### D-64 — October 10: the Calendar opens a day beside the month; it adds only upcoming payments
- **Clicking a day opens it beside the month** on a computer (today by
  default) and as a bottom sheet on a phone, so the month stays in view. A past
  day lists what was recorded; a future day lists what is expected and the cash
  left at its end. Adding opens inside that panel with the date filled in,
  instead of a form at the top of the page that scrolled the month away.
- **Calendar adds upcoming payments only; Transactions records what
  happened.** Two places to record a past purchase would count it twice once
  the bank's copy arrives, and the cash figures here depend on not doing that.
  So the Calendar's button reads "+ Add upcoming", past days are read-only with
  "Open in Transactions", and a payment due today is matched when the bank
  transaction arrives, as before (D-49).
- **Names on the grid** on a computer (the first payment's icon and name, "+n"
  for more); dots stay on a phone, where the day sheet names them.
- **Fewer words:** tiles read In, Out, Lowest and Safe to invest; the cash
  breakdown and day-to-day rate moved into an ⓘ on Lowest; the invest bar is one
  line; the legend lost its caption.

### D-65 — October 10: freedom age rounded, freedom year from the date, bridge spent at the start of each year
**Status:** Active. Authorised by the founder on 2026-10-10 after a check of the
maths against a real Reddit plan, which found every simplification ran early.
- **Age at freedom is rounded** (`freedomAgeAt`), not floored: a whole-number
  age is anywhere in that year of life, so today's age plus the years, rounded,
  is the middle estimate. Flooring said 47 for someone 47.98 at freedom. Used
  by Home, Plan, the one-page plan and its what-if grid, the free result,
  Explore pins and `calcFIRE`.
- **The freedom year is the calendar year the date falls in**, counted from
  today, in `calcFIRE`, Explore pins and the embed. "This year plus whole
  years" ignored how far through the year today is, so a date next spring read
  as this year, a year ahead of the dashboard's exact date. With both changed,
  age and year still agree, which was why both were floored before.
- **Bridge spending comes out at the start of each year** (annuity due): a year
  is lived before its money earns that year's growth. The amount needed before
  the pension opens rises by one year's growth, so the bridge check is stricter.
- **Effect:** the Reddit plan moves from 47 (2046) to 49 (October 2047),
  matching the independent check. Every date moves later or stays; none moves
  earlier.

### D-66 — October 10: the engine models a different path for a while, and withdraws a shortfall
**Status:** Active. Authorised by the founder on 2026-10-10, from a qualitative
review of r/Fire, r/financialindependence, r/leanfire and r/ExpatFIRE threads
and a Codex brief ("simple start → accurate life-plan comparison"): the harder
question is rarely "when can I retire" but "can I change something now and keep
my options", such as working less or stopping saving.
- **`calcProjection` takes an optional `change`:** from one year to another
  (years from now), work a share of today's hours or earn a set take-home, and
  spend differently. Pay, pension contributions and debt repayment scale with
  the share; debt keeps at least its interest paid. No change, or a change that
  changes nothing, gives exactly today's plan.
- **A year that earns less than it spends withdraws the gap,** never clamps
  saving to zero: cash, then taxable, then the tax-free account (paid-in only
  before the access age where gains wait), then the pension once it opens.
  Withdrawals come at the start of the year, as the bridge does (D-65).
- **What cannot be covered is a funding gap** (`broke`: the year and the amount
  short), and that path has no freedom date rather than a fake one.
- Returns `withdrawn` and yearly `flows` (saved, withdrawn) for explanations.
- **Used next by:** Explore's freedom badges (D-67, Coast and Barista checks)
  and Plan → Compare's work-less ladder. No screen uses it in this change, so
  no live date moves.
- **Not changed:** today's plan still treats spending above income as zero
  saving; making it withdraw too would move some live dates and needs its own
  decision.

### D-67 — October 10: freedom badges in Explore, bronze, silver and gold with stars
**Status:** Active. Designed with the founder on 2026-10-10. Compare answers
"what would this change cost me"; badges answer "where do I stand, in every
city", so they live in Explore.
- **Metal is the means, each harder than the last,** all judged by the same age
  for everyone, when the pension opens (59½ by default, the plan's confirmed
  access age in the app): Bronze keeps working full time; Silver stops saving
  now and just covers costs (Coast FIRE); Gold works half time from now with
  savings covering the gap (Barista FIRE). Half time sits above coasting
  because half pay usually falls short of costs, so savings fund the gap from
  day one; a check found the first ordering (Barista below Coast) false.
- **Stars are the life once free,** a share of the city's typical cost, the
  same for everyone rather than anyone's own goal: ★ frugal 75%, ★★ medium
  100%, ★★★ wealthy 150% (common calculator spacing; 125% sat too close to the
  middle to mean "wealthy").
- **A metal always implies the one below** (Gold ≤ Silver ≤ Bronze, enforced),
  so the grid never contradicts itself, and age is never a badge variable.
- **Judged honestly:** at the retire age, every year lived through; half-time
  years draw only on money within reach (taxable, cash, Roth paid-in), so a
  total above the target that is locked in a pension does not count. Gold is not
  judged without take-home pay, and needs real spending (pension saving is not
  spending). Taxes, healthcare, visas and currency are named as not counted.
- **Shown without words:** medals and stars on cards and pins; the label is the
  hover title and screen-reader name, and an opened city spells it out. A "🏅
  Badges" pin mode (default in the app when the age is known) and a best-badge
  line. Medal colours are illustration tokens (`--uf-bronze`, `--uf-silver`,
  `--uf-gold`); drawn medals can replace the discs later.
- Rejected: one ranked league across metals and stars (the two axes do not
  order against each other); badges per city collected as achievements (city is
  a lens); the person's own goal as two stars (not equal for everyone).

### D-68 — October 10: Plan → Compare, a freedom ladder of working less
**Status:** Superseded by D-69 before shipping. Kept for why: fixed shares of
pay (4 days at 80%) are assumptions people's lives don't fit, and the
questions people bring (college for the kids, a break, a home) are personal. Designed with the founder on 2026-10-10 from Reddit FIRE
research: the most-asked question after "when am I free" is "could I work less
now, and what would it cost".
- **A ladder, worked out before any tap:** 4 days, 3 days, half time, just cover
  your costs (Coast), stop working. Each rung shows the earliest age you could
  switch and still be free by the age the pension opens (the plan's access age,
  else the country's), with the cost against your own freedom date. Rungs open
  from now are teal with a ✓; the count ("1/5 open from now") is the reward.
- **Same engine as the date (D-66):** pay and pension contributions scale by
  the share, a year short draws on savings, and a rung that runs out of money
  you can reach before the pension opens says "not by" that age, never a fake
  date. Stopping work lives on the goal spending, not today's (audit fix).
- **Costs from exact dates,** one decimal, so rounding ages never hides a
  change. Lower taxes on lower pay are not counted, named so it leans cautious.
- **Detail:** your plan against the path, taken from savings, year by year;
  save up to six, marked when your plan changes since. Spend differently once
  free sits below; living elsewhere links to Explore badges (D-67), which
  answer the city question.
- Rejected: buttons to run each path (results must show before a tap); city
  inside Compare (Explore owns it); "unlock" for retiring earlier than the
  pension age (that is a choice, not an unlock).
- Open: whether the base plan should also draw on savings when spending
  exceeds pay (it still clamps); changes live dates, so it waits on the founder.

### D-69 — October 10: Plan → Compare, life changes tried on top of your plan
**Status:** Active. Designed with the founder on 2026-10-10, borrowing the
interaction from ProjectionLab's "What if" mode without its depth.
- **A change is the one building block,** in the person's own numbers: work
  less (their own take-home), a break, kids & college, a home, side income, a
  one-off cost, a windfall, moving, or custom. Templates only fill a starting
  value from the person's numbers; none is an assumption the engine relies on.
- **Engine (D-66, extended):** a list of dated changes. Work shares multiply; a
  set take-home or spending replaces today's; extra income and costs add on
  top; one-offs land in their year. A year short draws on savings in order,
  and running out of money within reach before the pension opens has no date.
- **Milestones, not only years:** a change can start when you reach Coast or
  end when you're free. "Until free" moves the date it ends at, so it is solved
  by repeating until the years stop moving.
- **A layer over your plan:** your plan dashed, the changed plan solid, the
  milestones it moved lit. Each change shows its own cost (the plan without it),
  with a note that costs interact. Discard, save as a what-if, or (next) use as
  your plan, with a confirm and the old plan kept.
- Saved what-ifs live with the profile (up to six); analytics records only the
  action, never amounts, ages, years or names.
- Not modelled: the value of a home bought; lower taxes on lower pay. Named in
  the UI where they matter.
- Rejected: the D-68 ladder (fixed shares); a separate builder detached from
  the plan; ProjectionLab's breadth (dozens of charts, Monte Carlo) before the
  basics are fast.

### D-70 — October 11: comparison pages at /vs, UntilFire first, no outbound links
**Status:** Active. Founder's call, 2026-10-11, modelled on monday.com's
competitor pages.
- **Purpose:** rank for competitor names and build trust. Visitors should see
  we know the alternatives and stay on UntilFire, so the pages link nowhere off
  the site. Sources stay in `lib/vs/pages.ts` with a checked date.
- **Visual first:** a product preview in the hero, a checkmark table, three
  "why people choose UntilFire" cards, price bars only where a rival charges,
  a collapsed FAQ.
- **Honest marks:** UntilFire wins first, ties (both ✓) last. A row where a
  rival beats UntilFire stays off the table; their real strengths go in a small
  "Where they specialise" strip, never as a false ✗.
- Pages: ProjectionLab vs Boldin, FI Calc, FIRECalc, Monarch Money, plus the
  /vs hub linked from the homepage. Skipped for now: cFIREsim (price and login
  unverified), Empower (free, beats us on price).
- `/vs`, not `/compare`, which is already Plan → Compare in the app.

### D-71 — October 11: a native iOS app in mobile/, sharing lib/ with the website
**Status:** Active. Founder's call, 2026-10-11.
- **Native, not a wrapper:** Expo (expo-router, NativeWind) in `mobile/`, so it
  feels like an Apple app and passes App Store guideline 4.2. Same Supabase
  account and data as the website; the website's APIs for banks, deletion and
  feedback.
- **One copy of the maths:** the app imports pure modules from `lib/` through
  `mobile/src/engine/index.ts`. CSV parsing moved from the import modal into
  `lib/csv-import.ts` for this; the modal should switch to it when next touched.
  The projection, balances and scenarios are still ported copies in the app,
  to be moved into `lib/` (tracked in the app's road-to-launch list).
- **Pro in the app is Apple in-app purchase** (guideline 3.1.1); bank linking
  and widgets wait for the paid Apple developer account.
- `mobile/` is excluded from the website's tsconfig and ESLint; it has its own.

### D-72 — October 11: account deletion waits for a cancelled Pro and disconnected banks
**Status:** Active. Founder's call, 2026-10-11.
- `/api/user/delete` refuses (409) while a Stripe subscription will renew or a
  bank is connected, and `GET` returns that checklist (`lib/account-deletion.ts`).
  Stripe is asked directly, so a subscription already set to end does not block.
- Why: deleting the account never stopped Stripe, which would keep charging;
  and people should see their bank access end themselves.
- The app never links to Stripe: it says to cancel Pro on untilfire.com.
- Privacy policy and terms (/privacy, /terms) name John Ng, an individual in
  Hong Kong, under Hong Kong law. The privacy policy lists every service that
  handles data, Stripe included; the terms do not name Stripe.

### D-73 — October 13: a daily Today list, counted, never streaked
**Status:** Active. Founder's call, 2026-10-12, for the iOS app first.
**Decision:** The core loop is daily. Each day UntilFire builds a short Today
list from yesterday's money: one-tap items such as giving a transaction a
category, marking need or want, or acknowledging a big expense that put a
budget over. Finishing the list shows a "day complete" moment (animation and
sound) and marks the day. Progress is a count of completed days ("18 of 30"),
never a streak that can break. Payday and bills are highlights inside the
same list. People see what changed through the list instead of opening every
page; the pages stay for the bigger picture.
**Why:** A subscription feels worth paying for when the app is useful every
day, and a new transaction every day changes the budget, calendar, payday plan,
goals and freedom date. The list keeps that data accurate and tells people what
moved.
**Supersedes:** The July "monthly progress, no daily-engagement mechanics"
direction in D-02 and CONTEXT.md, and D-02's rejection of the Duolingo analogy for
daily use. The ban on
streaks, guilt and loss mechanics stays; design-system rule 10 (counts, not
streaks) applies.
**Trade-off:** A daily list needs fresh transactions each morning, so in-app
bank sync matters more; without it the list asks people to log spending.
Days with nothing new must still be completable.
**Built (iOS app):** `mobile/src/lib/today.ts` makes the list; finished days
and answers are saved as `_fire_profile.today` (`done`, `acks`). Before noon an
unfinished yesterday can still be finished; items that arrive after a day is
finished wait for the next list. Free accounts get filing, flags, bills, goals
and the daily number; Pro adds big-spend and payday items. A 9pm local
reminder skips finished days and is offered after the first finished day.
**Revisit:** If completed-day counts or retention show the list feels like a
chore.

### D-74 — October 13: the iOS app's V2 frame after the onboarding-to-app audit
**Status:** Active. Founder's calls, 2026-10-12/13, iOS app first; the website follows later.
- **Frame:** a light top bar of three chips (freedom date, budget left, months
  of safety) in each tab's colour, and the Today bar pinned above the tabs on
  every tab. A full-width coloured header band was rejected as too heavy.
- **Colour per tab:** Home teal, Money blue, Plan orange, Profile purple
  (`TAB_COLOR`, lighter `tabInk` for text in dark mode). Green stays the only
  action colour, so no tab is green.
- **Buttons:** every action is a chunky button (`components/Button.tsx`), never
  a bare word. Flow screens keep their buttons pinned to the footer and ask one
  thing per screen; Today shows one item per screen.
- **Home:** freedom date and chart, then four round actions (Add, Review,
  Invest, What if). FIRE type and Before you buy left Home (Before you buy is
  on What if). **Money:** spent this month, an icon tile grid, latest
  transactions. **Plan:** tiles, not a path, because planning branches.
  **Profile:** one FIRE type (the quiz result once taken), no monthly
  check-in.
- **Onboarding:** sunrise welcome; goal; city on a globe that flies to the
  pick; pay frequency then take-home per paycheck on a wheel (monthly default,
  take-home only); spending-or-saving then the amount on a wheel; savings on a
  big keypad (better than wheels or sliders for large numbers); age on a wheel
  with Skip as a button. Five reveals, one per screen: the year, life in years,
  the freedom number, saving rate against others, cities abroad. No FIRE type
  in onboarding. Then the 9pm Today reminder (iOS permission) and a welcoming
  join page instead of "Keep your plan".
- **On hold:** whether sections sit in outlined cards; decided with the frame.

### D-75 — October 13: Pro in the iOS app through Apple, checked by our own server
**Status:** Active. Founder's calls, 2026-10-11 (Pro via Apple in-app purchase)
and 2026-10-13 (no RevenueCat; Apple and Stripe subscribers both in the admin page;
build everything before buying the developer program).
- The app sells Pro with Apple's in-app purchase (expo-iap, StoreKit 2). The
  website verifies each signed transaction with Apple's library and root
  certificates (`lib/apple-store.ts`, `/api/apple/verify`) and follows Apple's
  renewal notices (`/api/apple/notifications`).
- One `subscriptions` table for both: `source` is `stripe` or `apple`, so every
  existing Pro check keeps working (migration 0050). One Apple purchase belongs
  to one account; someone already Pro through Stripe keeps their Stripe row.
- Apple-billed Pro can only be changed in iPhone Settings: the website's billing
  portal says so, and account deletion waits until it won't renew (as D-72 does
  for Stripe).
- **Why not RevenueCat:** a third service and fee for what one route and one
  notice handler do here, and the founder wants both kinds of subscriber in his
  own admin page.
- **Temporary:** until the app's own build exists, "Connect a bank" opens
  untilfire.com from the app, an accepted exception to native-only (13 Oct).
**Revisit:** if Android ships (Google Play billing), or if handling Apple's
notices becomes a burden.

### D-76 — October 13: Sunny, a drawn icon set, and the consumer-grade pass
**Status:** Active. Founder's calls, 2026-10-13 (after the consumer-grade gap
report: character direction A, then "continue down the order of work").
- **Sunny** is UntilFire's character: the logo's sun with a face
  (`mobile/src/components/Sunny.tsx`). Moods: hello, think, done, quiet, win,
  rise. It appears where a moment matters: the welcome sunrise, the year
  reveal (thinks while the year rolls, cheers as it lands), "All caught up",
  a goal reached, empty and error screens (`EmptyState`), and the one-time
  "your date moved" note on Home. FIRE types stay who you are; Sunny cheers.
- **Animated in code, not Rive, for now.** Each part is its own SVG layer and
  only View transforms and opacity animate (Reanimated, UI thread), so it runs
  in Expo Go and stays smooth; animating SVG props directly crashed on iPhone.
  Rive (what Duolingo uses) needs the app's own build and a motion designer;
  it is an upgrade later, not a requirement.
- **One drawn icon set** (`components/icon-set.tsx`): chunky, rounded,
  two-tone, keyed by the SF Symbol names screens already used, so `Icon` draws
  ours first on every platform. Built-in categories use it; categories people
  make keep the emoji they picked. The system tab bar keeps SF Symbols.
- **Sound kit:** day complete, reveal and goal-reached chimes, generated bell
  tones in `mobile/assets/sounds/`.
- **Logic gaps closed with it:** Undo for five seconds after each Today
  answer (including the one that finished the day); a daily "Anything to add?"
  for accounts without a bank; one-time first steps (connect a bank, name a
  goal); free accounts see "More banks with Pro" before a second bank.
- **Home tour:** on first visit Sunny points at the real parts of Home (the
  date, the four actions, the Today bar, the tabs) with the rest dimmed;
  Profile's "Show the tour" replays it there.
**Why:** the gap report scored illustration, character, icons, motion and
celebration at 1–2 of 5 against Duolingo, Copilot and Monarch. The founder
picked the sun over a flame (B reads as streaks or burning money) and over
plain shapes (C, less personality).
**Revisit:** a Rive Sunny with a motion designer after the app's own build;
whether the website adopts Sunny too.

### D-77 — October 13: phone QA fixes, Budget on Home, Review polished
**Decision:** from the founder's first iPhone QA pass:
- **Answers never wait on the network.** A tapped Today answer turns into a
  tick and the next item slides in; the save runs behind it and a failure puts
  the item back. Review works the same way. Onboarding taps move on in 180ms.
- **Home's four actions are Add, Budget, Invest, What if.** Budget replaced
  Review, since Today already does the reviewing every day.
- **Review** is grouped by day, picks categories in a half-height sheet,
  approves a row with one check (swipe to skip), and ends on Sunny.
- **Invest page:** the ladder is drawn to scale (one split bar, a bar per
  rung) instead of seven rows of text.
- The globe clips land at the horizon; the welcome sunrise has no horizon line.
**Why:** taps felt laggy because each waited for a save; Review was the last
screen in the old style; the ladder hid the order of magnitude.
- **Second pass:** the city globe pinches to zoom (1–4×); Review is a Money
  tile with a count (in Add's place); the reveal confetti rains from the top
  of the screen, like Robinhood's; "How you stack up" bars grow upward; the
  Invest page (renamed from Contributions) keeps only the amount, the date,
  one button and the picture, with the working one tap away.
- **Third pass:** the city globe fills the space under the search edge to
  edge and zooms to 16×, with no hint line; Review draws only the rows on
  screen (108 rows lagged) and its sheet offers subcategories; the freedom
  ring fills from empty after the screen arrives; Invest shows where money
  goes on its first card, savings rungs included, and the order even at $0;
  the abroad globe no longer fills the disc when its far side sits inside a
  continent. Holding a Review row's category and dragging opens a grid;
  resting on a category opens its kinds, and letting go picks. Fourth pass:
  the grid sits on a solid backdrop and the kinds open in a popover against
  the cell, like the iOS keyboard's accent picker, so the finger moves one
  row; Calendar's suggestion buttons showed raw code and repeated merchants.
**Revisit:** if Home feels busy, Budget is reachable three ways there (chip,
"This month" bar, button); the bar is the one to trim.
The "How you stack up" average is the US saving rate for everyone; per-country
benchmarks are deferred until there is data.

### D-78 — October 14: idle free banks are disconnected; merchant rules file automatically

**Decision (founder, on a decision card):** Plaid bills every bank connection
monthly while it exists, so a connection should only live while it earns money
or is being used. Pro, own or household, keeps every bank. A free account keeps
one bank while active; after 30 days without opening the app or the dashboard,
its bank is disconnected at Plaid. After Pro ends, extra banks go after a 7-day
grace and the first connected stays. Synced transactions are always kept.
Rejected: banks for Pro only (weakens the daily Today hook for free users) and
keeping one free bank forever (pays for dead accounts).
**How:** `profiles.last_active_at` (migration 0051) is stamped once a day on
open; `lib/bank-cleanup` plans and `/api/cron/bank-cleanup` acts at 08:00 UTC,
before the sync. It only reports until `BANK_CLEANUP=on`, and does nothing when
activity can't be read.
**Also:** "Always file this merchant like this" in the app's Review saves a rule
in `_fire_profile.merchantRules`; Review files covered rows itself and bank sync
applies rules as rows arrive. A row typed by hand and a bank row with the same
amount within three days are now a possible duplicate even under different
names; confirming keeps the bank's copy.
**Rollout:** apply 0051 before setting `BANK_CLEANUP=on`; check one dry run's
`wouldRemove` count first.
**Revisit:** the email warning before an idle disconnect, and whether active
free users' one bank pays for itself once Plaid bills arrive.

### D-79 — October 14: finishing the FIRE type quiz gives a free month of Pro

**Decision (founder):** finishing the FIRE type quiz while signed in gives 30
days of Pro, with no card, once per account, and only for an account that has
never had Pro or a trial (Stripe or Apple). It ends by itself; nothing renews
and nothing charges. Rejected: asking for a card (that is the website's 30-day
trial, D-26, which stays the paid path), and repeat grants.
**How:** `/api/rewards/quiz-month` checks `lib/reward-month`, stamps
`profiles.reward_month_at` (migration 0052) to claim it once, and writes the
subscriptions row with `source='reward'`, so every Pro check works unchanged.
`/api/cron/reward-expiry` (07:00 UTC) turns expired reward rows back to free.
Apple verify now only defers to an active Stripe row, so buying in the app
during the month replaces the reward row.
**Rollout:** apply 0052 before merging; until then the endpoint grants nothing.
**Revisit:** whether quiz-month users later take the card trial and convert.
**Update (Oct 25, founder):** the phone Profile no longer shows a type guessed
from the plan before the quiz is done. It shows "Find yours" and, for accounts
still eligible, "Finish it, get 1 month of Pro free" (no grants had happened,
because nothing named the reward before the quiz). Matches the website's "Find yours".

### D-80 — October 14: the date no longer jumps after sign-up or a first bank

**Finding:** a freshly seeded account gives the same year as onboarding (checked
on six typical answers); launch-gaps item 8's cause was wrong. Two real jumps
remained. Someone already past their target was told "work is already optional"
and then shown next year, because year 0 is never the freedom year; both
engines (dashboard and app) now return today in that case. And onboarding's one
savings answer is seeded as cash, so the first connected bank replaced it with
that bank's cash alone. The seed now records `onboardingSavings`, and Home
explains the gap once and sends the person to Balances to place the rest; it
goes when something is placed there or on "That was all of it".
**Rejected:** seeding the answer as investments (double counts the cash part
once a bank connects, and shows zero months of safety before one does).

### D-81 — October 15: partner offers, from a list UntilFire picks

**Status:** Step 1 built. Step 2 authorized by John on 1 November; implementation in review in PR #354. Migration and programme activation remain pending.
**Decision:** Money → Offers ("Where to keep your money") lists high-yield
savings, bank and brokerage accounts with UntilFire's referral link
(`partner_offers`, migration 0053; `lib/partner-offers.ts`). Every click goes
through `/go/<slug>`, which counts it (no user id) and redirects only to the
stored link, and only while its host is the offer's allowed domain. A bonus
hides itself after its end date. Every offer says who earns from it, next to
the button (FTC endorsement guides), and links are `rel="sponsored"`.
Creators will add their own link only for offers on this list, approved in
/admin; a referred user then sees the creator's link and name in the
disclosure, otherwise UntilFire's (attribution is the existing
`referral_attributions`, D-27).
**Why:** The founder wants creators to earn from the accounts their audience
opens while only ever talking about UntilFire. A fixed list is the only way to
check each program's referral terms (many personal invite programs forbid
commercial or directory placement), keep the disclosure honest and refuse
look-alike or short links.
**Rejected:** creators pasting any link (terms and phishing risk); banners
(read as ads and break "one useful next move"); robo-advisors (close to a
competitor); credit cards, loans and crypto (lending rules, harm to people in
debt, App Store scrutiny).
**Open:** D-03's legal-input question applies before a brokerage offer goes
live. An idle-cash card for people with banks connected is not built yet.
**Changed:** the founder chose (2026-10-15) to drop the HYSA empty-state
card's "We are not recommending any bank here yet"; it now links to Offers
(`cta: see_offers`), and `test:hysa-empty-state` checks that.

**1 November follow-up (John-authorized):** expand submissions to ordinary members as well as creators, using their existing invite code and immutable account attribution. Money now calls this Accounts & tools, with a focused Plan account-setup step and existing-account bypass. Use the inviter’s approved per-provider link before UntilFire’s fallback; edits return to review. John selected a small neutral link-owner label rather than payout-certainty copy. That choice does not resolve the original provider-terms/disclosure gate: member programmes start disabled and need admin review before activation. Full contract and rollout order: [Accounts & tools](design/accounts-tools-journey/README.md). The original decision/rationale above is retained.

### D-82 — October 15: where you live and where you retire are two places

**Status:** Active. The founder asked for a current and a retirement location,
and chose "scale my spending" over the city average.
**Decision:**
- **Two fields in Plan → Assumptions.** "Live in" is today's city and the
  baseline; "Retire in" defaults to "Same as now". Choosing a retirement city no
  longer overwrites where you live (it used to), and choosing a tax home keeps
  your city when it is already in that state. There is still exactly one
  retirement-city input (`test:single-location`).
- **The target scales your own spending.** Spending once free = today's spending
  (work costs removed) × retirement city cost ÷ current city cost × lifestyle
  (`lib/fire/retirement-location.ts`). The ratio has no units, so it works in any
  currency. With no listed current city it falls back to the retirement city's
  typical cost × lifestyle, as before.
- **When you move is asked, not assumed.** Default "When I'm free": pay and
  spending stay as today until the freedom date. "Earlier" takes a year and an
  optional take-home there (`plan.moveYear`, `plan.movePayMonthly`); from that
  year spending follows the new city's prices and pay changes only to a typed
  figure, as one dated engine change that Home, Plan, Compare and the app share.
**Why:** The city average replaced the person's real household with an average
one, and one city field could not say whether pay follows a move. Moving to a
pricier city to retire is not moving there to work.
**Rejected:** guessing a city salary (an invented number about someone's pay);
the city average as the target (ignores the actual household).
**Suggest by rank (added the same day, founder's choice):** take-home in the new
city can be filled from Census B19080 household income by rank
(`lib/fire/pay-by-rank.ts`, `lib/city-income-bands.ts`): gross here × the two
cities' ratio at your rank, then the new city's tax. Only the ratio is used
(household, not individual, income); ranks under the 40th use the 40th's ratio
(non-earning households skew the bottom); top-coded $250k bands are never
values. A labelled, editable button, never applied on its own.
**Later:** scale housing and everything else separately (rent spreads ~3.9×
across cities, totals ~1.7×; see [cost of living](cost-of-living.md)).

### D-83 — October 15: a monthly countdown for savings withdrawals

**Status:** Active. The founder asked for a count of withdrawals left on a
high-yield savings account, with a Bilt autopay counting as one.
**Decision:**
- **The person sets the limit.** Reg D's six-transfer cap was suspended in 2020.
  Capital One 360 still lists six but says it is not enforcing it; Ally, Marcus
  and Amex have none; Chase, Bank of America and Wells Fargo still cap savings
  at six (Bankrate, March 2026). So the limit is an optional number per savings
  account, suggested only for banks known to enforce one
  (`lib/savings-limits.ts`), never assumed.
- **Only money out counts.** Deposits never use up a withdrawal. Rows live in
  `savings_withdrawals`, not `expenses`: the sync drops transfers and card
  payments from spending on purpose, and those are what use up a withdrawal.
- **Calendar month, refreshed whole.** Plaid gives no statement-cycle dates for
  savings, so the count resets on the 1st. Each sync re-reads the month for
  limited accounts only, so pending rows that post are not counted twice and
  accounts without a limit cost no extra Plaid calls.
- **Shown on the account, not as a prompt.** "4 of 6 withdrawals left this
  month" on the account in Money (web) and Net worth (phone); past the limit it
  says how many over. The limit is set on the website for now.

### D-84 — October 15: partners share the combined view, not raw rows

**Status:** Active. Narrows "full transparency within a household"
([family accounts](design/family-accounts.md), 16 Aug) at the database level.
The founder asked for it in the pre-launch household audit.
**Decision:**
- **Owner-only reads on every financial table** (0057). 0016 let a partner read
  the other's transactions, Plaid accounts, goals, net-worth history, budget,
  scenarios, expected payments and profile. No screen used it: every query
  filters by the caller's own id, and the household card is computed server
  side. It only widened what a partner could pull through the API, beyond
  what the invite promises.
- **What partners see is what the household summary returns:** each person's
  income, spending, portfolio and age, and the combined freedom date. Wider
  sharing returns, if wanted, as a deliberate server-side view.
- **Joining waits for a tap** on the invitation page, since it shares the
  invitee's numbers too.

### D-85 — October 16: the phone app asks for an account first

**Status:** Active. The founder chose it: someone who downloaded the app has
already committed, so they sign in before the questions.
**Decision:**
- Signed out, the app opens on the welcome screen, never Home or the tabs.
  "Get started" and "I already have an account" both open sign-in (email code,
  Google, Apple). Signing out returns there.
- After sign-in, an account with a plan goes to Home; a new one answers the
  onboarding questions, and the plan they finish seeds the account
  (`seedFromOnboarding`, now also run when the plan arrives after sign-in).
- This applies to the phone app only. The website's calculator stays free and
  open without login (CLAUDE.md product constraints); research in the project
  favoured onboarding first, and the founder chose account first for the app.

### D-86 — October 16: one money model; freedom date from real spending

**Status:** Active except the cash exclusion, superseded by D-95. The founder approved every fix in the money logic study
(`untilfire/money-logic-study-2026-10-16.md`, compared with Monarch, YNAB,
Copilot), chose the 12-month average, and asked for the website to match.
**Decision:**
- **Freedom date spending is real spending:** the average of the last 12
  complete months once there are three, on the website and the phone. The
  budget is a what-if on Plan → Freedom date. *Why:* a partial or hopeful
  budget made the date early; a median would drop trips and yearly bills,
  which continue after freedom; older history reflects an older life. The
  website's Manual / history switch is gone. Income stays the take-home.
- **Mortgage payments are left out of that spending** when a mortgage is set,
  because the engine already subtracts the payment.
- **Phone Budget has Bills and Everyday** (Monarch's Flex shape, D-41's rule):
  bills come from Calendar and aren't typed; "left", the pace bar, the top chip,
  Home's This month and Today's daily figure all read everyday budget less
  everyday spending. Yearly categories can be spread over 12 months, and each
  month keeps the budget it had (`_budget_history`).
- **Cash has roles:** spending accounts (checking by default, D-29's switches)
  feed free to spend, less card balances when no card payment is a bill; the
  rest is the safety pot behind months of safety and the emergency fund.
- **Need or want lives on the category** (one list, changeable per category);
  a transaction is filed once it has a category. Goals show their monthly
  share of the saving on Budget.
- **Only cash above the safety pot is invested** (`lib/freedom-cash.ts`, phone
  and website): spending accounts never count; savings up to six months of
  needs stay out of the date and earn nothing; the rest counts. *Why:* an
  emergency fund is not invested, and counting it made the date early.
- **Budgets keep the account's own currency:** USD stays stored for every
  reader, beside `_budget_local` (currency and typed values), which both apps
  convert at today's rate on load, so ¥3,000 stays ¥3,000 as rates move.
- **Goals with a date are a rung on the contribution ladder**, after the
  emergency target and before tax-advantaged accounts, taking what each needs a
  month (`lib/goal-monthly.ts`).
**Revisit when:** someone's 12-month average is skewed by a one-off they ask
to exclude.

### D-87 — October 16: bank rows, bills, debts and households follow the money model

**Status:** Active. The founder asked for a second audit
(`untilfire/money-logic-audit-2-2026-10-16.md`, compared with Monarch, YNAB,
Copilot, Rocket Money and ProjectionLab) and said "fix all".
**Decision:**
- **Every bank row is kept** (`classifyPlaid`): moves between your own accounts
  and card payments are transfers; ATM cash and Zelle/Venmo payments are
  spending to sort; car, student and mortgage payments are spending; only
  Plaid's income categories are income. Money back on a spending category is a
  refund that lowers the purchase it matches (`lib/refunds.ts`), never income.
  *Why:* dropping transfers hid rent paid by Zelle; refunds inflated pay.
- **The bank never overwrites the user:** a category set by hand survives
  updates, and a pending charge's category, tags and refund carry to the posted
  row. Pending rows are tagged `sys:pending`. Plaid is asked for 730 days.
- **Real spending ignores a partial first month** (data starting after the 3rd)
  and matches mortgage payments by name variants (`lib/real-spending.ts`).
- **Only payments matched to a bill count as bills** (same category, a shared
  name word, within 15%); the rest of that category stays everyday spending.
  *Why:* a Spotify bill hid all Entertainment. Calendar and Today use the same
  paid check; Today asks about price changes and bills that stopped.
- **Needs are one shared rule** (`lib/needs.ts`): the category decides, a
  need/want tag on a row wins, both apps use the same list and overrides.
- **Debts carry their real rate:** a card counts toward the date only when it
  is on the ladder with a rate; the date uses the balance-weighted rate, else
  5% (`lib/freedom-debt.ts`).
- **Home value is optional**, in net worth only, never toward freedom.
- **Household spending is real spending**, with rows both partners see counted
  once; typed budgets are the fallback.
- **Today confirms new bank rows** in one tap, and over-budget uses the month's
  saved budget and skips spread categories.
- **Joint accounts can be marked shared** (Net Worth on the website, Shared
  accounts on the phone): half of the balance and of its spending counts on
  your own date (`lib/account-share.ts`, `_fire_profile.accountShares`). The
  household date still counts it once. Bank rows now keep their account
  (`expenses.plaid_account_id`, migration 0058); older rows count in full.
- **A card paid in full isn't offered as a debt** on the ladder: when its
  balance is no more than its own charges over the last 60 days
  (`carriedCards`). A card with no charges on record is still offered.
**Revisit when:** the bill match misses real payments or matches the wrong ones.

### D-88 — October 17: a lease lives on the Rent bill

**Status:** Active. The founder asked for a place to track the lease end
("a big financial factor"), approved the mockup, and chose to split Housing's
"Rent/Mortgage" sub-category into Rent and Mortgage.
**Decision:**
- **The lease is optional fields on the Rent bill** (`expected_payments`,
  migration 0059): end date, notice days (default 60), expected rise at
  renewal, and the stay-or-move answer. Not a separate tool or page.
- **Only Housing › Rent offers it** (`lib/lease.ts` `isRent`), on the bill and
  on a Rent transaction, which makes the monthly Rent bill when there isn't one.
  Plaid's rent detail arrives tagged Rent; old "Rent/Mortgage" rows are asked
  about once in Today ("Do you rent or pay a mortgage?").
- **Today asks "Stay or move?"** 30 days before the notice deadline (end date
  less notice), and again in the last week if the answer was "Not sure".
  Nothing after the deadline. Move opens What if.
- **The rise is a what-if only.** What if (phone) shows renewing at the
  expected rise and moving somewhere 15% cheaper. The headline freedom date
  stays on real spending (D-86) and catches up after renewal.
- **The website matches (October 22).** After a phone and website gap review
  the founder asked for the same rows on the web: Home's Today strip asks
  both questions first, with the phone's keys and writes, so an answer on
  either counts once, and Move opens Plan → Compare. Compare offers "Renew at
  +x%" and "Move, $y less rent" as tries from the lease's end year, one at a
  time since both set spending.
**Why:** renewal is a once-a-year, high-stakes money moment. Other finance apps
only let a bill end; lease reminders live in landlord software, so showing the
renter whether moving is worth it, in freedom-date terms, is open ground.
**Not:** lease documents, landlord details, deposits, or a lease prompt in
onboarding.
**Revisit when:** renters ask for a second reminder time, or the 15% "cheaper place" should come from city rent data.

### D-89 — October 18: Home leads with one next move, and every card is a door

**Status:** Active. The founder liked the dashboard behind the new sign-up page
as a Home, asked for each card to lead into Money or Plan, approved the
card-by-card spec and mocks, and asked for next moves about saving and budgets,
not only "invest more". Supersedes D-39's card set.
**Decision:**
- **Each card answers one question and opens Money or Plan.** A chip with the
  tab's icon and name sits top right, so Home teaches the navigation.
- **Freedom date:** one curve from today to the FIRE number (the same
  projection as Plan), a dot for you, rings at 25% and 50% and at Coast FIRE
  (website; the phone has no Coast age yet), and a dot at the freedom year.
  Replaces the 5-year bars and the period switcher.
- **Your next move** (`lib/next-move.ts`), first match wins: a category $25 and
  10% over budget (never bill or spread categories), no budget yet, the
  contribution ladder's first step (safety pot, employer match, expensive
  debt, safety target, goals, sheltered accounts, a cheap loan, investing),
  then the best what-if. "Not now" skips a move for a week. Absorbs "This
  month's contribution"; the old card shows only when there's no move.
- **Left this month:** the one "left" (D-86), a pace line of everyday spend
  against an even pace (`everydayByDay`, the same rule), and the next three
  bills as date chips. Category colours stay on Money.
- **Today on the website:** need or want on recent spends, a bill due tomorrow,
  and safe to spend today, with "X of Y days" counted (D-73). Same keys and
  saved progress as the phone (`lib/today-web.ts`), so a day counts once.
  Replaces "Months on plan".
- **Three tiles:** net worth with last month's invested change and a 12-month
  line; safety pot "4.2 of 6 months" in six segments (renamed from runway);
  savings rate against a typical FIRE saver (25%) and the US (5%).
- **Phone:** keeps its own layout (D-85 chips, hero, round actions) and gains
  the curve, the next-move card and the pace line with the next big bill.
**Why:** the product promise is one useful next move, and Home had none. Most
people need a budget or saving step before an investing one. Cards that open
their tab make Home the way in, not a dead end.
**Not:** named investment products (legal open item), subscription spotting,
price-rise or earn-more moves, a lease row on the website.
**Revisit when:** next-move taps show people skip a kind, or the phone gets a
retirement age for Coast FIRE.

### D-90 — October 18: Home's month card is "Until payday"

**Status:** Active. The founder found "$16 over of $404" confusing, asked that
"left" mean one thing, and chose cash until payday over budget progress: one
big unexpected spend should not keep the card red for the rest of the month.
Amends D-89's "Left this month" card; D-86's budget rule is unchanged.
**Decision:**
- **Until payday** (`lib/free-to-spend.ts` `untilPayday`; phone
  `lib/bills.ts` `freeUntilPayday`, the same rule): cash in the spending
  accounts, less bills before the next paycheck, less card balances unless a
  card payment is itself a bill. Cash only, unlike Money's Free to spend
  (lower of cash and budget, D-41), so a big spend is felt once and the number
  starts over when pay lands.
- **The card is a line** (`lib/payday-line.ts`, chosen from five mocks):
  faded from the last paycheck to today (the balance worked back through the
  counted accounts' rows, big spends marked), then flat but for the bills
  ahead, each as its category icon at the start of its drop, ending on a
  round $ at payday on the card's number. Short reads "−$164" in red, with the
  area under zero striped red. Under it, one pill: bills total and count.
- **Fallback:** without a balance or a paycheck in Upcoming, the card is
  "This month": day-to-day spent of the day-to-day budget, with the pace line.
- **Safe to spend today** (amended by D-137) on the Today strip is Until payday over the days to
  payday when it exists, else the budget left over the days left.
- **"Everyday" reads "Day-to-day"** in the interface; it read like "per day".
- Names in the "Until …" family (Until payday, UntilFire) are welcome where
  they fit other pages.

### D-91 — October 19: whoever codes it merges it

**Status:** Active. Supersedes D-15's fixed integration owner (Claude); D-15's
flexible tasks and one-at-a-time integration remain.
**Decision:** Whoever coded a task merges its PR, only when John says "merge".
John may also merge himself or tell either agent to merge. Both agents work on
their own branch in the main project folder, with no extra worktrees, and
follow the same "Working with John" rules in [AGENTS.md](../AGENTS.md).
**Why:** John did not want merges to wait on one agent's usage limits, or
work spread across extra folders.
**Trade-off:** With one folder, two agents must not edit it locally at the same
moment; their own branches and open-PR checks keep the work apart.
**Source:** John, in the project thread on October 19.

### D-93 — October 19: pause tax estimators until QA is complete

**Status:** active, user requested; implementation on a review branch.

The user explicitly requested removal of the unfinished tax parts while fixing
the recorded mobile-web flow. This temporarily overrides the tax-editor and
salary-to-take-home portions of D-59 and the tax-derived pay suggestion in D-82.
It does not remove retirement accounts, pension contributions or account-access
rules. Those are different from estimating a tax bill.

`lib/release-gates.ts` keeps tax estimators unavailable on web and phone. Income
entry uses take-home pay. Saved tax choices are preserved, but cannot silently
affect targets while their controls are unavailable. Public tax-derived examples
and passport tax comparisons are paused as well. Exclusions still state that tax
is not modeled; absence of an estimate is not a zero-tax assumption.

Do not replace the paused estimator with another unverified model. Revisit only
after supported-jurisdiction calculations, gross/net/period handling, UI, saved
profiles, web/phone parity and end-to-end QA are reviewed and explicitly approved.
Existing saved income values have no reliable historical gross/net provenance;
do not silently rewrite them during this pause.

### D-94 — October 20: Remove dashboard arrangement controls

**Status:** Active. Replaces the layout-customisation permission in the app
structure and the Edit/hidden-card behavior in D-39 and D-89; their standard
Home content, money logic and visual direction remain.

**Decision:** Home uses its standard card set and order. Remove reorder, resize,
hide/restore, inventory, reset and editor-recovery controls. Ignore old saved
layout preferences, including hidden-card settings, without deleting them.
Retire the native editor route with a redirect to Home.

**Why / source:** The founder's October 20 review explicitly removed proposed
repairs 6 and 7 and asked to remove reorganization itself. Improving toolbars
and adding recovery controls would preserve the feature they no longer want.

**Trade-off:** Optional cards formerly available only through the inventory are
no longer exposed there. Existing Money/Plan destinations remain available.
Revisit only with explicit product direction, not as a replay bug repair.

The previous component-only screenshots were not faithful full-screen previews.
Recapture the actual dashboard route and keep review notes outside app imagery.

### D-95 — October 20: safety cash counts toward freedom

**Status:** Active; founder requested implementation, commit and merge. Replaces
only D-86's six-month cash exclusion, preserving spending-account separation.

**Decision:** Include all non-spending savings, including the safety pot, once
in retirement progress and the date. Linked savings replace typed savings even
at zero; checking alone does not replace a separately typed savings balance.
Transfers between cash and investments leave today's total unchanged.
Cash stays cash: saved account APY (nominal percent), default 0% when missing,
converted to real return using 3% inflation, the existing since-1928 baseline.
Typed cash has no saved APY and uses that explicit default. Fixed APYs are an
illustration, not a forecast of changing bank rates. Investments keep the Plan
growth assumption. Coast FIRE milestones also keep those returns separate.
The access-age bridge spends cash first, then investments,
with separate returns and start-of-year withdrawals. Fractional years spend a
proportional amount. The safety pot remains visible as months of needs, but is
not also reserved forever outside retirement funding. The spending-based FIRE
target is unchanged; reaching it is not a cash-only retirement guarantee.

**Why / source:** Founder review on October 20: emergency cash has value and
building it should show progress. D-86 excluded it to avoid optimistic dates;
separate cash returns address that concern without hiding the balance.

**Trade-off:** A lower cash yield may offset some date improvement versus the
old model's excess cash earning equity returns, especially for cash-heavy users.
Net worth can still differ due to spending cash, home value and liabilities.
No bank audit or already-funded chart redesign is included in this decision.

### D-96 — October 21: saving the result and signing up are one page

**Status:** Active; founder approved the mock on October 21. Amends the
October 18 sign-up page (PR #264, D-89 thread), which kept a separate /login stop.

**Decision:** The reveal's save step (RevealFlow step 7) renders the sign-up
card directly: Google, Apple (placeholder until configured) and email, over a
blurred Home built from the dashboard's own cards. /login shows the same card
and backdrop on every visit; its headline is the freedom year after the
calculator and "Start your journey to freedom" otherwise, never "Welcome back".

**Why / source:** John noticed the blurred dashboard never showed on a direct
login visit (it needed calculator numbers) and asked whether Save and Sign up
could be one page. Each extra page between the result and sign-up loses people.

**Trade-off:** `funnel_reveal_cta_clicked` (placement `reveal_save_step`) now
fires when sign-up starts on that step, so it no longer separates "clicked
save" from "started Google or email"; step views of `save` still count arrivals.


### D-97 — October 22: a simple savings-pace experiment before sign-up

**Status:** Superseded on the website by D-144 (8 November 2026: page removed, John: "we already give them a step 1"). Originally: founder selected the simplified PC/phone-browser mock and explicitly requested implementation, commit and merge.

**Decision:** Add a responsive reveal step before the existing save/sign-up card. One editable monthly amount and slider update the user's savings percentage, money left to spend, projected date and earlier/later difference. Income stays fixed: higher savings reduce spending and the spending-based retirement target together. Use the existing projection engine, not the illustrative mock dates. The sole plan action reads “Use original plan” at the original amount and “Use updated plan” otherwise. Draft changes do not write a saved plan; the chosen prefill carries into sign-up and Home. Existing reveal IDs remain stable; savings_pace is index 8, before save index 7.

**Why:** The founder asked for fewer words and buttons, visible cause and effect, and an original-position marker. City averages/percentiles require credible comparable data; the roadmap records that research separately.

**Scope / trade-off:** Website on PC and phone browsers only; the separate native Expo onboarding remains unchanged. This adds the selected savings page without redesigning earlier reveal screens or changing authentication providers. No new assumptions links, city rankings or promised retirement dates.

### D-98 — October 22: share the freedom year from the Freedom age page

**Status:** Active. Requested by the founder on 2026-10-22 ("Growth plan from Moonly video" thread).
**Decision:** The calculator's Freedom age page has a "Share my freedom year"
button. It shares `/share/freedom?y=<year>`, whose preview image
(`/api/og/freedom`) reads "Free to stop working in 2041". The link, image and
share page carry the year only, never an amount, age or city. On phones it
opens the share sheet; elsewhere it copies the link. The share page asks the
visitor "When could you stop working?" and leads to the calculator tagged
`source=share-freedom-year`; it does not repeat the sharer's year (founder:
someone else's year is no hook for the visitor). The existing "Share result"
picker on the save step is unchanged.
**Why:** Traffic, not the landing page, is the bottleneck: in the 30 days to
2026-10-22 most landing exits were bots or startup-directory visitors, while
search and FIRE-page visitors mostly started the calculator. A result people
are glad to post is free, relevant traffic. The only share was a small link
on the last screen behind a three-card picker. Extends D-22's rule (share
where you stand, never what you have) to the calculator.
**Guardrails:** `parseFreedomYear` accepts only a four-digit year from this
year to 80 years ahead, so a hand-edited link can't put other text on the
image. The share page is noindex and canonical to `/`. `test:freedom-share`
checks both. The share event sends only the method, never the year.
**Measure:** `funnel_freedom_year_shared` per Freedom age view, and landings
with `landing_source=share-freedom-year`. Revisit after 28 days.
**Source:** `app/components/ShareFreedomYear.tsx`, `lib/freedom-share.ts`,
`app/share/freedom/page.tsx`, `app/api/og/freedom/route.tsx`.

### D-99 — October 22: cancel Pro in three short steps, in the app

**Status:** Active. Founder approved on 2026-10-22 ("Cancel subscription flow" thread), after a Churnkey video on cancel flows.
**Decision:** Profile → Cancel Pro opens a sheet: (1) "What changed?" with five
reasons in the user's words and no "Other" (`lib/cancel-reasons.ts`); (2) what
stays free, led by the freedom date, and what ends; (3) a goodbye naming the
date Pro ends and "No more charges", with an optional note. `/api/stripe/cancel`
sets `cancel_at_period_end` (never ends early), stores the reason in Stripe's
`cancellation_details` and metadata, and can undo it (`resume`). The
`auto_renew` column (0050, Apple) now also holds Stripe's, so Profile shows
"ends <date> · Won't renew" and Keep Pro. The Stripe portal stays only for
invoices and the card.
**Why:** The only path was a generic Stripe portal; the app never learned of a
cancel, so Profile kept saying "$9 a month", and nobody was asked why they left.
With no paying users yet, the value of a cancel is the reason, not a save.
**Guardrails:** Cancel is one tap from every step and the close button keeps
Pro. No discounts, pauses or plan switches yet: add them once there are about
20 paying users or the first real "budget" or "break" cancels, matched to the
reason and never stacked. Apple-billed Pro can't be cancelled in the app
(Apple's rule); Profile points to iPhone Settings. A household member's or
reward-month Pro shows no cancel.
**Also:** the webhook read `current_period_end` from the subscription, which
Stripe's current API (2026-04-22.dahlia) only puts on its items, so every
activation threw before saving. Fixed with `periodEndIso`; PR #269 carries a
fuller version of the same fix.
**Measure:** `funnel_cancel_flow` by `step` and `reason`.
**Source:** `app/dashboard/CancelProSheet.tsx`, `app/dashboard/ProfileTab.tsx`,
`app/api/stripe/cancel/route.ts`, `app/api/stripe/webhook/route.ts`,
`lib/cancel-reasons.ts`, `lib/journeys.ts`.

### D-100 — October 22: Android from the Expo app, free-only, in the existing Play listing
**Status:** Active. Founder's call, 2026-10-22 ("same app, go ahead").
- Android ships from `mobile/` with EAS, not the June TWA wrapper in `android/`.
  It takes over the Play listing that wrapper created ("UntilFire: Financial
  Freedom", package `com.untilfire.app`), so the Expo app's Android package is
  now `com.untilfire.app` (was `.native`, never published), and Plaid's
  `android_package_name` matches. Builds must be signed with the wrapper's
  upload key, or the founder resets the upload key in Play Console.
- Android is free-only (`proForSale` in `mobile/src/lib/native-build.ts`): no
  paywall, "See Pro" or Apple subscription links. Pro from the website still
  unlocks everything. Google Play billing comes later, not before testers exist.
- The founder's Play account is a personal one opened in 2026, so Google needs
  a closed test (12+ testers, 14 days) before production. `eas.json` submits
  Android to the closed testing track (`alpha`) as a draft.
**Revisit:** when Android has steady users (add Google Play billing, per D-75),
or if the closed test turns up Android-only layout problems.

### D-101 — October 23: "Get set up", a corner checklist with one-tap confirms
**Status:** Active. Founder's call, 2026-10-23 ("yes mock it", "yess", "build").
- Replaces the inline "Get started" card on Home (income, expenses, accounts,
  city, teal buttons). Website: a box in the bottom-right corner of Home that
  folds to a "Get set up 2/5" pill. Phone: a slim card at the top of Home with
  the next step's button, opening a sheet with all five.
- Five steps, in order, ticked from data (`lib/setup-steps.ts`, shared): your
  income; link your bank (or typed retirement/investment balances, for people
  Plaid can't reach; typed cash doesn't count, because onboarding seeds its
  savings answer as cash); a repeating payday in Calendar; a repeating bill in
  Calendar; a budget in any category but "Other" (where onboarding puts its
  one spending estimate). City and goals are out: city is optional by design,
  goals don't move the date.
- Each finished step shows its payoff: "Your date moved 2043 → 2041" when the
  date changed, or the new Until payday amount after payday or bills (those
  don't move the date). After a bank links, payday and bills are offered as
  "We found 3 bills" with ticks: one tap adds them to Calendar. Unticked ones
  are not offered again, here or in Calendar.
- **Exception to "Home has no inputs" (app-structure):** the one-tap confirm
  writes Calendar rows from Home. Nothing is typed there: it only accepts what
  the person's own bank shows, and the rows live and are edited in Money →
  Calendar. "Add by hand" opens Calendar.
- Done once: when all five are done, "You're set up" shows the date once, then
  the checklist is gone for good. An account already complete when this ships
  never sees it. Events: `funnel_setup_checklist` (web and phone).
- Why: about 1 in 5 people finish setup checklists (Userpilot, 188 apps;
  fintech about 1 in 4), so each step has to pay off on its own; a head start
  (income from the calculator) is finished about twice as often (Nunes & Drèze 2006).
**Revisit:** after a month of `funnel_setup_checklist`: which step people stop at.

### D-102 — October 24: phone app updates go out like the website
**Status:** Active. Founder's call, 2026-10-24 ("small fixes just go automatic,
and then big ones, they need my permission").
- Every merge to main that touches `mobile/` sends an EAS update to the
  `preview` channel (`.github/workflows/phone-updates.yml`). Only phones on a
  preview build see it. Updates download silently and show on the next open.
- John checks it on his phone, then says "ship": the workflow's manual run
  copies that exact update to `production` (`eas update:republish`), so what
  users get is what he tested.
- Native changes (new native package, app.json native config) can't go out as
  an update. The workflow compares the app's fingerprint with finished
  production store builds and stops with "Store build needed". Store builds
  (`eas build` + `eas submit` to Play closed testing) still need John's OK.
- Updates are bundled with the EAS `production` environment, so preview checks
  report to Sentry as production. Android only until iOS has a store build.
- Why: one bad update reaches every phone at once, so one look on John's phone
  is worth the extra step; small fixes otherwise ship the same day, and store
  builds are bundled every 2 to 4 weeks or when a native change forces one.
**Revisit:** when iOS has a store build (add `ios` to the workflow).

### D-103 — October 24: masked screen recordings in the phone app
**Status:** Active. Founder's call, 2026-10-24 ("turn on recording"), after the
first day of Android testers showed 12 people reach sign-in and 5 finish.
- `mobile/src/lib/analytics.ts` turns on PostHog session replay with the
  native `@posthog/react-native-plugin`. Every text, text box and image is
  masked, so a recording shows layout and taps, never an amount, name or
  email. Console logs and network calls are not recorded.
- It is a native change, so it starts with the next store build. The app
  version moves to 0.2.0 so updates made for the new build never reach phones
  still on build 13 (runtime version follows the app version).
- The privacy policy's usage line now mentions masked screen recordings.
- Why: the web already records with amounts marked `ph-no-capture`; the phone
  had no way to see where new people get stuck.
- 2026-10-25, founder's pick ("show words, hide money and names"): fully
  covered recordings were unreadable, so `components/Text` tags a Text
  `ph-no-mask` when it has no digit, currency sign or "@", isn't DM Mono and
  isn't marked `private` (transaction descriptions, merchants, partner name,
  settings values). Everything else, text boxes included, stays masked, so a
  missed spot fails closed. Images show (icons and illustrations only). A
  JS-only change, sent as an update to build 14.
**Revisit:** if masking leaks any amount in a real recording, turn replay off
with an update and report it.

### D-104 — October 25: phone onboarding asks two personal questions
**Status:** Active. Founder's call, 2026-10-25 ("Make onboarding more personal"
thread), after phone data showed all 12 testers who started the questions
finished them; people leave at sign-in, not mid-questions.
- After Age, two skippable one-tap screens: "What gets in the way most?"
  (payday, debt, investing, or "Nothing, I just want my plan") and "Your home"
  (rent or own, then how you invest: any of Not yet, Index funds, Dividends,
  Property). Then the reveal, unchanged.
- "Which do you know better?" is gone; Spending has a spend/save switch.
  Nine questions now (was eight).
- Home's "Your next move" uses the worry: payday favours the Money moves and
  says "Make payday last", debt and investing bring those contribution-ladder
  steps forward, each with a "Because you said…" line. A renter whose Rent bill
  has no lease date is asked for it when no money move is due. Answers stay on
  the device (Plan) and as `app_onboarding_answered` events, so dividend
  interest can be counted before building for it.
- Not added: a separate "building your plan" screen (the reveal's curve does
  it) and a "your plan" summary (Home's next move does it). The FIRE quiz stays
  in Profile. Website calculator unchanged.
**Revisit:** if the worry or home screens lose more than 1 in 10 people.

### D-105 — October 25: app psychology pass (one ask, a closer finish line, a strong end)
**Status:** Active. Founder's call, 2026-10-25 ("Apply app psychology lessons"
thread): John picked all five changes from a review against the goal gradient,
peak-end, labor illusion, Von Restorff and choice overload.
- **One loud next move** (Von Restorff, choice overload). "Your next move" is
  the one Home card with a green frame and an icon. While Get set up is open
  its next step is Home's one ask: the phone hides the next-move card (the
  slim setup card wears the frame); the website shows the setup step in the
  next-move slot ("Step 2 of 5", a why line, the step's button). Copy lives in
  `lib/setup-steps.ts` (`SETUP_WHY`, `SETUP_BUTTON`).
- **Onboarding ends on "Your plan"** (peak-end). Phone order after the reveal:
  Life, Number, Standing, Reminder, then Your plan (the year and up to three
  first moves: link your bank, the worry's move, the lease for renters), then
  Home. The "Free sooner abroad" reveal is gone from onboarding (Explore keeps
  the idea). This replaces D-104's "no 'your plan' summary": ending on the
  reminder ask was the weakest last screen.
- **How far you've come** (goal gradient). Home's freedom card shows "23%
  there" and the next quarter mark ("Next: 25% in 2027") from the same
  projection as the date (`lib/freedom-progress.ts`, both platforms).
  *Superseded on Home by D-149 (12 November 2026): the share is shown as free days.*
- **Bank link shown working** (labor illusion). After Plaid, real steps tick by:
  connected, transactions read, payday found, bills found (Get set up's own
  `setupFinds`, now also run by `/api/plaid/exchange-token`), date updated.
  Steps are paced, never invented; reduced motion shows them at once.
- **What if is one place** (choice overload). See app-structure.md.
- **Not added:** streaks or loss warnings (D-73 stands; John asked, the advice
  was a weekly "4 of 7 days" count instead, not yet approved), fake waits in
  Today or the calculator, more confetti.
**Revisit:** if phone onboarding finishes drop at Your plan, or Get set up
completion doesn't rise within a month.


### D-106 — October 25: needs and wants are sorted for you
**Status:** Active. Founder's call, 2026-10-25 ("Default 50/30/20 starter
budget" thread): John paused the 50/30/20 starter to fix need/want first,
because tapping Need or Want on every purchase was too much clicking.
- **Defaults do the work.** The most specific answer wins: one purchase's tag,
  then the shop ("Always for Target", stored in `merchantRules`, which bank
  sync writes as that tag), then a sub-category (`categoryNeeds` key
  `food/Restaurants`), then eating out as a want, then the category. A
  category set to need no longer turns delivery into a need (`lib/needs.ts`).
- **Today asks only about mixed shops.** Target, Amazon, Costco and similar,
  $20 or more, once per shop; the answer is remembered for the shop. The
  phone's old "Filed as Food. Right?" on every bank purchase is gone. A snack
  at a gas station follows the category: a few dollars don't move a plan.
- **One explainer, shown once.** "We sorted N buys for you" in Today the first
  time bank spending exists (ack key `sorted`, shared by both apps), with Got
  it and See all. Not a tour: John asked for the defaults to be explained,
  and one card is what people read.
- **Needs & wants screen.** Phone: Money › Budget › Needs & wants. Website:
  Money › Categories › Needs & wants. Each category is a row, eating out is
  pulled out of Food, tap to move; shops answered in Today are listed. Every
  purchase shows Need or Want; its edit sheet has "Always for this shop".
- **Not added:** a setup quiz per category (every extra setup step loses
  people), splitting one purchase across need and want.
**Next:** the 50/30/20 starter budget builds on these totals.
**Revisit:** if people move many rows on Needs & wants, the defaults are wrong.

### D-107 — October 25: past months sit inside the category bar
**Status:** Active. Founder's call, 2026-10-25 ("Polish budget category bars"
thread): the black budget line was bold while the track and the dotted
Past months box were faint, so the bars looked unbalanced. John picked
option C of three (lighter line, stronger frame, one pill).
- **One pill per row.** Past months is a darker stretch inside the track
  (same height, rounded, no outline), drawn under spent and still due. It
  replaces D-52's shaded box with dotted edges.
- **Budget line fits the bar.** Still black and still at 70% (D-52), but 2px
  wide and 16px tall instead of 2.5px by 20px, so it no longer towers over
  the row. The track is 12px instead of 10px.
- **Not changed:** what the band measures, the over hatching, the ▸ marker.
  Website only; the phone has no per-category bars.

### D-108 — October 26: Today leads Home; safe to spend is shown, not ticked
**Status:** Active. Founder's call, 2026-10-26, after the "v3 Warm · improved"
mocks (fixes 1–8 of the current-look review). Website and phone.
- **Safe to spend is a figure, not a step.** It no longer closes the Today
  list with "Got it"; it sits under the list as a line that opens Money.
  Neither `lib/today-web.ts` nor `mobile/src/lib/today.ts` emits the
  `day:<iso>` item any more.
- **A quiet day counts when opened.** With nothing to answer, opening Home
  (or the phone's Today screen) marks today done, once (`quietDayToMark` on
  both). D-73's "days with nothing new must still be completable" now holds
  without a tap. Days are still counted, never streaked.
- **Home order:** Today first, then the freedom date, the one next move with
  Get set up docked under it, this month, at a glance. Supersedes the order in
  D-89/D-94 (layout stays fixed, no controls). Wide website screens keep the
  same single column, centred at 760px: two equal columns were tried and made
  the cards compete (founder, same day).
- **Get set up** is in the page flow under the next move, folded by default,
  not a floating box or pill (website). On the phone it moves below the next
  move.
- **Phone:** Today is Home's first card; the pinned Today bar shows on the
  other tabs only. Supersedes D-74's "never at the top of Home".
- **Quieter Home chrome (website):** card doors are "Plan ›" / "Money ›"
  text, card names are sentence case, the freedom date shows once on Home
  (not in the phone top bar or the sidebar there), the cash assumption moves
  from a footnote to a hover title, chart labels stay inside the card, the
  bottom-nav labels are 12px, cards ease in (none with reduced motion).
- **Not changed:** what any card computes; Money (its header and add bar are
  next); the phone hero.


### D-109 — October 27: see beyond your balance, open up your life

**Status:** Active working positioning, explicitly approved by the founder;
customer comprehension and conversion impact remain unvalidated.
**Decision:** Headline: “See beyond your balance. Open up your life.” Supporting
sentence: “See your whole financial picture, understand your choices, and build
toward the life you want.” [CONTEXT.md](CONTEXT.md) owns the current wording.
**Previous slogan:** “Personal finance that sets you free.” The prior supporting
copy was “Start with your freedom date in 60 seconds. Then UntilFire gives you a
plan to move it closer.” These remain here as history, not copy to reuse.
**Why:** The founder felt that describing UntilFire only as a freedom date and
one next move undersold the whole product as a calculator. “See beyond your
balance” carries two meanings: understand the whole financial picture and look
into the future. “Open up your life” ties that understanding to the life a user
wants, rather than assuming early retirement is everyone's immediate aim.
**Supersedes:** D-02's headline emphasis and the former slogan in current product
guidance. D-02's free, no-login first value and no mandatory bank/payment barrier
remain active, as do D-03's deterministic guidance and D-73's daily continuity.
**Alternatives considered:** “Your money. Your future. Your terms.” felt repetitive
and basic; “Take control of your money” did not name the actual uncertainty;
“Make sense of your finances” felt mundane; “living plan” sounded like AI copy.
**Scope:** Update maintained product guidance and preserve history. This records
positioning, not a claim that the website, metadata, email or video copy has
changed. Runtime copy alignment is a separate implementation and QA task; no
redesign, bank-first onboarding requirement, new advice capability or deployment
is authorized by this documentation update.
**Source:** Founder positioning discussion and explicit request to record the
replacement and old slogan, 27 October 2026.
**App tagline:** [D-143](#d-143--app-tagline-your-next-move-toward-freedom-8-november-2026)
adds a short tagline for stores, the phone welcome screen and page titles; this
headline stays on the website.
**Trade-off / revisit:** The headline alone is abstract, so keep the supporting
sentence with it. Test comprehension with target users; do not claim this copy
outperforms the old version before evidence exists.


### D-110 — October 27: one shared queue, three Now priorities

**Status:** Active workflow and planning direction, approved for a review PR.
**Decision:** Keep Now (at most three priorities), ordered Next, and Later at the
front of [ROADMAP.md](ROADMAP.md#current-priorities). Keep the goal, date, status,
owner, completion criteria and blocker/next action visible. Preserve the existing
detailed roadmap rather than create a competing task document.
**Why:** John wants a short actionable list without forgetting the longer plan;
all agents need the same recorded priorities across platforms.
**Maintenance:** Read latest main and open PRs before starting; update the queue
in the work's PR. Unmerged work remains In review. Completed, deferred and
rejected items keep evidence/reasons; material direction changes stay here.
**Initial order:** Now: positioning rollout, complete first-use verification,
five-user testing. Next: repeated-friction fixes, return-behavior follow-up,
paid conversion verification before broader acquisition. Reliability/security/
financial-correctness/billing blockers can interrupt with a recorded reason.
**Trade-off:** Repo context is not automatic cross-platform memory; agents must
fetch/read it. A queue item is not permission to contact people, start unrelated
work, merge or deploy, nor cancellation of existing authorized work. Research
originals stay private; only anonymized conclusions enter this public repo.
**Source:** Founder discussion about active tasks, roadmap and remembering future
work, and authorization to open the roadmap refactor PR, 27 October 2026.
**Revisit:** If the queue becomes stale or duplicates the detailed backlog,
simplify its maintenance before adding another tracking system.

### D-111 — October 29: approved Next Horizon rebrand

**Status:** Implemented in draft [PR #323](https://github.com/Johnbulongdon/UntilFire/pull/323); reviewed surfaces pass, not released. Authenticated admin and physical-device checks remain.
**Decision:** Replace the former sun styling with the approved black sunrise/path logo, Inter wordmark, warm yellow #FFE58A and coordinated mint/lilac/blue/pink cards across web, phone, admin, SEO and emails. Black pill actions and one-question pages. Monthly inputs; separate Housing and Investing; own monthly picture before an interactive saving improvement and account save. No final Change my answers link. No invented city savings comparisons.
**Why:** John approved the complete responsive mock and refined yellow logo, then explicitly requested implementation throughout the product and brand exports. This supersedes older v3 Warm visual defaults; financial rules and security decisions remain in force.
**Sources:** `docs/design/design-system.md`, `public/brand/`; branch `codex/next-horizon-rebrand`, origin/main baseline d8ad674a71fddf284a96718ea8be7c3b30c57a2b. Merge/deploy and native store release remain separate.

29 October refinement: John selected lighter category palette B. Apply the shared pastel fills across web and phone while preserving category identities, readable labels and semantic warning/loss colors. The detailed payday C remains a review mock; no implementation selection or release authorized.

### D-112 — October 29: payday C, direct chart inspection

**Status:** Implemented on the rebrand branch, pending release verification; no publication authorized.
**Decision:** John selected payday C and explicitly removed the visible bottom slider. Home shows the future cash line from today to payday at actual date positions. Mouse movement inspects events; horizontal touch dragging, separate bill buttons and keyboard/screen-reader adjustment reach every bill. Details stay above the chart. No +N clustering or hidden bill totals. The card has dedicated Money navigation, so inspecting it does not open another page. Preserve negative amounts and empty states.
**Scope:** Supersedes only D-90's visual history/icon grouping. D-90's cash-only calculation and fallback remain unchanged. Selection uses the shared payday chart presentation helper on website and phone. Lighter category palette B is the separately approved style refinement. No financial data mutation, migration, SDK change or phone release.

### D-113 — October 29: purposeful browser interaction

**Status:** Implemented locally on the rebrand branch; publication pending.
**Decision:** Make the approved style respond to input through a real example-plan control, selected-answer feedback, short directional question/section transitions, disclosure feedback and structural transaction loading. Preserve Home/reveal motion already present. Use 120–300ms feedback, readable stable amounts and reduced-motion cancellation. Do not remount financial editors to replay an animation. Hide decorative onboarding side illustrations on narrow browsers, retain money summaries. Slider undo restores exact original values, including decimal/local-currency amounts. No mascot, perpetual decorative motion or change to projection assumptions.
**Source:** John requested a website/browser interaction and animation audit and implementation after approving category B and payday C. Phone release and production deployment were not requested. This pass does not assert native pacing-control parity or full accessibility compliance.

### D-114 — October 29: simpler, stable browser onboarding

**Status:** Implemented locally on the approved rebrand branch; not released.
**Decision:** Try one improvement shows whole local-currency amounts and moves in whole units. Restoring the rounded original amount retains the exact original stored plan. Keep the improvement step pending a definite removal decision. Hide visible Skip actions without making optional answers mandatory. Show the freedom target only in today's dollars. Show exact reveal values immediately; use a short, reduced-motion-aware year-grid wave. City edits invalidate the previous choice, and changing currency converts already-entered answers rather than relabelling them. Existing sign-in sessions get a direct Continue to Home action; failed or slow callbacks show recovery.
**Source:** John's screenshot and onboarding feedback, 29 October. This supersedes D-113's decimal slider display, while preserving exact underlying financial values. No backend migration or publication.

### D-115 — October 29: marked bills calendar B

**Status:** Implemented locally on the approved rebrand branch; not released.
**Decision:** Replace the Transactions calendar heatmap and Calendar page's cash-level date cells with the selected B marked calendar. Use Sunday-first date alignment, pastel category labels, yellow incoming-payment marks, and selected-day details below the month. Every same-day payment stays individually present. Narrow date cells use compact display-currency amounts; exact values remain in accessible labels and details. Keep line/bars as alternatives.
**Scope:** Presentation only. Preserve actual-versus-expected status, recurrence/FX sources, cash forecast, emergency reserve and contribution/mark-done/add-payment actions. No migrations, stored data edits or native phone release. Supersedes the visual cash-level colouring in D-63, not its financial meanings.

29 October D-115 clarification: calendar markers are scheduled bills and payday only. Bank transactions remain in Transactions. Original scheduled occurrences stay on their dates after the day passes; a calendar must not use cash-forecast overdue catch-up dates. Completed one-offs remain visible on their scheduled dates. Selected-day labels distinguish paid, overdue and expected entries. The existing cash forecast still reserves overdue unpaid expenses.

John authorized the website deployment of PR #323 and its accumulated approved fixes on 29 October. Native store submission is not part of this release.

### D-116 — October 29: a 50/30/20 starting budget, offered, never forced

**Status:** Built for the website (branch `claude/project-thread-v7mf9g`); not merged. The phone follows later (ChatGPT owns phone work for now).
**Decision:** While no category has a budget (the onboarding estimate under "other" doesn't count, as in setup step 5), Money › Budget offers 50% needs, 30% wants, 20% saving of monthly take-home pay. It never asks anyone to spend more: each category starts at what they usually spend (the last three full months), and only wants that aren't bills are trimmed, all by the same share, until wants fit. Needs are never cut; when they pass 50% the extra comes out of wants and saving keeps 20%. Someone who already saves more keeps their rate. Bills from Calendar stay as they are. Need or want is the per-purchase rule of D-106, so Food's groceries stay whole while its eating out can be trimmed. With no full month of spending, only the three totals show, as a guide.
**Saving:** Nothing is saved until "Use this"; until then setup step 5 isn't ticked and the freedom date doesn't move. "Use this" saves the limits like any budget and clears the "other" estimate so nothing is counted twice. "Set my own" opens the existing guided setup.
**Source:** John, "Default 50/30/20 starter budget" thread: a competitor forces 50/30/20; here it is a default ("it's not supposed to tell the user to spend more... this is like the limit"). Mock approved 29 October ("build"). Rule: `lib/starter-budget.ts`, checks in `npm run test:money-rules`.

### D-117 — October 29: no logo screen on the website

**Status:** Built on the website audit branch; not merged.
**Decision:** The first-visit logo splash (PR #56, `LoadingSplash`) is removed from the website. It covered every visitor's first page for about 1.4 seconds, including pages reached from search, and broke the D-113 motion rule (120–300ms, reacting to input only). The logo stays in the header. The phone app's native launch screen is unchanged.
**Source:** John, "Audit the live web app" thread, decision card: "Remove it from the website". Audit: project files `untilfire/web-audit-2026-10-29/`.

### D-118 — October 30: connected landing and quiet review rail

**Status:** Approved by John; implementation verified locally, merge authorized. GitHub PR status records publication.
**Decision:** Use the selected centered landing with one connected product example, an independent saving scenario, a full mint free-plan invitation, compact directory badges and a grouped navigation footer. Remove the obsolete article/FAQ appendage and its FAQ schema. Keep the hero focused on the existing no-login freedom-date action, with free/no-account/optional-bank reassurance. Do not restore Home/Money/Plan selectors that only replace isolated preview tiles.
**Reviews:** Follow the approved multi-card image: several pastel portrait-led cards visible together, continuously moving right-to-left. This explicit request permits review-content motion beyond D-113's default. Remove visible arrows, playback buttons and dots; preserve hover/focus pause, tap/click toggling, swipe/drag and keyboard pause/browsing, and stop automatic motion for reduced-motion users. Membership labels require an approved date. Never fabricate public reviews or counts: the approved story array is empty pending genuine quotes/attribution; fictional people, sample quotes and generated portraits appear only in a clearly labeled, explicit localhost preview.
**Scope:** Public website landing and opt-in shared header behavior. No financial engine, onboarding questions, native app, database or billing change. Keep founder content and the proposed savings-result redesign excluded (selected conversion options 1/2/3; skipped 4/5).
**Source:** John selected original option 2 and subsequent closing/footer/review mocks in this conversation, then requested removal of visible review controls and dots and said to build and merge. See design-qa.md and docs/design/design-system.md.

### D-119 — October 30: landing clarity refinements

**Status:** Approved for implementation; review pending.
**Decision:** Preserve the current headline, tagline and supporting sentence exactly. Tighten phone spacing and simplify reassurance presentation; make the savings slider discoverable and animate its result with reduced-motion support. Show Free versus Pro bank-connection allowances visually using the existing pricing contract (one versus unlimited), with compact price/trial terms. Improve small labels and calendar/reset touch targets. Make directory badges a quiet grayscale footer treatment, preserving all backlink destinations, image URLs and verification attributes. No new testimonial claims, financial logic, native release or public deployment is authorized by this refinement request.

### D-120 — October 30: global city planning and restrained landing motion

**Status:** Approved by John for implementation, merge and shipment.
**Decision:** Add the approved interactive globe between landing benefits and testimonials. Keep the exact Freedom, wherever life takes you headline, city/living-cost focus, and one Explore cities action. No currency marketing pills or banking claims. New York, Lisbon and Chiang Mai are example selections; annual USD estimates come from the existing CITIES dataset. Dragging, keyboard rotation and city buttons are supported; choosing an already-selected city recenters it. Load map code only as the section approaches the viewport.
**Motion:** Carry the approved local motion study into the landing: restrained decorative entrance, cursor response and scroll parallax, with steady content. This explicit approval extends D-113 for the decorative entrance and globe city-turn transitions. Respect reduced motion, stop decorative frame work when the document is hidden, and remove event listeners/observers on unmount. No mock controls ship.
**Scope:** Include the reviewed PR #332 refinements, seven bank icons plus Plus and fixed bill-date columns. Hero copy stays unchanged. Public testimonials still require genuine permitted content. No financial assumptions, user data, native release or worldwide-bank-coverage claim changes.

### D-121 — Landing globe rotates automatically (30 October 2026)
John requested automatic rotation after reviewing the shipped globe. Use a gentle five degrees per second, hold selected cities for five seconds, pause during canvas focus/drag, and respect reduced motion. Provide pause/resume; stop frames off-screen and in hidden tabs. Website presentation only.

### D-122 — Finish web style consistency (31 October 2026)
John requested all web pages match the approved Next Horizon style. Extend the existing shared palette, logo and card/control system to remaining legacy Explore, referral, portfolio, export/report, admin and utility screens. Printed/social exports retain a fixed light palette; interactive pages use theme tokens. Preserve income/loss/warning meanings, all projections, data, imports, routes and authorization checks. This task is web presentation; native release is separate.

Header clarification: Log in is a visible secondary pill beside Get started on public pages, including narrow layouts. Signed-in visitors retain Dashboard.

### D-123 — Refine the actual Until payday card (31 October 2026)
Historical visual direction, superseded by D-124 after further mock review.
John requested a better-looking Until payday screen and explicitly chose the actual app. Use mint, white forecast panel, yellow payday marker/date pill, strong final balance and aligned bill rows. Preserve D-90 amounts, actual date spacing, individual same-day selection, above-line readout, keyboard/Previous/Next controls, shortfall label/zero reference and the separate Money calendar. No financial data or native release changes.

### D-124 — Until payday answers what remains after normal costs (31 October 2026)
**Status:** Active. John approved the simplified mint mock and authorized build and shipping. Supersedes D-90's bills-only Home meaning and D-112/D-123's chart presentation; Money's calendar and budget limit are unchanged.
**Decision:** Home shows spending cash less unpaid bills/card obligations and estimated everyday costs through the next repeating payday. Use the shared non-bill historical daily median when available (three complete spending months), otherwise the saved monthly category budget with repeating bills removed per category, spread across actual calendar days. Missing history and budget is unknown, never a zero-cost estimate. History covers normal spending, not just Needs. No automatic savings or investment reservation; emergency savings remain outside spending cash under existing account-role rules.
**UI:** One amount, compact breakdown, three upcoming payments and a separate Money destination. No chart or purchase calculator. Everyday estimate can be adjusted; optional cushion starts at zero and stays collapsed. Adjustments are explicitly visit-only, reset on account/day/payday changes and never overwrite budgets. Today on Home uses the same adjusted remainder per day. Phone uses the same shared forecast helper and layout meaning. Money's existing budget-limit views are separate and unchanged.
**Trade-offs:** Forecasts are estimates, not purchase guarantees; no invented city/category values or automatic savings target. Detailed category estimate chips from the mock are omitted until a trustworthy per-category forecast exists. No financial database writes or migration required. Physical-device checks and phone release eligibility are separate release evidence.

### D-125 — Product-led mobile welcome, experiment deferred (31 October 2026)
**Status:** Approved for implementation; release pending.
**Decision:** John chose the original third welcome mock: Make room for more life,
with yellow freedom-date and mint Until payday example panels, the approved logo,
and equally wide Get started / I already have an account actions. Replace the large
logo tile without changing first-use questions, sign-in recovery, or account data.
Keep example figures visibly illustrative and accessible, retain short copy, and
respect reduced motion and larger text. See docs/design/mobile-welcome/README.md.
**Deferred:** A/B testing this design against the later pastel landscape. Low volume
and uncertainty about meaningful welcome-screen impact mean no experiment or flags
are installed now. Revisit activation to first reveal, sign-in reliability and an
adequate sample before claiming a winner. No conversion improvement is assumed.

### D-126 — More colour on native Money, Plan and Profile (31 October 2026)
**Status:** Approved for implementation; release pending.
**Decision:** John agreed that the phone app should carry more of the approved lighter Next Horizon colours. Use multiple pastel tool tiles and settings icon wells with fixed dark ink, keep black primary actions and financial status meanings. Remove the changed tiles' heavy edges and repair hard-coded black icons/step labels on dark Plan screens. Keep existing navigation, inputs and money logic. Verification and scope: docs/design/mobile-pastels/README.md. Original-third welcome and Android runtime release work remain separate.

31 October follow-up to D-125/D-126: John authorized the remaining category/chart/Today refinements and shipping the mobile update. Reconcile the already-published 0.2.1 native configuration, preserving the production fingerprint gate and runtime checks; no SDK58 upgrade or account-safety migration is part of this release.

### D-127 — Simpler bank-file import (31 October 2026)
**Status:** Approved by John (mock in "Simplify bank transaction import" thread, "build it"); website only, in review.
**Decision:** The website import is one idea per screen: pick a file, a "Looks good?" check (count, date range, three sample rows, one Yes / No, swap sign question, duplicate note, one Add button), then progress and a Done screen with expenses and income. Currency is an optional flag button (John: most people never need to change it); column mapping is an optional "Fix them" screen. Duplicates are shown as pairs, file versus already saved, with differences marked so people can judge, and a Keep both switch per pair. The old "month if accepted" projection is dropped; Done shows the totals instead. Parsing, currency inference, duplicate matching and saved fields are unchanged. The phone app (CSV only, already shorter) can follow the same screens later.
**Source:** John, "the current import bank transaction is too complicated"; mocks in project files `untilfire/import-simple-2026-10-31/`.

### D-128 — Phone entry protection and Activity continuity (31 October 2026)
**Status:** Approved for implementation; review and release pending.
**Decision:** John approved QOL items 1–3: protect unfinished transactions/bills on navigation, add accessible numeric-entry Next/Done with reachable Save, and remember Activity filters/position on return. Keep UI state visit-only and account-scoped; explicit category/month links win. Busy writes cannot be dismissed; failures keep edits, successful writes exit without discard confirmation. No offline write queue or draft persistence is introduced. See docs/design/mobile-entry-qol/README.md for verification and device limits.

### D-129 — Until payday's everyday estimate uses the last 30 days (31 October 2026)
**Status:** Approved by John, PR #353.
**Decision:** The everyday spending on Home's Until payday card (web and phone, lib/payday-spending `recentRate`) comes from the last 30 days, not the middle of the last six months. Bills, the Travel category and any single payment over 15% of those 30 days are left out, because a trip or a vet bill can't be predicted. With under 30 days of history or under 10 payments in the window, the six-month rate (D-31) stands in, then the budget.
**Why:** John's six-month middle was $28/day while September and October ran about $12/day, so the card said −$164 when the next two weeks would really cost about $170. The six-month rule was slow to see a real cut-back, and trips and vet bills pushed it up.

### D-130 — Transactions leaves unanswered card payments and copies out of its totals (31 October 2026)
**Status:** Approved by John ("fix all in suggested order", Transactions audit thread), website Transactions page.
**Decision:** A row flagged "Card payment" or "Possible duplicate" (including card copies of Alipay/WeChat buys) stays in the list, faded, with a "Not counted yet" tag, and is left out of every total on the Transactions page (chart, categories, Saved, list and day totals) until the person answers. "No, it's spending" or "Keep both" counts it again; "Unusually large" and "Upcoming bill?" rows always count. Income rows that read as a refund (退款, refund, reversal) are not counted as Income. Yuan bought on a dollar card count at the card's learned rate once five card copies teach it. Before a rate is learned, a card copy matches within 10% (was 5%).
**Why:** The October audit found a $412 card bill payment made Other the largest category, and three of four card copies were not flagged at all, so the page's spending was about 75% too high in the test month. The purchases on the card already count; counting the payment or the copy doubles them.
**Gap:** Home, Budget and the phone app still count flagged rows and refund income until they adopt `pendingUncounted` / `looksLikeRefund` from lib/transaction-flags.

### D-131 — Creator links stay with Creator; account browsing keeps its parent (1 November 2026)
**Status:** Approved by John (navigation audit followed by "fix"); implementation in review.
**Decision:** Own provider-link add/edit/review lives under Creator programme (`/invite/provider-links` on web, Profile → Creator programme on phone). Ordinary members retain sharing without accepting paid creator terms. Money → Accounts & tools is for discovering/using providers and does not start a saved Plan task. Plan → Contributions can open an account picker inside its own setup route; the picker retains selections and returns to setup. Back labels name their actual destinations. Legacy provider-link URLs forward to the owned editor.
**Why:** The previous creator shortcut crossed into Money, where Back returned to provider discovery. Discovery then crossed into Plan, repeated the existing-account decision, and opening a provider silently created a Plan task. John asked for a continuous, understandable journey.
**Scope:** Navigation and explicit setup intent; no referral beneficiary, approval, commission or financial calculation changes.

### D-132 — Contributions shows one savings decision (1 November 2026)
**Status:** Approved by John: option 2, then combine emergency minimum/top-up and build/merge.
**Decision:** Contributions leads with the next planned amount/date and destination split. Emergency floor and target remain separate priority stages in the engine but appear as one Emergency savings destination. Cash shortfalls, stale balances and incomplete forecast inputs appear before the amount; a plan estimate is not an unconditional safety guarantee. Calculation, contribution settings and investment allocation are expandable. Annual savings and retirement-account controls move out of the default view into existing settings. An account-setup action is contextual to saving or investing; creator links remain in Creator programme.
**Why:** The page mixed income/account setup, cash-flow detail, savings priorities and portfolio editing. Users should understand how much goes where without learning the internal emergency stages or repeating their Money setup.
**Scope:** Presentation and consistent effective-rate labels, not new financial priorities, formulae, transfers or provider activations. Saved overrides remain editable and marked. This supersedes D-42's default full portfolio/numbered-stage presentation for Contributions; D-34's shared model and D-131's navigation remain active. Phone uses the same destination grouping and warning policy; installed-phone production promotion is a separate release.

### D-133 — A payment can become a bill, and Month view edits bills (1 November 2026)
**Status:** Approved by John ("ok go"), website and phone.
**Decision:** A saved spend offers "Make it a bill" inside its details, above Delete, never on the row: few payments are bills, and the row's bin keeps delete at one tap. It makes a monthly bill on the day of the month it was paid, the first such date from today, with its amount, category and bank name (`match_merchant`) so the next payment ticks it paid. A payment that already is a bill (named like one, or linked to its bank name) shows "Already a bill" instead. One that looks like an unlinked bill of the same kind within 10% (rent paid through "BILT PAYMENT") asks "Is this your Rent bill?" first; yes links that bill and moves it to the paid day, so nothing counts twice. Calendar's Month view day panel opens a bill's Edit form when its line is tapped; before, Edit only existed in List view.
**Why:** John wanted his Bilt rent payment on the 1st and could not find Edit in Month view. Bills were only taught their bank name from the bill side (Link payment), not where people see the payment.
**Scope:** The phone's paid check (`mobile/src/lib/bills.ts` `unpaid`) now also accepts a payment under the linked bank name, as the website already did through `match_merchant`. No migration. Detection of repeat payments (Calendar suggestions) is unchanged.

### D-134 — Categories folds into Budget, grouped as Needs and Wants (1 November 2026)
**Status:** Approved by John ("ok build and ship"), website. Supersedes the separate Categories page of D-55 and D-106.
**Decision:** Money's Categories page is removed from the sidebar and pills. Budget is the one page for categories: after the headline and Needs attention, a ring shows the month's take-home pay as Needs (bills the darker part), Wants and Not spent yet, with 50/30/20 as words and a small bar beside each slice, not marks on the ring (John found two tick marks confusing). Without income the ring shows the spending split only. Below it, every category sits folded in one of two groups, Needs and Wants, by its need/want setting (`lib/needs.ts`); a bill stays in its category's group. Opening a category's budget also offers Need / Want. "Edit categories" on Budget opens the old category editor (names, icons, sub-categories, custom categories, rules, Needs & wants, By project / event) inside Budget; Home's Needs & wants link opens it there.
**Why:** both pages listed every category with this month's spend, and the phone already had one Budget screen. A pie with many slices is unreadable; three slices are not. John asked for the groups and the ring, and that they follow 50/30/20.
**Scope:** website only; the phone's Budget has no ring or groups yet (display, no money-logic change). The Journeys map replaces the Categories step with "Edit categories". The editor keeps its older styling for now.

### D-136 — Home shows how much of the bills dividends pay (5 November 2026)
**Status:** Approved by John ("build and merge"), website.
**Decision:** Home's bottom row (Net worth, Safety pot, Savings rate) gets a fourth tile, Dividends: "18% of your bills paid", a bar, and "$380 a month · bills $2,140". Dividends are income rows the bank labelled as dividends (Plaid `INCOME_DIVIDENDS`, sub-category "Dividends") or investment income named "dividend", over the last 12 months, divided by the months of history (at least 3). Bills are the repeating Calendar bills at their monthly cost. The tile only appears when there is at least one dividend and one repeating bill; it opens Money → Income. Logic in `lib/dividend-cover.ts`, checked by `npm run test:dividend-cover`.
**Why:** John wants UntilFire to serve dividend FIRE without a separate dividend page or choices for the user. Real payouts beat an entered yield (prefer actual data), and "share of bills paid" is the progress dividend investors track.
**Scope:** display only; the freedom date, target and withdrawal rate are unchanged (D-94's fixed layout holds: no reorder or hide controls). The phone does not show it yet; its first place would be Income, since phone Home is full. Interest and pensions are not counted as dividends.

### D-137 — Safe to spend today leads with the budget, payday cash beside it (5 November 2026)
**Status:** Approved by John ("use 33 as the bold one, 212 as the small words"), website. Amends D-90's Safe to spend today line.
**Decision:** On the Today strip, the bold figure is the day-to-day budget left over the days left in the month, capped by Until payday over the days to payday so it never promises cash that isn't there. When the payday figure is higher, a small grey line under it reads "Up to $212 if you use money meant for saving". Without a budget, the bold figure is the payday one (D-90 as before). Logic in `safeToSpendToday` (`lib/payday-spending.ts`), checked by `npm run test:payday-spending`.
**Why:** with a bank linked, a sample user saw $211 safe today on Home and "about $33 a day" on Budget, with nothing saying why. The $211 is cash left after bills and normal spending, which is the money Contributions plans to save. John wants the budget figure to lead, and the spare cash shown honestly, without making people who can't save 20% yet feel guilty.
**Scope:** website Today strip only. The Until payday card and Transactions "Free to spend" are unchanged. D-90's worry (one big spend keeps the figure low all month) is accepted for the bold line; the small line still shows the cash. Phone not changed.

### D-138 — Actual income for months, typed income for the plan; net worth saved daily (5 November 2026)
**Status:** Approved by John ("for monthly performance use the actual income, for fire planning use the manual number"; "add a simple line showing net worth"; What if "ask them to fill in transactions, never generic advice"), website.
**Decision:** Income shows income transactions this month and last beside the usual take-home. The freedom date and every projection keep the typed take-home (`user_budget.income`). Net worth (everything you have plus a home, less every debt, as the Net Worth page shows it, `fullNetWorth`) is saved once a day in a new nullable `net_worth_snapshots.net_worth` column, only after the plan and the banks have loaded, and Net Worth draws it as a plain line (last value per day). What if lists missing income and fewer than three months of transactions with a button for each, above any changes.
**Why:** pay goes up and down month to month, and a single odd month should not move a freedom date. The old snapshot rows hold only invested money (`portfolio_value`, for the freedom curve), so they could not draw net worth; the snapshot read also returned the oldest 120 rows and now returns the latest.
**Scope:** website. Phone snapshots don't set `net_worth` yet, and the line ignores rows without it. Needs the migration `20261105170000_net_worth_snapshot_value.sql`; without it nothing is written and the line says it starts today.

### D-139 — Debts counts only debt you carry; usual saving beside this month's (5 November 2026)
**Status:** Approved by John ("number two is right, number three is also right, do number four"), website.
**Decision:** Debts' headline is "Debt you carry": loans, mortgages and any card with a rate entered on Contributions. A card without a rate is treated as paid in full each month and left out of the headline and the debt-free year; its row says so. The debt-free year is the latest payoff year, shown only when every carried debt has a monthly payment. Net worth still subtracts every card balance. Transactions shows the plan's usual monthly saving (`planFacts.monthlySavings`, the figure behind Freedom Date, Explore and Home's saving rate) as "Usual month" under "Left over this month" (John: too many numbers, so the income figure and the percentage left that line). Contributions explains a safety-pot top-up as spare cash now, not a monthly amount.
**Why:** a sample user saw five different saving numbers; tracing them found two real ones (usual month $2,991 = 46%, this month $2,677), a mid-month "not spent yet" already relabelled (D-137), and a one-time safety-pot top-up. A $640 card paid every month read as debt.
**Scope:** website. Phone unchanged.

### D-140 — Five pages lead with the person's own numbers (5 November 2026)
**Status:** Approved by John ("build all and merge", after mocks of each page), website.
**Decision:** Income shows an extra-payday card when this month has one more payday than a usual month (biweekly 3, weekly 5; `lib/pay-months.ts`). What if leads with "Changes that help you most": 20% less on wants (12-month average of want spending, shown from $50 a month), saving the extra paydays (2 a year biweekly, 4 weekly), and the lease tries; each is run alone against the plan, sorted most helpful first, and ones that move the date under 0.05 years are hidden. Insights opens on the last finished month against the median of the months before it, the two categories that moved most (at least $20), the freedom-date effect if the biggest rise stayed (spending set to plan spending plus the difference, as What if's move does), and up to six months of income less spending; the averages, income-vs-expenses chart, category list and month table were removed as Budget repeats, and the month picker stays behind "Look at any month". Explore in the app opens on the home city's freedom year and the three soonest cities with their own page, one a country, with "Try" setting the plan's retirement city; the full explorer is behind "See all". Accounts & tools opens on checks from linked accounts: cash in accounts under 1% APY (or current accounts with no rate) above one month of spending, at an illustrative 4%; cards carried only with a rate on Contributions; retirement balances. The catalog is behind "See all", with the referral disclosure always shown. Category-level only: no named provider is recommended.
**Why:** the 5 November page ratings found these pages low use because they showed generic lists or repeated other pages. John: never generic advice; use the person's data or ask for it.
**Scope:** website. Phone unchanged.

### D-141 — Dark-mode Home panels are charcoal, not green (6 November 2026)
**Status:** Approved by John ("C is better not A", after mocks of lighter greens A/B and charcoal C).
**Decision:** In dark mode, Home's Today card and the Until payday hero use `--uf-card` with a `--uf-border` line instead of dark mint, with a small 22px colour chip before the title (mint for Today, yellow for Until payday; web `.uf-home-panel` / `.uf-title-chip`). Phone Home panels (`panel()`) and phone Until payday use the charcoal card and border, without chips. Light mode keeps mint #E3F7EF. The dark `--uf-mint` token stays #213F35 for other mint surfaces. Until payday's hard-coded dark #243B33 is removed.
**Why:** John found the dark green too heavy and "not as good looking compared to the black and yellow combo". The green was the most saturated dark accent and competed with the yellow freedom card; charcoal leaves yellow as the one big colour. Lighter greens (A #2B4A40, B #355349) were mocked and dropped. Mocks: project files `untilfire/home-green-2026-11-06/`.
**Scope:** website and phone (JS only, reaches phones on "ship").

### D-143 — App tagline: "Your next move toward freedom." (8 November 2026)
**Status:** Approved by John ("think which one should show as in the app tagline, it needs to be the strongest", then "yes" to this line).
**Decision:** The app tagline is "Your next move toward freedom." It is the App Store subtitle (exactly 30 characters), the start of the Google Play short description, the line under the phone welcome headline, and the page title in browser tabs and link previews (`app/layout.tsx`). The website headline and supporting sentence stay as D-109; the web app manifest description and the share image keep the D-109 headline.
**Why:** John wants UntilFire to be the organized, always-on place to start your financial freedom, for people who don't know what to ask. A chat assistant can describe your situation once, but you must know the questions; UntilFire tells you the next step from your own data. "Next move" names that, "freedom" keeps the goal, and it does not lead with the freedom date, which John called only one part of the tool.
**Replaces:** App Store subtitle "Budget daily. Retire sooner."; phone welcome line "Your money today. Your freedom ahead."; page title "See Beyond Your Balance. Open Up Your Life."
**Trade-off / revisit:** The page title loses the D-109 words in search results; watch Search Console click-through for the home page over the next month. Not yet tested with users (N3).

### D-144 — Onboarding ends with "Your first step" (8 November 2026)
**Status:** Approved by John ("yeah that looks good actually", "A is better", "build it").
**Decision:** The website onboarding result pages gain one page between Your monthly picture and Savings pace: "Your first step", on a lilac card in the same layout as the other result pages. It shows six blocks, one per month of bills (6 months = the safety pot), and You have / 6 months of bills. The title comes only from the calculator answers (`lib/first-step.ts`): spending at or above income → "Close your $X monthly gap"; under 6 months saved → "Fill your safety pot" with the month it is full at today's saving; otherwise → "Invest $X every month". The Try one improvement button moves from Your monthly picture to this page. Analytics step `first_step`, index 9.
**Why:** Positioning (D-143): UntilFire is the place to start for people who don't know what to ask, so the result should end in one clear step from their own numbers, not only a date.
**Rejected:** a separate page with a "Your path" card and a new Save my path button (John: "it should follow the current onboarding"); a plain bar, a filling jar, and month dots (blocks picked). Landing page sub-line change dropped by John.
**Update (8 November 2026, John):** "remove this step, we already give them a step 1": the Try one improvement page (D-97, savings pace) is removed from the website onboarding; Your first step's button is now "Save my plan →". John also asked for full-screen, Duolingo-like pages with far fewer words, each its own colour (yellow only for the freedom date; mint life in years, pink freedom number, blue step 1, lilac invest), a ✕ and progress at the top, and a full-width button at the bottom on phones. Your monthly picture is merged into the step: when the safety pot is not full, step 1 is the page; when it is full, the monthly page shows "Safety pot full" and the next page is "Invest $X a month". The monthly bar is ink only (no extra mint segment). Mock: first-step-2026-11-08/v9. Motion (John: "element level animation", 8 November 2026): after each tap the page builds in order, 0.1s apart. The big number's digits roll up, the freedom curve draws, the ring fills, life-in-years dots ripple, and the safety-pot blocks fill one by one. Each element still moves in 0.3s, but the whole page takes about 1s, which is longer than D-113's 300ms. Reduced motion turns it all off. Then John asked for "the full screen for the whole onboarding + animations": the 10 questions use the same layout. Each is full screen with no card and no logo bar, and the colour rotates mint, blue, lilac, pink (yellow stays the freedom date's). The back arrow and progress bar sit on top, the button is full width at the bottom on phones, and each part arrives in turn. The "Your monthly picture" side card now shows on desktop only, while the money questions are open.
**Trade-off / revisit:** the calculator's saved amount mixes cash and retirement accounts, so the pot can look fuller than the cash really is; the app's account data corrects it after sign-up. People whose spending reaches income usually get the "not reached" page instead, so the gap version is rarely seen. Only 3 people saw savings pace in 60 days, so little is lost. Phone onboarding not matched yet.

### D-145 — Android home-screen widget: Safe to spend + Today (8 November 2026)
**Status:** Approved by John (picked from a brainstorm of phone pain points; "one widget, two sizes"; mock approved with "build ship it I like it").
**Decision:** One Android widget, "UntilFire", in two sizes. Small: Safe to spend today (the Home figure, `safeToSpendToday`), with "$X until payday" (D-90 cash rule) under it, or "Payday in N days" when nothing is safe today. Medium (250dp and wider) adds Today's first two items: a category guess has a ✓ that files the payment as suggested without opening the app; every other item opens Today. When the list is clear it shows "✓ All done" and the days checked this month (counted, never a streak, D-73). The app writes a snapshot after each account load (`mobile/src/widget/snapshot.ts`); the widget never computes money itself. Built with `react-native-android-widget` (config plugin, needs a store build). iPhone waits for the iOS app.
**Why:** Retention is the top gap (3 of 31 users weekly). A daily-changing number people glance at, plus Today without opening the app, gives a reason to come back that spending Q&A in a chat assistant does not.
**Rules:** never a made-up or stale number: no snapshot says "See what's safe to spend / Add your bank", and a snapshot from an earlier day says "Tap to update today". When App lock is on, amounts and rows are hidden ("••••", "N things to check"). Need-or-want questions are not one-tap.
**Trade-off / revisit:** the number only refreshes when the app loads data, so a widget left alone for days shows "Tap to update" rather than live numbers; a background refresh can come later. No separate "Hide amounts" switch yet; it follows App lock. Add Until payday or Next bill as their own widgets only if people ask.

### D-146 — Safe to spend is what you can spend, not the extra over a usual day (9 November 2026)
**Status:** Approved by John (decision card: "What I can spend ($40)").
**Decision:** The cash figure behind Safe to spend today is cash in spending accounts − bills before payday − card balances, over the days to payday (D-90). Usual everyday spending is no longer taken off first. D-137's shape stays: bold = day-to-day budget left per day when lower, with "Up to $X if you use money meant for saving" for the cash figure. Website, phone Home and the widget now share one function (`lib/payday-spending.ts` `safeToSpendToday`). The Until payday card keeps its own "Estimated left to spend" (after usual spending), which is a different question.
**Why:** John's widget showed "Safe to spend $4". Since the 31 October Until payday change, the cash figure subtracted the expected everyday spending, so Safe to spend meant "$4 more than usual" while reading as "only $4 today". The phone also skipped D-137's budget step, so the phone and the website could differ.
**Trade-off / revisit:** someone with no budget and little spare cash now sees a bigger daily number (what's there, not what's spare); the Until payday card still warns when usual spending won't fit.

### D-147 — A linked bank payment is the bill; a card in credit is not owed (12 November 2026)
**Status:** Bug fixes inside approved rules (D-86, D-90, D-133), from John's "Work on money math". No rule changed.
**Decision:** (1) `matchesBill` (lib/bill-categories) also accepts a payment under the bank name linked to a bill (`merchant` on the website, `match_merchant` on the phone), within 15% of the amount, in any category. (2) Until payday on the website counts a card balance as owed only when it is above zero (`Math.max(0, …)`), the phone's rule.
**Why:** A parity run of 17 sample accounts through the website and phone rules found: rent paid as "BILT PAYMENT" and linked to the Rent bill (D-133) was still counted as day-to-day spending, so "left" fell by a whole rent and Safe to spend today read $0 with $3,000 in checking, on the website, phone and widget alike. A card the bank owed $50 on was taken off as $50 owed on the website only.
**Was open, now D-148:** the website and the phone decided "is this bill already paid?" with two different rules (website `paidByName`/`presumePaid`, phone `unpaid`). They disagree when a bill is paid early, when last period was paid late in the same month, and for weekly bills. One shared rule is the proposed next step. The freedom-date engine is line-for-line the same on both; its inputs have not been compared yet.

### D-148 — One rule for "is this bill already paid?" on the website and the phone (12 November 2026)
**Status:** Approved by John (decision card: "Yes, one shared rule").
**Decision:** `paysBill` in `lib/spend-forecast.ts` is the one test: a spending payment named like the bill (or under its linked bank name), within 15% of the amount, dated from a few days before the due date to today. "A few days" is 10 for monthly and longer bills and one-offs, 5 for every-two-weeks, 2 for weekly (the same lead `paymentFor` uses). The website's `paidByName` and the phone's `unpaid` both call it. One payment pays one due date.
**Why:** The two platforms could show a different Until payday and Safe to spend by the size of one bill. The phone took any matching payment in the due date's calendar month, so a late payment for last period, or last week's weekly bill, also "paid" the next one and cash read $40 to $200 too high in the sample accounts. The website only looked once a bill was overdue, so a bill paid a few days early stayed owed.
**Trade-off / revisit:** a bill paid more than 10 days before its due date (rent on the 2nd for a bill dated the 31st) now stays owed on the phone until it is linked to its bank name or ticked paid; "Is this your Rent bill?" (D-133) covers that. Still different: the phone looks 62 days ahead for the next payday, the website a year (quarterly pay).

### D-149 — Home leads with free days: the share already there, as days of a year (12 November 2026)
**Status:** Approved by John (mock in project files `untilfire/bold-ideas-2026-11-12/`, "this is good to build", then "go").
**Decision:** Home's freedom card opens with "Your money already pays for 18 days of every year", one dot per day of a year, a pill for the next whole day ("Next free day: about Dec 22") and the pace on the current path ("You add 13 hours every month"). The freedom date stays in the same card, one line lower, above the curve. Free days are `freeDays` in `lib/freedom-progress.ts`: the pot that counts ÷ the FIRE target × 365, whole days only, never 365 before the target is reached; under one day it shows hours. The next day's date is read off the same yearly projection as the freedom date (straight line inside a year, so it says "about"); with no rising path it shows the amount to go. The last day takes the freedom date's own label ("All 365 days: Oct 2053"). Wording: the first labels, "Day 19 · about Dec 22" and "+13 hours a month", were not understood by John on first read, so both are full plain phrases. Website and phone call the same function.
**Why:** "1% there, 2044" is honest but too far away to feel, and most users start near 1%. The same share in days gives a next win weeks away, in a unit people already own (a day of their year). It follows D-109 and John's 8 November direction not to lead with the date alone. It is not a new number: it is "% there" × 365, so it cannot disagree with the freedom date.
**Replaces:** the "$6.6k today · 1% there" pill on the website and the "% there" bar with quarter marks on the phone (D-105 "How far you've come"). The quarter marks stay on the website curve. `freedomProgress` is kept for those marks' maths and the phone freedom report.
**Guardrail:** free days and hours are only ever shown for money kept or added, never as the "cost" of a purchase (no guilt, D-73).
**Trade-off / revisit:** today's pot in money is no longer on the card (it is on the curve's hover and in Net worth). The phone's freedom report still says "% there". Not built from the same mock: free hours on a single saving, a monthly total, and a share card.
**Update (13 November 2026, John):** "Can you rearrange the dots in a better manner, like 7 per row to represent each week?" The dots are now twelve small months, each seven dots a row, with the month's name above (`FREE_DAY_MONTHS` in `lib/freedom-progress.ts`): a row reads as a week and the filled part reads like a calendar ("January, then some of February"). Twelve months across on wide screens, six on phones and on the month story's last page (John picked the compact layout over four larger months a row, "Do C compact"). A plain 365-day year filled from January: the dots are a share of a year, not dates. Looked at and not chosen: one long block seven wide (53 rows, too tall) and one column per week (dots too small on a phone). Same count, same wording; only the arrangement changed, on Home and the story, website and phone.

### D-150 — Payday plan: when pay lands, Today gives the cash a job until the next payday (12 November 2026)
**Status:** Approved by John (mock in project files `untilfire/bold-ideas-2026-11-12/`, "good to build", "go"; free for everyone chosen on a decision card, 12 November).
**Decision:** When pay lands, Today shows one item on the website and the phone: "Your pay is in: $2,400", a bar and a row for each part of the plan until the next payday, and "Looks right". The parts are built by `paydayPlan` in `lib/payday-plan.ts` and always add up to the cash in the spending accounts: Bills (and card balances not listed as a bill), Day-to-day, the contribution ladder's steps in its order, and "Extra cushion" for whatever is left, which stays in the account. When the saved or invested part is at least a minute of a year, a yellow line says what it adds ("This plan pays for 5 more hours of every year."). "Change the plan" opens Contributions; the item waits until it is answered.
**No new number:** Bills and cards are Until payday's (D-90). Day-to-day is Safe to spend today times the days to the next payday (D-137, D-146), so the plan and Home say the same amount a day. The steps are the ladder's own amounts (`ladderViewFromPlan`), capped by what bills and day-to-day leave, so the plan never moves money those two need; a contribution already marked as made this cycle offers no steps. Without a budget, Safe to spend today is all the cash after bills, so the plan shows bills and day-to-day only: the app cannot yet say what is spare.
**When it shows:** `payLanded`: with a bank linked, real income in the last three days of at least half the smallest repeating paycheck in Upcoming (so a refund is not a payday, and a bank row that arrives a day late still counts); without a bank, the day a repeating paycheck is expected. It needs a next payday in Upcoming and a spending balance, the same as Until payday. The answer is saved under `pay:<date of the pay>`, shared by the website and the phone, so it is asked once.
**Free:** the phone's old payday item ("$X is safe to put towards freedom") was Pro only, so almost nobody saw it (Android is free-only). The plan replaces it and is free; big-spend checks stay Pro. The Pro page and Today's Pro line no longer name payday.
**Why:** people coming back is the top gap, and payday is the one day everyone thinks about money. A paycheck with a plan and a small win in free time is a reason to open the app that is not a chore.
**Guardrails:** hours are only shown for money kept or added (D-149), and paying debt down adds none. When bills are more than the cash, the item says so in one plain line, with no step and no reward promised. Nothing is moved: UntilFire does not move money, "Looks right" only records the answer.
**Trade-off / revisit:** the ladder's amount can be higher than the plan shows when it counts cash outside the spending accounts; Contributions still shows the ladder's full figure. The 9am payday reminder still opens Calendar and its words are unchanged, because pay may not have reached the bank yet at 9am. Not built: marking the transfers as done from the item, a budget hint for people without one.

### D-151 — Month story: last month in a few short pages, opened from Today (12 November 2026)
**Status:** Build approved by John (mock in project files `untilfire/bold-ideas-2026-11-12/`, "good to build", "go"). Screens shown to him before anything goes live; merge waits for his "merge".
**Decision:** Once a month has finished, Today shows one item on the website and the phone: "Your October story is ready", with "See my story" and "Skip it". The story is up to four pages, one idea a page, each in its own colour: what you kept ("You kept $1,180", "$4,300 came in. $3,120 went out."), the biggest change against your usual month ("Shopping", "$140 less than your usual month"), what the kept money pays for once saved ("Put into savings, it pays for 11 more hours of every year"), and where your free days stand ("Your money already pays for 18 days of every year") with "Share my 18 days". The rule is `monthStory` in `lib/month-story.ts`, shared by both; the phone shows it as a full screen (`mobile/src/app/month-story.tsx`), the website as a pop-up over Home (`app/dashboard/MonthStory.tsx`).
**No new number:** Kept is real income received less real spending in that month, transfers left out (the month's figures on Income and Cashflow; D-138: actual income for months). "Usual" for a category is the median of the six complete months before, a month without that category counting as $0, and nothing below three months of history (the phone's `typicalBy` and the forecast's window). Hours are free hours (D-149) and the last page is Home's own free days.
**Pages that have nothing to say are left out:** no change page with under three months of history or when nothing moved by at least $20 and a tenth of the usual; no hours page when nothing was kept or it is worth under a minute; no free days page without a freedom number. A month with no income or no spending recorded has no story at all, because "kept" would be a guess (never generic, D-138).
**Biggest change:** bill categories and yearly (spread) categories are left out, because they move by the calendar, not by choice. A saving leads when there is one; otherwise the biggest rise, said as a plain fact with no advice and no colour for good or bad.
**Honest hours:** the page says "Put into savings, it pays for", not "you earned": money left in a spending account does not count toward freedom until it is moved (D-95). When more went out than came in, the first page says so plainly ("You spent $230 more than came in") and there are no hours (D-149: time is only shown for money kept or added, never as a cost).
**Sharing:** the share is one sentence with the days only and a link to the free calculator, never an amount (D-22, D-98): "My money already pays for 18 days of every year. How much of your year is paid for?". The phone uses the share sheet; the website uses the browser's share, or copies the text. The link carries `utm_medium=month_story`, so visits from shares can be counted without a new event.
**Free:** for everyone. The answer is saved under `story:<month>`, shared by the website and the phone, so it is offered once a month.
**Why:** people coming back is the top gap. A month that ends with a short, kind recap and one thing worth sharing is a reason to open the app, and the share is a way for new people to find it.
**Trade-off / revisit:** after "See my story" or "Skip it" there is no way to open that month's story again; a lasting place for past stories is not built. Not built from the mock: the story inside the monthly email, a picture card for sharing, analytics events for opening and sharing.

### Member accounts directory — 13 November 2026

**Status:** John approved the offers-first member mock and explicitly requested shipping with provider logos and without the invite/rewards explanation section.

**Decision:** Signed-in website Accounts & tools becomes a bank, savings and brokerage discovery directory. Current published cash promotions lead, with stock rewards clearly separate; search, categories and original-color provider marks support browsing. No competing budgeting products. This replaces the default Money-check-first browsing presentation, while Plan’s contextual account picker and D-131’s navigation ownership remain.

**Limits:** D-81’s curated programme permission, inviter attribution and approval rules remain. Public promotions are not an activated referral programme or proof that offers combine. Approved live metadata controls referral bonus/disclosure; no provider or member link is enabled by this presentation change. The dated directory endpoint requires authentication and private/no-store responses. Native presentation is unchanged; no money logic changes.

### D-152 — "Did you pay X?" on Today for bills paid in cash (16 November 2026)

John paid a bill in cash or from an unlinked account; with no matching transaction it stayed in "bills still due" after its date, lowering Until payday, "left" and Safe to spend. Calendar's Mark paid fixed it but was hard to find. Decision (John approved "go"): the day after a bill's due date, if no payment matches (D-148 rule), Today asks "Did you pay X?". "Yes, I paid" writes the same update as Mark paid (next due date, or completed for a one-off) and never adds a transaction. "Not yet" keeps it owed and waits three days before asking again. Same keys on web (`lib/today-web.ts`) and phone (`mobile/src/lib/today.ts`), so an answer on one counts on both.

### D-153 — Coinbase through a pasted view-only key (16 November 2026)

Coinbase no longer offers OAuth apps from account settings (John checked: Settings → API only makes personal API keys), and the developer portal has no OAuth client page. Decision (John approved "build it"): users paste a key they made in their own Coinbase account. The server calls Coinbase's key permissions endpoint and accepts the key only if it can view and cannot trade or transfer. The key is stored AES-256-GCM encrypted (`COINBASE_KEY_ENC_SECRET`, server only) in `coinbase_connections`, which the browser cannot read. Only GET requests are ever sent. The total portfolio value (USD, Coinbase prices) joins net worth as Crypto on the website. **Revisit:** apply to Coinbase for OAuth access and replace the paste flow if granted; phone app, per-coin holdings and freedom-date use of crypto are not built.


### D-154 — Freedom buddy: one friend you cheer on, who sees a percent and never money (4 December 2026)

John approved a mock (4 December 2026). One buddy per person, by a single-use link that expires in 14 days. A buddy sees three things: the percent of the way to freedom (the same whole percent Home shows), the weeks the freedom date moved closer this month, and the name of a step finished. Never dollar amounts, accounts or spending. Home shows ONE bar, the buddy's only (never two side by side), with no ranking and no streaks; a finished step becomes a Today item with one cheer per step. Privacy is structural: new tables hold no money column, RLS lets a buddy read only the snapshot and event tables while the pair is active and neither person has paused, all writes go through the server from the caller's own session, step names come from a fixed list so a client cannot send an amount, and the freedom date itself stays in a table no buddy can read. Rejected: reading the buddy's dashboard numbers directly (the household model in family accounts) because that shares money. Migration `20261204170000_freedom_buddy.sql` is applied by John, not by merge. Not built: a phone deep link to accept an invite (the link opens the website), a push for a cheer, more than one buddy.

### Recurring payment matching amendment (17 November 2026)

User-authorized replacement of the date and amount thresholds in D-148: normalized merchant, within seven days either side and twenty percent of the expected amount. Dates after today never settle. Overlapping short-repeat windows and multiple possible payments require review. Keep the expected amount unchanged. Bilt classified as Housing is rent spending, not an inferred credit-card transfer. Website and phone use the shared matcher.

### D-155 — The calculator ends on Your sky, then a night-sky save page (6 December 2026)

Real visitors reach the calculator's save step and leave, so John asked for the ending to give a reason to save. Decision: after the last results page, show **Your sky** (free days as gold stars among 365, from the existing `freeDays` rule of D-149, never a new formula), then a restyled save page with the same sign-up actions. Both are night-sky pages in light and dark, with fixed colours (logo yellow, Bean purple, mint) because they are one designed moment, not themed cards. The website adds reveal step 10 `stars` before `save` (7); the phone adds `/sky` before `/save-plan`.
**No invented numbers:** the "Free at 52 → 49" improvement is shown only when the app computes an improved age from the plan or first step. It does not yet, so only the freedom age (or year, when age was skipped) shows. The proof line "N people checked their freedom age this month" is shown only for a real count: the calculator stores nothing for people who never sign up, so `/api/public/freedom-checks` counts accounts created in the last 30 days (a floor) and the line is hidden when unavailable or under 50.
**Why / revisit:** the old page asked for an account with no reason attached. Revisit with `funnel_reveal_step_viewed` (`stars` then `save`) against `funnel_reveal_cta_clicked`; if a stored reveal count or an improved age is built, replace the account count and add the arrow. Apple sign-in ("Soon") is not on the new save page.

### D-156 — Peek before sign-up, and the first question on the landing hero (6 December 2026)

Zero real sign-ups in four weeks: about one landing visitor in ten starts the calculator, and everyone who sees a result leaves at the save page. John (via the project owner, "do 1 and 2") asked for two website-only changes. **Decision:** (1) after Your sky and on the save page, the primary action is **See my Home**, a read-only preview at `/preview` built from the answers already kept in this browser (`uf_calc_prefill`): the freedom date and age, the share of the way there, the free days sky and the first next move, drawn with the real Home cards (`FreedomCard`, `FreeDaysStarlight`, `NextMoveCard`) from the calculator's own rules (`lib/first-step`, `freeDays`). A calm sticky bar, "Save your plan", opens the same Google or email sign-up as the save step and carries the answers as before. The old save option stays on Your sky ("Save my plan") and the save page remains reachable. (2) The landing hero asks the calculator's actual first question, "What does freedom mean to you?" (Retire early, Financial freedom, Just exploring), under the unchanged headline; answering opens the calculator on question 2 (the city) with the answer kept, and sends `funnel_calculator_step_viewed` with `step_id=goal`.
**No invented numbers:** the preview shows nothing the calculator did not compute: no sample payday card, no social proof, no results beyond the answers. With no answers kept, `/preview` sends the visitor to the calculator. The real dashboard still needs sign-in; nothing is written to an account from the preview.
**Why / revisit:** two guesses about activation, not proofs. Measure `funnel_landing_viewed` to `funnel_calculator_step_viewed` (`goal`) for the hero question, and `funnel_reveal_step_viewed` (`stars`) to `funnel_guest_home_viewed` to `funnel_guest_save_clicked` to `funnel_signup_started` for the peek. If the peek only delays the same drop, remove it; if the hero question lifts starts but not results, the cost is in the later questions. Known limit: the browser Back button from `/preview` returns to the landing page, not the reveal.

### D-157 — Save my sky: the free days as a picture to share (7 December 2026)

John approved a shareable picture of the free-days sky (prototype `share-card-2026-12-07`). **Decision:** Your sky (reveal step 10) has a secondary "Save my sky" button, shown only when free days is a whole number from 1 to 365. It draws a 1080 x 1350 PNG in the browser (canvas): black sky, one gold star per free day from the same seeded layout as the page (`lib/star-sky`), a faint galaxy band, Bean (the shared component), "My money already pays for / N / days of every year." and "Find yours at untilfire.com". Share uses the share sheet with the file where the browser supports it, otherwise the PNG downloads. The link is `https://www.untilfire.com/?source=share-sky`, which opens the landing hero's first question.
**Guardrails:** the picture, link and event carry the day count at most (picture only); never income, savings, age, city or year. `funnel_sky_card_shared` sends the method only. Existing text share cards are unchanged. Website only; the phone has no picture share yet.
**Why / revisit:** a result people are glad to post is free, relevant traffic (as D-98). Measure `funnel_sky_card_shared` per `stars` view and landings with `landing_source=share-sky`; revisit after 28 days.
**Source:** `lib/sky-card.ts`, `app/components/SkyShareCard.tsx`.

### D-158 — Answer-in-title, one FIRE calculator page, and noindex for pages nobody sees (7 December 2026)

**Status:** Active.
**Decision:** (1) `/fire-calculator` is the one page that targets "FIRE calculator": short H1, then an interactive start (spending, invested, monthly) before the explainers. The homepage title says "FIRE planner" so the two do not compete. (2) City, state, country and region titles are "{Place} FIRE Number: $X to Retire Early (2026)" ("FIRE Number in {Country}: ..." for countries), where $X is the page's own 25x figure; the year is `SEO_YEAR` in `lib/seo.ts`. This replaces the 29 November city-first title. (3) Programmatic `/fire-number` pages (cities, countries, regions; **all 50 state pages + DC always stay indexed**, John 2026-12-07) with **zero Search Console impressions over 5+ months** are `noindex, follow` and out of the sitemap. The list is data: `lib/seo-noindex.ts`, generated by `npm run seo:noindex` from the checked-in export `scripts/data/gsc-pages-2026-12-05.txt`. Hubs, ranking guides, `/retire-at`, `/calculators`, `/learn`, `/vs` are never hidden; a redirect source with impressions keeps its destination. Duplicate places were already merged by permanent redirects (austin, states/newyorkcity, ky, hi, sd, wv, de_us). (4) Calculator, Learn and retire-at pages carry a byline, "Last updated", and (where the 4% rule is used) Sources; JSON-LD names the author and `dateModified`.
**Why:** about 2,000 impressions and 6 clicks in 28 days on a domain with little authority. Pages that never appear in results spend crawl and quality signals for nothing; a title that answers the question is the cheapest way to earn the click on pages that do rank.
**Limits:** git history here is shallow (starts 2026-11-11), so "created after 1 October" could not be checked per page; no page is known to be newer than the window, and `RECENT_PATHS` in the generator is the place to list one. The byline reads "the UntilFire founder" and does not link until the name and bio are set in `lib/author.ts` (the founder page is a 404 in production until then).
**Revisit:** quarterly. Regenerate from a fresh export; any hidden page that gained impressions returns to the index. Judge titles in complete 28-day windows (D-28).

### D-159 — "Paid back": work expenses the employer reimburses (12 December 2026)

**Status:** Active.
**Decision:** On the website Transactions page and the phone's Transactions screen, **Select** lets a person mark expenses (and the incoming money from work that paid them) as paid back. A paid-back row becomes a `transfer` plus a tag: `reimbursed` for the expense, `reimbursement` for the money in. Undo reverses it (`reimbursed` back to `expense`, `reimbursement` back to `income`, tag removed), from the toast, the bar, or the edit form. The list says "Paid back by work" and hides those two tags. Marking runs in chunks of 20 like other bulk edits. `lib/plaid-sync.ts` keeps the type of a row carrying either tag on re-sync (modified and pending-to-posted), as it already does for rows filed by hand.
**Why a transfer:** every calculation already leaves transfers out (spending, income, budgets, Until payday D-90, the month story, the freedom-date 12-month average), so nothing new has to be taught to the maths, and the phone matches without a code change. It is the same pattern as confirming a card payment in Worth a look.
**Why not "Work cost":** the `work` tag (D-106 classify) means a real cost you pay now that stops at retirement, so it stays in the freedom-date maths. Paid back is money that was never yours. They are different answers; do not merge them. A paid-back row may keep its `work` tag: the work average counts expenses only, so it drops out on its own.
**No migration:** two tags on the existing `expenses` table.
**Phone (12 December 2026):** the phone's select bar has **Mark paid back** (or **Undo paid back** when every ticked row is already paid back), saved 20 at a time through `setPaidBack` in `mobile/src/lib/mutations.ts`; if a write fails, rows already changed are put back. The row says "Paid back by work" and the edit sheet has the line and Undo. Marking confirms with an alert that has Undo (the phone has no toast).
**Limits:** the phone list refreshes after the save rather than updating optimistically. No matching of an expense to its reimbursement; the person picks both.
**Source:** `lib/reimbursed.ts`, `mobile/src/app/(tabs)/money/transactions.tsx`, `TransactionList` in `app/dashboard/TransactionsTab.tsx`, `npm run test:reimbursed`.
