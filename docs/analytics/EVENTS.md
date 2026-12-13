# UntilFire Funnel Events - v1 Contract

This is the canonical contract for the v1 conversion funnel. Every event
listed here has a single emit site in code; if you add a new emit site,
update this doc in the same change.

The contract is also encoded in `lib/analytics-events.ts`. That file is the
runtime source of truth - the constants there are imported by every emit
site, so a typo in code is a TypeScript error rather than a silently renamed
event in PostHog. **This doc and that file must stay in sync.**

## Funnel order

```
funnel_landing_viewed
  → [primary] funnel_calculator_step_viewed (step_id=goal)
           → funnel_calculator_step_viewed (step_id=city)
           → funnel_calculator_step_viewed (step_id=income)
           → funnel_calculator_step_viewed (step_id=savings)
           → funnel_calculator_step_viewed (step_id=portfolio)
           → funnel_calculator_step_viewed (step_id=age)
           → funnel_calculator_revealed
           → funnel_reveal_step_viewed (step_id=freedom_age … stars, save, or unreachable)
           → funnel_reveal_cta_clicked
           → [peek branch, 2026-12-06] funnel_guest_home_viewed → funnel_guest_save_clicked
                                       → funnel_reveal_cta_clicked (placement=guest_home)
           → funnel_signup_started
           → funnel_signup_completed   (every sign-in; kept for existing insights)
           → funnel_signup_new_user    (website, first sign-in only, once per account)
           → funnel_dashboard_first_view
           → funnel_paywall_viewed     (dashboard upgrade modal opens)
           → funnel_checkout_started   (Stripe checkout URL returned)
           → funnel_checkout_succeeded (server, Stripe webhook)


  → [quiz branch] funnel_fire_type_started  (on first answer)
               → funnel_fire_type_completed (on result mount)
               → funnel_fire_type_shared    (optional, on share action)
               → funnel_fire_type_cta_clicked → rejoins primary funnel

  → [dashboard experiment] funnel_hysa_empty_state_cta_clicked (cta=learn_more|connect_account|see_offers)
```

`step_id=currency` is a tombstone: an earlier flow had a standalone currency-selection
step between city and income. It was folded into the income step (`IncomeScreen`'s
inline currency picker) and is no longer part of the live wizard, but the value is kept
in `CalculatorStepId` / `CALCULATOR_STEP_INDEX` so historical PostHog data stays valid.
Do not wire a new screen to `step_id=currency`.

## PII rules

- No emails, names, raw addresses, or precise dollar amounts in property
  payloads.
- FIRE target and years-to-FIRE are bucketed (`bucketUSD` / `bucketYears` in
  `lib/analytics-events.ts`).
- `scenario_id` is only attached after auth (dashboard first view onward).
- Pre-auth events ride PostHog's anonymous `distinct_id`. After signup we
  call `posthog.identify(userId)` so the anonymous funnel stitches to the
  authenticated person.
- `funnel_event_version` is attached to every event so we can evolve the
  contract without breaking historical queries.
- Revenue funnel events include plan and current monthly price, but never raw
  payment details.
- `landing_source` is a coarse route/source label such as `learn-hub`,
  `calculator-savings-rate`, or `fire-number-austin-tx`. It is used for
  acquisition attribution, not personal identification.
- `learn-sequence-risk` labels the sequence-risk article's link to the free FIRE
  estimate. It uses the existing acquisition path; it does not imply a simulation,
  an organic search visit or a completed signup. No financial inputs are passed.
- `calculator-savings-rate-result` identifies the savings-rate page's post-result
  link into the main calculator. It uses the existing `source` / `landing_source`
  path, not a new event. It records continuation origin, not proof of a Google
  visit or a completed signup. No calculator amounts are passed in the link.
- `net-worth-by-age` labels the net worth by age page's link into the main
  calculator. It uses the existing `source` / `landing_source` path, not a new
  event, and passes no amounts: the page's inputs stay in the browser.
- `learn-fire-meaning` labels the link from the quick FIRE number box in the
  "What does FIRE mean?" article into the main calculator. It uses the same
  path and passes no amounts.
- `nav-<page>` labels the shared site header's Get started link, from the
  page it was clicked on (`nav-calculators-apy`, `nav-fire-number-austin-tx`,
  `nav-learn`). It replaced the calculators' own page-bar links
  (`calculator-apy`, `calculator-compound-interest`, `calculator-savings-rate`,
  `calculator-coast-fire` in the bar); in-page links keep their labels.
- `ref-<code>` labels a visit through a creator's referral link
  (`/r/<code>`, D-27). It uses the same path, so each creator's funnel is a
  `landing_source` filter with no new events. The code is the creator's public
  handle, not a person's identity, and nothing about the visitor is attached.

## Person properties

One property, set on every `identify`:

| Property | Meaning |
|---|---|
| `is_internal` | `true` for the founder's own account, `false` for everyone else. |

Membership comes from `NEXT_PUBLIC_INTERNAL_USER_IDS` — a comma-separated
list of Supabase user ids. Ids rather than emails: the user id is already
the `distinct_id` on every event the browser sends, so a public variable
holding it reveals nothing new, while an email would become readable in the
client bundle.

It is set explicitly for everyone, not only for internal users, so that
"is_internal is not true" means "we checked and they are a visitor" rather
than "the property never arrived".

**Testing the funnel without becoming a visitor.** The landing page sends a
signed-in visitor to the dashboard, so walking the funnel used to mean an
incognito window — and incognito mints a fresh PostHog id every session, so
each test run appeared as another brand-new visitor who converted perfectly.
An account listed in `NEXT_PUBLIC_INTERNAL_USER_IDS` now skips the landing
page's dashboard redirect entirely, so signing in and visiting the site is
enough — no flag to remember. Real users still go straight to their
dashboard. Start a signed-out test run at `/?uf_internal=1` instead: the landing page skips the
redirect so the run can happen while signed in, and a run that is still
signed out identifies as the fixed `uf-internal-tester` person rather than a
new one each time. Either way both filters catch it. The flag persists in
`localStorage` for the rest of the session, so it survives the pages that do
not carry the parameter.

**To use it**, turn it into the project's internal-user filter:
`Settings → Project → Filter out internal and test users → is_internal
does not equal true`. The project already filters `$host` for localhost;
that catches local development but not the founder browsing the live site,
which over one 30-day window was 72% of all recorded events.

Person properties are stamped onto events at ingestion, so the filter
applies from the day it is set forward. Events already recorded keep
whatever they had at the time — exclude those by `distinct_id` when
querying history.

## Events

### `funnel_landing_viewed`

- **Where**: `app/page.tsx`, `Home` screen effect when `screen === 'hero'`.
- **Properties**:
  - `landing_source` - optional route/source label when the visitor arrived
    from an internal content page or acquisition landing page.

### `funnel_calculator_step_viewed`

- **Where**: `app/HomeClient.tsx`, `HomeClient` screen effect when the wizard
  transitions to one of the six live steps (`goal`, `city`, `income`,
  `savings`, `portfolio`, `age`). Age became its own step in D-50 (index `6`);
  before that it was asked on the `portfolio` step.
- **Properties**:
  - `step_id` - `goal` | `city` | `income` | `savings` | `portfolio` | `age` (`currency`
    is a tombstoned value from a retired step; see the funnel order note above).
  - `step_index` - mirrors `step_id` for funnel ordering in PostHog. Not a dense
    `1..5` range - `goal` was added after the others were indexed and kept its
    own value (`0`) so historical data for `city`/`income`/`savings`/`portfolio`
    stays comparable across the change.
  - `landing_source` - optional route/source label.
  - Since 6 December 2026 the landing hero asks the first question itself
    ("What does freedom mean to you?"). Answering it sends `goal` (index `0`)
    and the calculator opens on `city`, which sends its own event. `goal` is
    sent only from that hero answer; the intake screen's own first question
    (reached by the "Find my freedom age" buttons) still sends no `goal` event.

### `funnel_calculator_revealed`

- **Where**: `app/page.tsx`, `RevealScreen` effect, fired exactly once per
  mount when the reveal animation fully settles (`revealed === true`).
- **Properties**:
  - `state_key` - tax jurisdiction key (e.g. `CA`, `TX`, `custom`).
  - `is_custom_city` - boolean. `true` for custom monthly-expense entries.
  - `fire_target_bucket` - `lt_250k` | `250k_500k` | `500k_1m` | `1m_2m`
    | `2m_5m` | `gte_5m`.
  - `years_to_fire_bucket` - `lt_5` | `5_10` | `10_20` | `20_30` | `gte_30`.
  - `landing_source` - optional route/source label.

### `funnel_reveal_step_viewed`

`savings_pace` (index 8) was retired on 8 November 2026 (D-144); the id stays for older data. `first_step` (Your first step, index 9) is the last results page. `stars` (Your sky, index 10, added 6 December 2026) comes after it and right before save (7): the free days as gold stars, the sign-up actions (Google or email, as on the save page) sit on this page, with "See my Home" (the read-only Home preview, see `funnel_guest_home_viewed`) as the quieter link. Order: `freedom_age`, `life_years`, `freedom_number`, then `first_step`; `stack_up` (5) shows before `first_step` only when the safety pot is already full, and is the last page when the answers give no monthly spending.

- **Where**: `app/components/RevealFlow.tsx` reports each step through its
  `onStepViewed` prop (an effect on the current step), and `app/HomeClient.tsx`
  sends the event, as it does for `funnel_reveal_cta_clicked`; RevealFlow
  itself stays free of analytics imports. Fires once per step per reveal:
  going back to a step already seen does not send it again.
- **Why it exists**: `funnel_reveal_cta_clicked` only counts the people who
  clicked save. Everyone else stopped somewhere in six screens, and without
  this the three answers (left on the freedom date, left partway, reached the
  save step and did not click) look the same.
- **Properties**:
  - `step_id` — `freedom_age` (2), `life_years` (3), `freedom_number` (4),
    `stack_up` (5), `expat` (6), `save` (7), `savings_pace` (8, retired),
    `first_step` (9), `stars` (10); or `unreachable`, the single
    screen shown instead when the inputs never reach the freedom number.
  - `step_index` — RevealFlow's step number, 2–10. Step 1 is the loading
    screen and is not sent.

### `funnel_reveal_cta_clicked`

- **Where**: `app/HomeClient.tsx`, `keepResult`. On the save step (D-96) it
  runs as Google or email sign-up starts on that step's card; on the
  unreachable screen, before the push to `/login`. Sent instantly, because
  the navigation follows immediately and a queued event loses the race with
  the unload. Since D-96 the save step's click and `funnel_signup_started`
  happen together, so arrivals on the step (`funnel_reveal_step_viewed`,
  `save`) versus this event is the drop that matters.
- **Why it exists**: `funnel_signup_started` fires on the sign-up card's Google
  button, not on the reveal. Everything between the two was one unexplained
  drop, and it hides three different failures that need three different
  fixes: never reaching the save step of the reveal sequence, reaching it and
  not clicking, or clicking and then balking at Google sign-in.
- **Properties**:
  - `placement` — `reveal_save_step` (step 7 of the reveal sequence),
    `guest_home` (sign-up started from the save sheet in the guest Home, see
    below), `see_home` (the "See my Home" quiet link on Your sky, sent before
    the push to `/preview`) or `unreachable` (the variant shown when the inputs never reach the freedom
    number within the 65-year projection). Worth separating: whether someone
    just told their plan does not get there still saves it is a different
    question from ordinary conversion.
  - `landing_source` — optional.

### `funnel_guest_home_viewed`

- **Where**: `app/preview/GuestHome.tsx`, once per mount of `/preview`, the
  read-only Home built from the calculator answers kept in this browser
  (peek before sign-up, 6 December 2026). Reached from "See my Home" on
  Your sky or the save page. With no kept answers it sends
  `funnel_guest_home_redirected` instead and goes back to the calculator.
- **Why it exists**: the save step lost every real visitor. This says how many
  take the peek, and with `funnel_guest_save_clicked` and
  `funnel_signup_started` whether seeing Home first moves anyone to sign up.
- **Properties**: `has_age` (boolean, the freedom age was shown, not only the
  year); `landing_source` (optional).

### `funnel_guest_home_redirected`

- **Where**: `app/preview/GuestHome.tsx`, when `/preview` opens with no kept
  answers (no calculator result in this browser), just before the redirect to
  `/`. Sent instantly because the redirect follows at once.
- **Why it exists**: the redirect was silent, so a broken "See my Home" hand-off
  or a stale link looked like nothing. Compare with `funnel_guest_home_viewed`.
- **Properties**: `reason` (`no_result`).

### `funnel_guest_save_clicked`

- **Where**: `app/preview/GuestHome.tsx`, a tap on "Save your plan" in the
  sticky bar, or on a button of the freedom card or next move card. It opens
  the sign-up sheet (Google or email, `SignInCard`); starting either one then
  sends `funnel_reveal_cta_clicked` with `placement=guest_home` and
  `funnel_signup_started` as on the save step.
- **Properties**: `placement` (`sticky_bar` | `freedom_card` | `next_move`);
  `landing_source` (optional).

### `funnel_signup_started`

- **Where**: `app/login/page.tsx`: the Google button's click handler, or the
  first "Email me a sign-in code" send for an address (a resend is not a new
  start; a send refused by the rate limit still counts, as a click does).
- **Properties**:
  - `from_calculator` - boolean. `true` when a calculator prefill is present
    (i.e. the user came from the reveal CTA).
  - `auth_provider` - `google` | `email`. Sent from 2026-09-24; absent
    before, when Google was the only way in.
  - `state_key` - optional. Mirrors the prefill's tax jurisdiction.
  - `landing_source` - optional route/source label carried from the page
    that introduced the visitor to the calculator.

### `funnel_signup_completed`

- **Where**: `lib/auth-finish.ts` (`finishSignIn`), called by
  `app/auth/callback/page.tsx` once Supabase has a session from Google or from
  a link in a sign-in email, and by `app/components/auth/SignInCard.tsx` once
  an emailed code is accepted (the card is on `/login` and on the calculator's
  save step). It fires on every sign-in, including people coming back.
  That behaviour is kept so existing insights do not change. Count new
  website accounts with `funnel_signup_new_user` instead.
- **Properties**:
  - `is_new_user` - boolean. The account's first sign-in: its email was
    confirmed in the last minute (`isFirstSignIn`). Until 2026-09-24 this
    compared the account's creation time instead, which an emailed code sets
    when the code is sent, not when it is used. `last_sign_in_at` is not
    used: a refresh of the callback sets it to now as well, so it cannot
    tell a re-entry from the first sign-in.
  - `auth_provider` - `google` | `email`: how they signed in this time. Not
    Supabase's `app_metadata.provider`, which is the account's first
    provider. Email links carry `via=email` back to the callback.
- **Side effect**: `posthog.identify(userId)` runs alongside the event.

### `funnel_signup_new_user`

- **Where**: `lib/auth-finish.ts` (`finishSignIn`), and nowhere else. Sent
  only when `isFirstSignIn` is true, the user id is not in
  `NEXT_PUBLIC_INTERNAL_USER_IDS`, and this browser has not already sent it
  for that id. The claim is stored in `localStorage` (`uf_signup_new_user`)
  and in memory for the page, so a refresh or a second pass through the
  callback does not send it again. The phone does not emit this name. Its
  `funnel_signup_completed` is already first-sign-in only
  (`mobile/src/state/auth.tsx`, `welcomeIfNew`).
- **Properties**:
  - `is_new_user` - always `true`.
  - `auth_provider` - `google` | `email`, the same value as
    `funnel_signup_completed` for this sign-in.
  - `platform` - `web`.
  - `funnel_event_version` - `1`.
- **Completed signups**: count this event for the website. For a total that
  also includes the phone, add `funnel_signup_completed` where
  `is_new_user` is true and `surface` is `android_app` or `ios_app`. Do not
  also count website `funnel_signup_completed` rows, or each new website
  account is counted twice. Exclude internal people with `is_internal` is
  not true. The website event is also withheld for those user ids.

### `funnel_dashboard_first_view`

- **Where**: `app/dashboard/page.tsx`, inside the `user_budget` query callback
  after profile data loads (`setProfileLoading(false)`). Fires once per dashboard mount.
- **Properties**:
  - `had_calculator_prefill` - boolean.
  - `via_upgrade` - boolean. `true` when the URL carries `?upgraded=true`
    (i.e. landing from a Stripe checkout success redirect).
  - `scenario_id` - UUID of the user's default scenario.

### `funnel_paywall_viewed`

- **Where**: `app/dashboard/UpgradeModal.tsx`, fired when the modal opens.
- **Properties**:
  - `plan` - `pro`.
  - `price_monthly` - `4.99`.
  - `price_id` - optional Stripe price id when available.
  - `source` - short label for where the paywall rendered (e.g. `profile`,
    `plaid_limit`, `dashboard_upgrade_modal`).

### In the iOS app (D-75)

`app/pro.tsx` fires `funnel_paywall_viewed` when the Pro screen opens and
`funnel_checkout_started` when Apple's purchase sheet is asked for, with
`store: apple`, `billing` (`monthly` or `yearly`) and `source` (`today`,
`profile`, `bank_limit`, or `direct`). Every event in the app also carries
`surface: ios_app`. Apple has no webhook here, so the app adds:

- `app_purchase_result` - after the sheet closes. `outcome` is `succeeded`,
  `pending`, `cancelled` or `failed`, plus `billing` and `source`.
- `app_reward_month_granted` - the quiz's free month was given (D-79),
  `source: fire_quiz`.
- `app_onboarding_answered` - a personal onboarding answer (D-104):
  `question` (`worry`, `housing`, `investing`) and `answer` (worry: `payday`,
  `debt`, `invest`, `none`; housing: `rent`, `own`; investing: `none`,
  `index`, `dividends`, `property`, one event per pick). Skips send nothing.
  Phone step ids are now 5 `savings`, 6 `portfolio`, 7 `age`, 8 `worry`,
  9 `housing` (`know` was folded into Spending).

The app reuses the website's property names so one funnel and one breakdown
read both (`mobile/src/lib/analytics.ts`): `funnel_calculator_step_viewed`
carries `step_id`/`step_index` from `CALCULATOR_STEP_INDEX` (the phone-only
`pay` and `know` questions have `step_index: null`), `funnel_calculator_revealed`
carries `years_to_fire_bucket` in `bucketYears` values, and sign-up events carry
`auth_provider`. The phone's `funnel_signup_completed` fires only for a first
sign-in (`is_new_user: true`); it does not emit `funnel_signup_new_user`. On the phone, the welcome screen signs in before onboarding, so
`funnel_signup_*` usually precede the calculator steps there; filter by `surface` when
reading a funnel's order. Release builds get the project key from `eas.json`
(`preview` and `production`); development builds and Expo Go stay off unless
`mobile/.env` sets `EXPO_PUBLIC_POSTHOG_KEY`.

### `funnel_checkout_started`

- **Where**: `app/dashboard/UpgradeModal.tsx`, after `POST /api/stripe/checkout`
  returns a Stripe Checkout URL and before browser redirect.
- **Properties**:
  - `plan` - `pro`.
  - `price_monthly` - `4.99`.
  - `price_id` - Stripe price id returned by `/api/stripe/checkout`.
  - `source` - short label for the click origin (e.g. `profile`,
    `plaid_limit`, `dashboard_upgrade_modal`).

### `funnel_checkout_succeeded`

- **Where**: **server** - `app/api/stripe/webhook/route.ts`, on the
  `checkout.session.completed` event after the subscriptions row upsert
  succeeds. Sent via `lib/analytics-server.ts` over the PostHog public
  capture endpoint (`${NEXT_PUBLIC_POSTHOG_HOST}/capture/`).
- **`distinct_id`**: Supabase `user_id` from the checkout session metadata
  (`metadata.supabase_user_id`). This stitches into the same person as the
  client identify call.
- **Properties**:
  - `plan` - `pro`.
  - `price_monthly` - `4.99`.
  - `price_id` - Stripe price id from the subscription (optional if Stripe
    omits it).
  - `stripe_session_id` - the Stripe Checkout Session id.
  - `mode` - `subscription`.
  - `source` - `stripe_webhook`.

The server is the source of truth for checkout success. We deliberately do
not fire a client-side echo on `/dashboard?upgraded=true`; the dashboard
first-view event with `via_upgrade=true` is enough to spot-check the
client-side experience without double-counting conversions.

### `funnel_fire_type_started`

- **Where**: `app/fire-type/page.tsx`, fired on the user's first quiz answer (confirms real engagement, not just page load).
- **Properties**:
  - `source` — optional. Acquisition source (e.g. `homepage-secondary`).

### `funnel_fire_type_completed`

- **Where**: `app/fire-type/page.tsx`, `useEffect` on `stage === 'result'` mount.
- **Properties**:
  - `fire_type_code` — the 4-letter result code (e.g. `PSGB`). Not PII — it is a preference category, not a financial number.
  - `fire_type_axes` — same 4-letter axis code, kept explicit for downstream querying.
  - `source` — optional.

### `funnel_fire_type_shared`

- **Where**: `app/fire-type/page.tsx`, share button handler after successful share or clipboard copy.
- **Properties**:
  - `fire_type_code` — 4-letter result code.
  - `fire_type_axes` — same 4-letter axis code.
  - `share_method` — `native` | `clipboard`.

### `funnel_fire_type_cta_clicked`

- **Where**: `app/fire-type/page.tsx`, onClick on the "Calculate my actual FIRE number" CTA link.
- **Properties**:
  - `fire_type_code` — 4-letter result code.
  - `fire_type_axes` — same 4-letter axis code.
  - `source` — optional.

### `funnel_email_capture_submitted`

> **Retired — tombstone only.** The reveal once offered "or get it by email"
> instead of an account. The form, the `trackEmailCaptureSubmitted` helper and
> the `/api/waitlist` route are all gone; the name survives in `FunnelEvents`
> so historical queries still resolve. The `waitlist` table keeps its 6 rows
> (24 March – 25 July 2026) and the admin overview still counts them.
>
> Treat the absence of this event as "the door was removed", not "the door is
> untracked" — an earlier audit read it the other way round and concluded the
> reveal-to-signup rate was better than measured. It is not; there is no
> second path. `funnel_reveal_cta_clicked` is the only thing between a
> freedom date and a signup.


- **Where**: `app/HomeClient.tsx`, `RevealScreen`'s `handleEmailCapture`, after
  the `/api/waitlist` POST resolves without throwing.
- **Why**: the reveal screen offers a no-account "or get it by email" form
  alongside the `/login` signup CTA. That path previously had no funnel event,
  so reveal → convert looked worse than it was - some of the drop-off measured
  by `funnel_signup_started` was really converting through this untracked
  path. This event closes that gap.
- **Properties**:
  - `landing_source` - optional route/source label.

### `funnel_hysa_empty_state_cta_clicked`

- **Where**: `app/dashboard/PlaidConnect.tsx`, only in the Assets empty state card when no bank is connected yet.
- **Properties**:
  - `cta` — `learn_more` | `connect_account` | `see_offers` (Money → Offers, D-81).
  - `destination` — `apy_calculator` | `plaid_connect` | `offers`.
  - `placement` — `assets_empty_state`.

## Engagement loop (post-auth)

These extend the same contract past `funnel_dashboard_first_view` into what
happens on repeat visits. Added 2026-08-28 as the first step of the
Observe → understand → recommend → test → follow up → improve loop in
`docs/ROADMAP.md` Phase 5. The single most important number this section
exists to answer: **reveal → user tests or accepts one next move** — that's
`funnel_calculator_revealed` (existing) through `funnel_scenario_tested` /
`funnel_scenario_accepted` (below), stitched together once
`posthog.identify(userId)` runs at signup. It's the difference between
UntilFire creating action versus just curiosity.

### `funnel_next_move_viewed`

- **Where**: `app/dashboard/page.tsx`, `DashTab`, effect keyed on `topTasks`.
  Fires once per session, the first time Home actually has a real
  recommendation to show (`topTasks.length > 0`) — guarded by a
  `sessionStorage` flag (`uf_nmv`), same pattern as
  `funnel_dashboard_first_view`'s `uf_dv` flag.
- **Properties**:
  - `move_count` — how many ranked tasks are showing (max 3; see `topTasks`
    in `DashTab`).
  - `top_priority` — the top task's priority score. Only the emergency-fund
    rules set this above 0 (100 = below the floor, 70 = rebuilding toward
    target), so `top_priority > 0` means the safety-first rule is the one
    that fired, without sending the task's label text — those strings
    interpolate a dollar amount (e.g. "Rebuild your emergency fund by about
    $1,200"), which the PII rule below forbids.
### `funnel_next_move_opened`

- **Where**: `app/dashboard/page.tsx`, `DashTab`. Fires when the "Your month"
  check-in card's CTA is clicked, which scrolls to and opens the "Best way
  to move your date" (`topTasks`) card — the first real click target on a
  task row, closing the gap noted above.
- **Properties**:
  - `top_priority` — same meaning as `funnel_next_move_viewed`'s
    `top_priority`: identifies whether the safety-first rule is the move
    being opened, without sending the task's label text.
- **Not fired on dismiss**: clicking "Not now" on the check-in card hides it
  for the month without counting as opening the move — only the CTA counts.

### `funnel_scenario_tested`

- **Where**: `app/components/RevealFlow.tsx`, step 7's scenario picker,
  `onClick` on each scenario row.
- **Properties**:
  - `scenario_index` — position in the fixed 5-item list (`HomeClient.tsx`'s
    `scenarios` array: keep current plan, save $500 more, invest a 5% raise,
    sabbatical, markets return 2% less).
  - `scenario_label` — the scenario's label. Safe to send raw: the label set
    is fixed and generic, none of the five interpolate a user-specific
    number.
  - `delta_years_rounded` — years sooner/later than the current plan,
    rounded to one decimal. Deliberately **not** run through `bucketYears`:
    that bucketing exists to stop an absolute years-to-FIRE figure
    identifying someone, and a relative delta between two hypotheticals
    (typically under ±3 years) isn't that.

### `funnel_scenario_accepted`

- **Where**: `app/HomeClient.tsx`, `onSave` — fired when "Start my path" is
  clicked in the reveal's save step, right before `saveCalculatorPrefill`
  and the redirect to `/login`.
- **Properties**: same shape as `funnel_scenario_tested` — whichever
  scenario was selected when the user chose to move forward, not
  necessarily the one they last tapped.
- **Note**: uses `send_instantly` — `onSave` navigates immediately after,
  same reasoning as `trackSignupCompleted`.

## Transactions page

Added 2026-10-06 with D-31 to see whether the multi-month view and its
tools get used. Counts and enums only; no amounts, merchants or dates.

### `funnel_tx_range_changed`

- **Where**: `app/dashboard/TransactionsTab.tsx`, the date pill's `onChange`
  (a preset, a custom span or the arrows).
- **Properties**: `range_preset` (`1`, `3`, `6`, `12`, `ytd` or `custom`),
  `range_months`.

### `funnel_tx_view_changed`

- **Where**: `app/dashboard/SpendCard.tsx`, the Line/Bars/Calendar switch.
- **Properties**: `view` (`line`, `bars`, `cal`), `range_months`.

### `funnel_tx_review_opened`

- **Where**: `app/dashboard/TransactionsTab.tsx`, the review bar's green part.
- **Properties**: `need_count`, `range_months`.

### `funnel_tx_flag_resolved`

- **Where**: `app/dashboard/TransactionsTab.tsx`, `resolveFlag`, when a
  "Worth a look" row is answered.
- **Properties**: `flag` (`bill`, `card_payment`, `duplicate`, `large`), `confirmed`
  (true for "It's a card payment" / "Delete this one", false for the dismissals).

### `funnel_data_exported`

- **Where**: `app/dashboard/ProfileTab.tsx`, Export your data (D-56), after a
  download is offered or fails.
- **Properties**: `file` (`transactions_csv`, `everything_json`), `ok`
  (false when a read failed). Never row counts, amounts or file contents.

### `funnel_card_added`, `funnel_card_toggled`, `funnel_card_deleted`

- **Where**: `app/dashboard/MyCardsSection.tsx` (Profile, My cards), after the
  save, the on/off switch or the delete succeeds. No properties beyond the version.
- Never card names, rates or linked accounts.

### `funnel_card_advice_viewed`, `funnel_card_tip_opened`

- **Where**: `app/dashboard/CardAdvice.tsx` (Money > Insights, "Use the right
  card") and the Today item in `app/dashboard/TodayStrip.tsx`.
- `funnel_card_advice_viewed`: once per Insights visit when the section loads.
  `state` (`ready`, `no_cards`, `no_data`), `missed_any` (more than $0.50 missed).
- `funnel_card_tip_opened`: "Show me" on the Today item. No properties beyond the version.
- Never card names, rates, categories or amounts.

### Explore (D-58)

- **Where**: `app/explore/ExploreClient.tsx`, one call site each.
- `funnel_explore_viewed`: on load. `has_plan` (your numbers were already here).
- `funnel_explore_city_opened`: a card or pin chosen. `mode` (`monthly`, `year`, `age`, `badge` since D-67).
- `funnel_explore_mode_changed`: the pin switch. `mode`.
- `funnel_explore_starred`: `starred` (false when unstarred).
- `funnel_explore_plan_started`: "Plan {city}" into the calculator. No properties.
- Never city names, amounts, ages or years: what was used, not what was looked at.

### `funnel_plan_compare` (D-69)

- Plan → Compare, life changes on top of the plan. `action` is `added` (a
  change added), `saved` (a what-if saved), `used` (made the plan) or
  `discarded`.
- Never ages, years, dates, amounts or what a change is called.

### `funnel_setup_checklist` (D-101)

- **Where**: `app/dashboard/SetupChecklist.tsx` (website Home, corner box) and
  `mobile/src/components/SetupCard.tsx` (phone Home, `surface = ios_app`).
- **Properties**: `action` — `step_done` (a step was found finished since the
  last visit; with `step` and `done_count`), `found_confirmed` (payday or bills
  found in the bank were added; with `step` and `added`, a count), `opened` /
  `folded` (the box or sheet; `done_count`), `finished` (the "You're set up"
  moment was closed). `step` is `income`, `bank`, `payday`, `bills` or `budget`.
- Never amounts, years, bill names or merchants.

### `funnel_freedom_year_shared` (D-98)

- **Where**: `app/components/ShareFreedomYear.tsx`, on the calculator's Freedom
  age page, after the share sheet completes or the link is copied. Closing
  the share sheet sends nothing.
- **Properties**: `share_method` (`native` | `clipboard`). Never the year.
- Visitors arriving from a shared link carry `landing_source=share-freedom-year`.

### `funnel_sky_card_shared` (D-157)

- **Where**: `app/components/SkyShareCard.tsx`, on the calculator's Your sky page, after the picture is shared with the share sheet (`native`) or downloaded (`download`). Closing the share sheet sends nothing.
- **Properties**: `share_method` (`native` | `download`). Never the number of free days, or any amount.
- The picture's link is `https://www.untilfire.com/?source=share-sky`; visitors arriving from it carry `landing_source=share-sky` (the landing page stores any `?source=` value).

### `funnel_cancel_flow` (D-99)

- **Where**: `app/dashboard/CancelProSheet.tsx` and Profile's Keep Pro button
  (`app/dashboard/ProfileTab.tsx`).
- **Properties**: `step` is `opened`, `reason` (one picked), `kept` (closed the
  sheet without cancelling), `cancelled` or `resumed` (Keep Pro after
  cancelling). `reason` is a key from `lib/cancel-reasons.ts` (`budget`,
  `break`, `free_enough`, `bank_sync`, `goal_reached`), sent once picked.
  Never the free-text note, which goes only to Stripe.
- **Save rate** = `kept` ÷ `opened`. Don't judge it until there are paying users.

### `funnel_freedom_report_exported` (D-60)

- **Where**: `app/dashboard/FreedomReport.tsx`, on Save as PDF, Download PNG
  or Copy as Markdown.
- **Properties**: `format` (`page`, `poster`, `timeline`, `reddit`) and
  `branded` (false without the UntilFire name; the poster, timeline and Reddit
  text are always unbranded). Never the plan's amounts, ages or dates.

### `header_auth_cta_clicked`

- **Where**: the logged-out site header link to `/login` (`app/components/SiteHeader.tsx`). One link, in the top bar on desktop and on a phone. It is not a second control inside the dropdown.
- **Properties**: `surface` (`website`), `location` (`header` above 760px, `mobile_menu` at 760px and below), `label` (`log_in_or_sign_up`). `funnel_event_version` is added by the shared helper. No account or money fields.
- The visible label is "Log in or sign up". The address stays `/login`.

## Adding a new event

1. Add the event name to `FunnelEvents` in `lib/analytics-events.ts`.
2. Add a property interface and helper in `lib/analytics.ts` (or
   `lib/analytics-server.ts` for server-only events).
3. Call the helper from exactly one site.
4. Document the event in this file.

## Verification

- The smoke window for this issue is the first 24 hours after deploy.
  Acceptance is non-zero counts for the public-calculator events
  (`funnel_landing_viewed`, `funnel_calculator_step_viewed`,
  `funnel_calculator_revealed`).
- The PostHog project for verification is the one configured by
  `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST` (see Vercel env).
# City-guide plan entry (7 October 2026)

`funnel_city_plan_started` fires on the primary city-guide plan link. Properties:
`city_key`, `city_slug`, `source` (`fire-number-{slug}`), `placement` (`city_guide`),
and `funnel_event_version`. These are public guide identifiers, not the visitor's
personal finances or precise location. Pageviews provide the visitor denominator;
follow the existing reveal, signup-completed and dashboard-first-view events to
measure conversion and activation. Deduplicate by visitor/session, exclude
internal traffic, and do not count a click as a signup.
