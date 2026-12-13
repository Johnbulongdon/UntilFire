// Client-side funnel instrumentation. Wraps posthog-js so call sites import
// typed helpers (e.g. trackCalculatorStepViewed) rather than reaching into
// posthog directly — this keeps event names and property contracts pinned to
// lib/analytics-events.ts.

'use client';

import posthog from 'posthog-js';
import {
  FunnelEvents,
  PRO_PLAN_ANALYTICS,
  CALCULATOR_STEP_INDEX,
  bucketUSD,
  bucketYears,
  withVersion,
  type CalculatorStepId,
  type CalculatorStepProperties,
  type CalculatorRevealedProperties,
  type RevealCtaClickedProperties,
  type GuestHomeViewedProperties,
  type GuestHomeRedirectedProperties,
  type GuestHomeRedirectReason,
  type GuestSaveClickedProperties,
  type GuestSavePlacement,
  type RevealCtaPlacement,
  type RevealStepId,
  type RevealStepViewedProperties,
  type SignupStartedProperties,
  type SignupCompletedProperties,
  type SignupNewUserProperties,
  type DashboardFirstViewProperties,
  type PaywallProperties,
  type CheckoutStartedProperties,
  type FireTypeStartedProperties,
  type FireTypeCompletedProperties,
  type FireTypeSharedProperties,
  type FreedomYearSharedProperties,
  type SkyCardSharedProperties,
  type FireTypeCtaClickedProperties,
  type HysaEmptyStateCtaClickedProperties,
  type NextMoveViewedProperties,
  type NextMoveOpenedProperties,
  type ScenarioTestedProperties,
  type ScenarioAcceptedProperties,
  type TxRangeChangedProperties,
  type TxViewChangedProperties,
  type TxReviewOpenedProperties,
  type TxFlagResolvedProperties,
  type CardAdviceViewedProperties,
  type DataExportedProperties,
  type ExploreViewedProperties,
  type FreedomReportExportedProperties,
  type ExploreCityOpenedProperties,
  type ExploreModeChangedProperties,
  type PlanCompareProperties,
  type CancelFlowProperties,
  type SetupChecklistProperties,
  type ExploreStarredProperties,
  type HeaderAuthCtaClickedProperties,
  type HeaderAuthCtaLocation,
} from './analytics-events';

function isClient(): boolean {
  return typeof window !== 'undefined';
}

/** Public city keys only; no visitor's finances or precise location. */
export function trackCityPlanStarted(cityKey: string, citySlug: string) {
  capture(FunnelEvents.CITY_PLAN_STARTED, withVersion({ city_key: cityKey, city_slug: citySlug, source: `fire-number-${citySlug}`, placement: 'city_guide' }));
}

/**
 * Whose activity is the founder's own, and whose is a real visitor.
 *
 * PostHog had no way to tell the two apart: identify() sent a bare user id
 * and no person properties at all, so there was nothing to filter on and
 * every insight mixed developer sessions in with the public. Over one
 * 30-day window that was 72% of all recorded events.
 *
 * Supabase user ids, not emails — the id is already the distinct_id on
 * every event this browser sends, so putting it in a NEXT_PUBLIC variable
 * exposes nothing that PostHog is not already being told, while an email
 * would be newly readable in the client bundle.
 *
 * The existing $host filter already excludes localhost. This covers the
 * other half: the founder using the real site in a real browser.
 */
const INTERNAL_USER_IDS = (process.env.NEXT_PUBLIC_INTERNAL_USER_IDS ?? '')
  .split(',')
  .map((id) => id.trim().toLowerCase())
  .filter(Boolean);

/**
 * A test run through the funnel, flagged before it pollutes anything.
 *
 * The landing page sends a signed-in visitor straight to the dashboard, so
 * the only way to walk the funnel as a visitor was an incognito window — and
 * incognito gets a fresh PostHog id every session, which is a brand-new
 * "visitor" in the numbers every single time. `?uf_internal=1` fixes both
 * ends: HomeClient skips the redirect, so testing while signed in works, and
 * a run that is still signed out identifies as one fixed internal tester
 * rather than an endless supply of phantom first-time visitors.
 *
 * Persisted, because the flag is set on the landing URL and the run
 * continues through pages that do not carry it. localStorage in an incognito
 * window lives exactly as long as the window does, which is the right
 * lifetime.
 */
const INTERNAL_FLAG_KEY = 'uf_internal';
export const INTERNAL_TEST_DISTINCT_ID = 'uf-internal-tester';

export function isInternalTestSession(): boolean {
  if (!isClient()) return false;
  try {
    if (new URLSearchParams(window.location.search).get(INTERNAL_FLAG_KEY) === '1') {
      window.localStorage.setItem(INTERNAL_FLAG_KEY, '1');
      return true;
    }
    return window.localStorage.getItem(INTERNAL_FLAG_KEY) === '1';
  } catch {
    // Private-mode storage can throw. The URL alone still flags the page.
    try {
      return new URLSearchParams(window.location.search).get(INTERNAL_FLAG_KEY) === '1';
    } catch { return false; }
  }
}

/**
 * Identify a signed-out test run as the internal tester.
 *
 * identify() rather than setPersonProperties(): under `identified_only`
 * person profiles an anonymous visitor may have no profile to write a
 * property to, and identify creates one either way. Every signed-out test
 * run therefore collapses into the same flagged person instead of adding
 * another visitor to the funnel.
 */
export function markInternalTester() {
  if (!isClient()) return;
  try {
    posthog.identify(INTERNAL_TEST_DISTINCT_ID, { is_internal: true });
  } catch {}
}

export function isInternalUser(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return INTERNAL_USER_IDS.includes(userId.toLowerCase());
}

function capture(
  event: string,
  properties: object,
  options?: { sendInstantly?: boolean },
) {
  if (!isClient()) return;
  try {
    posthog.capture(
      event,
      properties as Record<string, unknown>,
      options?.sendInstantly ? { send_instantly: true } : undefined,
    );
  } catch {
    // Analytics must never break product code paths.
  }
}

/**
 * Safe to call on every page load — identify is idempotent, and it is what
 * puts is_internal on the person. Set explicitly either way rather than only
 * on internal users: "is_internal is not true" then means "we checked", not
 * "the property never arrived".
 */
export function identifyUser(userId: string) {
  if (!isClient() || !userId) return;
  try {
    posthog.identify(userId, { is_internal: isInternalUser(userId) });
  } catch {}
}

export function resetUser() {
  if (!isClient()) return;
  try {
    posthog.reset();
  } catch {}
}

export function trackLandingViewed(landingSource?: string) {
  capture(
    FunnelEvents.LANDING_VIEWED,
    withVersion(landingSource ? { landing_source: landingSource } : {}),
  );
}

export function trackCalculatorStepViewed(
  stepId: CalculatorStepId,
  landingSource?: string,
) {
  const props: CalculatorStepProperties = withVersion({
    step_id: stepId,
    step_index: CALCULATOR_STEP_INDEX[stepId],
    ...(landingSource ? { landing_source: landingSource } : {}),
  });
  capture(FunnelEvents.CALCULATOR_STEP_VIEWED, props);
}

export function trackCalculatorRevealed(input: {
  stateKey: string;
  isCustomCity: boolean;
  fireTarget: number;
  yearsToFire: number | null;
  landingSource?: string;
}) {
  const props: CalculatorRevealedProperties = withVersion({
    state_key: input.stateKey,
    is_custom_city: input.isCustomCity,
    fire_target_bucket: bucketUSD(input.fireTarget),
    years_to_fire_bucket: input.yearsToFire === null ? "not_reached" : bucketYears(input.yearsToFire),
    ...(input.landingSource ? { landing_source: input.landingSource } : {}),
  });
  capture(FunnelEvents.CALCULATOR_REVEALED, props);
}

export function trackSignupStarted(input: {
  fromCalculator: boolean;
  authProvider: 'google' | 'email';
  stateKey?: string;
  landingSource?: string;
}) {
  const props: SignupStartedProperties = withVersion({
    from_calculator: input.fromCalculator,
    auth_provider: input.authProvider,
    ...(input.stateKey ? { state_key: input.stateKey } : {}),
    ...(input.landingSource ? { landing_source: input.landingSource } : {}),
  });
  capture(FunnelEvents.SIGNUP_STARTED, props);
}

export function trackSignupCompleted(input: { isNewUser: boolean; authProvider: string }) {
  const props: SignupCompletedProperties = withVersion({
    is_new_user: input.isNewUser,
    auth_provider: input.authProvider,
  });
  // send_instantly: fires right before a hard navigation in the OAuth
  // callback; queued events would otherwise be dropped on page unload.
  capture(FunnelEvents.SIGNUP_COMPLETED, props, { sendInstantly: true });
}

/**
 * Once per new website account. Same instant-send as trackSignupCompleted,
 * because both fire and then the page navigates. Internal accounts are not
 * sent: NEXT_PUBLIC_INTERNAL_USER_IDS is the exclusion, and identify still
 * sets is_internal for the project filter.
 */
export function trackSignupNewUser(input: { userId: string; authProvider: string }) {
  if (isInternalUser(input.userId)) return;
  // Built as the interface, not passed through withVersion's generic: that
  // widens `true` and `'web'` to boolean and string.
  const props: SignupNewUserProperties = {
    is_new_user: true,
    auth_provider: input.authProvider,
    platform: 'web',
    ...withVersion({}),
  };
  capture(FunnelEvents.SIGNUP_NEW_USER, props, { sendInstantly: true });
}

export function trackDashboardFirstView(input: {
  hadCalculatorPrefill: boolean;
  viaUpgrade: boolean;
  scenarioId?: string;
}) {
  const props: DashboardFirstViewProperties = withVersion({
    had_calculator_prefill: input.hadCalculatorPrefill,
    via_upgrade: input.viaUpgrade,
    ...(input.scenarioId ? { scenario_id: input.scenarioId } : {}),
  });
  capture(FunnelEvents.DASHBOARD_FIRST_VIEW, props);
}

export function trackPaywallViewed(input: { source: string; priceId?: string }) {
  const props: PaywallProperties = withVersion({
    plan: PRO_PLAN_ANALYTICS.plan,
    price_monthly: PRO_PLAN_ANALYTICS.priceMonthly,
    ...(input.priceId ? { price_id: input.priceId } : {}),
    source: input.source,
  });
  capture(FunnelEvents.PAYWALL_VIEWED, props);
}

export function trackCheckoutStarted(input: { source: string; priceId?: string }) {
  const props: CheckoutStartedProperties = withVersion({
    plan: PRO_PLAN_ANALYTICS.plan,
    price_monthly: PRO_PLAN_ANALYTICS.priceMonthly,
    ...(input.priceId ? { price_id: input.priceId } : {}),
    source: input.source,
  });
  capture(FunnelEvents.CHECKOUT_STARTED, props);
}

export function trackFireTypeStarted(input: { source?: string }) {
  const props: FireTypeStartedProperties = withVersion({
    ...(input.source ? { source: input.source } : {}),
  });
  capture(FunnelEvents.FIRE_TYPE_STARTED, props);
}

export function trackFireTypeCompleted(input: { fireTypeCode: string; source?: string }) {
  const props: FireTypeCompletedProperties = withVersion({
    fire_type_code: input.fireTypeCode,
    fire_type_axes: input.fireTypeCode,
    ...(input.source ? { source: input.source } : {}),
  });
  capture(FunnelEvents.FIRE_TYPE_COMPLETED, props);
}

export function trackFireTypeShared(input: { fireTypeCode: string; shareMethod: 'native' | 'clipboard' }) {
  const props: FireTypeSharedProperties = withVersion({
    fire_type_code: input.fireTypeCode,
    fire_type_axes: input.fireTypeCode,
    share_method: input.shareMethod,
  });
  capture(FunnelEvents.FIRE_TYPE_SHARED, props);
}

export function trackFreedomYearShared(input: { shareMethod: 'native' | 'clipboard' }) {
  const props: FreedomYearSharedProperties = withVersion({ share_method: input.shareMethod });
  capture(FunnelEvents.FREEDOM_YEAR_SHARED, props);
}

export function trackSkyCardShared(input: { shareMethod: 'native' | 'download' }) {
  const props: SkyCardSharedProperties = withVersion({ share_method: input.shareMethod });
  capture(FunnelEvents.SKY_CARD_SHARED, props);
}

export function trackFireTypeCtaClicked(input: { fireTypeCode: string; source?: string }) {
  const props: FireTypeCtaClickedProperties = withVersion({
    fire_type_code: input.fireTypeCode,
    fire_type_axes: input.fireTypeCode,
    ...(input.source ? { source: input.source } : {}),
  });
  capture(FunnelEvents.FIRE_TYPE_CTA_CLICKED, props);
}

export function trackHysaEmptyStateCtaClicked(input: {
  cta: 'learn_more' | 'connect_account' | 'see_offers';
  destination: 'apy_calculator' | 'plaid_connect' | 'offers';
  placement?: 'assets_empty_state';
}) {
  const props: HysaEmptyStateCtaClickedProperties = withVersion({
    cta: input.cta,
    destination: input.destination,
    placement: input.placement ?? 'assets_empty_state',
  });
  capture(FunnelEvents.HYSA_EMPTY_STATE_CTA_CLICKED, props);
}

/** Once per step per reveal; RevealFlow keeps the seen set. */
export function trackRevealStepViewed(input: { stepId: RevealStepId; stepIndex: number }) {
  const props: RevealStepViewedProperties = withVersion({
    step_id: input.stepId,
    step_index: input.stepIndex,
  });
  capture(FunnelEvents.REVEAL_STEP_VIEWED, props);
}

export function trackRevealCtaClicked(input: {
  placement: RevealCtaPlacement;
  landingSource?: string;
}) {
  const props: RevealCtaClickedProperties = withVersion({
    placement: input.placement,
    ...(input.landingSource ? { landing_source: input.landingSource } : {}),
  });
  // sendInstantly: sign-in or /login follows immediately, and a
  // queued event can lose the race with the unload.
  capture(FunnelEvents.REVEAL_CTA_CLICKED, props, { sendInstantly: true });
}

/** Once per visit to the guest Home preview (/preview). */
export function trackGuestHomeViewed(input: { hasAge: boolean; landingSource?: string }) {
  const props: GuestHomeViewedProperties = withVersion({
    has_age: input.hasAge,
    ...(input.landingSource ? { landing_source: input.landingSource } : {}),
  });
  capture(FunnelEvents.GUEST_HOME_VIEWED, props);
}

/** /preview opened with no kept answers, just before the redirect to the calculator. */
export function trackGuestHomeRedirected(input: { reason: GuestHomeRedirectReason }) {
  const props: GuestHomeRedirectedProperties = withVersion({ reason: input.reason });
  // sendInstantly: router.replace follows immediately.
  capture(FunnelEvents.GUEST_HOME_REDIRECTED, props, { sendInstantly: true });
}

/** A tap on "Save your plan" (or a card button) inside the guest Home; the sign-up sheet opens. */
export function trackGuestSaveClicked(input: { placement: GuestSavePlacement; landingSource?: string }) {
  const props: GuestSaveClickedProperties = withVersion({
    placement: input.placement,
    ...(input.landingSource ? { landing_source: input.landingSource } : {}),
  });
  capture(FunnelEvents.GUEST_SAVE_CLICKED, props);
}

export function trackNextMoveViewed(input: { moveCount: number; topPriority: number }) {
  const props: NextMoveViewedProperties = withVersion({
    move_count: input.moveCount,
    top_priority: input.topPriority,
  });
  capture(FunnelEvents.NEXT_MOVE_VIEWED, props);
}

export function trackNextMoveOpened(input: { topPriority: number }) {
  const props: NextMoveOpenedProperties = withVersion({
    top_priority: input.topPriority,
  });
  capture(FunnelEvents.NEXT_MOVE_OPENED, props);
}

export function trackScenarioTested(input: { scenarioIndex: number; scenarioLabel: string; deltaYears: number }) {
  const props: ScenarioTestedProperties = withVersion({
    scenario_index: input.scenarioIndex,
    scenario_label: input.scenarioLabel,
    delta_years_rounded: Math.round(input.deltaYears * 10) / 10,
  });
  capture(FunnelEvents.SCENARIO_TESTED, props);
}

export function trackScenarioAccepted(input: { scenarioIndex: number; scenarioLabel: string; deltaYears: number }) {
  const props: ScenarioAcceptedProperties = withVersion({
    scenario_index: input.scenarioIndex,
    scenario_label: input.scenarioLabel,
    delta_years_rounded: Math.round(input.deltaYears * 10) / 10,
  });
  // send_instantly: onSave navigates to /login right after this fires;
  // queued events would otherwise be dropped on page unload, same reasoning
  // as trackSignupCompleted above.
  capture(FunnelEvents.SCENARIO_ACCEPTED, props, { sendInstantly: true });
}

// Transactions page (D-31). Counts and enums only: no amounts, no merchants.
const PRESETS = new Set(['1', '3', '6', '12', 'ytd']);
export function trackTxRangeChanged(input: { preset: number | 'ytd'; months: number }) {
  const preset = String(input.preset);
  const props: TxRangeChangedProperties = withVersion({ range_preset: PRESETS.has(preset) ? preset : 'custom', range_months: input.months });
  capture(FunnelEvents.TX_RANGE_CHANGED, props);
}
export function trackTxViewChanged(input: { view: 'line' | 'bars' | 'cal'; months: number }) {
  const props: TxViewChangedProperties = withVersion({ view: input.view, range_months: input.months });
  capture(FunnelEvents.TX_VIEW_CHANGED, props);
}
export function trackTxReviewOpened(input: { needCount: number; months: number }) {
  const props: TxReviewOpenedProperties = withVersion({ need_count: input.needCount, range_months: input.months });
  capture(FunnelEvents.TX_REVIEW_OPENED, props);
}
export function trackTxFlagResolved(input: { flag: 'card_payment' | 'duplicate' | 'large' | 'bill'; confirmed: boolean }) {
  const props: TxFlagResolvedProperties = withVersion({ flag: input.flag, confirmed: input.confirmed });
  capture(FunnelEvents.TX_FLAG_RESOLVED, props);
}
export function trackDataExported(input: { file: 'transactions_csv' | 'everything_json'; ok: boolean }) {
  const props: DataExportedProperties = withVersion({ file: input.file, ok: input.ok });
  capture(FunnelEvents.DATA_EXPORTED, props);
}

/** Profile > My cards. Which action only; never a card name, rate or account. */
export function trackCardAction(action: 'added' | 'toggled' | 'deleted') {
  const event = action === 'added' ? FunnelEvents.CARD_ADDED : action === 'toggled' ? FunnelEvents.CARD_TOGGLED : FunnelEvents.CARD_DELETED;
  capture(event, withVersion({}));
}

/** Insights > Use the right card was shown: which state, and whether any money was missed. */
export function trackCardAdviceViewed(input: { state: CardAdviceViewedProperties['state']; missedAny: boolean }) {
  const props: CardAdviceViewedProperties = withVersion({ state: input.state, missed_any: input.missedAny });
  capture(FunnelEvents.CARD_ADVICE_VIEWED, props);
}

/** The Today card was tapped through to Insights. */
export function trackCardTipOpened() {
  capture(FunnelEvents.CARD_TIP_OPENED, withVersion({}));
}

/** The one-page plan saved as a PDF (D-60). Never the plan's numbers. */
export function trackFreedomReportExported(input: { format: FreedomReportExportedProperties['format']; branded: boolean }) {
  const props: FreedomReportExportedProperties = withVersion({ format: input.format, branded: input.branded });
  capture(FunnelEvents.FREEDOM_REPORT_EXPORTED, props);
}

export function trackExploreViewed(input: { has_plan: boolean }) {
  const props: ExploreViewedProperties = withVersion({ has_plan: input.has_plan });
  capture(FunnelEvents.EXPLORE_VIEWED, props);
}

export function trackExploreCityOpened(input: { mode: 'monthly' | 'year' | 'age' | 'badge' }) {
  const props: ExploreCityOpenedProperties = withVersion({ mode: input.mode });
  capture(FunnelEvents.EXPLORE_CITY_OPENED, props);
}

export function trackExploreModeChanged(input: { mode: 'monthly' | 'year' | 'age' | 'badge' }) {
  const props: ExploreModeChangedProperties = withVersion({ mode: input.mode });
  capture(FunnelEvents.EXPLORE_MODE_CHANGED, props);
}

export function trackExploreStarred(input: { starred: boolean }) {
  const props: ExploreStarredProperties = withVersion({ starred: input.starred });
  capture(FunnelEvents.EXPLORE_STARRED, props);
}

/** Plan → Compare (D-69): a change added, a what-if saved, used as the plan, or discarded. Never the numbers. */
export function trackPlanCompare(input: { action: PlanCompareProperties['action'] }) {
  const props: PlanCompareProperties = withVersion({ action: input.action });
  capture(FunnelEvents.PLAN_COMPARE, props);
}

export function trackCancelFlow(input: { step: CancelFlowProperties['step']; reason?: string }) {
  const props: CancelFlowProperties = withVersion({ step: input.step, ...(input.reason ? { reason: input.reason } : {}) });
  capture(FunnelEvents.CANCEL_FLOW, props);
}

export function trackSetupChecklist(input: Omit<SetupChecklistProperties, 'funnel_event_version'>) {
  const props: SetupChecklistProperties = withVersion(input);
  capture(FunnelEvents.SETUP_CHECKLIST, props);
}

export function trackExplorePlanStarted() {
  capture(FunnelEvents.EXPLORE_PLAN_STARTED, withVersion({}));
}

/** Logged-out header "Log in or sign up". sendInstantly: the link opens /login at once. */
export function trackHeaderAuthCtaClicked(location: HeaderAuthCtaLocation) {
  const input: Omit<HeaderAuthCtaClickedProperties, 'funnel_event_version'> = {
    surface: 'website',
    location,
    label: 'log_in_or_sign_up',
  };
  const props: HeaderAuthCtaClickedProperties = withVersion(input);
  capture(FunnelEvents.HEADER_AUTH_CTA_CLICKED, props, { sendInstantly: true });
}
