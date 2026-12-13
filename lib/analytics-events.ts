// Funnel event contract — single source of truth.
//
// See docs/analytics/EVENTS.md for the human-readable spec. Any new event or
// property must be added here first; instrumentation imports from this module
// so a typo in a call site is a TypeScript error rather than a silently
// renamed event in PostHog.

import { PRO_MONTHLY_USD } from './pricing';

export const FUNNEL_EVENT_VERSION = 1;

export const PRO_PLAN_ANALYTICS = {
  plan: 'pro',
  priceMonthly: PRO_MONTHLY_USD,
} as const;

export const FunnelEvents = {
  LANDING_VIEWED: 'funnel_landing_viewed',
  CITY_PLAN_STARTED: 'funnel_city_plan_started',
  CALCULATOR_STEP_VIEWED: 'funnel_calculator_step_viewed',
  CALCULATOR_REVEALED: 'funnel_calculator_revealed',
  // The reveal's own CTA, which is not the same moment as SIGNUP_STARTED:
  // that one fires on the login page's Google button. Without this event the
  // whole span between seeing a freedom date and choosing to sign in is one
  // unexplained drop, and a reveal that does not persuade looks identical to
  // a login page nobody trusts.
  REVEAL_CTA_CLICKED: 'funnel_reveal_cta_clicked',
  // Each result step, once per reveal. REVEAL_CTA_CLICKED only says who
  // clicked save; this says where everyone else stopped: on the freedom date
  // itself, somewhere in the middle, or on the save step without clicking.
  REVEAL_STEP_VIEWED: 'funnel_reveal_step_viewed',
  // Guest Home (peek before sign-up, 2026-12-06): the read-only preview of Home
  // built from the calculator answers, and the save click inside it.
  GUEST_HOME_VIEWED: 'funnel_guest_home_viewed',
  GUEST_SAVE_CLICKED: 'funnel_guest_save_clicked',
  // /preview opened with no kept answers; the visitor is sent back to the calculator.
  GUEST_HOME_REDIRECTED: 'funnel_guest_home_redirected',
  SIGNUP_STARTED: 'funnel_signup_started',
  // Every sign-in, including people coming back. Kept so existing insights
  // stay valid. New accounts are SIGNUP_NEW_USER.
  SIGNUP_COMPLETED: 'funnel_signup_completed',
  // One event per genuinely new website account. The phone has no separate
  // name: it emits SIGNUP_COMPLETED only from a first sign-in.
  SIGNUP_NEW_USER: 'funnel_signup_new_user',
  DASHBOARD_FIRST_VIEW: 'funnel_dashboard_first_view',
  PAYWALL_VIEWED: 'funnel_paywall_viewed',
  CHECKOUT_STARTED: 'funnel_checkout_started',
  CHECKOUT_SUCCEEDED: 'funnel_checkout_succeeded',
  FIRE_TYPE_STARTED: 'funnel_fire_type_started',
  FIRE_TYPE_COMPLETED: 'funnel_fire_type_completed',
  FIRE_TYPE_SHARED: 'funnel_fire_type_shared',
  FIRE_TYPE_CTA_CLICKED: 'funnel_fire_type_cta_clicked',
  HYSA_EMPTY_STATE_CTA_CLICKED: 'funnel_hysa_empty_state_cta_clicked',
  // Tombstone, like step_id=currency below. The reveal once offered "or get
  // it by email" instead of an account; the form and its route are gone and
  // nothing emits this any more. The name stays so historical queries still
  // resolve, and so the next reader does not mistake a retired door for an
  // untracked one — an audit already made that mistake once.
  EMAIL_CAPTURE_SUBMITTED: 'funnel_email_capture_submitted',
  NEXT_MOVE_VIEWED: 'funnel_next_move_viewed',
  NEXT_MOVE_OPENED: 'funnel_next_move_opened',
  SCENARIO_TESTED: 'funnel_scenario_tested',
  SCENARIO_ACCEPTED: 'funnel_scenario_accepted',
  // Transactions page (D-31): whether longer ranges, the chart views, the
  // review and the "Worth a look" flags get used. Counts and enums only.
  TX_RANGE_CHANGED: 'funnel_tx_range_changed',
  TX_VIEW_CHANGED: 'funnel_tx_view_changed',
  TX_REVIEW_OPENED: 'funnel_tx_review_opened',
  TX_FLAG_RESOLVED: 'funnel_tx_flag_resolved',
  // Profile → Export your data (D-56): which file, and whether it worked. Never contents.
  DATA_EXPORTED: 'funnel_data_exported',
  // Profile → My cards (card helper): a card added, switched on or off, or deleted. No names or rates.
  CARD_ADDED: 'funnel_card_added',
  CARD_TOGGLED: 'funnel_card_toggled',
  CARD_DELETED: 'funnel_card_deleted',
  // Money > Insights > Use the right card, and its Today item (card helper step 3). A state or a tap, never names or amounts.
  CARD_ADVICE_VIEWED: 'funnel_card_advice_viewed',
  CARD_TIP_OPENED: 'funnel_card_tip_opened',
  EXPLORE_VIEWED: 'funnel_explore_viewed',
  EXPLORE_CITY_OPENED: 'funnel_explore_city_opened',
  EXPLORE_MODE_CHANGED: 'funnel_explore_mode_changed',
  EXPLORE_STARRED: 'funnel_explore_starred',
  EXPLORE_PLAN_STARTED: 'funnel_explore_plan_started',
  // The one-page plan saved as a PDF (D-60), with or without the UntilFire name.
  FREEDOM_REPORT_EXPORTED: 'funnel_freedom_report_exported',
  FREEDOM_YEAR_SHARED: 'funnel_freedom_year_shared',
  // The free-days sky picture (D-157): how it left the page, never the day count.
  SKY_CARD_SHARED: 'funnel_sky_card_shared',
  // Plan → Compare (D-69): what was done with life changes. Never ages, years, amounts or names.
  PLAN_COMPARE: 'funnel_plan_compare',
  // Profile → Cancel Pro (D-99): each step, and the one reason picked. Never the free-text note.
  CANCEL_FLOW: 'funnel_cancel_flow',
  // Home → Get set up: each step as it is finished, and the one-tap confirms. Never amounts or names.
  SETUP_CHECKLIST: 'funnel_setup_checklist',
  // Logged-out site header. The visible words are "Log in or sign up"; the
  // link is still /login. Name has no funnel_ prefix: it is a header click,
  // not a step in the numbered calculator funnel.
  HEADER_AUTH_CTA_CLICKED: 'header_auth_cta_clicked',
} as const;

export type FunnelEventName =
  (typeof FunnelEvents)[keyof typeof FunnelEvents];

export type CalculatorStepId = 'goal' | 'city' | 'currency' | 'income' | 'savings' | 'portfolio' | 'age';

export const CALCULATOR_STEP_INDEX: Record<CalculatorStepId, number> = {
  city: 1,
  currency: 2, // removed from normal flow; index kept as tombstone for historical funnel data
  income: 3,
  savings: 4,
  portfolio: 5,
  age: 6, // its own step since D-50; portfolio no longer includes age
  goal: 0, // added after city/income/savings/portfolio were indexed; kept separate so historical data is untouched
};

// Coarse buckets keep individual users from being re-identified by their
// exact FIRE number / timeline. The contract is "bucket, never raw amount".
export function bucketUSD(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'unknown';
  if (amount < 250_000) return 'lt_250k';
  if (amount < 500_000) return '250k_500k';
  if (amount < 1_000_000) return '500k_1m';
  if (amount < 2_000_000) return '1m_2m';
  if (amount < 5_000_000) return '2m_5m';
  return 'gte_5m';
}

export function bucketYears(years: number): string {
  if (!Number.isFinite(years) || years < 0) return 'unknown';
  if (years < 5) return 'lt_5';
  if (years < 10) return '5_10';
  if (years < 20) return '10_20';
  if (years < 30) return '20_30';
  return 'gte_30';
}

export interface BaseFunnelProperties {
  funnel_event_version: number;
}

export interface CalculatorStepProperties extends BaseFunnelProperties {
  step_id: CalculatorStepId;
  step_index: number;
  landing_source?: string;
}

export interface CalculatorRevealedProperties extends BaseFunnelProperties {
  state_key: string;
  is_custom_city: boolean;
  fire_target_bucket: string;
  years_to_fire_bucket: string;
  landing_source?: string;
}

export type RevealCtaPlacement = 'reveal_save_step' | 'unreachable' | 'guest_home' | 'see_home';

/** The result steps in RevealFlow, in order. `unreachable` is the single
 *  screen shown instead when the inputs never reach the freedom number. */
export type RevealStepId =
  | 'freedom_age' | 'life_years' | 'freedom_number' | 'stack_up' | 'expat' | 'save'
  | 'savings_pace' | 'first_step' | 'stars' | 'unreachable';

export const REVEAL_STEP_IDS: Record<number, RevealStepId> = {
  2: 'freedom_age',
  3: 'life_years',
  4: 'freedom_number',
  5: 'stack_up',
  6: 'expat',
  7: 'save',
  8: 'savings_pace', // retired 2026-11-08 (D-144); kept for older data
  9: 'first_step',
  10: 'stars', // your sky (free days as stars), added 2026-12-06; shows right before save (7)
};

export interface RevealStepViewedProperties extends BaseFunnelProperties {
  step_id: RevealStepId;
  /** RevealFlow's stable step index, 2–10 (1 is loading; 10 "stars" comes right before save at 7). */
  step_index: number;
}

export interface RevealCtaClickedProperties extends BaseFunnelProperties {
  placement: RevealCtaPlacement;
  landing_source?: string;
}

export type GuestSavePlacement = 'sticky_bar' | 'freedom_card' | 'next_move';

export interface GuestHomeViewedProperties extends BaseFunnelProperties {
  /** True when the freedom age (not only the year) was shown. */
  has_age: boolean;
  landing_source?: string;
}

export type GuestHomeRedirectReason = 'no_result';

export interface GuestHomeRedirectedProperties extends BaseFunnelProperties {
  reason: GuestHomeRedirectReason;
}

export interface GuestSaveClickedProperties extends BaseFunnelProperties {
  placement: GuestSavePlacement;
  landing_source?: string;
}

export interface SignupStartedProperties extends BaseFunnelProperties {
  from_calculator: boolean;
  /** Which way in was chosen. Sent from 2026-09-24; absent before, when
   *  Google was the only option. For email, this fires when a code is sent. */
  auth_provider: 'google' | 'email';
  state_key?: string;
  landing_source?: string;
}

export interface SignupCompletedProperties extends BaseFunnelProperties {
  is_new_user: boolean;
  auth_provider: string;
}

/** Website-only. `is_new_user` is always true; the event is not sent otherwise. */
export interface SignupNewUserProperties extends BaseFunnelProperties {
  is_new_user: true;
  auth_provider: string;
  platform: 'web';
}

export interface DashboardFirstViewProperties extends BaseFunnelProperties {
  had_calculator_prefill: boolean;
  via_upgrade: boolean;
  scenario_id?: string;
}

export interface PaywallProperties extends BaseFunnelProperties {
  plan: string;
  price_monthly: number;
  price_id?: string;
  source: string;
}

export interface CheckoutStartedProperties extends BaseFunnelProperties {
  plan: string;
  price_monthly: number;
  price_id?: string;
  source: string;
}

export interface CheckoutSucceededServerProperties extends BaseFunnelProperties {
  plan: string;
  price_monthly: number;
  price_id?: string;
  stripe_session_id: string;
  mode: string;
  source: 'stripe_webhook';
}

export interface FireTypeStartedProperties extends BaseFunnelProperties {
  source?: string;
}

export interface FireTypeCompletedProperties extends BaseFunnelProperties {
  fire_type_code: string;
  fire_type_axes?: string;
  source?: string;
}

export interface FireTypeSharedProperties extends BaseFunnelProperties {
  fire_type_code: string;
  fire_type_axes?: string;
  share_method: 'native' | 'clipboard';
}

export interface FireTypeCtaClickedProperties extends BaseFunnelProperties {
  fire_type_code: string;
  fire_type_axes?: string;
  source?: string;
}

export interface HysaEmptyStateCtaClickedProperties extends BaseFunnelProperties {
  cta: 'learn_more' | 'connect_account' | 'see_offers';
  destination: 'apy_calculator' | 'plaid_connect' | 'offers';
  placement: 'assets_empty_state';
}

export interface NextMoveViewedProperties extends BaseFunnelProperties {
  move_count: number;
  // 0 for a generic move; >0 marks the emergency-fund-first rule (the
  // priority values that DashTab's topTasks ranking assigns to safety-net
  // tasks), so this alone answers "did the safety rule fire" without
  // needing the task's label text.
  top_priority: number;
}

export interface NextMoveOpenedProperties extends BaseFunnelProperties {
  // Same rationale as NextMoveViewedProperties.top_priority: identifies
  // whether the safety-first rule is the move being opened without sending
  // the task's label text (which interpolates a dollar amount).
  top_priority: number;
}

export interface ScenarioTestedProperties extends BaseFunnelProperties {
  scenario_index: number;
  scenario_label: string;
  // Relative shift between scenarios (sooner/later), not an absolute
  // years-to-FIRE figure — the bucketing rule above exists to stop an
  // absolute timeline identifying someone; a 1.8-year delta between two
  // hypotheticals doesn't, so it's sent as a rounded number, not a bucket.
  delta_years_rounded: number;
}

export interface ScenarioAcceptedProperties extends BaseFunnelProperties {
  scenario_index: number;
  scenario_label: string;
  delta_years_rounded: number;
}

export function withVersion<P extends Record<string, unknown>>(
  props: P,
): P & BaseFunnelProperties {
  return { ...props, funnel_event_version: FUNNEL_EVENT_VERSION };
}

export interface TxRangeChangedProperties extends BaseFunnelProperties {
  range_preset: string; // "1" | "3" | "6" | "12" | "ytd" | "custom"
  range_months: number;
}
export interface TxViewChangedProperties extends BaseFunnelProperties {
  view: 'line' | 'bars' | 'cal';
  range_months: number;
}
export interface TxReviewOpenedProperties extends BaseFunnelProperties {
  need_count: number;
  range_months: number;
}
export interface TxFlagResolvedProperties extends BaseFunnelProperties {
  flag: 'card_payment' | 'duplicate' | 'large' | 'bill';
  confirmed: boolean;
}
export interface DataExportedProperties extends BaseFunnelProperties {
  file: 'transactions_csv' | 'everything_json';
  ok: boolean;
}

export interface CardAdviceViewedProperties extends BaseFunnelProperties { state: 'ready' | 'no_cards' | 'no_data'; missed_any: boolean }

/** Explore (D-58). No city names or amounts: what was used, not what was looked at. */
export interface ExploreViewedProperties extends BaseFunnelProperties { has_plan: boolean }
export interface ExploreCityOpenedProperties extends BaseFunnelProperties { mode: 'monthly' | 'year' | 'age' | 'badge' }
export interface ExploreModeChangedProperties extends BaseFunnelProperties { mode: 'monthly' | 'year' | 'age' | 'badge' }
export interface PlanCompareProperties extends BaseFunnelProperties {
  action: 'added' | 'saved' | 'used' | 'discarded';
}
export interface ExploreStarredProperties extends BaseFunnelProperties { starred: boolean }
export interface FreedomReportExportedProperties extends BaseFunnelProperties { format: 'page' | 'poster' | 'timeline' | 'reddit'; branded: boolean }
/** D-98: the year itself is never sent, only how it was shared. */
export interface FreedomYearSharedProperties extends BaseFunnelProperties { share_method: 'native' | 'clipboard' }
/** D-157: the day count is never sent, only how the picture was shared. */
export interface SkyCardSharedProperties extends BaseFunnelProperties { share_method: 'native' | 'download' }
/** D-99: `reason` is a key from lib/cancel-reasons, only once one is picked. */
export interface CancelFlowProperties extends BaseFunnelProperties {
  step: 'opened' | 'reason' | 'kept' | 'cancelled' | 'resumed';
  reason?: string;
}
export type HeaderAuthCtaLocation = 'header' | 'mobile_menu';

/** Logged-out header link to /login. No account or money fields. */
export interface HeaderAuthCtaClickedProperties extends BaseFunnelProperties {
  surface: 'website';
  location: HeaderAuthCtaLocation;
  label: 'log_in_or_sign_up';
}

/** Get set up: `step` is a lib/setup-steps id; `done_count` is how many of the five are done after it. */
export interface SetupChecklistProperties extends BaseFunnelProperties {
  action: 'step_done' | 'found_confirmed' | 'opened' | 'folded' | 'finished';
  step?: 'income' | 'bank' | 'payday' | 'bills' | 'budget';
  done_count?: number;
  /** found_confirmed only: how many found items were added. */
  added?: number;
}
