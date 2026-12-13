"use client";
import { extraPayMonths } from '@/lib/pay-months';
import { paydaySpending, paydayRemainder, safeToSpendToday } from '@/lib/payday-spending';
import { paydayPlan } from '@/lib/payday-plan';
import { monthStory, storyMonth, type StoryRow } from '@/lib/month-story';

import { TAX_ESTIMATES_AVAILABLE } from "@/lib/release-gates";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import TransactionsTab from "./TransactionsTab";
import PlaidConnect, { type PlaidItem } from "./PlaidConnect";
import UpgradeModal from "./UpgradeModal";
import TourModal from "./TourModal";
import CitizenshipTab from "./CitizenshipTab";
import OnboardingModal from "./OnboardingModal";
import SavedPlanLoading from "./SavedPlanLoading";
import MotionScene from "@/app/components/motion/MotionScene";
import { CITIES, STATE_TAX, TAX_US_STATES } from "@/lib/fire-data";
import LearnTab from "./LearnTab";
import ContributionsTab from "./ContributionsTab";
import CompareCard from "./CompareCard";
import NextContributionCard, { useContributionPlan } from "./NextContributionCard";
import TodayStrip from "./TodayStrip";
import FreeDaysStarlight from "./FreeDaysStarlight";
import PageSky from "@/components/ui/PageSky";
import { monthGain } from "@/lib/starfield";
import MonthStory from "./MonthStory";
import { emergencyFundFromPlan, measuredEmergencyFund, type AccountFacts } from "@/lib/contribution-ladder";
import { goalMonthly, goalRungs, type GoalLike } from "@/lib/goal-monthly";
import { retirementCash, DEFAULT_CASH_GROWTH, bridgeRequired } from "@/lib/freedom-cash";
import { spendingAverage } from "@/lib/real-spending";
import { carriedCards, freedomDebt } from "@/lib/freedom-debt";
import { applyAccountShares, readAccountShares, shareOf, SHARED_PCT, type AccountShares } from "@/lib/account-share";
import { billCategorySet } from "@/lib/bill-categories";
import { everydayByDay, everydayLeft } from "@/lib/everyday-left";
import { ladderViewFromPlan } from "@/lib/contribution-ladder";
import { isSnoozed, pickNextMove, snooze } from "@/lib/next-move";
import { budgetNeeds, categoryNeed, inLastTwelve, transactionNeed, withRowNeed, type Need, type NeedOverrides } from "@/lib/needs";
import NeedsWantsDonut, { NEEDS_COLOR, WANTS_COLOR } from "./NeedsWantsDonut";
import { saveProfile } from "./NeedsWantsPanel";
import { useSavedEmergencyAccountIds } from "@/lib/contribution-store";
import type { Recurrence } from "@/lib/cashflow-forecast";
import { freeToSpend, nextPayday, untilPayday, type FreeToSpend, type SpendAccount } from "@/lib/free-to-spend";
import { paydayLine } from "@/lib/payday-line";
import { type Bill, budgetPath, daysOfMonths, everydayRate, forecastPath, guessBillCategory, occurrences, paidByName, presumePaid, rateSoFar, settleBill, unlinkedBillPayments } from "@/lib/spend-forecast";
import FreeToSpendRunway, { SpendingAccountChoices } from "./FreeToSpendRunway";
import FreeToSpendHome from "./FreeToSpendHome";
import SetupChecklist, { type AddedExpected } from "./SetupChecklist";
import { freeDays, freeDaysLabel, freeNextLabel, freePaceLabel, progressPercent } from "@/lib/freedom-progress";
import { SETUP_BUTTON, SETUP_FINISHED_KEY, SETUP_LABEL, SETUP_WHY, setupSteps, type SetupFacts, type SetupStepId } from "@/lib/setup-steps";
import type { IconName } from "@/components/ui";
import type { NextMove } from "@/lib/next-move";
import type { RawTx } from "@/lib/recurring-detect";
import { dividendCover } from "@/lib/dividend-cover";
import { FreedomCurve } from "./FreedomCurve";
import { FreedomCard, MonthCard, GlanceRow, HomeCardPrompt, NextMoveCard, UntilPaydayCard, type MonthCategory } from "./HomeCards";
import { PillTabs, MoneyHead, MoneyKey, MoneyList, MoneyRow, MoneyTrack, Fig, StackBar, PaceBar, MonthCalendar, BankLogo } from "./MoneyCards";
import { describeAccounts, isSavingsAccount, toCashAccounts } from "@/lib/emergency-fund-accounts";
import { connectedDebt, connectedBalance, accountInUSD, daysSinceSync, STALE_AFTER_DAYS, type ConvertedFields } from "@/lib/account-currency";
import TransactionStartCard from "./TransactionStartCard";
import { fetchAllPages } from "@/lib/supabase-pages";
import CategoriesTab from "./CategoriesTab";
import ExpectedPaymentsTab from "./ExpectedPaymentsTab";
import BudgetSetupModal from "./BudgetSetupModal";
import StarterBudgetCard from "./StarterBudgetCard";
import { starterBudget, usualByCategory } from "@/lib/starter-budget";
import ReportsTab from "./ReportsTab";
import CardAdvice from "./CardAdvice";
import OffersTab from "./OffersTab";
import AccountSetupTab, { PendingAccountSetup } from "./AccountSetupTab";
import ProfileTab from "./ProfileTab";
import { BuddyHomeCard } from "./BuddyCards";
import { reportBuddyStep, syncBuddySnapshot, useBuddy } from "./useBuddy";
import { freedomPct, monthsUntil } from "@/lib/buddy-shared";
import type { ProBilling } from "./CancelProSheet";
import ExploreClient from "../explore/ExploreClient";
import PurchaseImpactPanel from "./PurchaseImpactPanel";
import Logo from "@/app/components/Logo";
import FeedbackWidget from "./FeedbackWidget";
import { REAL_RETURN, moveBeforeFreedomChange, retirementLocationMonthlySpend } from "@/lib/fire";
import { FALLBACK_RATES, convertUSDAmount, getCurrencySymbol } from "@/lib/currency";
import { HOUSEHOLD_INVITE_KEY } from "@/lib/household-invite";
import { BUDDY_INVITE_KEY } from "@/lib/buddy-shared";
import FireAssumptionsCard from "./FireAssumptionsCard";
import PlanGoalCard from "./PlanGoalCard";
import IncomeTab from "./IncomeTab";
import SavingSplitCard from "./SavingSplitCard";
import FreedomReport, { type ReportData } from "./FreedomReport";
import { ageLabel, freedomAgeAt, pensionFor, taxFreeFor, type PlanSettings } from "@/lib/plan-settings";
import { DEFAULT_MORTGAGE_RATE_PCT, engineMortgages, loadMortgages, newMortgageId, payoffYear, type Mortgage, type MortgageTerms } from "@/lib/mortgages";
import HouseholdCard from "./HouseholdCard";
import HomeSlot from "./HomeSlot";
import { formatMoney, formatUSDInCurrency } from "@/lib/money";
import { trackDashboardFirstView, trackNextMoveViewed, trackNextMoveOpened, trackFreedomReportExported, trackPlanCompare } from "@/lib/analytics";
import WhatIf from "./WhatIf";
import { coastYear, type EngineChange, type LifeVersion } from "@/lib/life-changes";
import { isRent } from "@/lib/lease";
import { REFERRED_TRIAL_LABEL, TRIAL_LABEL } from "@/lib/pricing";
import { EXPENSE_CATEGORIES, ACCOUNT_TYPE_COLORS, COLOR_PALETTE, loadCatCustomizations, resolveDisplay } from "@/lib/categories";
import { useCustomCategories } from "@/lib/useCustomCategories";
import { Alert, Button, Checkbox, DateField, ICON_PATHS, Input, MoneyDisplay, SegmentedControl } from "@/components/ui";
import Flag, { flagUri } from "@/app/components/Flag";
import CoinbaseCard from "./CoinbaseCard";
import { stampActive } from "@/lib/last-active";
import { knownWithdrawalLimit, parseWithdrawalLimit, withdrawalsLeftLabel } from "@/lib/savings-limits";

// ─── Types ────────────────────────────────────────────────────────────────────
type Expenses = Record<string, number>;

type PlaidAccount = {
  id: string;
  plaid_account_id: string;
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null;
  balance_current: number | null;
  balance_available: number | null;
  balance_limit: number | null;
  iso_currency_code: string;
  mask: string | null;
  plaid_item_id: string;
  updated_at: string;
  apy: number | null;
  withdrawal_limit?: number | null;
  /** This month's money out, present only when a limit is set. */
  withdrawals?: { date: string; amount: number; description: string | null; pending: boolean }[];
};
type PlaidHolding = {
  account_id: string;
  security_id: string;
  quantity: number;
  institution_price: number | null;
  institution_value: number | null;
  cost_basis: number | null;
  iso_currency_code: string | null;
};
type PlaidSecurity = {
  security_id: string;
  name: string | null;
  ticker_symbol: string | null;
  type: string | null;
};
type TabKey =
  | "overview"
  | "cashflow"
  | "assets"
  | "liabilities"
  | "income"
  | "fire-calculator"
  | "expat-fire"
  | "goals"
  | "contributions"
  | "citizenship"
  | "reports"
  | "account-setup"
  | "offers"
  | "learning-hub"
  | "profile";

type LearnStageId =
  | "starting-out"
  | "building-momentum"
  | "approaching-fire"
  | "living-in-fire";

type EmergencyFundState = "missing" | "fragile" | "rebuilding" | "healthy";
type EmergencyFundPriorityMode = "protect" | "balance" | "grow";

const EMERGENCY_FUND_HISTORY_KEY = "uf_emergency_fund_healthy_once_v1";
const EMERGENCY_FUND_FLOOR_MONTHS = 1.5;
const EMERGENCY_FUND_TARGET_MONTHS = 6;
const EMERGENCY_FUND_MONTH_MARKS = Array.from({ length: EMERGENCY_FUND_TARGET_MONTHS }, (_, index) => index + 1);

function useEmergencyFundHistory(isHealthyNow: boolean) {
  const [hasEverHealthy, setHasEverHealthy] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setHasEverHealthy(window.localStorage.getItem(EMERGENCY_FUND_HISTORY_KEY) === "1");
    } catch {
      // ignore localStorage failures
    }
  }, []);

  useEffect(() => {
    if (!isHealthyNow || hasEverHealthy || typeof window === "undefined") return;
    setHasEverHealthy(true);
    try {
      window.localStorage.setItem(EMERGENCY_FUND_HISTORY_KEY, "1");
    } catch {
      // ignore localStorage failures
    }
  }, [isHealthyNow, hasEverHealthy]);

  return hasEverHealthy || isHealthyNow;
}

function getEmergencyFundPlan(balance: number, monthlyExpenses: number, hasEverHealthy: boolean) {
  const floorAmount = Math.max(monthlyExpenses * EMERGENCY_FUND_FLOOR_MONTHS, 0);
  const targetAmount = Math.max(monthlyExpenses * EMERGENCY_FUND_TARGET_MONTHS, 0);
  const coverageMonths = monthlyExpenses > 0 ? balance / monthlyExpenses : 0;
  const isHealthyNow = monthlyExpenses > 0 && coverageMonths >= EMERGENCY_FUND_TARGET_MONTHS;

  let state: EmergencyFundState = "missing";
  let priorityMode: EmergencyFundPriorityMode = "protect";
  let stateLabel = "Missing";
  let headline = "Protect your plan first";
  let guidance = "Build your safety buffer before taking more risk elsewhere.";

  if (isHealthyNow) {
    state = "healthy";
    priorityMode = "grow";
    stateLabel = "Healthy";
    headline = "Your safety buffer is in place";
    guidance = "Keep it maintained, then let extra cash work harder on growth.";
  } else if (coverageMonths >= EMERGENCY_FUND_FLOOR_MONTHS) {
    priorityMode = "balance";
    if (hasEverHealthy) {
      state = "rebuilding";
      stateLabel = "Rebuilding";
      headline = "Rebuild your safety buffer";
      guidance = "Your reserve did its job. Top it back up while keeping some momentum elsewhere.";
    } else {
      state = "fragile";
      stateLabel = "Building";
      headline = "Strengthen your safety buffer";
      guidance = "You have a base now. Keep building it while staying in motion elsewhere.";
    }
  } else if (hasEverHealthy) {
    state = "rebuilding";
    priorityMode = "protect";
    stateLabel = "Rebuilding";
    headline = "Refill your emergency fund first";
    guidance = "You used your buffer for real life. Get back above your floor before pushing harder on growth.";
  }

  return {
    floorAmount,
    targetAmount,
    coverageMonths,
    isHealthyNow,
    state,
    stateLabel,
    priorityMode,
    headline,
    guidance,
    gapToFloor: Math.max(floorAmount - balance, 0),
    gapToTarget: Math.max(targetAmount - balance, 0),
    progressToTargetPct: targetAmount > 0 ? Math.min(100, (balance / targetAmount) * 100) : 0,
  };
}

// Theme tokens, so the bar holds its contrast in dark mode. The -ink shades
// rather than the plain status colours: amber on the track was under 3:1.
// Rebuilding is neutral, matching the state pill beside the bar.
function getEmergencyFundStateColor(state: EmergencyFundState) {
  return state === "healthy" ? "var(--uf-pos-ink)" : state === "fragile" ? "var(--uf-warn-ink)" : state === "rebuilding" ? "var(--uf-ink-2)" : "var(--uf-neg-ink)";
}

function EmergencyFundProgressBar({ progressPct, state, height = 8 }: { progressPct: number; state: EmergencyFundState; height?: number }) {
  const barColor = getEmergencyFundStateColor(state);

  return (
    <div style={{ position: "relative", paddingBottom: 20 }}>
      <div style={{ position: "relative", height, background: "var(--uf-surface-2)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          borderRadius: 99,
          width: `${Math.min(100, Math.max(0, progressPct))}%`,
          background: barColor,
          transition: "width 0.4s ease",
        }} />
        {EMERGENCY_FUND_MONTH_MARKS.map(month => (
          <span
            key={`tick-${month}`}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: `${(month / EMERGENCY_FUND_TARGET_MONTHS) * 100}%`,
              top: 0,
              bottom: 0,
              width: 1,
              background: "var(--uf-border-2)",
              transform: "translateX(-50%)",
            }}
          />
        ))}
      </div>
      {EMERGENCY_FUND_MONTH_MARKS.map(month => (
        <span
          key={`label-${month}`}
          aria-hidden="true"
          style={{
            position: "absolute",
            left: `${(month / EMERGENCY_FUND_TARGET_MONTHS) * 100}%`,
            top: height + 4,
            transform: month === EMERGENCY_FUND_TARGET_MONTHS ? "translateX(-100%)" : "translateX(-50%)",
            fontSize: 10,
            lineHeight: 1,
            color: "var(--uf-ink-2)",
            fontWeight: 700,
            fontFamily: "Inter, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          {month}mo
        </span>
      ))}
    </div>
  );
}

// ─── Constants ────────────────────────────────────────────────────────────────

// ─── Formatters ───────────────────────────────────────────────────────────────
const fmt = (
  n: number,
  currency: string,
  rates: Record<string, number>,
  compact = false,
) => formatUSDInCurrency(n, currency, rates, { compact });

const toUSD = (amount: number, currency: string, rates: Record<string, number>) => {
  if (!currency || currency === "USD") return amount;
  const rate = rates[currency];
  return rate ? amount / rate : amount;
};

const netAmt = (t: { amount: number; refund_amount?: number | null }) =>
  Math.max(0, t.amount - (t.refund_amount || 0));

function normalizePlaidSubtype(subtype: string | null | undefined) {
  return (subtype ?? "").toLowerCase().replace(/[_-]/g, " ").trim();
}

function isRetirementInvestmentAccount(account: Pick<PlaidAccount, "type" | "subtype">) {
  if (account.type !== "investment") return false;
  const subtype = normalizePlaidSubtype(account.subtype);
  return [
    "401",
    "403",
    "457",
    "ira",
    "roth",
    "retirement",
    "pension",
    "annuity",
    "sep",
    "simple",
    "keogh",
  ].some((token) => subtype.includes(token));
}

function isBrokerageInvestmentAccount(account: Pick<PlaidAccount, "type" | "subtype">) {
  return account.type === "investment" && !isRetirementInvestmentAccount(account);
}

/**
 * The balances everything on Home and Plan starts from (D-32): a connected
 * account replaces what was typed in for the same kind of money, rather than
 * adding to it. Retirement accounts replace the 401(k) and Roth figures,
 * other investment accounts replace taxable, bank accounts replace cash.
 * Adding both counted a linked 401(k) twice for anyone who had typed its
 * balance in first, and the money-mix ring already used this rule.
 */
function effectiveBalances({ k401, rothIRA, taxable, cashSavings, plaidAccounts }: {
  k401: number; rothIRA: number; taxable: number; cashSavings: number;
  plaidAccounts: Pick<PlaidAccount, "type" | "subtype" | "balance_current">[];
}) {
  const retirement = connectedBalance(plaidAccounts, isRetirementInvestmentAccount);
  const brokerage = connectedBalance(plaidAccounts, isBrokerageInvestmentAccount);
  const cash = connectedBalance(plaidAccounts, a => a.type === "depository");
  return {
    k401: retirement ?? k401,
    rothIRA: retirement !== undefined ? 0 : rothIRA,
    taxable: brokerage ?? taxable,
    cashSavings: cash ?? cashSavings,
  };
}

/**
 * Debts by the same rule as balances (D-35): a connected mortgage replaces the
 * typed mortgage, other connected loans replace typed "other debt". Credit
 * cards are owed, so net worth counts them, but the projection does not: a
 * card balance is this month's spending, already in expenses.
 */
function effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts }: {
  totalDebt: number; mortgageBalance: number;
  plaidAccounts: Pick<PlaidAccount, "type" | "subtype" | "balance_current">[];
}) {
  const isMortgage = (a: Pick<PlaidAccount, "type" | "subtype">) => a.type === "loan" && normalizePlaidSubtype(a.subtype).includes("mortgage");
  return {
    otherDebt: connectedDebt(plaidAccounts, a => a.type === "loan" && !isMortgage(a), totalDebt),
    mortgage: connectedDebt(plaidAccounts, isMortgage, mortgageBalance),
    cards: connectedDebt(plaidAccounts, a => a.type === "credit", 0),
  };
}

/** Net worth as the Net Worth page shows it: everything you have plus a home, less every debt. */
function fullNetWorth(a: {
  k401: number; rothIRA: number; taxable: number; cashSavings: number; totalDebt: number; mortgageBalance: number; homeValue: number;
  plaidAccounts: Pick<PlaidAccount, "type" | "subtype" | "balance_current">[];
  /** Coinbase view-only link, in USD. */
  cryptoUsd?: number;
}) {
  const eff = effectiveBalances(a);
  const debts = effectiveDebts(a);
  return eff.k401 + eff.rothIRA + eff.taxable + eff.cashSavings + a.homeValue + (a.cryptoUsd ?? 0) - debts.otherDebt - debts.mortgage - debts.cards;
}

// ─── FIRE Engine ──────────────────────────────────────────────────────────────
function calcProjection({
  annualIncome, monthlyExpenses, k401, rothIRA, taxable, cashSavings = 0,
  totalDebt, mortgageBalance, mortgageMonthly,
  cashGrowthRate = DEFAULT_CASH_GROWTH, growthRate = REAL_RETURN, withdrawalRate = 0.04, years = 50, debtRate = 0.05,
  targetMonthlyExpenses,
  taxEnabled = false, retirementTaxRate = 0, rothPct = 0,
  retirementAnnualSpend = 0, payGrowth = 0, employerAnnual = 0, pensionAnnual = 0,
  currentAge = 0, accessAge = 0, mortgageRate = 0.065, taxFreeAnnual, taxFreeGainsLocked = true, mortgages, change, changes,
}: {
  annualIncome: number; monthlyExpenses: number; k401: number;
  rothIRA: number; taxable: number; cashSavings?: number; totalDebt: number;
  mortgageBalance: number; mortgageMonthly: number;
  cashGrowthRate?: number; growthRate?: number; withdrawalRate?: number; years?: number;
  /** The non-mortgage debt's yearly rate as a fraction; 5% when unknown. */
  debtRate?: number;
  targetMonthlyExpenses?: number;
  taxEnabled?: boolean; retirementTaxRate?: number; rothPct?: number;
  /** What you plan to spend a year once free (D-59). Set, it is the goal, ahead of today's spending or a city. */
  retirementAnnualSpend?: number;
  /** Pay growth a year above inflation. Spending stays as it is, so a raise is saved; employer money grows with pay. */
  payGrowth?: number;
  /** Paid into a pension outside take-home pay: by your employer, and by you before tax. */
  employerAnnual?: number; pensionAnnual?: number;
  /** With both set, you are only free once the money you can reach before the pension opens lasts until it does. */
  currentAge?: number; accessAge?: number;
  mortgageRate?: number;
  /**
   * After-tax saving into a tax-free account a year (Roth IRA, ISA, NISA, TFSA). Set, or with a pension
   * set, saving from take-home goes there first and the rest to a taxable account: the pension is already
   * counted, so none of it goes to the 401(k). Unset, the old split (40% 401(k), 20% Roth, the rest taxable).
   */
  taxFreeAnnual?: number;
  /** Only what was paid in can be taken out before the access age (a Roth IRA); elsewhere all of it. */
  taxFreeGainsLocked?: boolean;
  /**
   * Each mortgage on its own (D-61): balance, payment a month, rate as a fraction. Given, they replace the
   * single mortgage above; each is paid down at its own rate, and once paid off its payment goes to saving.
   */
  mortgages?: { balance: number; monthly: number; rate: number }[];
  /**
   * A different path for a while (D-66): from `startYear` to `endYear` (years from now), work a share of
   * today's hours (or earn a set take-home) and spend differently. Pay, pension contributions and debt
   * repayment scale with the share (debt keeps at least its interest paid). A year that earns less than it
   * spends withdraws the gap: cash, then taxable, then the tax-free account (paid-in only before the access
   * age where gains wait), then the pension once it opens. What cannot be covered is a shortfall, reported
   * as `broke`, and that path has no freedom date.
   */
  change?: { startYear: number; endYear?: number; workShare?: number; annualIncome?: number; annualSpend?: number };
  /**
   * Several changes, each in its own years (Compare, D-69), applied together with `change`. Work shares
   * multiply; a set take-home or spending replaces today's (the later one in the list wins); `addIncome`
   * and `addSpend` add to whatever the year earns or spends (college, a side job); `once` lands in
   * `startYear` only, positive for a windfall and negative for a one-off cost.
   */
  changes?: { startYear: number; endYear?: number; workShare?: number; annualIncome?: number; annualSpend?: number;
    addIncome?: number; addSpend?: number; once?: number }[];
}) {
  const loans = mortgages && mortgages.length > 0 ? mortgages.map((m) => ({ ...m })) : null;
  const events: NonNullable<typeof changes> = [...(change ? [change] : []), ...(changes ?? [])];
  const annualExpenses       = monthlyExpenses * 12;
  const targetAnnualExpenses = retirementAnnualSpend > 0 ? retirementAnnualSpend
    : targetMonthlyExpenses != null ? targetMonthlyExpenses * 12 : annualExpenses;
  const annualMortgage = loans ? loans.reduce((s, l) => s + l.monthly * 12, 0) : mortgageMonthly * 12;
  const annualSavings  = annualIncome - annualExpenses - annualMortgage;
  // When tax is enabled, gross up the withdrawal needed to cover retirement taxes.
  // Roth / tax-free portion needs no grossing; traditional portion does.
  const taxGrossup = (TAX_ESTIMATES_AVAILABLE && taxEnabled && retirementTaxRate > 0)
    ? ((1 - rothPct / 100) / (1 - Math.min(retirementTaxRate, 0.6)) + rothPct / 100)
    : 1;
  const fireTarget     = targetAnnualExpenses * taxGrossup / withdrawalRate;


  const data: Record<string, number>[] = [];
  let cur401k    = k401;
  let curRoth    = rothIRA;
  let curTaxable = taxable;
  let curCash    = cashSavings;
  let curDebt    = totalDebt;
  let curMort    = loans ? loans.reduce((s, l) => s + l.balance, 0) : mortgageBalance;
  let fireYear: number | null = null;
  // The first year the total reaches the target, whether or not it can be reached in time (the bridge check below).
  let totalYear: number | null = null;
  let bridge: { needed: number; reachable: number; locked: number; years: number } | null = null;
  let rothBasis = rothIRA; // Roth money paid in can be taken out at any age; its growth waits for the access age.
  let totalContributed = k401 + rothIRA + taxable + cashSavings;
  let firstYearInvested = 0; // savings invested in year one, after debt payments (Plan's tools use it)
  // The first year a change's spending could not be covered from money within reach (D-66).
  let broke: { year: number; short: number } | null = null;
  let withdrawn = 0;
  const flows: { year: number; saved: number; withdrawn: number }[] = [];

  for (let y = 0; y <= years; y++) {
    const investable = cur401k + curRoth + curTaxable + curCash;
    const netWorth   = investable - curDebt - curMort;
    const early = currentAge > 0 && accessAge > 0 ? Math.max(0, accessAge - (currentAge + y)) : 0;
    const reachable = curTaxable + curCash + (taxFreeGainsLocked ? Math.min(rothBasis, curRoth) : curRoth);
    // Before freedom, remember whether each annual point can fund its bridge.
    // Date interpolation must not jump ahead of this eligibility boundary.
    const needed = early > 0 && fireYear === null ? bridgeRequired(targetAnnualExpenses, early, curCash,
      curTaxable + (taxFreeGainsLocked ? Math.min(rothBasis, curRoth) : curRoth), cashGrowthRate, growthRate) : 0;
    const bridgeShort = reachable < needed;
    // A positive target guards unloaded zero inputs; year zero needs the full bridge too.
    if (fireYear === null && fireTarget > 0 && investable >= fireTarget) {
      totalYear ??= y;
      bridge = early > 0 ? { needed, reachable, locked: investable - reachable, years: early } : null;
      if (!bridgeShort) fireYear = y;
    }
    const contributed = Math.min(totalContributed, investable);
    data.push({
      year: y,
      "401(k)":        Math.round(cur401k),
      "Roth IRA":      Math.round(curRoth),
      "Taxable":       Math.round(curTaxable),
      "Cash":          Math.round(curCash),
      "Net Worth":     Math.round(netWorth),
      "FIRE Target":   Math.round(fireTarget),
      "Investable":    Math.round(investable),
      "Debt":          Math.round(-(curDebt + curMort)),
      "Contributions": Math.round(contributed),
      "Market Growth": Math.round(Math.max(investable - contributed, 0)),
      // What can be drawn before the pension opens (D-59): taxable, cash, and the tax-free account (paid-in only where gains wait).
      "Reachable":     Math.round(reachable),
      "Bridge Short":  bridgeShort ? 1 : 0,
    });
    // Debt is paid out of savings first (up to 30% of them), and only what
    // is left is invested. Paying it from savings that were also invested in
    // full spent the same money twice and brought the date forward (D-32).
    // During a change (D-66), earnings and spending are the change's; outside it, today's, exactly as before.
    const active   = events.filter((e) => e.once == null && y >= e.startYear && (e.endYear == null || y < e.endYear));
    const once     = events.reduce((t, e) => t + (e.once != null && e.startYear === y ? e.once : 0), 0);
    const inChange = active.length > 0 || once !== 0;
    const share    = active.reduce((m, e) => m * Math.min(1, Math.max(0, e.workShare ?? 1)), 1);
    const setIncome = active.reduce<number | undefined>((v, e) => e.annualIncome ?? v, undefined);
    const setSpend  = active.reduce<number | undefined>((v, e) => e.annualSpend ?? v, undefined);
    const added     = active.reduce((t, e) => t + (e.addIncome ?? 0) - (e.addSpend ?? 0), 0);
    let debtPayment = 0;
    if (curDebt > 0) {
      // The debt's own rate when known (lib/freedom-debt), else 5%.
      const interest = curDebt * debtRate;
      // Working less repays less, though never below the interest.
      debtPayment = inChange
        ? Math.min(curDebt + interest, Math.max(interest, annualSavings * 0.3 * share))
        : Math.min(curDebt + interest, Math.max(annualSavings * 0.3, 0));
      curDebt = Math.max(0, curDebt + interest - debtPayment);
    }
    const pay            = Math.pow(1 + payGrowth, y);
    const raises         = annualIncome * (pay - 1);
    // A mortgage paid off in an earlier year stops costing anything: its payment is saved instead.
    const freed          = loans ? loans.filter((l) => l.balance <= 0).reduce((s, l) => s + l.monthly * 12, 0) : 0;
    const changeNet      = inChange
      ? (setIncome ?? annualIncome * pay * share) - (setSpend ?? annualExpenses) + added + once - annualMortgage + freed - debtPayment
      : 0;
    const toInvest       = inChange ? Math.max(changeNet, 0) : Math.max(annualSavings + raises + freed - debtPayment, 0);
    let need             = inChange ? Math.max(-changeNet, 0) : 0;
    if (need > 0) {
      const take = (v: number) => { const t = Math.min(Math.max(v, 0), need); need -= t; return v - t; };
      curCash = take(curCash);
      curTaxable = take(curTaxable);
      const open = !(currentAge > 0 && accessAge > 0) || currentAge + y >= accessAge;
      if (open || !taxFreeGainsLocked) { curRoth = take(curRoth); rothBasis = Math.min(rothBasis, curRoth); }
      else { const t = Math.min(Math.max(Math.min(rothBasis, curRoth), 0), need); curRoth -= t; rothBasis -= t; need -= t; }
      if (open) cur401k = take(cur401k);
      withdrawn += Math.max(-changeNet, 0) - need;
      if (need > 0.5 && !broke) broke = { year: y, short: need };
    }
    const ownSplit       = taxFreeAnnual != null || pensionAnnual > 0;
    const k401Contrib    = ownSplit ? 0 : Math.min(toInvest * 0.4, 23000);
    const rothContrib    = ownSplit ? Math.min(toInvest, taxFreeAnnual ?? 0) : Math.min(toInvest * 0.2, 7000);
    const taxableContrib = toInvest - k401Contrib - rothContrib;
    const pension        = (pensionAnnual + employerAnnual * pay) * share;
    flows.push({ year: y, saved: toInvest + pension, withdrawn: inChange ? Math.max(-changeNet, 0) - need : 0 });
    if (y === 0) firstYearInvested = toInvest + pension;
    totalContributed += toInvest + pension;
    rothBasis += rothContrib;
    cur401k    = cur401k    * (1 + growthRate) + k401Contrib + pension;
    curRoth    = curRoth    * (1 + growthRate) + rothContrib;
    curTaxable = curTaxable * (1 + growthRate) + taxableContrib;
    curCash    = curCash    * (1 + cashGrowthRate);
    if (loans) {
      for (const l of loans) if (l.balance > 0) l.balance = Math.max(0, l.balance - Math.max(0, l.monthly * 12 - l.balance * l.rate));
      curMort = loans.reduce((s, l) => s + l.balance, 0);
    } else if (curMort > 0) {
      const mInt = curMort * mortgageRate;
      const prin = Math.max(0, annualMortgage - mInt);
      curMort = Math.max(0, curMort - prin);
    }
  }
  // A path that runs out of reachable money before freedom has no freedom date: the gap was real (D-66).
  const reached = broke && (fireYear === null || fireYear > broke.year) ? null : fireYear;
  return { data, cashGrowthRate, fireYear: reached, fireTarget, annualSavings, firstYearInvested, totalYear, bridge, broke, withdrawn, flows };
}

/**
 * The freedom date exactly as Home shows it, for anywhere else that needs it
 * (Plan shows it beside the assumptions that move it). One function, so the
 * two screens cannot drift: same expenses, target spending, balances
 * (connected accounts replacing typed ones), tax settings and growth.
 */
function freedomProjection(args: FreedomArgs) {
  const result = calcProjection(projectionInputs(args));
  return { ...result, exactDate: exactFreedomDateFrom(result.data, result.fireYear, result.fireTarget) };
}

type FreedomArgs = {
  income: number; expenses: Record<string, number>; k401: number; rothIRA: number; taxable: number;
  cashSavings: number; totalDebt: number; mortgageBalance: number; mortgageMonthly: number;
  growthRate: number; withdrawalRate: number; plaidAccounts: PlaidAccount[];
  retirementCityCol: number; lifestyleMultiplier: number; monthlyWorkCosts?: number;
  /** Annual living costs where they live now, so a retirement city scales their own spending (D-82). */
  currentCityCol?: number;
  taxEnabled: boolean; retirementTaxRate: number; rothPct: number;
  plan?: PlanSettings;
  /** Spending account switches (D-29); needs remain accepted for callers predating D-95. */
  spendToggles?: Record<string, boolean>; safetyNeeds?: number;
  /** The contribution ladder's debts with their typed rates (lib/freedom-debt). */
  ladderDebts?: { name: string; balance: number; ratePct: number }[];
  /** Life changes on top of the plan (Compare, D-69), already as the engine's dated changes. */
  changes?: { startYear: number; endYear?: number; workShare?: number; annualIncome?: number; annualSpend?: number; addIncome?: number; addSpend?: number; once?: number }[];
};

/**
 * What the freedom date is projected from. Home's "what if" moves and its
 * spending warnings start from these too and change one thing, so a move's
 * years are the move's alone: they used to leave the tax settings out, and
 * every move looked better by the difference (D-32).
 */
function projectionInputs({
  income, expenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly,
  growthRate, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, monthlyWorkCosts,
  currentCityCol = 0, taxEnabled, retirementTaxRate, rothPct, plan, changes, spendToggles = {}, ladderDebts = [],
}: FreedomArgs) {
  const monthlyExpenses = Object.entries(expenses)
    .filter(([k]) => !k.startsWith("_"))
    .reduce((s, [, v]) => s + (v || 0), 0);
  // Work costs disappear at retirement → FIRE target uses adjusted spend.
  const retirementMonthlyExpenses = monthlyWorkCosts ? Math.max(0, monthlyExpenses - monthlyWorkCosts) : monthlyExpenses;
  // What you set to spend once free comes first; then your spending moved to a
  // retirement city (D-82); then today's spending.
  const cityMonthly = retirementLocationMonthlySpend({ monthlySpend: retirementMonthlyExpenses, currentCityCol, retirementCityCol, lifestyleMultiplier });
  const targetMonthlyExpenses = (plan?.retirementAnnualSpend ?? 0) > 0 ? plan!.retirementAnnualSpend! / 12
    : cityMonthly ?? (monthlyWorkCosts ? retirementMonthlyExpenses : undefined);
  // Moving before freedom changes spending, and pay if they said so, from that year (D-82).
  const move = moveBeforeFreedomChange({ moveYear: plan?.moveYear, thisYear: new Date().getFullYear(), monthlySpend: monthlyExpenses,
    currentCityCol, retirementCityCol, payMonthly: plan?.movePayMonthly });
  return {
    ...plan,
    annualIncome: income * 12, monthlyExpenses,
    ...effectiveBalances({ k401, rothIRA, taxable, cashSavings, plaidAccounts }),
    // Safety cash counts once, at cash returns; spending accounts stay out (D-95).
    ...retirementCash(plaidAccounts, spendToggles, cashSavings),
    // Loans, plus cards carried at a rate, at their own rates (lib/freedom-debt).
    ...(({ otherDebt, mortgage }) => {
      const debt = freedomDebt({ otherDebt, ladderDebts,
        loans: plaidAccounts.filter(a => a.type === "loan" && !normalizePlaidSubtype(a.subtype).includes("mortgage")).map(a => ({ name: a.name || a.official_name || "Loan", balance: a.balance_current ?? 0 })),
        cards: plaidAccounts.filter((a) => a.type === "credit").map((a) => ({ name: a.name || a.official_name || "Credit card", balance: a.balance_current ?? 0 })) });
      return { totalDebt: debt.balance, debtRate: debt.rate, mortgageBalance: mortgage };
    })(effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts })),
    mortgageMonthly,
    growthRate, withdrawalRate, targetMonthlyExpenses,
    taxEnabled, retirementTaxRate, rothPct, changes: move ? [move, ...(changes ?? [])] : changes,
  };
}

/**
 * Exact freedom date: interpolate between the yearly projection points that
 * bracket the FIRE-target crossing. A smoothed estimate over a yearly-step
 * projection, not a day-by-day simulation.
 */
function exactFreedomDateFrom(data: Record<string, number>[], fireYear: number | null, fireTarget: number): Date | null {
  if (fireYear === null || fireYear < 0) return null;
  if (fireYear === 0) return new Date();
  const prevPoint = data[fireYear - 1];
  const curPoint = data[fireYear];
  if (!prevPoint || !curPoint) return null;
  const prevVal = prevPoint["Investable"] ?? 0;
  const curVal = curPoint["Investable"] ?? 0;
  const msPerYearExact = 365.25 * 24 * 60 * 60 * 1000;
  // Already past the target the year before: freedom waited for the bridge (D-59), so it is this year exactly.
  if (prevVal >= fireTarget || prevPoint["Bridge Short"] === 1) return new Date(Date.now() + fireYear * msPerYearExact);
  const span = curVal - prevVal;
  const fraction = span > 0 ? Math.min(1, Math.max(0, (fireTarget - prevVal) / span)) : 0;
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;
  return new Date(Date.now() + (fireYear - 1 + fraction) * msPerYear);
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
function NumberInput({ value, onChange, placeholder = "0", prefix = "$", currency, rates, ariaLabel }: {
  value: number; onChange: (v: number) => void;
  placeholder?: string; prefix?: string; ariaLabel?: string;
  currency?: string; rates?: Record<string, number>;
}) {
  const [focused, setFocused] = useState(false);
  const displayValue = currency && rates
    ? Number.isFinite(value)
      ? convertUSDAmount(value, currency, rates)
      : value
    : value;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 6,
      background: "var(--uf-surface, #F1F5F9)", borderRadius: 8, padding: "9px 12px",
      border: `1.5px solid ${focused ? "#151719" : "var(--uf-border, #E2E8F0)"}`,
      boxShadow: focused ? "0 0 0 3px rgba(6,78,59,0.10)" : "none",
      transition: "border-color 0.2s, box-shadow 0.2s",
    }}>
      <span style={{ color: "var(--uf-text-3, #94A3B8)", fontSize: 13, fontFamily: "Inter, sans-serif" }}>{prefix}</span>
      <input
        type="number" value={displayValue || ""} placeholder={placeholder} aria-label={ariaLabel}
        onChange={e => {
          const nextValue = Number(e.target.value);
          if (currency && rates && currency !== "USD") {
            const rate = rates[currency];
            onChange(rate ? nextValue / rate : nextValue);
            return;
          }
          onChange(nextValue);
        }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ background: "none", border: "none", outline: "none", color: "var(--uf-text, #19181E)", fontSize: 14, width: "100%", fontFamily: "Inter, sans-serif" }}
      />
    </div>
  );
}


function SectionLabel({ icon, text, color = "var(--uf-ink)" }: { icon: string; text: string; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
      <span style={{ fontSize: 14 }}>{icon}</span>
      <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 11, color, letterSpacing: "1px", textTransform: "uppercase" }}>{text}</span>
    </div>
  );
}

// ─── Dashboard Overview Tab ───────────────────────────────────────────────────
const SETUP_ICON: Record<SetupStepId, IconName> = { income: "money", bank: "bank", payday: "calendar", bills: "card", budget: "target" };

type TransactionHistoryStatus = "loading" | "empty" | "ready" | "error";

function TransactionHistoryNotice({ status }: { status: "loading" | "error" }) {
  return (
    <div className="uf-card uf-t-small" role={status === "error" ? "alert" : "status"}>
      {status === "error" ? "Couldn’t load your spending. Refresh the page to try again." : "Loading your spending…"}
    </div>
  );
}

function DashTab({ userId, income, expenses, k401, rothIRA, taxable, cashSavings = 0, totalDebt, mortgageBalance, mortgageMonthly, growthRate, withdrawalRate, actuals: _actuals = {}, actualIncome = 0, actualExpenses = 0, cityName = "", prevIncome = 0, prevExpenses = 0, userName = "", displayCurrency, displayRates, plaidAccounts = [], retirementCityCol = 0, retirementCityName = "", lifestyleMultiplier = 1.0, fireAge = 0, nwSnapshots = [], recentTransactions = [], plaidHoldings = [], budgetMode = "manual", histMonthsCount = 0, userJoinedAt = "", freeResult = null, bills = [], onOpenFreeToSpend, onOpenNeeds, monthlyNeedsExpenses, monthlyWorkCosts, taxEnabled = false, retirementTaxRate = 0, rothPct = 0, contributionFacts, onTabChange, onOpenCompare, onFreedomDateChange, plan, spendToggles = {}, homeValue = 0, spreadCategories = [], coastRetireAge = 60, budget = {}, expectedRows = [], onExpectedAdded, onBillPaid, onSetupStep, transactionHistory, onOpenTransactions, hasUpcomingPayday, spendingAccounts, onSpendToggle, onOpenBankSetup }: {
  spendingAccounts: SpendAccount[];
  onSpendToggle: (id: string, on: boolean) => void;
  onOpenBankSetup: () => void;
  hasUpcomingPayday: boolean;
  transactionHistory: TransactionHistoryStatus;
  onOpenTransactions: () => void;
  spreadCategories?: string[];
  /** Typed on the phone; in net worth only (audit round 2). */
  homeValue?: number;
  /** The age Coast FIRE counts to: pension access, as in Plan → Compare. */
  coastRetireAge?: number;
  userId: string;
  income: number; expenses: Expenses; k401: number; rothIRA: number;
  taxable: number; cashSavings?: number; totalDebt: number; mortgageBalance: number;
  mortgageMonthly: number; growthRate: number; withdrawalRate: number;
  actuals?: Record<string, number>; actualIncome?: number; actualExpenses?: number; cityName?: string;
  prevIncome?: number; prevExpenses?: number; userName?: string;
  displayCurrency: string; displayRates: Record<string, number>;
  plaidAccounts?: PlaidAccount[];
  retirementCityCol?: number; retirementCityName?: string; lifestyleMultiplier?: number;
  fireAge?: number;
  nwSnapshots?: { portfolio_value: number; captured_at: string }[];
  recentTransactions?: { date: string; amount: number; refund_amount?: number; currency: string; transaction_type?: string; tags?: string[]; description?: string; category?: string; sub_category?: string | null; plaid_account_id?: string | null }[];
  /** Upcoming expense bills (USD), which date this month's forecast and plan line, as on Transactions. */
  bills?: Bill[];
  /** What the contribution ladder reads: balances, measured needs, the
   *  growth assumption. Home reports the ladder; it never edits it. */
  contributionFacts?: AccountFacts;
  plaidHoldings?: PlaidHolding[];
  budgetMode?: "manual" | "history";
  histMonthsCount?: number;
  userJoinedAt?: string;
  monthlyNeedsExpenses?: number;
  spendToggles?: Record<string, boolean>;
  monthlyWorkCosts?: number;
  taxEnabled?: boolean;
  retirementTaxRate?: number;
  rothPct?: number;
  /** Free to spend until payday (D-29); read-only here, explained in Money. */
  freeResult?: FreeToSpend | null;
  onOpenFreeToSpend?: () => void;
  /** Money › Categories › Needs & wants, from Today's "We sorted" card (D-106). */
  onOpenNeeds?: () => void;
  onTabChange?: (tab: TabKey) => void;
  /** Plan → Compare, for "Move" on a lease in Today. */
  onOpenCompare?: () => void;
  onFreedomDateChange?: (date: Date | null) => void;
  /** Plan settings (D-59), so Home's date is Plan's. */
  plan?: PlanSettings;
  /** Get set up: the budget as typed, Calendar as stored, and where each step opens. */
  budget?: Record<string, unknown>;
  expectedRows?: { transaction_type: string; recurrence?: string | null }[];
  onExpectedAdded?: (rows: AddedExpected[]) => void;
  /** Today's "Yes, I paid" (D-152) wrote this to a bill. */
  onBillPaid?: (id: string, patch: { due_date: string } | { completed_at: string }) => void;
  onSetupStep?: (step: SetupStepId) => void;
}) {

  const fmtMoney = (n: number, compact = false) => fmt(n, displayCurrency, displayRates, compact);
  const chartMonthTickFormatter = useMemo(() => new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" }), []);
  const chartMonthTooltipFormatter = useMemo(() => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }), []);

  // Current unrealized gain from Plaid investment holdings (institution_value - cost_basis)
  const holdingsUnrealizedGain = useMemo(() => {
    const withBasis = plaidHoldings.filter(h => h.cost_basis !== null && h.cost_basis > 0 && h.institution_value !== null);
    if (withBasis.length === 0) return null;
    const gain = withBasis.reduce((s, h) => s + (h.institution_value ?? 0) - (h.cost_basis ?? 0), 0);
    return gain > 0 ? Math.round(gain) : null;
  }, [plaidHoldings]);

  const monthlyExpenses = Object.entries(expenses)
    .filter(([k]) => !k.startsWith("_"))
    .reduce((s, [, v]) => s + (v || 0), 0);

  // Emergency fund covers needs only (essentials that remain during an emergency).
  // Falls back to total expenses when the user hasn't tagged any needs yet.
  // The emergency fund as Contributions defines it (D-34): its accounts and
  // needs basis, so the safety runway and the ladder never disagree.
  const contributionPlan = useContributionPlan();
  const ladderEf = contributionFacts ? emergencyFundFromPlan(contributionPlan, contributionFacts) : null;
  const efMonthlyBase = ladderEf && ladderEf.monthlyNeeds > 0 ? ladderEf.monthlyNeeds : monthlyNeedsExpenses ?? monthlyExpenses;

  // Work costs disappear at retirement → FIRE target uses adjusted spend.
  const retirementMonthlyExpenses = monthlyWorkCosts
    ? Math.max(0, monthlyExpenses - monthlyWorkCosts)
    : monthlyExpenses;

  const currentCityCol = CITIES.find((c) => c.name === cityName)?.col ?? 0;
  const targetMonthlyExpenses = retirementLocationMonthlySpend({ monthlySpend: retirementMonthlyExpenses, currentCityCol, retirementCityCol, lifestyleMultiplier })
    ?? (monthlyWorkCosts ? retirementMonthlyExpenses : undefined);

  // Shared with Plan's freedom date (freedomProjection), so the two can't
  // disagree; the moves and warnings below start from the same inputs.
  const baseInputs = useMemo(() => projectionInputs({
    income, expenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly,
    growthRate, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, monthlyWorkCosts,
    currentCityCol, taxEnabled, retirementTaxRate, rothPct, plan, spendToggles, safetyNeeds: monthlyNeedsExpenses, ladderDebts: contributionPlan?.ladder?.debts ?? [],
  }), [income, expenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly, growthRate, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, monthlyWorkCosts, currentCityCol, taxEnabled, retirementTaxRate, rothPct, plan, spendToggles, monthlyNeedsExpenses, contributionPlan]);
  const balances = { k401: baseInputs.k401, rothIRA: baseInputs.rothIRA, taxable: baseInputs.taxable, cash: baseInputs.cashSavings };
  const { data, fireYear, fireTarget, annualSavings } = useMemo(() => freedomProjection({
    income, expenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly,
    growthRate, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, monthlyWorkCosts,
    currentCityCol, taxEnabled, retirementTaxRate, rothPct, plan, spendToggles, safetyNeeds: monthlyNeedsExpenses, ladderDebts: contributionPlan?.ladder?.debts ?? [],
  }), [income, expenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly, growthRate, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, monthlyWorkCosts, currentCityCol, taxEnabled, retirementTaxRate, rothPct, plan, spendToggles, monthlyNeedsExpenses, contributionPlan]);

  const nextMoveScenarios = useMemo(() => {
    if (!(income > 0 && fireYear !== null)) return null;
    return [
      {
        // In the person's currency, not a dollar sign written into the copy.
        label: `Save ${fmt(500, displayCurrency, displayRates)} a month more`,
        detail: `Move ${fmt(500, displayCurrency, displayRates)} a month from expenses to investing`,
        result: calcProjection({ ...baseInputs, monthlyExpenses: Math.max(0, monthlyExpenses - 500) }),
      },
      {
        label: "Cut expenses 10%",
        detail: `Bring expenses down to ${fmt(monthlyExpenses * 0.9, displayCurrency, displayRates)} a month`,
        result: calcProjection({ ...baseInputs, monthlyExpenses: monthlyExpenses * 0.9 }),
      },
      {
        label: "Grow income 10%",
        detail: "Extra income goes straight to your date",
        result: calcProjection({ ...baseInputs, annualIncome: income * 1.1 * 12 }),
      },
    ]
      .map(s => ({
        label: s.label,
        detail: s.detail,
        deltaYears: s.result.fireYear !== null ? Math.max(0, fireYear! - s.result.fireYear) : 0,
        newRetireYear: s.result.fireYear !== null ? new Date().getFullYear() + s.result.fireYear : null,
      }))
      .sort((a, b) => b.deltaYears - a.deltaYears);
  }, [income, monthlyExpenses, fireYear, baseInputs, displayCurrency, displayRates]);

  const investable  = balances.k401 + balances.rothIRA + balances.taxable + balances.cash;
  const progress    = fireTarget > 0 ? Math.min(100, (investable / fireTarget) * 100) : 0;

  // Memoized so its reference is stable across renders. Downstream memos depend
  // on it (chartData, exactFreedomDate); a fresh array every render made
  // exactFreedomDate recompute a new Date() each render, which the freedom-date
  // effect pushed to the parent via setState → infinite re-render loop.
  const rawChartData = useMemo(
    () => data.slice(0, Math.min(data.length, (fireYear ?? 30) + 6)),
    [data, fireYear],
  );
  const chartData = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const maxHistoryStart = new Date(currentMonth);
    maxHistoryStart.setMonth(maxHistoryStart.getMonth() - 36);
    const earliestTx = recentTransactions.length > 0
      ? new Date(recentTransactions[0].date)
      : null;
    const historyStart = earliestTx && earliestTx > maxHistoryStart
      ? new Date(earliestTx.getFullYear(), earliestTx.getMonth(), 1)
      : maxHistoryStart;

    const toMonthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthTick = (date: Date) => chartMonthTickFormatter.format(date).replace(" ", " '");

    const flowByDay = new Map<string, number>();
    for (const tx of recentTransactions) {
      if (tx.transaction_type === "transfer") continue;
      const txDate = new Date(tx.date);
      if (Number.isNaN(txDate.getTime())) continue;
      const day = new Date(txDate.getFullYear(), txDate.getMonth(), txDate.getDate());
      if (day < historyStart || day > today) continue;
      const key = day.toISOString().slice(0, 10);
      const signedAmount = tx.transaction_type === "income"
        ? toUSD(tx.amount, tx.currency ?? displayCurrency, displayRates)
        : -toUSD(tx.amount, tx.currency ?? displayCurrency, displayRates);
      flowByDay.set(key, (flowByDay.get(key) ?? 0) + signedAmount);
    }

    // Compute unrealized gain from Plaid holdings cost_basis.
    // Unrealized gain = institution_value - cost_basis within investment holdings only.
    // These are set below and used for todayEntry
    let todayContributions: number | null = null;
    let todayMarketGain: number | null = null;

    const historyEntries: Array<{
      key: string;
      label: string;
      shortLabel: string;
      actual: number | null;
      projected: number | null;
      yearsOut: number | null;
      phase: "history" | "today" | "projection";
      Contributions?: number | null;
      "Market Growth"?: number | null;
    }> = [];

    if (flowByDay.size > 0) {
      let runningBalance = investable;
      const points: { date: Date; value: number }[] = [{ date: today, value: investable }];
      const cursor = new Date(today);
      while (cursor > historyStart) {
        const dayKey = cursor.toISOString().slice(0, 10);
        runningBalance -= flowByDay.get(dayKey) ?? 0;
        cursor.setDate(cursor.getDate() - 1);
        points.push({ date: new Date(cursor), value: runningBalance });
      }
      points.reverse();

      const startValue = points[0]?.value ?? investable;
      const cumFlowByMonth = new Map<string, number>();
      let cumFlow = 0;
      const fwdCursor = new Date(historyStart);
      while (fwdCursor <= today) {
        const dayKey = fwdCursor.toISOString().slice(0, 10);
        cumFlow += flowByDay.get(dayKey) ?? 0;
        cumFlowByMonth.set(toMonthKey(fwdCursor), cumFlow);
        fwdCursor.setDate(fwdCursor.getDate() + 1);
      }

      // Build a map of actual portfolio values from nwSnapshots (includes unrealized gains).
      // For each month keep the last snapshot — most up-to-date reading for that period.
      // Skip snapshots with portfolio_value = 0 (captured before Plaid accounts loaded).
      const snapByMonth = new Map<string, number>();
      for (const snap of [...nwSnapshots].sort((a, b) => new Date(a.captured_at).getTime() - new Date(b.captured_at).getTime())) {
        const d = new Date(snap.captured_at);
        if (!Number.isNaN(d.getTime()) && snap.portfolio_value > 0) snapByMonth.set(toMonthKey(d), snap.portfolio_value);
      }

      const monthEndPoints = new Map<string, { date: Date; value: number }>();
      for (const point of points) {
        if (point.date.getFullYear() === today.getFullYear() && point.date.getMonth() === today.getMonth()) continue;
        monthEndPoints.set(toMonthKey(point.date), point);
      }

      historyEntries.push(
        ...Array.from(monthEndPoints.values()).map((point, index) => {
          const monthKey = toMonthKey(point.date);
          const snapVal = snapByMonth.get(monthKey);
          const portfolioVal = snapVal !== undefined
            ? Math.max(0, Math.round(snapVal))
            : Math.max(0, Math.round(point.value));
          return {
            key: `history-${index}`,
            label: chartMonthTooltipFormatter.format(point.date),
            shortLabel: monthTick(point.date),
            actual: portfolioVal,
            projected: null,
            yearsOut: null,
            phase: "history" as const,
            Contributions: null as number | null,
            "Market Growth": null as number | null,
          };
        })
      );

      const todayCumFlow = cumFlowByMonth.get(toMonthKey(today)) ?? 0;
      todayContributions = Math.min(investable, Math.round(startValue + todayCumFlow));
      todayMarketGain = Math.max(0, investable - todayContributions);
    } else {
      const monthEndSnapshots = new Map<string, { date: Date; value: number }>();
      for (const snap of [...nwSnapshots].sort((a, b) => new Date(a.captured_at).getTime() - new Date(b.captured_at).getTime())) {
        const capturedAt = new Date(snap.captured_at);
        if (Number.isNaN(capturedAt.getTime()) || capturedAt < historyStart) continue;
        if (capturedAt.getFullYear() === today.getFullYear() && capturedAt.getMonth() === today.getMonth()) continue;
        monthEndSnapshots.set(toMonthKey(capturedAt), { date: capturedAt, value: snap.portfolio_value });
      }

      historyEntries.push(
        ...Array.from(monthEndSnapshots.values()).map((snap, index) => ({
          key: `history-${index}`,
          label: chartMonthTooltipFormatter.format(snap.date),
          shortLabel: monthTick(snap.date),
          actual: Math.max(0, Math.round(snap.value)),
          projected: null,
          yearsOut: null,
          phase: "history" as const,
          Contributions: null as number | null,
          "Market Growth": null as number | null,
        }))
      );
    }

    // Use exact unrealized gain for today's split when cost_basis data is available
    if (holdingsUnrealizedGain !== null && holdingsUnrealizedGain > 0) {
      todayMarketGain = Math.min(investable, holdingsUnrealizedGain);
      todayContributions = Math.max(0, investable - todayMarketGain);
    }

    const todayEntry = {
      key: "today",
      label: "Today",
      shortLabel: monthTick(today),
      actual: investable,
      projected: investable,
      yearsOut: 0,
      phase: "today" as const,
      Contributions: todayContributions ?? rawChartData[0]?.["Contributions"] ?? 0,
      "Market Growth": todayMarketGain ?? rawChartData[0]?.["Market Growth"] ?? 0,
    };

    const futureEntries = Array.from({ length: Math.max(0, (rawChartData.length - 1) * 12) }, (_, index) => {
      const monthOffset = index + 1;
      const yearsOut = monthOffset / 12;
      const lowerYear = Math.floor(yearsOut);
      const upperYear = Math.min(rawChartData.length - 1, Math.ceil(yearsOut));
      const lowerPoint = rawChartData[lowerYear] ?? rawChartData[0];
      const upperPoint = rawChartData[upperYear] ?? rawChartData[rawChartData.length - 1];
      const fraction = yearsOut - lowerYear;
      const interpolate = (key: "Investable" | "Contributions" | "Market Growth") => {
        const start = lowerPoint?.[key] ?? 0;
        const end = upperPoint?.[key] ?? start;
        return Math.round(start + (end - start) * fraction);
      };
      const pointDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
      return {
        key: `future-${monthOffset}`,
        label: chartMonthTooltipFormatter.format(pointDate),
        shortLabel: monthTick(pointDate),
        actual: null,
        projected: interpolate("Investable"),
        yearsOut,
        phase: "projection" as const,
        Contributions: interpolate("Contributions"),
        "Market Growth": interpolate("Market Growth"),
      };
    });

    return [...historyEntries, todayEntry, ...futureEntries];
  }, [rawChartData, investable, holdingsUnrealizedGain, nwSnapshots, chartMonthTickFormatter, chartMonthTooltipFormatter, recentTransactions, displayCurrency, displayRates]);
  const retireYear  = fireYear ? new Date().getFullYear() + fireYear : null;

  // Exact freedom date: interpolate between the yearly projection points that
  // bracket the FIRE-target crossing, same technique the chart already uses
  // for its monthly points. This is a smoothed estimate over a yearly-step
  // projection, not a day-by-day simulation.
  const exactFreedomDate = useMemo(() => exactFreedomDateFrom(rawChartData, fireYear, fireTarget), [fireYear, rawChartData, fireTarget]);

  useEffect(() => {
    onFreedomDateChange?.(exactFreedomDate);
  }, [exactFreedomDate, onFreedomDateChange]);

  // Greeting — resolved after mount, never during the server render.
  //
  // The server has no idea what time it is where the reader is. Vercel runs
  // in UTC, so at 17:12 UTC it rendered "evening" and "Sunday · September
  // 20" while a reader in Tokyo saw 02:12 on Monday the 21st. React found
  // two text nodes that did not match its server HTML, threw away the whole
  // server render and rebuilt the page: React error #418, 41 times in 30
  // days across every person who loaded the dashboard from outside UTC.
  //
  // There is no fix that keeps a server-rendered greeting, because the
  // server genuinely does not have the information. So it waits for the
  // browser's own clock, and the first paint says "Hello" rather than
  // guessing.
  const [mountedNow, setMountedNow] = useState<Date | null>(null);
  useEffect(() => { setMountedNow(new Date()); }, []);
  // Only the greeting has to wait. The month-pacing and consistency figures
  // below also read the clock, but every one of them is derived from loaded
  // transactions, which are empty until the browser has fetched them — so
  // none of it reaches the DOM before mount, and they can keep a plain date.
  const now = mountedNow ?? new Date();
  const timeOfDay = !mountedNow ? null : now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening";
  const firstName = (userName.split(" ")[0] || "").trim();
  const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const formattedDate = mountedNow
    ? `${DAY_NAMES[now.getDay()]} · ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
    : null;

  // One point a year on the freedom curve: the last reading of each calendar
  // year, actual where it has happened and projected after, ending at the
  // freedom year so the line finishes on the FIRE number. A move to the
  // retirement city (D-82) is marked with its flag.
  const thisYear = new Date().getFullYear();
  const freeYear = exactFreedomDate ? exactFreedomDate.getFullYear() : null;
  // The calculator's year, kept for one look after sign-up: the calculator grows all savings as
  // invested, Home grows cash as cash (D-95), so the date can move. Say why instead of leaving it unexplained.
  const [calcHandoff, setCalcHandoff] = useState<{ year: number; ageAssumed: boolean } | null>(null);
  useEffect(() => {
    try { const raw = localStorage.getItem("uf_calc_handoff"); if (raw) setCalcHandoff(JSON.parse(raw)); } catch {}
  }, []);
  const dismissHandoff = () => { try { localStorage.removeItem("uf_calc_handoff"); } catch {} setCalcHandoff(null); };
  useEffect(() => {
    if (calcHandoff && freeYear != null && calcHandoff.year === freeYear && !calcHandoff.ageAssumed) dismissHandoff();
  }, [calcHandoff, freeYear]);
  const retireCity = retirementCityName && retirementCityName !== cityName ? retirementCityName : "";
  // An earlier move counts only where the maths can price it (both cities listed), as in moveBeforeFreedomChange.
  const earlyMove = plan?.moveYear && currentCityCol > 0 && retirementCityCol > 0 && (freeYear == null || plan.moveYear < freeYear) ? plan.moveYear : null;
  const moveYear = retireCity ? earlyMove ?? freeYear : null;
  const moveFlagUri = retireCity ? flagUri(CITIES.find((c) => c.name === retireCity)?.flag ?? "") : null;
  const yearBars = useMemo(() => {
    const byYear = new Map<number, { year: number; value: number; actual: boolean }>();
    for (const e of chartData) {
      const year = e.phase === "today" ? thisYear : Number(e.label.slice(-4));
      const value = e.actual ?? e.projected;
      if (!Number.isFinite(year) || value == null) continue;
      if (year === thisYear && e.phase !== "today" && byYear.get(year)?.actual) continue;
      if (freeYear != null && year > freeYear) continue;
      byYear.set(year, { year, value, actual: e.phase !== "projection" });
    }
    return Array.from(byYear.values()).map((b) => ({ ...b, label: String(b.year) }));
  }, [chartData, thisYear, freeYear]);
  const todayPoint = yearBars.find((b) => b.year === thisYear) ?? yearBars[0];
  // Free days (D-149, lib/freedom-progress): today's point against the FIRE target, as days of a year;
  // the next day's date comes off the same yearly projection as the freedom date.
  const free = useMemo(() => (todayPoint ? freeDays(todayPoint.value, fireTarget, rawChartData.map((d) => d["Investable"])) : null), [todayPoint, fireTarget, rawChartData]);

  // Freedom buddy: with a buddy and sharing on, send the same whole percent Home shows and how far the freedom
  // date is (kept private on the server; only the weeks it moved this month is shared). No buddy: nothing is sent.
  const buddyState = useBuddy(userId);
  const buddyOn = !!buddyState.status?.buddy && !buddyState.status.paused;
  const buddyPct = free ? freedomPct(free.share) : null;
  const buddyMonths = monthsUntil(exactFreedomDate);
  const buddyMonthsKey = buddyMonths == null ? null : Math.round(buddyMonths);
  useEffect(() => {
    if (buddyOn && buddyPct != null) void syncBuddySnapshot(buddyPct, buddyMonths);
    // Months only matter to the nearest month; a new percent or month is a new sync.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buddyOn, buddyPct, buddyMonthsKey]);

  // Milestones drawn on the curve, so a far-off date still shows the steps
  // between here and there: the first year past a quarter and a half of the
  // FIRE number, and Coast FIRE, the first year the pot would reach the number
  // by pension age with no more saving (lib/life-changes coastYear, as in
  // Compare). Coast needs an age, so it is skipped without one.
  const milestones = useMemo(() => {
    if (!(fireTarget > 0) || yearBars.length < 2) return [];
    const out: { year: number; value: number; label: string }[] = [];
    const firstAt = (share: number) => yearBars.find((b) => b.value >= fireTarget * share);
    const startValue = yearBars[0].value;
    for (const [share, label] of [[0.25, "25%"], [0.5, "50%"]] as const) {
      const b = firstAt(share);
      if (b && startValue < fireTarget * share && b.year !== freeYear) out.push({ year: b.year, value: b.value, label });
    }
    const ahead = yearBars.filter((b) => b.year >= thisYear);
    const coast = coastYear(ahead.map((b) => b.value), fireTarget, growthRate, fireAge, coastRetireAge, ahead.map(b => data[b.year - thisYear]?.["Cash"] ?? 0), baseInputs.cashGrowthRate);
    const coastBar = coast != null && coast > 0 ? ahead[coast] : undefined;
    if (coastBar && coastBar.year !== freeYear) out.push({ year: coastBar.year, value: coastBar.value, label: "Coast FIRE" });
    // Labels sit above their dots, so two milestones a year or two apart would
    // print over each other (and over "You" on a phone). Keep the earliest of
    // any crowded pair: a fifth of the path apart, never closer than two years.
    const span = (freeYear ?? yearBars[yearBars.length - 1].year) - thisYear;
    const minGap = Math.max(2, Math.ceil(span / 5));
    let last = thisYear;
    return out.sort((a, b) => a.year - b.year).filter((m) => {
      if (m.year - last < minGap) return false;
      last = m.year;
      return true;
    });
  }, [yearBars, fireTarget, fireAge, growthRate, thisYear, freeYear, coastRetireAge, data, baseInputs.cashGrowthRate]);

  // KPI trends — cashflow transactions only
  const hasActuals       = actualIncome > 0 || actualExpenses > 0;


  const bestMove = nextMoveScenarios?.[0] ?? null;
  const actualOrPlannedIncome = hasActuals ? actualIncome : income;
  const actualOrPlannedExpenses = hasActuals ? actualExpenses : monthlyExpenses;
  const actualOrPlannedSavings = actualOrPlannedIncome - actualOrPlannedExpenses;
  const goalContribution = Math.max(annualSavings / 12, 0);
  // This month the way Transactions reads it (D-31, D-32): the plan to date
  // puts each bill on its day and spreads the rest of the budget evenly, and
  // the month's forecast is spent so far, plus bills still due, plus everyday
  // spending at the usual rate. Dividing spent-so-far by the share of the
  // month gone spread rent across every day: $1,380 on the 2nd became $21,000.
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const todayIso = `${monthKey}-${String(now.getDate()).padStart(2, "0")}`;
  // The Home Dividends tile: real dividend payouts against repeating bills, nothing to set up.
  const dividends = useMemo(() => dividendCover(
    recentTransactions.map((t) => ({ ...t, usd: toUSD(t.amount, t.currency ?? displayCurrency, displayRates) })),
    bills, todayIso,
  ), [recentTransactions, bills, todayIso, displayCurrency, displayRates]);
  const monthEndIso = `${monthKey}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, "0")}`;
  const spendRows = useMemo(() => recentTransactions.filter((t) => t.transaction_type === "expense")
    .map((t) => ({ date: t.date.slice(0, 10), usd: toUSD(netAmt(t), t.currency ?? displayCurrency, displayRates), description: t.description ?? "", category: t.category ?? "other" })),
  [recentTransactions, displayCurrency, displayRates]);
  const monthCategories: MonthCategory[] = useMemo(() => {
    const byCat = new Map<string, number>();
    for (const r of spendRows) if (r.date.startsWith(monthKey)) byCat.set(r.category, (byCat.get(r.category) ?? 0) + r.usd);
    const customs = loadCatCustomizations();
    return [...byCat].filter(([, usd]) => usd > 0).map(([key, usd]) => {
      const def = EXPENSE_CATEGORIES.find((c) => c.key === key);
      const { color } = resolveDisplay({ color: def?.color ?? "#8a7c68", emoji: def?.emoji ?? "📦" }, customs, key);
      return { key, label: def?.label ?? key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), color, usd };
    }).sort((a, b) => b.usd - a.usd);
  }, [spendRows, monthKey]);
  const expectedSpendToDate = monthlyExpenses > 0 ? budgetPath([monthKey], monthlyExpenses, bills)[now.getDate() - 1] ?? 0 : 0;
  const monthDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const elapsedFraction = monthlyExpenses > 0 ? Math.min(1, expectedSpendToDate / monthlyExpenses) : 0; // share of the plan due by today
  const spendingDeltaToDate = hasActuals ? actualExpenses - expectedSpendToDate : 0;
  const projectedMonthSpend = useMemo(() => {
    if (!hasActuals) return monthlyExpenses;
    const rate = everydayRate(spendRows, bills, monthKey) ?? rateSoFar(spendRows, bills, todayIso, Number(todayIso.slice(8, 10)));
    return forecastPath(daysOfMonths([monthKey]), todayIso, actualExpenses, bills, rate).at(-1) ?? actualExpenses;
  }, [hasActuals, monthlyExpenses, spendRows, bills, monthKey, todayIso, actualExpenses]);
  // Bills in Upcoming still owed this month (from each one's stored due date), so "left" matches Transactions and Free to spend.
  const billsDueThisMonth = bills.filter((b) => b.id).reduce((s, b) => s + occurrences(b, b.due, monthEndIso).length * b.usd, 0);
  const projectedSpendStatus = hasActuals
    ? spendingDeltaToDate > monthlyExpenses * 0.05
      ? "Running above plan"
      : spendingDeltaToDate < -monthlyExpenses * 0.05
        ? "Running below plan"
        : "Close to plan"
    : "Add transactions to compare against plan";
  const overspendProjection = useMemo(() => {
    if (!hasActuals || income <= 0 || fireYear === null) return null;
    return calcProjection({ ...baseInputs, monthlyExpenses: Math.max(projectedMonthSpend, 0) });
  }, [hasActuals, income, fireYear, projectedMonthSpend, baseInputs]);
  const spendingImpactYears = overspendProjection && fireYear !== null && overspendProjection.fireYear !== null
    ? overspendProjection.fireYear - fireYear
    : 0;
  const spendingImpactLabel = spendingImpactYears > 0.15
    ? `Could push freedom back about ${spendingImpactYears >= 1.5 ? `${spendingImpactYears.toFixed(1)} years` : `${Math.round(spendingImpactYears * 12)} months`}`
    : spendingImpactYears < -0.15
      ? `Could bring freedom forward about ${Math.abs(spendingImpactYears) >= 1.5 ? `${Math.abs(spendingImpactYears).toFixed(1)} years` : `${Math.round(Math.abs(spendingImpactYears) * 12)} months`}`
      : "No meaningful change to your freedom date yet";
  const manualRetirementTotal = k401 + rothIRA;
  // The same balances as the freedom date (effectiveBalances), so the ring and the hero agree.
  const retirementAccounts = balances.k401 + balances.rothIRA;
  const brokerageAssets = balances.taxable;
  const displayCashAssets = balances.cash;
  const positiveMoneyTotal = Math.max(retirementAccounts, 0) + Math.max(brokerageAssets, 0) + Math.max(displayCashAssets, 0);
  const retirementPct = positiveMoneyTotal > 0 ? (Math.max(retirementAccounts, 0) / positiveMoneyTotal) * 100 : 0;
  const brokeragePct = positiveMoneyTotal > 0 ? (Math.max(brokerageAssets, 0) / positiveMoneyTotal) * 100 : 0;
  const cashPct = positiveMoneyTotal > 0 ? (Math.max(displayCashAssets, 0) / positiveMoneyTotal) * 100 : 0;
  const moneyMixGradient = positiveMoneyTotal > 0
    ? `conic-gradient(var(--uf-green-900) 0% ${retirementPct}%, var(--uf-green-700) ${retirementPct}% ${retirementPct + brokeragePct}%, var(--uf-green) ${retirementPct + brokeragePct}% 100%)`
    : "conic-gradient(var(--uf-surface-2) 0% 100%)";
  const moneyMixSourceLabel = plaidAccounts.some((account) => account.type === "depository" || account.type === "investment")
    ? "Connected balances shown where available"
    : "Using manual balances";
  // Debts by the same rule as everywhere (effectiveDebts), cards included: they are owed.
  const debtsNow = effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts });
  // Net worth is everything owned less everything owed, all cash and a typed home included, the same
  // figure as the Net worth tab and the phone (lib/net-worth). `investable` leaves out the safety pot (audit round 3).
  const ownedNow = effectiveBalances({ k401, rothIRA, taxable, cashSavings, plaidAccounts });
  const hasBalanceInputs = plaidAccounts.some((a) => a.balance_current != null)
    || [k401, rothIRA, taxable, cashSavings, homeValue, totalDebt, mortgageBalance].some((balance) => balance !== 0);
  const hasCashBalance = cashSavings !== 0 || plaidAccounts.some((a) => a.type === "depository" && a.balance_current != null);
  const currentNetWorth = ownedNow.k401 + ownedNow.rothIRA + ownedNow.taxable + ownedNow.cashSavings + homeValue - debtsNow.otherDebt - debtsNow.mortgage - debtsNow.cards;
  // The one "left", the same as Budget and the phone (lib/everyday-left, audit round 3).
  const monthKeyNow = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const monthRowsNow = recentTransactions.filter((t) => t.date.startsWith(monthKeyNow))
    .map((t) => ({ ...t, usd: toUSD(netAmt(t), t.currency ?? displayCurrency, displayRates) }));
  // The budget as typed, not `expenses` (Home gets the freedom-date spending, a 12-month average):
  // reading that here made Home's "left" differ from Budget's (walkthrough 3 Nov 2026).
  const typedBudget = useMemo(() => Object.fromEntries(Object.entries(budget).filter((e): e is [string, number] => typeof e[1] === "number")), [budget]);
  const monthLeft = everydayLeft({ budget: typedBudget, bills, spreadCategories, monthRows: monthRowsNow });
  // The net worth tile's line: invested at each of the last 12 month ends (the snapshots behind the curve).
  const investedByMonth = useMemo(() => {
    const byMonth = new Map<string, number>();
    for (const snap of [...nwSnapshots].sort((x, y) => x.captured_at.localeCompare(y.captured_at))) {
      if (snap.portfolio_value > 0) byMonth.set(snap.captured_at.slice(0, 7), snap.portfolio_value);
    }
    return [...byMonth.values()].slice(-12);
  }, [nwSnapshots]);
  // Home's "Until payday" (D-90): cash less bills before payday, the phone's rule; the budget card stands in without one.
  const paydayView = untilPayday(freeResult, bills.map((b) => b.description));
  const paydayEstimate = paydayView ? paydaySpending({ today: now, days: paydayView.days, rows: spendRows, bills, budget: expenses as Record<string, number>, monthlyBudget: monthlyExpenses > 0 ? monthlyExpenses : null }) : null;
  const [paydayAdjustment, setPaydayAdjustment] = useState<{ window: string; everyday: number | null; cushion: number } | null>(null);
  const paydayWindow = userId + ':' + paydayView?.payday.iso + ':' + todayIso;
  const activePaydayAdjustment = paydayAdjustment?.window === paydayWindow ? paydayAdjustment : null;
  // Safe to spend today (D-137, D-146): cash after bills and cards, not after usual spending (John, 9 Nov 2026: what you can spend).
  const safeToday = safeToSpendToday({
    payday: paydayView ? { remaining: paydayView.free, days: paydayView.days } : null,
    budget: monthLeft.everydayBudget > 0 ? { left: monthLeft.left, daysLeft: monthDays - now.getDate() + 1 } : null,
  });
  // The payday plan (D-150): the same Until payday, Safe to spend today and ladder numbers, split for the Today strip.
  const paydayFacts = useMemo(() => {
    if (!paydayView) return null;
    const ladder = contributionFacts ? ladderViewFromPlan(contributionPlan, contributionFacts) : null;
    // A contribution already marked as made this cycle has nothing more to move.
    const steps = ladder && !ladder.available.done ? ladder.waterfall.fills.filter((f) => f.amount > 0).map((f) => ({ kind: f.kind, amount: f.amount })) : [];
    return {
      bankLinked: plaidAccounts.length > 0,
      paychecks: (contributionFacts?.expectedItems ?? []).filter((i) => i.type === "income" && i.recurrence !== "none")
        .map((i) => ({ description: i.description, category: null, usd: Math.abs(i.amountUSD), due: i.dueDate, recurrence: i.recurrence })),
      plan: (pay: number) => paydayPlan({
        pay, cash: paydayView.cash, bills: paydayView.bills.reduce((t, b) => t + Math.abs(b.amount), 0), cards: paydayView.cardsOwed,
        days: paydayView.days, nextPaydayIso: paydayView.payday.iso, perDay: safeToday.today, steps, target: fireTarget,
      }),
    };
    // paydayView and safeToday are rebuilt each render from these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freeResult, bills, contributionFacts, contributionPlan, plaidAccounts.length, safeToday.today, fireTarget]);
  // Month story (D-151): last month's real income and spending. Bill and yearly categories stay out of "biggest change".
  const story = useMemo(() => {
    const rows: StoryRow[] = [];
    for (const t of recentTransactions) {
      const type = t.transaction_type ?? "expense";
      if (type !== "expense" && type !== "income") continue;
      const usd = type === "expense" ? toUSD(netAmt(t), t.currency ?? displayCurrency, displayRates) : Math.abs(toUSD(t.amount, t.currency ?? displayCurrency, displayRates));
      rows.push({ date: t.date.slice(0, 10), usd, type, category: t.category ?? "other" });
    }
    return monthStory({ month: storyMonth(new Date(`${todayIso}T12:00:00`)), rows, exclude: new Set([...billCategorySet(bills), ...(spreadCategories ?? [])]), target: fireTarget });
  }, [recentTransactions, bills, spreadCategories, fireTarget, todayIso, displayCurrency, displayRates]);
  const [storyOpen, setStoryOpen] = useState(false);
  const paydayRemaining = paydayView ? paydayRemainder(paydayView.free, activePaydayAdjustment?.everyday ?? paydayEstimate?.amount ?? null, activePaydayAdjustment?.cushion ?? 0) : null;
  // Get set up (lib/setup-steps): read from what the account already has.
  const setupFacts = useMemo<SetupFacts>(() => ({
    income, bankLinked: plaidAccounts.length > 0, typedInvestments: k401 + rothIRA + taxable,
    expected: expectedRows.map((r) => ({ type: r.transaction_type, recurrence: r.recurrence })), budget,
  }), [income, plaidAccounts.length, k401, rothIRA, taxable, expectedRows, budget]);
  // While Get set up is open, its next step is Home's next move: one ask, not two.
  const [setupFinished, setSetupFinished] = useState<boolean | null>(null);
  useEffect(() => { try { setSetupFinished(localStorage.getItem(SETUP_FINISHED_KEY) === "1"); } catch { setSetupFinished(false); } }, []);
  const setupMove = useMemo<{ step: SetupStepId | "transactions"; move: NextMove } | null>(() => {
    if (setupFinished !== false) return null;
    const steps = setupSteps(setupFacts);
    const at = steps.findIndex((s) => !s.done);
    if (at < 0) return null;
    const step = steps[at].id;
    if (step === "bank" && transactionHistory === "empty") {
      return { step: "transactions", move: {
        key: "setup:transactions", title: "Add your first transaction", payoff: null,
        door: "money", tab: "cashflow", button: "Add or import",
      } };
    }
    return { step, move: {
      key: `setup:${step}`, title: SETUP_LABEL[step], payoff: `${steps.filter((x) => x.done).length} of ${steps.length} done`,
      door: "money", tab: "cashflow", button: SETUP_BUTTON[step],
    } };
  }, [setupFinished, setupFacts, transactionHistory]);
  const setupTxns = useMemo<RawTx[]>(() => recentTransactions
    .filter((t) => t.transaction_type === "expense" || t.transaction_type === "income")
    .map((t, i) => ({ id: String(i), date: t.date.slice(0, 10), amount: t.transaction_type === "expense" ? netAmt(t) : t.amount,
      currency: t.currency, description: t.description ?? "", category: t.category ?? "", transaction_type: t.transaction_type as "expense" | "income" })),
  [recentTransactions]);
  const missingPayday = !hasUpcomingPayday;
  const hasSpendingChoices = spendingAccounts.some((account) => account.type === "depository");
  const [choosingSpendingAccounts, setChoosingSpendingAccounts] = useState(false);
  const paydaySetup = missingPayday
    ? { description: "Add your next payday to see what’s left.", action: "Set up payday" }
    : hasSpendingChoices
      ? { description: "Choose which linked accounts you spend from.", action: "Choose spending accounts" }
      : { description: "Connect the account you spend from.", action: "Connect a bank" };
  const openPaydaySetup = () => {
    if (missingPayday) onSetupStep?.("payday");
    else if (hasSpendingChoices) setChoosingSpendingAccounts(true);
    else onOpenBankSetup();
  };
  const savingsSetup = income <= 0
    ? { description: "Add your take-home income.", action: "Add income" }
    : { description: "Add your monthly spending.", action: "Set budget" };
  // Its line (lib/payday-line): the counted accounts' rows since last pay, then the bills ahead.
  const paydayLineView = useMemo(() => {
    if (!paydayView || !freeResult?.cash) return null;
    // Rows carry Plaid's own account id, so map the counted accounts to it.
    const counted = new Set(freeResult.cash.accounts.map((a) => a.id));
    const ids = new Set(plaidAccounts.filter((a) => counted.has(a.id)).map((a) => a.plaid_account_id).filter((v): v is string => !!v));
    const linked = recentTransactions.some((t) => t.plaid_account_id && ids.has(t.plaid_account_id));
    const rows = recentTransactions
      .filter((t) => (linked ? !!t.plaid_account_id && ids.has(t.plaid_account_id) : !t.plaid_account_id))
      .filter((t) => t.transaction_type === "expense" || t.transaction_type === "income")
      .map((t) => {
        const usd = toUSD(t.transaction_type === "expense" ? netAmt(t) : t.amount, t.currency ?? displayCurrency, displayRates);
        return { date: t.date.slice(0, 10), out: t.transaction_type === "expense" ? usd : -usd, category: t.category ?? null };
      });
    const biggestPay = Math.max(0, ...rows.filter((r) => r.out < 0).map((r) => -r.out));
    const ahead = paydayView.bills.map((b) => ({ iso: b.iso, usd: Math.abs(b.amount), description: b.description, category: b.category ?? guessBillCategory(b.description) }));
    if (paydayView.cardsOwed > 0) ahead.unshift({ iso: todayIso, usd: paydayView.cardsOwed, description: "Card balance", category: "credit_card" });
    return paydayLine({ today: now, cash: paydayView.cash, paydayIso: paydayView.payday.iso, bills: ahead, rows, payMin: biggestPay * 0.5 });
  }, [paydayView, freeResult, plaidAccounts, recentTransactions, displayCurrency, displayRates, todayIso, now]);
  const categoryIcon = (category: string | null, description?: string) => {
    const key = category ?? guessBillCategory(description ?? null);
    const def = EXPENSE_CATEGORIES.find((c) => c.key === key);
    return key ? resolveDisplay({ color: def?.color ?? "#8a7c68", emoji: def?.emoji ?? "🧾" }, loadCatCustomizations(), key).emoji : "🧾";
  };
  // Home's pace line: everyday spend so far, day by day, by the same rule as "left".
  const paceSoFar = everydayByDay({ bills, spreadCategories, monthRows: monthRowsNow, days: now.getDate() });
  // The next three bills from today, for the date chips under the pace line.
  const in45 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 45);
  const in45Iso = `${in45.getFullYear()}-${String(in45.getMonth() + 1).padStart(2, "0")}-${String(in45.getDate()).padStart(2, "0")}`;
  const nextBills = bills
    .flatMap((b) => occurrences(b, todayIso, in45Iso).slice(0, 1).map((date) => ({ label: b.description || "Bill", date, usd: b.usd })))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  // Home's one next move (D-89): over-budget categories first, then a missing
  // budget, then the contribution ladder's first step, then the best what-if.
  // Bill and spread (yearly) categories are left out of "over": a bill landing is not overspending.
  const [snoozeTick, setSnoozeTick] = useState(0);
  const nextMove = useMemo(() => {
    void snoozeTick;
    const billKeys = new Set([...billCategorySet(bills), ...(spreadCategories ?? [])]);
    const budgetMap = typedBudget;
    const ladder = contributionFacts ? ladderViewFromPlan(contributionPlan, contributionFacts) : null;
    return pickNextMove({
      categories: monthCategories.filter((c) => !billKeys.has(c.key))
        .map((c) => ({ key: c.key, label: c.label, budget: budgetMap[c.key] ?? 0, spent: c.usd })),
      hasBudget: Object.entries(budgetMap).some(([k, v]) => !k.startsWith("_") && v > 0),
      ladder: ladder ? ladder.waterfall.fills : null,
      fallback: bestMove,
      fmt: (n) => fmt(n, displayCurrency, displayRates),
      snoozed: (key) => isSnoozed(key),
    });
  }, [snoozeTick, bills, spreadCategories, typedBudget, contributionFacts, contributionPlan, monthCategories, bestMove, displayCurrency, displayRates]);
  const spendingStatusColor = projectedSpendStatus === "Running above plan" ? "var(--uf-neg)" : projectedSpendStatus === "Running below plan" ? "var(--uf-pos)" : "var(--uf-ink-3)";
  const spendingBarColor = projectedSpendStatus === "Running above plan" ? "var(--uf-neg)" : projectedSpendStatus === "Running below plan" ? "var(--uf-pos)" : "var(--uf-green-700)";
  const spendingProgressPct = monthlyExpenses > 0 ? Math.min((actualOrPlannedExpenses / monthlyExpenses) * 100, 100) : 0;
  const spendingExpectedPct = hasActuals ? Math.min(elapsedFraction * 100, 100) : 0; // the plan to date, bills on their days
  const spendingBarTrackColor = hasActuals ? "var(--uf-surface-2)" : "var(--uf-surface)";
  const investedBalance = Math.max(retirementAccounts, 0) + Math.max(brokerageAssets, 0);
  const availableCash = Math.max(ladderEf ? ladderEf.balance : displayCashAssets, 0);
  const emergencyFundHealthyNow = efMonthlyBase > 0 && (availableCash / efMonthlyBase) >= EMERGENCY_FUND_TARGET_MONTHS;
  const hasEverHealthyEmergencyFund = useEmergencyFundHistory(emergencyFundHealthyNow);
  const emergencyFundPlan = getEmergencyFundPlan(availableCash, efMonthlyBase, hasEverHealthyEmergencyFund);
  const efUsingNeedsOnly = monthlyNeedsExpenses != null && monthlyNeedsExpenses > 0;
  const hasInvestmentAccounts = plaidAccounts.some((account) => account.type === "investment") || manualRetirementTotal > 0 || taxable > 0;
  const plannedContributionGap = Math.max(goalContribution - Math.max(actualOrPlannedSavings, 0), 0);
  const investingHeadline = goalContribution > 0
    // The plan's assumption, not an instruction: what to put in this month is
    // the Next contribution card's, from cash actually free (D-34).
    ? `Your plan assumes about ${fmtMoney(goalContribution)} a month invested. Current invested balance is ${fmtMoney(investedBalance, true)}.`
    : investedBalance > 0
      ? `You have ${fmtMoney(investedBalance, true)} invested right now.`
      : "Add an investment account to track this.";
  const investingNote = "Using your current balances for now. Exact monthly contribution and return tracking comes next.";
  const consistencyMonths = (() => {
    const months: Array<{ key: string; date: Date; income: number; expenses: number }> = [];
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    for (let i = 0; i < 6; i += 1) {
      const date = new Date(start.getFullYear(), start.getMonth() + i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      months.push({ key, date, income: 0, expenses: 0 });
    }

    const byKey = new Map(months.map((month) => [month.key, month]));
    for (const tx of recentTransactions) {
      if (tx.transaction_type === "transfer") continue;
      const txDate = new Date(tx.date);
      if (Number.isNaN(txDate.getTime())) continue;
      const monthDate = new Date(txDate.getFullYear(), txDate.getMonth(), 1);
      if (monthDate < start || monthDate > new Date(now.getFullYear(), now.getMonth(), 1)) continue;
      const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
      const bucket = byKey.get(key);
      if (!bucket) continue;
      if (tx.transaction_type === "income") bucket.income += toUSD(tx.amount, tx.currency ?? displayCurrency, displayRates);
      else bucket.expenses += toUSD(netAmt(tx), tx.currency ?? displayCurrency, displayRates); // after refunds, as everywhere else
    }

    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
    const prevBucket = byKey.get(prevKey);
    if (prevBucket && (prevIncome > 0 || prevExpenses > 0)) {
      prevBucket.income = prevIncome;
      prevBucket.expenses = prevExpenses;
    }

    // Only finished months are judged: this month's savings so far against a
    // whole month's goal read "needs a reset" every time rent went out (D-32).
    return months
      .filter((month) => month.key !== currentKey && (month.income > 0 || month.expenses > 0))
      .map((month) => {
        const savings = month.income - month.expenses;
        const metSavingsGoal = goalContribution > 0 ? savings >= goalContribution * 0.85 : savings >= 0;
        const stayedNearPlan = monthlyExpenses > 0 ? month.expenses <= monthlyExpenses * 1.08 : true;
        return {
          ...month,
          savings,
          onTrack: metSavingsGoal && stayedNearPlan,
        };
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  })();
  const onTrackMonths = consistencyMonths.filter((month) => month.onTrack).length;
  const trackedMonths = consistencyMonths.length;
  // A count, not a streak (CLAUDE.md: no streaks): a run to protect turns one
  // expensive month into "starting over", which is the wrong lesson.
  const consistencyLabel = trackedMonths === 0
    ? "Not enough history yet"
    : `${onTrackMonths} of ${trackedMonths} months on plan`;
  const consistencyDetail = trackedMonths === 0
    ? "Shows after a few finished months."
    : consistencyMonths[0]?.onTrack ? "Last month was on plan." : "Last month was off plan.";
  const consistencyGood = trackedMonths > 0 && onTrackMonths * 2 >= trackedMonths;
  const consistencySupport = consistencyMonths[0]
    ? `${fmtMoney(Math.abs(consistencyMonths[0].savings))} ${consistencyMonths[0].savings >= 0 ? "saved" : "net short"} in ${consistencyMonths[0].date.toLocaleString("en-US", { month: "short" })}`
    : "Fills in as months pass.";

  // On-track score: not "how independent are you" (the freedom date already
  // answers that) but "how well are you keeping up the habits that get you
  // there." Three factors, out of 100: safety runway (40), bank-verified
  // real numbers rather than manual estimates (20), and month-over-month
  // contribution consistency (40). Each unavailable-data case defaults to
  // half credit rather than 0 or hiding the score, so a brand-new account
  // isn't punished for not having history yet.
  const scoreSafetyPts = efMonthlyBase > 0
    ? Math.max(0, Math.min(40, (emergencyFundPlan.progressToTargetPct / 100) * 40))
    : 20;
  const scoreConnectedPts = plaidAccounts.length > 0 ? 20 : 0;
  const scoreConsistencyPts = trackedMonths > 0
    ? (onTrackMonths / trackedMonths) * 40
    : 20;
  const onTrackScore = Math.round(scoreSafetyPts + scoreConnectedPts + scoreConsistencyPts);
  const onTrackBand = onTrackScore >= 80
    ? { label: "On track", color: "var(--uf-pos)" }
    : onTrackScore >= 55
      ? { label: "Needs a nudge", color: "var(--uf-warn)" }
      : { label: "Off track", color: "var(--uf-neg)" };
  const topTasks = (() => {
    const tasks: Array<{
      label: string;
      detail: string;
      impactYears: number;
      priority: number;
      progressPct?: number;
      progressText?: string;
      progressAria?: string;
    }> = [];
    const seen = new Set<string>();
    const addTask = (
      label: string,
      detail: string,
      impactYears = 0,
      priority = 0,
      progress?: { progressPct: number; progressText: string; progressAria: string },
    ) => {
      if (seen.has(label)) return;
      seen.add(label);
      tasks.push({
        label,
        detail,
        impactYears: Math.max(0, impactYears),
        priority,
        progressPct: progress ? Math.max(0, Math.min(progress.progressPct, 100)) : undefined,
        progressText: progress?.progressText,
        progressAria: progress?.progressAria,
      });
    };

    if (efMonthlyBase > 0 && emergencyFundPlan.priorityMode === "protect") {
      const refillAmount = emergencyFundPlan.gapToFloor > 0 ? emergencyFundPlan.gapToFloor : Math.min(emergencyFundPlan.gapToTarget, Math.max(efMonthlyBase * 0.75, 0));
      const coverageLabel = efUsingNeedsOnly ? "months of essential needs covered" : "months covered";
      addTask(
        `Rebuild your emergency fund by about ${fmtMoney(refillAmount, true)}`,
        `${emergencyFundPlan.coverageMonths.toFixed(1)} ${coverageLabel} now. Get back above your ${EMERGENCY_FUND_FLOOR_MONTHS}-month floor before pushing harder on growth.`,
        0,
        100,
        {
          progressPct: emergencyFundPlan.floorAmount > 0 ? (availableCash / emergencyFundPlan.floorAmount) * 100 : 0,
          progressText: `${emergencyFundPlan.coverageMonths.toFixed(1)} / ${EMERGENCY_FUND_FLOOR_MONTHS.toFixed(1)} mo`,
          progressAria: `Emergency fund progress: ${emergencyFundPlan.coverageMonths.toFixed(1)} of ${EMERGENCY_FUND_FLOOR_MONTHS.toFixed(1)} months of ${efUsingNeedsOnly ? "needs" : "expenses"} covered`,
        },
      );
    }

    if (efMonthlyBase > 0 && emergencyFundPlan.priorityMode === "balance") {
      const coverageLabel = efUsingNeedsOnly ? "months of essential needs covered" : "months covered";
      addTask(
        `Keep rebuilding your emergency fund toward ${EMERGENCY_FUND_TARGET_MONTHS} months`,
        `${emergencyFundPlan.coverageMonths.toFixed(1)} ${coverageLabel} now. Keep some money moving into safety while continuing steady investing.`,
        0,
        70,
        {
          progressPct: emergencyFundPlan.targetAmount > 0 ? (availableCash / emergencyFundPlan.targetAmount) * 100 : 0,
          progressText: `${emergencyFundPlan.coverageMonths.toFixed(1)} / ${EMERGENCY_FUND_TARGET_MONTHS.toFixed(1)} mo`,
          progressAria: `Emergency fund progress: ${emergencyFundPlan.coverageMonths.toFixed(1)} of ${EMERGENCY_FUND_TARGET_MONTHS.toFixed(1)} months of ${efUsingNeedsOnly ? "needs" : "expenses"} covered`,
        },
      );
    }

    if (hasActuals && spendingDeltaToDate > monthlyExpenses * 0.05) {
      // How far the month is forecast to end over plan, not the overspend so far scaled up.
      const correction = Math.max(projectedMonthSpend - monthlyExpenses, spendingDeltaToDate, 0);
      addTask(
        `Reduce spending by about ${fmtMoney(correction, true)} this month`,
        "Your spending pace is currently above plan.",
        spendingImpactYears > 0 ? spendingImpactYears : 0,
        0,
        {
          progressPct: spendingProgressPct > 0 ? (Math.min(spendingExpectedPct, 100) / Math.max(spendingProgressPct, spendingExpectedPct, 1)) * 100 : 0,
          progressText: `${Math.round(Math.min(spendingExpectedPct, 100))}% pace`,
          progressAria: `Spending pace progress: currently ${Math.round((Math.min(spendingExpectedPct, 100) / Math.max(spendingProgressPct, spendingExpectedPct, 1)) * 100)} percent on pace for the month`,
        },
      );
    }

    if (!plan?.retirementAnnualSpend && targetMonthlyExpenses && monthlyExpenses > targetMonthlyExpenses * 1.05 && fireYear !== null) {
      const cityAverageResult = calcProjection({ ...baseInputs, monthlyExpenses: targetMonthlyExpenses });
      const deltaYears = cityAverageResult.fireYear !== null ? Math.max(0, fireYear - cityAverageResult.fireYear) : 0;
      addTask(
        `Reduce spending toward ${cityName || "your city"} average by ${fmtMoney(monthlyExpenses - targetMonthlyExpenses, true)}`,
        "A lower target lifestyle cost moves your freedom date faster.",
        deltaYears,
      );
    }

    if (plannedContributionGap > Math.max(goalContribution * 0.15, 100) && fireYear !== null) {
      const contributionGapResult = calcProjection({ ...baseInputs, monthlyExpenses: Math.max(0, monthlyExpenses - plannedContributionGap) });
      const deltaYears = contributionGapResult.fireYear !== null ? Math.max(0, fireYear - contributionGapResult.fireYear) : 0;
      addTask(
        `Add about ${fmtMoney(plannedContributionGap, true)} to stay on this month's target`,
        "Closing the gap keeps your savings plan on pace.",
        deltaYears,
        0,
        {
          progressPct: goalContribution > 0 ? (Math.max(actualOrPlannedSavings, 0) / goalContribution) * 100 : 0,
          progressText: `${fmtMoney(Math.max(actualOrPlannedSavings, 0), true)} / ${fmtMoney(goalContribution, true)}`,
          progressAria: `Monthly savings progress: ${fmtMoney(Math.max(actualOrPlannedSavings, 0), true)} saved toward ${fmtMoney(goalContribution, true)}`,
        },
      );
    }

    if (goalContribution > 0 && !hasInvestmentAccounts && emergencyFundPlan.priorityMode !== "protect") {
      addTask(
        "Fund your first investment account this month",
        "Start with a retirement or brokerage account so your savings can compound.",
        bestMove?.deltaYears ?? 0,
      );
    } else if (goalContribution > 0 && !plaidAccounts.some(isRetirementInvestmentAccount) && rothIRA <= 0 && emergencyFundPlan.priorityMode !== "protect") {
      addTask(
        "Add this month’s Roth IRA contribution",
        "Retirement contributions give your plan a steady long-term base.",
        bestMove?.deltaYears ?? 0,
      );
    }

    if (!hasActuals) {
      addTask(
        "Connect accounts or log transactions",
        "That turns these cards from plan-only estimates into live monthly tracking.",
        0,
      );
    }

    if (availableCash > Math.max(monthlyExpenses, goalContribution) * 1.5 && hasInvestmentAccounts && emergencyFundPlan.priorityMode === "grow") {
      const moveAmount = Math.min(availableCash - Math.max(monthlyExpenses, 0), Math.max(goalContribution, 0));
      if (moveAmount > 100) {
        addTask(
          `Move about ${fmtMoney(moveAmount, true)} of idle cash into investments`,
          "You already have cash available to put to work.",
          0,
        );
      }
    }

    if (!tasks.length && bestMove) {
      addTask(bestMove.label, bestMove.detail, bestMove.deltaYears);
    }

    return tasks
      .sort((a, b) => (b.priority - a.priority) || (b.impactYears - a.impactYears))
      .slice(0, 3);
  })();

  // Fires once per session, the first time Home actually has a real
  // recommendation to show — mirrors the sessionStorage-guard pattern
  // trackDashboardFirstView uses below. top_priority carries whether the
  // emergency-fund-first rule was the one that fired (its tasks are the
  // only ones with priority > 0) without sending the task's label text,
  // which embeds a dollar amount.
  useEffect(() => {
    if (topTasks.length === 0) return;
    if (sessionStorage.getItem("uf_nmv")) return;
    sessionStorage.setItem("uf_nmv", "1");
    trackNextMoveViewed({ moveCount: topTasks.length, topPriority: topTasks[0].priority });
  }, [topTasks]);

  // "Your month" check-in — the piece that closes the loop monthly instead
  // of leaving Home as a one-time reveal. Reuses consistencyMonths (already
  // tracks whether each past month hit its savings goal and stayed near
  // budget) and topTasks (already ranks this month's best move); no new
  // data model, just a synthesis of both plus a per-month dismiss flag.
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthKey = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, "0")}`;
  const checkinMonthLabel = MONTH_NAMES[prevMonthDate.getMonth()];
  // Looked up by key rather than consistencyMonths[0] — that array's first
  // entry can be the current, still-in-progress month once it has any
  // transactions, and a check-in should summarize the month that just ended.
  const lastCompletedMonth = consistencyMonths.find((m) => m.key === prevMonthKey) ?? null;

  const [checkinDismissed, setCheckinDismissed] = useState(false);
  useEffect(() => {
    try { setCheckinDismissed(localStorage.getItem(`uf_checkin_dismissed_${currentMonthKey}`) === "1"); } catch { /* ignore */ }
  }, [currentMonthKey]);
  function dismissCheckin() {
    setCheckinDismissed(true);
    try { localStorage.setItem(`uf_checkin_dismissed_${currentMonthKey}`, "1"); } catch { /* ignore */ }
  }
  function openThisMonthsMove() {
    dismissCheckin();
    trackNextMoveOpened({ topPriority: topTasks[0]?.priority ?? 0 });
    document.getElementById("uf-top-tasks-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Self-contained fetch (same pattern as GoalsPageTab, which owns the
  // read/write of this table) so Home reflects the goals a user set —
  // whether from the PERMA intro flow or added by hand in Plan -> Goals —
  // without lifting that state up through the rest of the dashboard tree.
  const [goals, setGoals] = useState<Goal[]>([]);
  useEffect(() => {
    if (!userId) return;
    supabase.from("goals").select("*").eq("user_id", userId).order("sort_order").limit(3).then(({ data }) => {
      setGoals((data as Goal[]) ?? []);
    });
  }, [userId]);

  return (
    <>
    {/* ── Home (D-108): Today first, one centred column; `order` on each card sets the sequence. ── */}
    <div className="uf-home" style={{ marginTop: 20 }}>
      <div className="uf-home-col">
      <div className="uf-home-in uf-sky-overlap" style={{ order: 1 }}>
      <HomeSlot id="today">
        <TodayStrip
          userId={userId}
          bills={bills}
          onBillPaid={onBillPaid}
          payday={paydayFacts}
          perDay={safeToday.today}
          stretch={safeToday.stretch}
          fmt={(n) => fmtMoney(n)}
          toUsd={(amount, currency) => toUSD(amount, currency, displayRates)}
          onOpen={() => onTabChange?.("cashflow")}
          onWhatIf={onOpenCompare}
          onOpenNeeds={onOpenNeeds}
          onOpenPlan={() => onTabChange?.("contributions")}
          story={story}
          onOpenStory={() => setStoryOpen(true)}
          onOpenCards={() => onTabChange?.("reports")}
        />
        {storyOpen && story && (
          <MonthStory story={story} free={free} fmt={(n) => fmtMoney(n)} onClose={() => setStoryOpen(false)}
            freedomLabel={exactFreedomDate ? exactFreedomDate.toLocaleDateString("en-US", { month: "short", year: "numeric" }) : retireYear ? String(retireYear) : null}
            categoryLabel={(key) => EXPENSE_CATEGORIES.find((c) => c.key === key)?.label ?? key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())} />
        )}
      </HomeSlot>
      </div>
      {userId && (
        <div className="uf-home-in" style={{ order: 2, animationDelay: "80ms" }}>
          <BuddyHomeCard userId={userId} />
        </div>
      )}
      <div className="uf-home-in" style={{ order: 5, animationDelay: "160ms" }}>
      <HomeSlot id="month">
        {paydayView && paydayLineView ? (
          <UntilPaydayCard
            key={paydayWindow}
            onAdjustmentChange={adjustment => setPaydayAdjustment({ window: paydayWindow, ...adjustment })}
            everyday={paydayEstimate?.amount ?? null}
            estimateSource={paydayEstimate?.source}
            displayRate={displayRates[displayCurrency] ?? 1}
            line={paydayLineView}
            paydayIso={paydayView.payday.iso}
            billCount={paydayView.bills.length}
            billTotal={paydayView.bills.reduce((t, b) => t + Math.abs(b.amount), 0)}
            icon={categoryIcon}
            fmt={(n) => fmtMoney(n)}
            onOpen={() => onTabChange?.("cashflow")}
          />
        ) : <>
          {(hasUpcomingPayday || transactionHistory === "empty" || (transactionHistory === "ready" && monthLeft.everydayBudget <= 0 && !hasActuals && bills.length === 0)) && (
          <div className="uf-card" style={{ display: "grid", justifyItems: "start", gap: 4 }}>
            <h2 className="uf-t-body" style={{ fontWeight: 700, margin: 0 }}>Until payday</h2>
            <Button size="sm" variant="ghost" onClick={openPaydaySetup} aria-expanded={!missingPayday && hasSpendingChoices ? choosingSpendingAccounts : undefined}
              style={{ paddingInline: 0, height: "auto", minHeight: 44, textAlign: "left", whiteSpace: "normal", display: "grid", justifyItems: "start", gap: 4 }}>
              <HomeCardPrompt {...paydaySetup} />
            </Button>
          </div>
          )}
          {transactionHistory === "ready" && (monthLeft.everydayBudget > 0 || hasActuals || bills.length > 0) && (
            <div style={{ marginTop: hasUpcomingPayday ? 8 : undefined }}>
              <MonthCard
          spent={monthLeft.everydaySpent}
          budget={monthLeft.everydayBudget}
          left={monthLeft.left}
          paceSoFar={paceSoFar}
          monthDays={monthDays}
          nextBills={nextBills}
          fmt={(n) => fmtMoney(n)}
          onOpen={onOpenTransactions}
        />
            </div>
          )}
          {!hasUpcomingPayday && (transactionHistory === "loading" || transactionHistory === "error") && <TransactionHistoryNotice status={transactionHistory} />}
        </>}
        {choosingSpendingAccounts && hasSpendingChoices && (
          <section className="uf-card" style={{ marginTop: 8 }} aria-label="Choose spending accounts">
            <h2 className="uf-t-body" style={{ fontWeight: 700, margin: 0 }}>Which accounts do you spend from?</h2>
            <SpendingAccountChoices accounts={spendingAccounts} fmt={fmtMoney} toggles={spendToggles} onToggle={onSpendToggle} />
            <Button type="button" size="sm" variant="secondary" style={{ marginTop: 8 }} onClick={() => setChoosingSpendingAccounts(false)}>Done</Button>
          </section>
        )}
      </HomeSlot>
      </div>
      <div className="uf-home-in" style={{ order: 6, animationDelay: "200ms" }}>
      <HomeSlot id="glance">
        <GlanceRow
          usAverage={displayCurrency === "USD"}
          netWorth={hasBalanceInputs ? currentNetWorth : null}
          invested={investedByMonth}
          safety={efMonthlyBase > 0 && hasCashBalance ? { months: emergencyFundPlan.coverageMonths, target: EMERGENCY_FUND_TARGET_MONTHS } : null}
          safetySetup={hasCashBalance
            ? { description: "Add your monthly essentials.", action: "Set budget" }
            : { description: "Add your emergency savings.", action: "Add savings" }}
          savingsRate={income > 0 && monthlyExpenses > 0 ? (annualSavings / (income * 12)) * 100 : null}
          savingsSetup={savingsSetup}
          fmt={(n) => fmtMoney(n)}
          onNetWorth={() => onTabChange?.("assets")}
          onSafety={() => hasCashBalance && efMonthlyBase <= 0 ? onSetupStep?.("budget") : onTabChange?.("assets")}
          onSavings={() => income <= 0 ? onSetupStep?.("income") : monthlyExpenses <= 0 ? onSetupStep?.("budget") : onTabChange?.("contributions")}
          dividends={dividends}
          onDividends={() => onTabChange?.("income")}
        />
      </HomeSlot>
      </div>
      </div>
      <div className="uf-home-col">
      <div className="uf-home-in" style={{ order: 0 }}>
      <HomeSlot id="hero">
      <FreedomCard
        greeting={{
          hello: `${timeOfDay ? `Good ${timeOfDay}` : "Hello"}${firstName ? `, ${firstName}` : ""}`,
          date: formattedDate ? `${formattedDate}${cityName ? ` · ${cityName}` : ""}` : "\u00A0",
        }}
        dateLabel={exactFreedomDate ? exactFreedomDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : retireYear ? String(retireYear) : null}
        yearsAway={exactFreedomDate ? Math.max(0, (exactFreedomDate.getTime() - Date.now()) / (365.25 * 864e5)) : fireYear}
        age={fireAge > 0 && exactFreedomDate ? Math.round(fireAge + Math.max(0, (exactFreedomDate.getTime() - Date.now()) / (365.25 * 864e5))) : null}
        onOpen={() => onTabChange?.("fire-calculator")}
        note={calcHandoff && freeYear != null && (calcHandoff.year !== freeYear || calcHandoff.ageAssumed) ? {
          text: [
            calcHandoff.year !== freeYear
              ? `The calculator showed ${calcHandoff.year} and treated all your savings as invested. Here, ${fmtMoney(balances.cash, true)} is cash, which doesn't grow like investments, so your date is ${freeYear}.`
              : null,
            calcHandoff.ageAssumed && fireAge > 0 ? `Your age is set to ${fireAge} for now. Change it in Plan.` : null,
          ].filter(Boolean).join(" "),
          onDismiss: dismissHandoff,
        } : undefined}
        free={free ? {
          label: freeDaysLabel(free), days: free.days, pct: progressPercent(free.share), pace: freePaceLabel(free.hoursPerMonth),
          next: freeNextLabel(free, (n) => fmtMoney(n, true), exactFreedomDate ? exactFreedomDate.toLocaleDateString("en-US", { month: "short", year: "numeric" }) : retireYear ? String(retireYear) : null),
        } : undefined}
        route={retireCity ? {
          from: cityName ? cityName.split(",")[0] : "",
          fromFlag: cityName ? CITIES.find((c) => c.name === cityName)?.flag ?? "\u{1F3E0}" : "",
          to: retireCity.split(",")[0],
          toFlag: CITIES.find((c) => c.name === retireCity)?.flag ?? "\u{1F4CD}",
          when: moveYear != null && moveYear !== freeYear ? `from ${moveYear}` : "when you're free",
          onOpen: () => onTabChange?.("fire-calculator"),
        } : undefined}
      >
        <FreedomCurve
          points={yearBars}
          target={fireTarget}
          todayYear={thisYear}
          milestones={milestones}
          move={moveYear != null ? { year: moveYear, flagUri: moveFlagUri, city: retireCity.split(",")[0] } : null}
          fmt={(n) => fmtMoney(n, true)}
          todayNote={`Investments ${fmtMoney(investable - balances.cash, true)}\nSafety cash ${fmtMoney(balances.cash, true)}`}
        />
      </FreedomCard>

      </HomeSlot>
      </div>
      {free && (
      <div className="uf-home-in" style={{ order: 2, animationDelay: "60ms" }}>
      <HomeSlot id="hero">
      <FreeDaysStarlight
        days={free.days >= 1 ? free.days : free.hours}
        unit={free.days >= 1 ? (free.days === 1 ? "day" : "days") : (free.hours === 1 ? "hour" : "hours")}
        label={`${freeDaysLabel(free)} of 365 days filled. That is ${progressPercent(free.share)} of your freedom number.`}
        gain={monthGain(free.hoursPerMonth)}
        onOpen={() => onTabChange?.("fire-calculator")}
      />
      </HomeSlot>
      </div>
      )}
      <div className="uf-home-in" style={{ order: 3, animationDelay: "100ms" }}>
      <HomeSlot id="contribution">
      {setupMove && !isSnoozed(setupMove.move.key) ? (
        <NextMoveCard move={setupMove.move}
          because={setupMove.step === "transactions" ? undefined : SETUP_WHY[setupMove.step]}
          icon={setupMove.step === "transactions" ? undefined : SETUP_ICON[setupMove.step]}
          fmt={(n) => fmtMoney(n)}
          onOpen={() => {
            if (setupMove.step === "transactions") onOpenTransactions();
            else onSetupStep?.(setupMove.step);
          }}
          onSnooze={() => { snooze(setupMove.move.key); setSnoozeTick((t) => t + 1); }} />
      ) : nextMove ? (
        <NextMoveCard move={nextMove} fmt={(n) => fmtMoney(n)}
          onOpen={() => onTabChange?.(nextMove.tab)}
          onSnooze={() => { snooze(nextMove.key); setSnoozeTick((t) => t + 1); }} />
      ) : contributionFacts && (
        <PendingAccountSetup fallback={<NextContributionCard facts={contributionFacts} onOpenPlan={() => onTabChange?.("contributions")} />} />
      )}
      </HomeSlot>
      </div>
      {/* ── Get set up, docked under the next move rather than floating over Home (D-108). ── */}
      <div className="uf-home-in" style={{ order: 4, animationDelay: "120ms" }}>
      <SetupChecklist
        userId={userId}
        facts={setupFacts}
        freedomYear={exactFreedomDate ? exactFreedomDate.getFullYear() : null}
        untilPaydayUSD={paydayView ? paydayView.free : null}
        fmt={(n) => fmtMoney(n)}
        transactions={setupTxns}
        rates={displayRates}
        onAdded={(rows) => onExpectedAdded?.(rows)}
        onOpen={(step) => onSetupStep?.(step)}
      />
      </div>
      </div>
    </div>

    {/* ── Cards that ship hidden (lib/dashboard-layout); they render nothing by default. ── */}
    <div className="uf-dash-grid" style={{ marginTop: 20 }}>
      {/* ── On-track score: not how independent you are (the freedom date
          answers that) — how well you're keeping up the habits that get you
          there. ─────────────────────────────────────────────────────────── */}
      <HomeSlot id="ontrack">
      <div className="uf-card" style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 96, height: 96, flexShrink: 0 }}>
          {(() => {
            const size = 96, stroke = 9, radius = (size - stroke) / 2, circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - onTrackScore / 100);
            return (
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--uf-surface-2)" strokeWidth={stroke} />
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={onTrackBand.color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset} />
              </svg>
            );
          })()}
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", lineHeight: 1 }}>{onTrackScore}</div>
            <div style={{ fontSize: 10, color: "var(--uf-text-muted)", fontFamily: "Inter, sans-serif" }}>/ 100</div>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
            On-track score
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: onTrackBand.color, fontFamily: "Inter, sans-serif", marginBottom: 10 }}>
            {onTrackBand.label}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span>Safety runway</span>
              <span style={{ fontWeight: 700, color: "var(--uf-text)" }}>{Math.round(scoreSafetyPts)}/40</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span>Real, bank-verified numbers</span>
              <span style={{ fontWeight: 700, color: "var(--uf-text)" }}>{Math.round(scoreConnectedPts)}/20</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span>Contribution consistency</span>
              <span style={{ fontWeight: 700, color: "var(--uf-text)" }}>{Math.round(scoreConsistencyPts)}/40</span>
            </div>
          </div>
        </div>
      </div>

      </HomeSlot>
      {/* ── Your month: closes last month's loop and points at this month's
          move. Dismissible per calendar month (uf_checkin_dismissed_YYYY-MM)
          so it reads as a check-in ritual, not a permanent fixture. ────── */}
      <HomeSlot id="yourmonth">
      {!checkinDismissed && topTasks.length > 0 && (
        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Your month
            </div>
            <button
              onClick={dismissCheckin}
              style={{ background: "none", border: "none", color: "var(--uf-text-3)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "Inter, sans-serif", padding: 0 }}
            >
              Not now
            </button>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", lineHeight: 1.4 }}>
            {lastCompletedMonth
              ? `${checkinMonthLabel}: ${lastCompletedMonth.onTrack ? "on track" : "off plan"} — you ${lastCompletedMonth.savings >= 0 ? "saved" : "were short"} ${fmtMoney(Math.abs(lastCompletedMonth.savings), true)}.`
              : "New here — here's this month's best move."}
          </div>
          <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.5 }}>
            This month: {topTasks[0].label}
          </div>
          <button
            onClick={openThisMonthsMove}
            style={{ alignSelf: "flex-start", border: "none", background: "var(--uf-green)", color: "var(--uf-card)", borderRadius: 10, padding: "9px 14px", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "Inter, sans-serif" }}
          >
            See this month&apos;s move →
          </button>
        </div>
      )}

      </HomeSlot>
      <HomeSlot id="free">
      {freeResult && <FreeToSpendHome result={freeResult} fmt={(n) => fmtMoney(n)} onOpen={onOpenFreeToSpend} />}
      </HomeSlot>
      <HomeSlot id="freedom">
      {efMonthlyBase > 0 && (
        <div className="uf-card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Safety runway
              </div>
              <span style={{
                fontSize: 11,
                fontWeight: 800,
                padding: "5px 10px",
                borderRadius: 999,
                background: emergencyFundPlan.state === "healthy" ? "var(--uf-green-50)" : emergencyFundPlan.state === "fragile" ? "var(--uf-warn-bg)" : emergencyFundPlan.state === "rebuilding" ? "var(--uf-surface-2)" : "var(--uf-neg-bg)",
                color: emergencyFundPlan.state === "healthy" ? "var(--uf-pos-ink)" : emergencyFundPlan.state === "fragile" ? "var(--uf-warn-ink)" : emergencyFundPlan.state === "rebuilding" ? "var(--uf-ink-2)" : "var(--uf-neg-ink)",
                fontFamily: "Inter, sans-serif",
              }}>
                {emergencyFundPlan.stateLabel}
              </span>
            </div>
            <div style={{ fontSize: "clamp(30px, 5vw, 42px)", fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", letterSpacing: "-0.04em", lineHeight: 1 }}>
              {emergencyFundPlan.coverageMonths.toFixed(1)} months
            </div>
            <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginTop: 8, lineHeight: 1.55 }}>
              Months of essential expenses covered. Excludes wants and work costs.
            </div>
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 8, fontSize: 12, color: "var(--uf-text-2)", fontWeight: 700 }}>
              <span>{fmtMoney(availableCash, true)} reserve</span>
              <span>{EMERGENCY_FUND_TARGET_MONTHS}mo target</span>
            </div>
            <EmergencyFundProgressBar progressPct={emergencyFundPlan.progressToTargetPct} state={emergencyFundPlan.state} />
            <button
              onClick={() => onTabChange?.("assets")}
              style={{ border: "1px solid var(--uf-border)", background: "var(--uf-surface)", color: "var(--uf-text)", borderRadius: 10, padding: "9px 12px", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "Inter, sans-serif", width: "100%" }}
            >
              Review reserve
            </button>
          </div>
        </div>
      )}

      <div className="uf-overview-grid-2" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Your freedom date
              </div>
              {budgetMode === "history" && histMonthsCount > 0 && (
                <span style={{ fontSize: 10, fontWeight: 700, background: "var(--uf-green-50)", color: "var(--uf-pos-ink)", borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" }}>
                  {histMonthsCount}mo avg
                </span>
              )}
            </div>
            {retireYear ? (
              <>
                <div style={{ fontSize: "clamp(32px, 6vw, 44px)", fontWeight: 800, color: "var(--uf-text)", fontFamily: "var(--uf-font-display)", letterSpacing: "-0.02em", lineHeight: 1 }}>{retireYear}</div>
                <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginTop: 6 }}>
                  {fireYear ? `${fireYear} years away` : "Projected from your current plan"}
                  {fireAge > 0 && fireYear ? ` · around age ${fireAge + fireYear}` : ""}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 16, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>Finish your setup to unlock your freedom date.</div>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <div style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 6 }}>Progress</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: progress >= 50 ? "var(--uf-pos)" : "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{progress.toFixed(0)}%</div>
            </div>
            <div style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 6 }}>Target</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(fireTarget, true)}</div>
            </div>
          </div>
        </div>

        <div id="uf-top-tasks-card" className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 14, scrollMarginTop: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Best way to move your date
              </div>
              {efMonthlyBase > 0 && (
                <span style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: "5px 10px",
                  borderRadius: 999,
                  background: emergencyFundPlan.state === "healthy" ? "var(--uf-green-50)" : emergencyFundPlan.state === "fragile" ? "var(--uf-warn-bg)" : emergencyFundPlan.state === "rebuilding" ? "var(--uf-surface-2)" : "var(--uf-neg-bg)",
                  color: emergencyFundPlan.state === "healthy" ? "var(--uf-pos-ink)" : emergencyFundPlan.state === "fragile" ? "var(--uf-warn-ink)" : emergencyFundPlan.state === "rebuilding" ? "var(--uf-ink-2)" : "var(--uf-neg-ink)",
                  fontFamily: "Inter, sans-serif",
                }}>
                  Safety: {emergencyFundPlan.stateLabel}
                </span>
              )}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", letterSpacing: "-0.03em", lineHeight: 1.2 }}>
              {efMonthlyBase > 0 ? emergencyFundPlan.headline : "Top 3 tasks right now"}
            </div>
            <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginTop: 8, lineHeight: 1.6 }}>
              {efMonthlyBase > 0 ? emergencyFundPlan.guidance : "The moves that shift your date most."}
            </div>
          </div>
          {topTasks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {topTasks.map((task, index) => (
                <div key={task.label} style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingTop: index === 0 ? 0 : 10, borderTop: index === 0 ? "none" : "1px solid var(--uf-border)" }}>
                  {index < 2 && typeof task.progressPct === "number" ? (
                    <div
                      aria-label={task.progressAria || `Task ${index + 1} progress`}
                      role="img"
                      style={{
                        width: 40,
                        height: 40,
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {(() => {
                        const size = 40;
                        const stroke = 4;
                        const radius = (size - stroke) / 2;
                        const circumference = 2 * Math.PI * radius;
                        const dashOffset = circumference * (1 - task.progressPct / 100);
                        return (
                          <>
                            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
                              <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--uf-green-50)" strokeWidth={stroke} />
                              <circle
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                fill="none"
                                stroke="var(--uf-green)"
                                strokeWidth={stroke}
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={dashOffset}
                              />
                            </svg>
                            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "var(--uf-pos-ink)", fontFamily: "Inter, sans-serif" }}>
                              {Math.round(task.progressPct)}%
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <div style={{ width: 24, height: 24, borderRadius: 999, background: "var(--uf-green-50)", color: "var(--uf-pos-ink)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, fontFamily: "Inter, sans-serif", flexShrink: 0 }}>
                      {index + 1}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", lineHeight: 1.4 }}>
                        {task.label}
                      </div>
                      {task.impactYears > 0 && (
                        <div style={{ fontSize: 12, fontWeight: 800, color: "var(--uf-pos-ink)", background: "var(--uf-green-50)", borderRadius: 999, padding: "4px 10px", fontFamily: "Inter, sans-serif", whiteSpace: "nowrap" }}>
                          {task.impactYears >= 1.5 ? `${task.impactYears.toFixed(1)} years` : `${Math.round(task.impactYears * 12)} months`}
                        </div>
                      )}
                    </div>
                    {index < 2 && task.progressText && (
                      <div style={{ fontSize: 12, color: "var(--uf-pos-ink)", fontFamily: "Inter, sans-serif", fontWeight: 700, marginTop: 4 }}>
                        Progress: {task.progressText}
                      </div>
                    )}
                    <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.5, marginTop: 4 }}>
                      {task.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>Finish your setup to generate your next best tasks.</div>
          )}
        </div>
      </div>

      </HomeSlot>
      {/* ── Your goals: the measurable targets set via the PERMA intro flow
          or added by hand in Plan -> Goals. Read-only here — Home never
          gets its own inputs, per docs/design/app-structure.md. ───────── */}
      <HomeSlot id="compare">
        <CompareCard netWorthUsd={currentNetWorth} age={fireAge} currency={displayCurrency} onOpenAssumptions={() => onTabChange?.("fire-calculator")} />
      </HomeSlot>
      <HomeSlot id="goals">
      <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Your goals
          </div>
          {goals.length > 0 && (
            <button onClick={() => onTabChange?.("goals")} style={{ background: "none", border: "none", color: "var(--uf-pos-ink)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "Inter, sans-serif", padding: 0 }}>
              View all →
            </button>
          )}
        </div>
        {goals.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {goals.map((g) => {
              const pct = g.target_amount > 0 ? Math.min(1, g.current_saved / g.target_amount) : 0;
              return (
                <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 20, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--uf-surface)", borderRadius: 10, flexShrink: 0 }}>{g.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.name}</span>
                      <span style={{ flexShrink: 0, color: "var(--uf-text-2)", fontWeight: 600 }}>{Math.round(pct * 100)}%</span>
                    </div>
                    <div style={{ height: 5, background: "var(--uf-green-50)", borderRadius: 99, overflow: "hidden", marginTop: 6 }}>
                      <div style={{ height: "100%", width: `${pct * 100}%`, background: "var(--uf-green)", borderRadius: 99 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>
            Set a goal to save toward.{" "}
            <button onClick={() => onTabChange?.("goals")} style={{ background: "none", border: "none", color: "var(--uf-pos-ink)", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: 0, fontSize: "inherit" }}>
              Add one →
            </button>
          </div>
        )}
      </div>

      </HomeSlot>
      {/* ── Monthly operating row ────────────────────────────────────────── */}
      <HomeSlot id="operating">
      <div className="uf-overview-grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>This month&apos;s investing</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", letterSpacing: "-0.03em" }}>{fmtMoney(goalContribution)}</div>
          <div style={{ fontSize: 14, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>{investingHeadline}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <div style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 6 }}>Invested now</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(investedBalance, true)}</div>
            </div>
            <div style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 6 }}>Cash ready</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: availableCash > 0 ? "var(--uf-text)" : "var(--uf-text-3)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(availableCash, true)}</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>{investingNote}</div>
        </div>

        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>This month&apos;s expenses</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginBottom: 4 }}>Planned</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(monthlyExpenses)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginBottom: 4 }}>{hasActuals ? "So far" : "Current"}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: hasActuals ? "var(--uf-text)" : "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(actualOrPlannedExpenses)}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, fontFamily: "Inter, sans-serif", fontSize: 12, color: "var(--uf-text-2)" }}>
            <span>{hasActuals ? `${Math.round(spendingProgressPct)}% of plan used` : "Budget watch"}</span>
            {hasActuals && <span>Day {now.getDate()} of {monthDays}</span>}
          </div>
          <div style={{ position: "relative", height: 12, borderRadius: 999, background: spendingBarTrackColor, overflow: "hidden" }} aria-label="Monthly expenses progress">
            <div style={{ width: `${spendingProgressPct}%`, height: "100%", background: spendingBarColor, borderRadius: 999, transition: "width 240ms ease" }} />
            {hasActuals && (
              <div
                style={{
                  position: "absolute",
                  left: `calc(${spendingExpectedPct}% - 1px)`,
                  top: 0,
                  bottom: 0,
                  width: 2,
                  background: "rgba(15,23,42,0.32)",
                }}
              />
            )}
          </div>
          {hasActuals && (
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11, color: "var(--uf-text-3)", fontFamily: "Inter, sans-serif" }}>
              <span>Expected pace by today: {fmtMoney(expectedSpendToDate, true)}</span>
              <span>{fmtMoney(Math.max(monthlyExpenses - actualExpenses - billsDueThisMonth, 0), true)} left{billsDueThisMonth > 0 ? " after bills" : ""}</span>
            </div>
          )}
          <div style={{ fontSize: 14, color: spendingStatusColor, fontWeight: 700, fontFamily: "Inter, sans-serif" }}>{projectedSpendStatus}</div>
          <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>{spendingImpactLabel}</div>
          {monthlyWorkCosts != null && monthlyWorkCosts > 0 && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 8, padding: "7px 10px", fontSize: 12, color: "var(--uf-ink-2)", fontWeight: 700, fontFamily: "Inter, sans-serif" }}>
              <span>💼</span>
              <span>{fmtMoney(monthlyWorkCosts, true)}/mo in work costs drops at FIRE → retirement target: {fmtMoney(retirementMonthlyExpenses * 12 / withdrawalRate, true)}</span>
            </div>
          )}
          <button onClick={() => onTabChange?.("cashflow")} style={{ alignSelf: "flex-start", background: "transparent", color: "var(--uf-pos-ink)", border: "none", padding: 0, fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>View categories →</button>
        </div>

        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>Consistency</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: consistencyGood ? "var(--uf-pos)" : "var(--uf-warn)", fontFamily: "Inter, sans-serif", lineHeight: 1 }}>
                {consistencyLabel}
              </div>
              <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", marginTop: 6, lineHeight: 1.6 }}>
                {consistencyDetail}
              </div>
            </div>
            {trackedMonths > 0 && (
              <div style={{ minWidth: 72, borderRadius: 12, background: "var(--uf-surface)", border: "1px solid var(--uf-border)", padding: "10px 12px", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 4 }}>On plan</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{onTrackMonths}/{trackedMonths}</div>
              </div>
            )}
          </div>
          <div style={{ height: 8, background: "var(--uf-border)", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${trackedMonths > 0 ? (onTrackMonths / trackedMonths) * 100 : 0}%`, height: "100%", background: consistencyGood ? "linear-gradient(90deg, var(--uf-pos), var(--uf-green-700))" : "linear-gradient(90deg, var(--uf-warn), var(--uf-warn))", borderRadius: 999 }} />
          </div>
          <div style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>{consistencySupport}</div>
        </div>
      </div>

      </HomeSlot>
      {/* ── Lower support row ────────────────────────────────────────────── */}
      <HomeSlot id="support">
      <div>
        <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>Where your money is</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <div style={{ width: 140, height: 140, borderRadius: "50%", background: moneyMixGradient, position: "relative", flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: 18, borderRadius: "50%", background: "var(--uf-card)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, fontFamily: "Inter, sans-serif", marginBottom: 6 }}>Total</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, sans-serif", lineHeight: 1.1 }}>{fmtMoney(positiveMoneyTotal, true)}</div>
                </div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Retirement accounts", value: retirementAccounts, color: "var(--uf-green-900)", pct: retirementPct },
                { label: "Brokerage", value: brokerageAssets, color: "var(--uf-green-700)", pct: brokeragePct },
                { label: "Cash", value: displayCashAssets, color: "var(--uf-green)", pct: cashPct, text: "var(--uf-pos-ink)" },
              ].map((row) => (
                <div key={row.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 5, fontSize: 13, fontFamily: "Inter, sans-serif" }}>
                    <span style={{ color: "var(--uf-text-2)" }}>{row.label}</span>
                    <span style={{ color: row.text ?? "var(--uf-text)", fontWeight: 800 }}>{fmtMoney(row.value, true)}</span>
                  </div>
                  <div style={{ height: 8, background: "var(--uf-surface-2)", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${row.pct}%`, height: "100%", background: row.color, borderRadius: 999 }} />
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 12, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>{moneyMixSourceLabel}</div>
              {(totalDebt + mortgageBalance) > 0 && (
                <div style={{ paddingTop: 4, borderTop: "1px solid var(--uf-border)", fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>
                  Debt: <span style={{ color: "var(--uf-neg)", fontWeight: 800 }}>{fmtMoney(totalDebt + mortgageBalance, true)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      </HomeSlot>
    </div>
    </>
  );
}

// ─── Budget Tracker Tab ───────────────────────────────────────────────────────
function BudgetTab({ income, setIncome, expenses, setExpenses, actuals, committedRemaining: _committedRemaining = 0, committedByCat = {}, freeResult = null, spendAccounts = [], spendToggles = {}, onSpendToggle, displayCurrency, displayRates, recentTransactions = [], bills = [], onOpenUpcoming, spreadCategories = [], categoryNeeds = {}, onCategoryNeeds, manageStart = null, renderCategories, transactionHistory, onOpenTransactions }: {
  transactionHistory: TransactionHistoryStatus;
  onOpenTransactions: () => void;
  income: number; setIncome: (v: number) => void;
  expenses: Expenses; setExpenses: (e: Expenses) => void;
  actuals: Record<string, number>;
  /** Bills already committed for the rest of this month, from Upcoming. */
  committedRemaining?: number;
  /** The same, split by category, so each dial can show what is still promised. */
  committedByCat?: Record<string, number>;
  /** Free to spend until payday, cash against budget (D-29). */
  freeResult?: FreeToSpend | null;
  spendAccounts?: SpendAccount[];
  spendToggles?: Record<string, boolean>;
  onSpendToggle?: (id: string, on: boolean) => void;
  displayCurrency: string; displayRates: Record<string, number>;
  recentTransactions?: { date: string; amount: number; refund_amount: number; currency: string; transaction_type?: string; category?: string; sub_category?: string | null; tags?: string[]; description?: string }[];
  /** Upcoming expense bills (USD): which categories are bills, and what falls due before payday. */
  bills?: Bill[];
  /** Categories judged over 12 months, set on the phone (FIRE profile spreadCategories). */
  spreadCategories?: string[];
  onOpenUpcoming?: () => void;
  /** Need or want per category (FIRE profile), for the 50/30/20 starter and the two groups. */
  categoryNeeds?: NeedOverrides;
  onCategoryNeeds?: (next: NeedOverrides) => void;
  /** Open the category editor on arrival (Home's Needs & wants link). */
  manageStart?: "categories" | "needs" | null;
  /** The category editor (names, icons, sub-categories, Needs & wants), shown inside Budget (D-134). */
  renderCategories?: (start: "categories" | "needs") => React.ReactNode;
}) {
  const fmtMoney = (n: number) => fmt(n, displayCurrency, displayRates);
  const currencyPrefix = getCurrencySymbol(displayCurrency);

  // Single shared category source (defaults + any user-defined ones), same list used everywhere else
  const { customCats } = useCustomCategories();
  const allExpenseCats = useMemo(() => [...EXPENSE_CATEGORIES, ...customCats], [customCats]);
  const activeCats = useMemo(
    () => allExpenseCats.filter(c => (expenses[c.key] || 0) > 0 || (actuals[c.key] || 0) > 0),
    [allExpenseCats, expenses, actuals],
  );

  const totalExp = activeCats.reduce((s, c) => s + (expenses[c.key] || 0), 0);

  const [budgetSetupOpen, setBudgetSetupOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editAll, setEditAll] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [showMonth, setShowMonth] = useState(false);
  const [manage, setManage] = useState<"categories" | "needs" | null>(manageStart);
  const [openGroup, setOpenGroup] = useState<Need | null>(null);
  const [needError, setNeedError] = useState("");
  const isEmpty = totalExp === 0;

  // Moving a category between Needs and Wants saves to the FIRE profile, as Needs & wants does.
  async function setNeed(key: string, need: Need) {
    const before = categoryNeeds;
    const next = withRowNeed(key, need, categoryNeeds);
    onCategoryNeeds?.(next); setNeedError("");
    const { data: { session } } = await supabase.auth.getSession();
    const problem = session ? await saveProfile(session.user.id, { categoryNeeds: next }) : { message: "Please sign in again to save." };
    if (problem) { onCategoryNeeds?.(before); setNeedError(problem.message); }
  }

  const editCategoriesButton = renderCategories && <Button variant="secondary" size="sm" onClick={() => setManage("categories")}>Edit categories</Button>;

  function suggestSlackCategories(excludeKey: string) {
    return activeCats
      .filter(c => c.key !== excludeKey)
      .map(c => ({ label: c.label, slack: (expenses[c.key] || 0) - (actuals[c.key] || 0) - (committedByCat[c.key] || 0) }))
      .filter(c => c.slack > 0.5)
      .sort((a, b) => b.slack - a.slack)
      .slice(0, 2)
      .map(c => c.label);
  }

  // This month's transactions, for the "is it a bill?" check below.
  const now = new Date();
  const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthTxns = recentTransactions.filter(t => t.date.startsWith(curMonth));

  /* The 50/30/20 starter (D-116), while no category has a budget. The
     onboarding estimate under "other" doesn't count, as in setup step 5. */
  const noRealBudget = !Object.entries(expenses).some(([k, v]) => !k.startsWith("_") && k !== "other" && typeof v === "number" && v > 0);
  const starter = useMemo(() => noRealBudget && income > 0
    ? starterBudget(income, usualByCategory(
        recentTransactions.map((t) => ({ ...t, usd: toUSD(netAmt(t), t.currency, displayRates) })),
        new Date(), categoryNeeds, billCategorySet(bills)))
    : null, [noRealBudget, income, recentTransactions, displayRates, categoryNeeds, bills]);
  const starterCard = starter && (
    <StarterBudgetCard
      takeHome={income}
      starter={starter}
      cats={allExpenseCats}
      fmt={fmtMoney}
      amountInput={(value, onChange, label) => <NumberInput value={value} onChange={onChange} ariaLabel={label} prefix={currencyPrefix} currency={displayCurrency} rates={displayRates} />}
      // Replaces the onboarding estimate under "other", so nothing is counted twice.
      onUse={(limits) => setExpenses({ ...expenses, other: 0, ...limits })}
      onOwn={() => setBudgetSetupOpen(true)}
    />
  );

  const guidedSetupModal = budgetSetupOpen && (
    <BudgetSetupModal
      transactions={recentTransactions.map(t => ({
        ...t,
        category: t.category ?? "other",
        transaction_type: (t.transaction_type === "income" || t.transaction_type === "transfer" ? t.transaction_type : "expense") as "expense" | "income" | "transfer",
      }))}
      expenseCategories={allExpenseCats}
      budgetExpenses={expenses}
      rates={displayRates}
      formatAmount={fmtMoney}
      onClose={() => setBudgetSetupOpen(false)}
      onSave={(values) => setExpenses({ ...expenses, ...values })}
    />
  );

  if (manage && renderCategories) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Button variant="ghost" size="sm" style={{ alignSelf: "flex-start" }} onClick={() => setManage(null)}>← Back to budget</Button>
        {renderCategories(manage)}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="uf-budget-grid">
        {starterCard || <div className="uf-card" style={{ padding: "48px 32px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14 }}>
          <div style={{ fontSize: 32 }}>🧭</div>
          <div style={{ fontSize: 16, fontWeight: 800 }}>You haven&apos;t set a budget yet</div>
          <div style={{ color: "var(--uf-text-2)", fontSize: 13, maxWidth: "34ch", lineHeight: 1.5 }}>
            Takes about a minute — we&apos;ll suggest a starting number for each category from your spending history where we have it.
          </div>
          <Button variant="primary" onClick={() => setBudgetSetupOpen(true)} style={{ marginTop: 6 }}>
            Set up my budget
          </Button>
        </div>}

        <div className="uf-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 8, padding: "8px 0" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", border: "6px solid var(--uf-border)" }} />
            <div style={{ fontSize: 11, color: "var(--uf-text-3)", lineHeight: 1.5 }}>Your allocation chart shows up here once you set a budget</div>
          </div>
          <div style={{ height: 1, background: "var(--uf-border)" }} />
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--uf-text-3)", marginBottom: 4 }}>Income</div>
            {editingKey === "income" ? (
              <NumberInput
                value={income}
                onChange={setIncome}
                placeholder="5000"
                prefix={currencyPrefix}
                currency={displayCurrency}
                rates={displayRates}
              />
            ) : (
              <div onClick={() => setEditingKey("income")} style={{ fontSize: 22, fontWeight: 800, cursor: "pointer" }}>
                {income > 0 ? fmtMoney(income) : <span style={{ color: "var(--uf-text-3)", fontWeight: 600, fontSize: 13 }}>Add income</span>}
              </div>
            )}
          </div>
        </div>
        {/* Shown with or without the starter card, so categories can be edited before any budget. */}
        {editCategoriesButton && <div>{editCategoriesButton}</div>}
        {guidedSetupModal}
      </div>
    );
  }

  /* The focused Budget (D-41). One number first: free to spend until payday.
     Then only what needs attention, bills as one row, and the everyday
     categories folded. The full list is one tap away, for editing. */
  // Repeating bills only, as on the phone (lib/bill-categories): a one-off doesn't make a category fixed.
  const billCats = billCategorySet(bills);
  const spreadCats = new Set(spreadCategories.filter((k) => !billCats.has(k)));
  const spentOf = (k: string) => actuals[k] || 0;
  const dueOf = (k: string) => committedByCat[k] || 0;
  const daysIn = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = now.getDate();
  // On pace: everyday spending so far, at the same daily rate, to the month's end.
  // Bill categories are left out, because a rent payment on the 1st is not a rate.
  const paceOf = (k: string) => !billCats.has(k) && dayOfMonth >= 5 ? (spentOf(k) / dayOfMonth) * daysIn : 0;
  // Heading over only once spending is well ahead of the month: more than the
  // share of the month gone plus a fifth of the budget. Projecting a week of
  // data flagged half the categories on the 7th.
  const headingOver = (k: string) => {
    const budget = expenses[k] || 0;
    return budget > 0 && !billCats.has(k) && spentOf(k) / budget > dayOfMonth / daysIn + 0.2 && paceOf(k) > budget;
  };
  const attention = activeCats.filter((c) => {
    const budget = expenses[c.key] || 0;
    return budget > 0 && (spentOf(c.key) + dueOf(c.key) > budget || headingOver(c.key));
  }).sort((x, y) => (spentOf(y.key) + dueOf(y.key) - (expenses[y.key] || 0)) - (spentOf(x.key) + dueOf(x.key) - (expenses[x.key] || 0)));
  const billGroup = activeCats.filter((c) => billCats.has(c.key) && !attention.includes(c));
  const sum = (cs: typeof activeCats, f: (k: string) => number) => cs.reduce((t, c) => t + f(c.key), 0);
  const billSpent = sum(activeCats.filter((c) => billCats.has(c.key)), (k) => spentOf(k) + dueOf(k));
  /* The one "left" (D-86), the same as the phone's: everyday budget less
     everyday spending. Bills are set aside, and spread-over-the-year
     categories are judged over 12 months, not this one. */
  const { everydayBudget, everydaySpent, left: leftInBudget } = everydayLeft({
    budget: expenses, bills, spreadCategories,
    monthRows: monthTxns.map((t) => ({ ...t, usd: toUSD(netAmt(t), t.currency, displayRates) })),
  });
  const billsStillDue = sum(billGroup, dueOf);
  const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  // A payment this month that repeats one from last month (same name, within
  // 10%) is probably a bill not yet in Upcoming. In an over category, say so
  // rather than call it overspending.
  const prevMonth = (() => { const d = new Date(now.getFullYear(), now.getMonth() - 1, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; })();
  const looksLikeBill = (k: string) => {
    if (billCats.has(k)) return null;
    const usd = (t: typeof recentTransactions[number]) => toUSD(netAmt(t), t.currency, displayRates);
    const name = (t: typeof recentTransactions[number]) => (t.description ?? "").trim().toLowerCase();
    const last = recentTransactions.filter((t) => t.date.startsWith(prevMonth) && (t.category ?? "other") === k && name(t));
    const repeat = monthTxns.filter((t) => (t.transaction_type ?? "expense") === "expense" && (t.category ?? "other") === k && name(t))
      .find((t) => last.some((p) => name(p) === name(t) && Math.abs(usd(p) - usd(t)) <= usd(t) * 0.1));
    return repeat ? { amount: usd(repeat), name: repeat.description ?? "" } : null;
  };

  function renderRow(cat: typeof activeCats[number]) {
    const budget = expenses[cat.key] || 0;
    const spent = spentOf(cat.key), expected = dueOf(cat.key), pace = paceOf(cat.key);
    const isEditing = editingKey === cat.key;
    const hasBudget = budget > 0;
    const left = budget - spent - expected;
    const over = hasBudget && left < 0;
    const heading = !over && headingOver(cat.key);
    const billGuess = over ? looksLikeBill(cat.key) : null;
    const suggestions = over && !billGuess ? suggestSlackCategories(cat.key) : [];
    return (
      <MoneyRow
        key={cat.key}
        dot={over ? "var(--uf-neg)" : cat.color}
        icon={cat.emoji}
        name={cat.label}
        meta={`${fmtMoney(spent)}${hasBudget ? ` of ${fmtMoney(budget)}` : ""}${expected > 0 ? ` · ${fmtMoney(expected)} due` : ""}${heading ? ` · on pace for ${fmtMoney(pace)}` : ""}`}
        value={!hasBudget ? "No budget" : over ? `${fmtMoney(-left)} over` : left >= 1 ? `${fmtMoney(left)} left` : "Nothing left"}
        valueTone={over ? "var(--uf-neg-ink)" : heading ? "var(--uf-warn-ink)" : hasBudget ? undefined : "var(--uf-ink-3)"}
        strong={over || heading}
        bar={hasBudget ? <MoneyTrack share={spent / budget} due={expected / budget} color={over ? "var(--uf-neg)" : cat.color} label={`${cat.label}: ${fmtMoney(spent)} spent${expected > 0 ? `, ${fmtMoney(expected)} due` : ""} of ${fmtMoney(budget)}`} /> : undefined}
        onClick={() => setEditingKey(isEditing ? null : cat.key)}
        after={<>
          {billGuess != null && !isEditing && (
            <span className="uf-t-small" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", color: "var(--uf-ink-2)" }}>
              {billGuess.name} ({fmtMoney(billGuess.amount)}) was paid last month too. Is it a bill?
              {onOpenUpcoming && <Button variant="secondary" size="sm" onClick={onOpenUpcoming}>Add it to Calendar</Button>}
            </span>
          )}
          {suggestions.length > 0 && !isEditing && (
            <span className="uf-t-small" style={{ color: "var(--uf-warn-ink)" }}>Move {fmtMoney(-left)} from {suggestions.join(" or ")} to stay on budget</span>
          )}
          {isEditing && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Monthly budget</span>
              <div style={{ width: 160 }}>
                <NumberInput value={budget} onChange={v => setExpenses({ ...expenses, [cat.key]: v })} prefix={currencyPrefix} currency={displayCurrency} rates={displayRates} />
              </div>
              <SegmentedControl size="sm" label={`${cat.label} counts as`} value={categoryNeed(cat.key, categoryNeeds)}
                onChange={(v) => setNeed(cat.key, v)} options={[{ value: "need", label: "Need" }, { value: "want", label: "Want" }]} />
              <Button variant="ghost" size="sm" onClick={() => setEditingKey(null)}>Done</Button>
            </div>
          )}
        </>}
      />
    );
  }

  /* Needs and Wants (D-134): every category in one of two groups, folded,
     the same split as 50/30/20 and the ring above them. Bills sit in their
     category's group; the bill part is still set aside in the headline. */
  const groupOf = (k: string): Need => categoryNeed(k, categoryNeeds);
  // Spent plus still due, as each row counts it.
  const usedOf = (k: string) => spentOf(k) + dueOf(k);
  const needCats = activeCats.filter((c) => groupOf(c.key) === "need");
  const wantCats = activeCats.filter((c) => groupOf(c.key) === "want");
  const byUsed = (cs: typeof activeCats) => [...cs].sort((x, y) => usedOf(y.key) - usedOf(x.key));
  function renderGroup(need: Need, cats: typeof activeCats) {
    const name = need === "need" ? "Needs" : "Wants";
    const color = need === "need" ? NEEDS_COLOR : WANTS_COLOR;
    const used = sum(cats, usedOf), budget = sum(cats, (k) => expenses[k] || 0);
    const left = budget - used, open = openGroup === need;
    const billPart = sum(cats.filter((c) => billCats.has(c.key)), usedOf);
    if (cats.length === 0) return null;
    return (
      <MoneyRow key={need} dot={color} icon={need === "need" ? "🏠" : "🎉"} name={name}
        meta={`${fmtMoney(used)}${budget > 0 ? ` of ${fmtMoney(budget)}` : ""}${billPart > 0 ? ` · bills ${fmtMoney(billPart)}` : ""} · ${cats.length} ${cats.length === 1 ? "category" : "categories"}`}
        value={open ? "Hide" : budget <= 0 ? "Show" : left < 0 ? `${fmtMoney(-left)} over` : `${fmtMoney(left)} left`}
        valueTone={open ? "var(--uf-pos-ink)" : budget > 0 && left < 0 ? "var(--uf-neg-ink)" : undefined} strong
        bar={budget > 0 ? <MoneyTrack share={used / budget} color={left < 0 ? "var(--uf-neg)" : color} label={`${name}: ${fmtMoney(used)} of ${fmtMoney(budget)}`} /> : undefined}
        onClick={() => setOpenGroup(open ? null : need)}
        after={open && <MoneyList>{byUsed(cats).map(renderRow)}</MoneyList>} />
    );
  }

  // The budget is monthly, so the page is too (D-41): what is left of this
  // month after spending and bills still due, shared over the days left.
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  // Checking can be tighter than the budget before payday; say so when it is.
  const cashTight = freeResult?.cash && freeResult.limitedBy === "cash" ? freeResult : null;
  const daysLeftInMonth = daysIn - dayOfMonth + 1;
  // The pace bar is everyday spending only; bills are set aside (everydayBudget, above).
  const spentByDay: Record<string, number> = {};
  // Everyday spending only: bills are the calendar's dots, and rent would set the scale.
  for (const t of monthTxns) if ((t.transaction_type ?? "expense") === "expense" && !billCats.has(t.category ?? "other") && !spreadCats.has(t.category ?? "other")) spentByDay[t.date.slice(0, 10)] = (spentByDay[t.date.slice(0, 10)] ?? 0) + toUSD(netAmt(t), t.currency, displayRates);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {transactionHistory === "empty" ? (
        <TransactionStartCard title="See how your budget is going" description="Compare your actual spending with your budget."
          onOpenTransactions={onOpenTransactions} />
      ) : transactionHistory !== "ready" ? <TransactionHistoryNotice status={transactionHistory} /> : <MoneyHead
        label={`Left to spend in ${monthName}`}
        value={<span style={{ fontSize: 44, color: leftInBudget < 0 ? "var(--uf-neg-ink)" : undefined }}>{leftInBudget < 0 ? `Over by ${fmtMoney(-leftInBudget)}` : fmtMoney(leftInBudget)}</span>}
        sub={leftInBudget > 0
          ? <>About <Fig>{fmtMoney(leftInBudget / daysLeftInMonth)}</Fig> a day for {daysLeftInMonth} {daysLeftInMonth === 1 ? "day" : "days"} · of your <Fig>{fmtMoney(everydayBudget)}</Fig> day-to-day budget, bills set aside</>
          : <>of your <Fig>{fmtMoney(everydayBudget)}</Fig> day-to-day budget, bills set aside</>}
      >
        {cashTight && (
          <div className="uf-t-small" style={{ color: "var(--uf-warn-ink)" }}>
            Your checking has <Fig tone="var(--uf-warn-ink)">{fmtMoney(cashTight.free)}</Fig> free until payday, {shortDate(cashTight.payday.iso)}, after bills: less than your budget allows for those days.
          </div>
        )}
        {everydayBudget > 0 && <PaceBar spent={everydaySpent} budget={everydayBudget} day={dayOfMonth} daysInMonth={daysIn} fmt={fmtMoney} />}
        <MoneyKey items={[
          <>Bills <Fig>{fmtMoney(billSpent)}</Fig> set aside{billsStillDue > 0 ? <> · <Fig>{fmtMoney(billsStillDue)}</Fig> still due</> : null}</>,
          <button key="cal" type="button" aria-expanded={showMonth} onClick={() => setShowMonth((v) => !v)}
            style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "var(--uf-pos-ink)", fontWeight: 700, cursor: "pointer" }}>
            {showMonth ? "Hide" : "See"} {monthName} {showMonth ? "▴" : "▾"}
          </button>,
        ]} />
        {showMonth && <MonthCalendar today={now} spentByDay={spentByDay} bills={bills} perDay={leftInBudget > 0 ? leftInBudget / daysLeftInMonth : 0} fmt={fmtMoney} />}
      </MoneyHead>}
      {starterCard}

      {editAll ? (
        <>
          <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700, marginTop: 8 }}>Every category · tap one to change its budget</div>
          <MoneyList footer={<div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <Button variant="primary" size="sm" onClick={() => { setEditAll(false); setEditingKey(null); }}>Done</Button>
            <Button variant="secondary" size="sm" onClick={() => setBudgetSetupOpen(true)}>Guided setup</Button>
            {editingKey === "income"
              ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Monthly income</span><div style={{ width: 150 }}><NumberInput value={income} onChange={setIncome} placeholder="5000" prefix={currencyPrefix} currency={displayCurrency} rates={displayRates} /></div></div>
              : <Button variant="ghost" size="sm" onClick={() => setEditingKey("income")}>Income {fmtMoney(income)}</Button>}
          </div>}>
            {[...activeCats].sort((x, y) => (expenses[y.key] || 0) - (expenses[x.key] || 0)).map(renderRow)}
          </MoneyList>
        </>
      ) : transactionHistory !== "ready" ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="secondary" size="sm" onClick={() => setEditAll(true)}>Edit budget</Button>
          {editCategoriesButton}
        </div>
      ) : (
        <>
          <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700, marginTop: 8 }}>Needs attention</div>
          {attention.length > 0
            ? <MoneyList>{attention.map(renderRow)}</MoneyList>
            : <MoneyList><MoneyRow dot="var(--uf-teal)" icon="✓" name="Everything's on track" meta={`Nothing over budget or heading over in ${now.toLocaleDateString("en-US", { month: "long" })}`} value="" /></MoneyList>}

          <NeedsWantsDonut income={income} monthName={monthName} fmt={fmtMoney}
            needsBills={sum(needCats.filter((c) => billCats.has(c.key)), usedOf)}
            needsOther={sum(needCats.filter((c) => !billCats.has(c.key)), usedOf)}
            wants={sum(wantCats, usedOf)} />

          <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700, marginTop: 8 }}>Open a group to see its categories</div>
          <MoneyList footer={<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="secondary" size="sm" onClick={() => setEditAll(true)}>Edit budget</Button>
            {editCategoriesButton}
            {freeResult && <Button variant="ghost" size="sm" aria-expanded={showHow} onClick={() => setShowHow((v) => !v)}>Free to spend until payday</Button>}
          </div>}>
            {renderGroup("need", needCats)}
            {renderGroup("want", wantCats)}
          </MoneyList>
          {needError && <Alert tone="critical" title={needError} />}
        </>
      )}

      {/* Where free to spend comes from, and which accounts count (D-29). */}
      {showHow && freeResult && (
        <FreeToSpendRunway result={freeResult} fmt={fmtMoney} allAccounts={spendAccounts} toggles={spendToggles} onToggle={(id, on) => onSpendToggle?.(id, on)} />
      )}

      {guidedSetupModal}
    </div>
  );
}

// ─── Goals Tab ────────────────────────────────────────────────────────────────

type PermaCategory = "emotion" | "engagement" | "relationships" | "meaning" | "accomplishment";

const PERMA_LABELS: Record<PermaCategory, string> = {
  emotion: "Positive emotion",
  engagement: "Engagement",
  relationships: "Relationships",
  meaning: "Meaning",
  accomplishment: "Accomplishment",
};

// The PERMA model (positive emotion, engagement, relationships, meaning,
// accomplishment) as five short "why" prompts. A category drops off this
// list once the user has a goal tagged with it — see remainingPermaPrompts
// in GoalsPageTab.
type PermaPrompt = {
  id: PermaCategory;
  question: string;
  emoji: string;
  defaultName: string;
};

const PERMA_PROMPTS: PermaPrompt[] = [
  { id: "emotion", question: "What would finally feel like relief?", emoji: "🛟", defaultName: "Emergency Cushion" },
  { id: "engagement", question: "What would you spend more time on, if money weren’t the constraint?", emoji: "🎨", defaultName: "Passion Project Fund" },
  { id: "relationships", question: "Who do you want more time and freedom for?", emoji: "✈️", defaultName: "Family Time Fund" },
  { id: "meaning", question: "What’s the bigger reason behind all this?", emoji: "🎓", defaultName: "Education & Giving Fund" },
  { id: "accomplishment", question: "What’s the milestone that would make this feel real?", emoji: "🔥", defaultName: "Financial Independence" },
];

type Goal = {
  id: string;
  name: string;
  emoji: string;
  target_amount: number;
  current_saved: number;
  target_date: string | null;
  sort_order: number;
  perma_category?: PermaCategory | null;
};

type GoalDraft = {
  name: string;
  emoji: string;
  target_amount: string;
  current_saved: string;
  target_date: string;
};

const QUICK_GOAL_PRESETS = [
  { emoji: "🚗", name: "Car" },
  { emoji: "🏠", name: "House" },
  { emoji: "👶", name: "Baby Fund" },
  { emoji: "⛵", name: "Boat" },
  { emoji: "✈️", name: "Travel" },
  { emoji: "📚", name: "Education" },
  { emoji: "💍", name: "Wedding" },
  { emoji: "🛠️", name: "Home Reno" },
  { emoji: "✈️", name: "Private Plane" },
  { emoji: "💻", name: "Business" },
];

const EMOJI_PICKER = ["🚗","🏠","👶","⛵","✈️","📚","💍","🛠️","💻","🎯","🏋️","🐶","🌴","🎸","🏕️","💎","🛻","🏡","🎓","🚀","🎁","🌏","🏖️","🍕","🛳️"];

type PermaCardState = { description: string; estimate: number | null; estimating: boolean };

function GoalsPageTab({ userId, monthlyExpenses }: { userId: string; monthlyExpenses?: number }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [draft, setDraft] = useState<GoalDraft>({ name: "", emoji: "🎯", target_amount: "", current_saved: "", target_date: "" });
  const [saving, setSaving] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [permaCards, setPermaCards] = useState<Partial<Record<PermaCategory, PermaCardState>>>({});
  const [permaSavingId, setPermaSavingId] = useState<PermaCategory | null>(null);

  const coveredPermaCategories = new Set(goals.map(g => g.perma_category).filter(Boolean) as PermaCategory[]);
  const remainingPermaPrompts = PERMA_PROMPTS.filter(p => !coveredPermaCategories.has(p.id));

  function permaCard(id: PermaCategory): PermaCardState {
    return permaCards[id] ?? { description: "", estimate: null, estimating: false };
  }
  function updatePermaCard(id: PermaCategory, patch: Partial<PermaCardState>) {
    setPermaCards(prev => ({ ...prev, [id]: { ...permaCard(id), ...patch } }));
  }

  async function estimatePermaGoal(p: PermaPrompt) {
    const card = permaCard(p.id);
    if (!card.description.trim()) return;
    updatePermaCard(p.id, { estimating: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("not signed in");
      const res = await fetch("/api/estimate-goal-amount", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ category: p.id, description: card.description, monthlyExpenses }),
      });
      const data = await res.json() as { amount: number };
      updatePermaCard(p.id, { estimate: data.amount, estimating: false });
    } catch {
      updatePermaCard(p.id, { estimate: null, estimating: false });
    }
  }

  function nudgePermaEstimate(id: PermaCategory, dir: "higher" | "lower") {
    const card = permaCard(id);
    if (card.estimate == null) return;
    const next = Math.round(card.estimate * (dir === "higher" ? 1.25 : 0.8));
    updatePermaCard(id, { estimate: Math.max(1, next) });
  }

  async function confirmPermaGoal(p: PermaPrompt) {
    const card = permaCard(p.id);
    if (card.estimate == null) return;
    setPermaSavingId(p.id);
    const payload = {
      user_id: userId,
      name: card.description.trim().slice(0, 60) || p.defaultName,
      emoji: p.emoji,
      target_amount: card.estimate,
      current_saved: 0,
      target_date: null,
      sort_order: goals.length,
      perma_category: p.id,
    };
    const { data } = await supabase.from("goals").insert(payload).select().single();
    if (data) setGoals(prev => [...prev, data as Goal]);
    setPermaSavingId(null);
    setPermaCards(prev => { const next = { ...prev }; delete next[p.id]; return next; });
  }

  useEffect(() => {
    if (!userId) return;
    supabase.from("goals").select("*").eq("user_id", userId).order("sort_order").then(({ data }) => {
      setGoals((data as Goal[]) ?? []);
      setLoading(false);
    });
  }, [userId]);

  function openAdd(preset?: { emoji: string; name: string }) {
    setEditingGoal(null);
    setDraft({ name: preset?.name ?? "", emoji: preset?.emoji ?? "🎯", target_amount: "", current_saved: "", target_date: "" });
    setShowEmojiPicker(false);
    setModalOpen(true);
  }

  function openEdit(g: Goal) {
    setEditingGoal(g);
    setDraft({
      name: g.name,
      emoji: g.emoji,
      target_amount: String(g.target_amount),
      current_saved: String(g.current_saved),
      target_date: g.target_date ?? "",
    });
    setShowEmojiPicker(false);
    setModalOpen(true);
  }

  async function handleSave() {
    if (!draft.name.trim() || !draft.target_amount) return;
    setSaving(true);
    const payload = {
      user_id: userId,
      name: draft.name.trim(),
      emoji: draft.emoji,
      target_amount: parseFloat(draft.target_amount) || 0,
      current_saved: parseFloat(draft.current_saved) || 0,
      target_date: draft.target_date || null,
      sort_order: editingGoal ? editingGoal.sort_order : goals.length,
    };
    if (editingGoal) {
      const { data } = await supabase.from("goals").update(payload).eq("id", editingGoal.id).select().single();
      if (data) setGoals(prev => prev.map(g => g.id === editingGoal.id ? data as Goal : g));
    } else {
      const { data } = await supabase.from("goals").insert(payload).select().single();
      if (data) setGoals(prev => [...prev, data as Goal]);
    }
    setSaving(false);
    setModalOpen(false);
  }

  async function handleDelete(id: string) {
    await supabase.from("goals").delete().eq("id", id);
    setGoals(prev => prev.filter(g => g.id !== id));
  }


  const fmtFull = (n: number) => formatMoney(n);
  // Goals are categories here, so each takes a palette colour in order (D-42).
  const goalColor = (i: number) => COLOR_PALETTE[i % (COLOR_PALETTE.length - 1)];
  const [whyOpen, setWhyOpen] = useState(false);
  const [openGoal, setOpenGoal] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  /** What a goal needs: done, a monthly amount to make its date, past its date, or no date. */
  function goalPlan(g: Goal): { kind: "done" } | { kind: "monthly"; amount: number } | { kind: "late" } | { kind: "open" } {
    if (g.target_amount > 0 && g.current_saved >= g.target_amount) return { kind: "done" };
    if (!g.target_date) return { kind: "open" };
    if (new Date(`${g.target_date.slice(0, 10)}T00:00:00`).getTime() < Date.now()) return { kind: "late" };
    // The same monthly amount the contribution ladder's goals step takes (lib/goal-monthly).
    return { kind: "monthly", amount: goalMonthly(g) ?? 0 };
  }
  const monthlyNeeded = goals.reduce((t, g) => { const p = goalPlan(g); return t + (p.kind === "monthly" ? p.amount : 0); }, 0);

  if (loading) return <div style={{ padding: 40, color: "var(--uf-text-muted)", textAlign: "center" }}>Loading…</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* The calm headline (D-42): saved toward every goal, one bar split by
          goal, and what a month keeps the dated ones on time. */}
      <MoneyHead
        label={goals.length ? `Saved toward ${goals.length} ${goals.length === 1 ? "goal" : "goals"}` : "Goals"}
        value={fmtFull(goals.reduce((t, g) => t + g.current_saved, 0))}
        sub={goals.length
          ? <>of <Fig>{fmtFull(goals.reduce((t, g) => t + g.target_amount, 0))}</Fig>{monthlyNeeded > 0 ? <> · <Fig>{fmtFull(monthlyNeeded)}</Fig> a month keeps the dated ones on time</> : null}</>
          : "Save toward the things that matter"}
        aside={<Button variant="primary" size="sm" onClick={() => openAdd()}>Add a goal</Button>}
      >
        {goals.length > 0 && (
          <StackBar total={goals.reduce((t, g) => t + g.target_amount, 0)} label="Saved toward each goal"
            parts={goals.map((g, i) => ({ key: g.id, color: goalColor(i), value: Math.min(g.current_saved, g.target_amount) }))} />
        )}
      </MoneyHead>

      {/* Empty state */}
      {goals.length === 0 && (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
          padding: "48px 20px", background: "var(--uf-card)", border: "1px dashed var(--uf-border)",
          borderRadius: 16, textAlign: "center",
        }}>
          <div style={{ fontSize: 40 }}>🎯</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--uf-text)", marginBottom: 6 }}>No goals yet</div>
            <div style={{ fontSize: 13, color: "var(--uf-text-muted)" }}>Pick something to save toward and track your progress.</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 420 }}>
            {QUICK_GOAL_PRESETS.slice(0, 8).map(p => (
              <button
                key={p.name}
                onClick={() => openAdd(p)}
                style={{
                  background: "var(--uf-surface)", border: "1px solid var(--uf-border)",
                  borderRadius: 99, padding: "6px 14px", fontSize: 13, fontWeight: 600,
                  color: "var(--uf-text)", cursor: "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: 6,
                }}
              >
                {p.emoji} {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {goals.length > 0 && (
        <MoneyList>
          {goals.map((g, i) => {
            const pct = g.target_amount > 0 ? Math.min(1, g.current_saved / g.target_amount) : 0;
            const plan = goalPlan(g);
            const open = openGoal === g.id;
            return (
              <MoneyRow key={g.id} dot={goalColor(i)} icon={g.emoji} name={g.name}
                meta={[
                  `${fmtFull(g.current_saved)} of ${fmtFull(g.target_amount)}`,
                  g.target_date ? `by ${new Date(g.target_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : null,
                  plan.kind === "monthly" ? `${fmtFull(plan.amount)}/mo` : plan.kind === "late" ? "past its date" : null,
                  g.perma_category ? PERMA_LABELS[g.perma_category] : null,
                ].filter(Boolean).join(" · ")}
                value={plan.kind === "done" ? "Done ✓" : `${Math.round(pct * 100)}%`} strong
                valueTone={plan.kind === "done" ? "var(--uf-pos-ink)" : plan.kind === "late" ? "var(--uf-warn-ink)" : undefined}
                bar={<MoneyTrack share={pct} color={goalColor(i)} label={`${g.name}: ${Math.round(pct * 100)}% saved`} />}
                onClick={() => { setOpenGoal(open ? null : g.id); setConfirmDelete(null); }}
                after={open && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(g)}>Edit</Button>
                    {confirmDelete === g.id
                      ? <><Button variant="danger" size="sm" onClick={() => handleDelete(g.id)}>Delete {g.name}</Button><Button variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>Keep it</Button></>
                      : <Button variant="danger" size="sm" onClick={() => setConfirmDelete(g.id)}>Delete</Button>}
                  </div>
                )} />
            );
          })}
        </MoneyList>
      )}

      {/* Your why (below your goals since D-57, folded into one row): one
          prompt per PERMA category with no linked goal yet.
          Describe it in your own words, get an estimate, nudge it until it
          feels right, then save — no popup, no typing a number cold. Once
          saved it drops off this list and shows up as a normal card below
          with a PERMA badge (see the goals grid). */}
      {remainingPermaPrompts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <MoneyList>
            <MoneyRow dot="var(--uf-ink-3)" icon="💭" name="Find your why" meta={`${remainingPermaPrompts.length} questions to turn what matters into a goal`}
              value={whyOpen ? "Hide" : "Open ›"} onClick={() => setWhyOpen(o => !o)} />
          </MoneyList>
          {whyOpen && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {remainingPermaPrompts.map(p => {
              const card = permaCard(p.id);
              const saving = permaSavingId === p.id;
              return (
                <div key={p.id} style={{ background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 20, lineHeight: 1 }}>{p.emoji}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--uf-text-muted)", marginBottom: 3 }}>
                        {PERMA_LABELS[p.id]}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--uf-text)", lineHeight: 1.4 }}>{p.question}</div>
                    </div>
                  </div>

                  {card.estimate == null ? (
                    <>
                      <input
                        type="text"
                        placeholder="What this looks like for you…"
                        value={card.description}
                        onChange={e => updatePermaCard(p.id, { description: e.target.value })}
                        style={{
                          width: "100%", padding: "9px 12px", background: "var(--uf-surface)",
                          border: "1px solid var(--uf-border)", borderRadius: 10, fontSize: 13,
                          color: "var(--uf-text)", fontFamily: "inherit", outline: "none", boxSizing: "border-box",
                        }}
                      />
                      <button
                        onClick={() => estimatePermaGoal(p)}
                        disabled={!card.description.trim() || card.estimating}
                        style={{
                          alignSelf: "flex-start", background: "none", border: "none",
                          color: card.description.trim() ? "var(--uf-pos-ink)" : "var(--uf-text-muted)",
                          fontSize: 12, fontWeight: 700, cursor: card.description.trim() ? "pointer" : "default",
                          padding: 0, fontFamily: "inherit",
                        }}
                      >
                        {card.estimating ? "Estimating…" : "Estimate my number →"}
                      </button>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: 12, color: "var(--uf-text-muted)", fontStyle: "italic" }}>&ldquo;{card.description}&rdquo;</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, monospace", fontVariantNumeric: "tabular-nums" }}>
                        ${card.estimate.toLocaleString()}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button onClick={() => nudgePermaEstimate(p.id, "lower")} style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, color: "var(--uf-text)", cursor: "pointer", fontFamily: "inherit" }}>
                          Lower
                        </button>
                        <button
                          onClick={() => confirmPermaGoal(p)}
                          disabled={saving}
                          style={{ flex: 1, background: "var(--uf-green)", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, color: "var(--uf-card)", cursor: "pointer", fontFamily: "inherit" }}
                        >
                          {saving ? "Saving…" : "Looks right"}
                        </button>
                        <button onClick={() => nudgePermaEstimate(p.id, "higher")} style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, color: "var(--uf-text)", cursor: "pointer", fontFamily: "inherit" }}>
                          Higher
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
          }}
          onClick={e => { if (e.target === e.currentTarget) setModalOpen(false); }}
        >
          <div style={{
            background: "var(--uf-card)", border: "1px solid var(--uf-border)",
            borderRadius: 18, padding: "24px 24px 20px", width: "100%", maxWidth: 420,
            display: "flex", flexDirection: "column", gap: 18,
          }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: "var(--uf-text)", fontFamily: "Inter, Georgia, serif" }}>
              {editingGoal ? "Edit Goal" : "New Goal"}
            </div>

            {/* Emoji + Name row */}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setShowEmojiPicker(v => !v)}
                  style={{
                    width: 52, height: 52, fontSize: 26, background: "var(--uf-surface)",
                    border: "1.5px solid var(--uf-border)", borderRadius: 12, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >{draft.emoji}</button>
                {showEmojiPicker && (
                  <div style={{
                    position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 10,
                    background: "var(--uf-card)", border: "1px solid var(--uf-border)",
                    borderRadius: 12, padding: 10,
                    display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, width: 200,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                  }}>
                    {EMOJI_PICKER.map(em => (
                      <button
                        key={em}
                        onClick={() => { setDraft(d => ({ ...d, emoji: em })); setShowEmojiPicker(false); }}
                        style={{
                          fontSize: 20, background: "none", border: "none", cursor: "pointer",
                          borderRadius: 8, padding: 4,
                        }}
                      >{em}</button>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="text"
                placeholder="Goal name (e.g. New Car)"
                value={draft.name}
                onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                style={{
                  flex: 1, height: 52, padding: "0 14px",
                  background: "var(--uf-surface)", border: "1.5px solid var(--uf-border)",
                  borderRadius: 12, fontSize: 14, color: "var(--uf-text)", fontFamily: "inherit",
                  outline: "none",
                }}
              />
            </div>

            {/* Target amount */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--uf-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Target amount</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--uf-text-muted)", fontSize: 14 }}>$</span>
                <input
                  type="number"
                  placeholder="50,000"
                  value={draft.target_amount}
                  onChange={e => setDraft(d => ({ ...d, target_amount: e.target.value }))}
                  style={{
                    width: "100%", padding: "11px 14px 11px 26px",
                    background: "var(--uf-surface)", border: "1.5px solid var(--uf-border)",
                    borderRadius: 10, fontSize: 14, color: "var(--uf-text)", fontFamily: "inherit",
                    outline: "none", boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* Already saved */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--uf-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Already saved</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--uf-text-muted)", fontSize: 14 }}>$</span>
                <input
                  type="number"
                  placeholder="0"
                  value={draft.current_saved}
                  onChange={e => setDraft(d => ({ ...d, current_saved: e.target.value }))}
                  style={{
                    width: "100%", padding: "11px 14px 11px 26px",
                    background: "var(--uf-surface)", border: "1.5px solid var(--uf-border)",
                    borderRadius: 10, fontSize: 14, color: "var(--uf-text)", fontFamily: "inherit",
                    outline: "none", boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* Target date */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--uf-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Target Date (optional)</label>
              <DateField
                value={draft.target_date}
                onChange={v => setDraft(d => ({ ...d, target_date: v }))}
                clearable
                placeholder="No target date"
                aria-label="Target date"
                style={{
                  padding: "11px 14px",
                  background: "var(--uf-surface)", border: "1.5px solid var(--uf-border)",
                  borderRadius: 10, fontSize: 14,
                }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button
                onClick={() => setModalOpen(false)}
                style={{
                  flex: 1, padding: "11px", background: "var(--uf-surface)",
                  border: "1px solid var(--uf-border)", borderRadius: 10,
                  fontSize: 13, fontWeight: 600, color: "var(--uf-text-muted)",
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >Cancel</button>
              <button
                onClick={handleSave}
                disabled={saving || !draft.name.trim() || !draft.target_amount}
                style={{
                  flex: 2, padding: "11px", background: "var(--uf-green)",
                  border: "none", borderRadius: 10,
                  fontSize: 13, fontWeight: 700, color: "var(--uf-card)",
                  cursor: saving ? "default" : "pointer", fontFamily: "inherit",
                  opacity: saving || !draft.name.trim() || !draft.target_amount ? 0.6 : 1,
                }}
              >{saving ? "Saving…" : editingGoal ? "Save changes" : "Add Goal"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── User Nav ─────────────────────────────────────────────────────────────────
function UserNav({ onProfileClick, isProfileActive }: { onProfileClick: () => void; isProfileActive: boolean }) {
  const [email, setEmail] = useState<string | null>(null);
  // Google hands over the name and picture on every sign-in and both were
  // already sitting on the auth user — the sidebar just showed a generic
  // outline and an email address. No round trip and no new column: this is
  // the same call that was being made anyway.
  const [name, setName] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setEmail(user?.email ?? null);
      const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
      const full = [meta.full_name, meta.name].find((v): v is string => typeof v === "string" && v.trim().length > 0);
      setName(full?.trim() ?? null);
      const pic = [meta.avatar_url, meta.picture].find((v): v is string => typeof v === "string" && v.startsWith("https://"));
      setAvatar(pic ?? null);
    }).catch(() => {});
  }, []);

  // Initials, so someone whose picture fails to load still gets something
  // that is theirs rather than the same outline as everybody else.
  const initials = (name ?? email ?? "")
    .split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

  if (!email) return (
    <Link href="/login" style={{ background: "#151719", color: "#fff", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>Sign in</Link>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <button
        onClick={onProfileClick}
        className={`uf-sidebar-item ${isProfileActive ? "active" : ""}`}
        style={{ width: "100%" }}
      >
        <span className="uf-sidebar-icon">
          {avatar && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element -- a Google
            // avatar URL on an arbitrary host; next/image would need every
            // provider domain allow-listed for a 22px decoration.
            <img
              src={avatar}
              alt=""
              width={22}
              height={22}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              style={{ width: 22, height: 22, borderRadius: 999, objectFit: "cover", display: "block" }}
            />
          ) : initials ? (
            <span
              aria-hidden
              style={{
                width: 22, height: 22, borderRadius: 999, display: "grid", placeItems: "center",
                background: "var(--uf-green-100)", color: "var(--uf-green-900)",
                fontSize: 10, fontWeight: 800, letterSpacing: "0.02em",
              }}
            >{initials}</span>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
          )}
        </span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: 0, flex: 1 }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
            {name ?? "Profile"}
          </span>
          <span style={{ fontSize: 11, fontWeight: 400, color: "var(--uf-ink-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>{email}</span>
        </div>
      </button>
    </div>
  );
}

// ─── Portfolio Overview Tab ───────────────────────────────────────────────────
function PortfolioOverviewTab({ k401, rothIRA, taxable, cashSavings = 0, totalDebt, mortgageBalance, displayCurrency, displayRates, plaidAccounts = [], homeValue = 0, history = [], cryptoUsd = 0, onCryptoUsd }: {
  cryptoUsd?: number;
  onCryptoUsd?: (usd: number) => void;
  /** One net worth per day, oldest first (net_worth_snapshots.net_worth). */
  history?: { net_worth: number; captured_at: string }[];
  k401: number; rothIRA: number; taxable: number; cashSavings?: number;
  totalDebt: number; mortgageBalance: number;
  displayCurrency: string; displayRates: Record<string, number>;
  plaidAccounts?: PlaidAccount[];
  /** Typed on the phone; in net worth so a mortgage isn't all minus, never toward freedom (audit round 2). */
  homeValue?: number;
}) {
  const fmtMoney = (n: number) => fmt(n, displayCurrency, displayRates);

  // Connected accounts replace typed balances of the same kind (effectiveBalances), as on Home.
  const eff = effectiveBalances({ k401, rothIRA, taxable, cashSavings, plaidAccounts });
  // Debts by the same rule as Home (effectiveDebts): connected replaces typed, cards counted once.
  const debts = effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts });
  const netWorth   = fullNetWorth({ k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, homeValue, plaidAccounts, cryptoUsd });
  const assets = Math.max(eff.k401, 0) + Math.max(eff.rothIRA, 0) + Math.max(eff.taxable, 0) + Math.max(eff.cashSavings, 0) + homeValue + cryptoUsd;
  const owed = debts.otherDebt + debts.mortgage + debts.cards;
  // Account types are categories here, so they get category colours (D-40).
  const types = [
    { key: "retirement", label: "Retirement", color: ACCOUNT_TYPE_COLORS.retirement, value: eff.k401 + eff.rothIRA },
    { key: "brokerage", label: "Brokerage", color: ACCOUNT_TYPE_COLORS.brokerage, value: eff.taxable },
    { key: "cash", label: "Cash", color: ACCOUNT_TYPE_COLORS.cash, value: eff.cashSavings },
    ...(homeValue > 0 ? [{ key: "home", label: "Home", color: ACCOUNT_TYPE_COLORS.home, value: homeValue }] : []),
    ...(cryptoUsd > 0 ? [{ key: "crypto", label: "Crypto", color: ACCOUNT_TYPE_COLORS.crypto, value: cryptoUsd }] : []),
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <PageSky overlap={false} label="Net worth" eyebrow="Everything you own minus what you owe"
        big={fmtMoney(netWorth)}
        sub={<><Fig>{fmtMoney(assets)}</Fig> assets · <Fig>{fmtMoney(owed)}</Fig> debts</>}>
        <StackBar label={`Assets: ${types.map((t) => `${t.label} ${fmtMoney(t.value)}`).join(", ")}`} parts={types} />
        <MoneyKey items={types.filter((t) => t.value > 0).map((t) => (
          <span key={t.key}><i style={{ display: "inline-block", width: 8, height: 8, borderRadius: 999, background: t.color, marginRight: 6 }} />{t.label} <Fig>{fmtMoney(t.value)}</Fig></span>
        ))} />
      </PageSky>
      <NetWorthLine history={history} today={netWorth} fmtMoney={fmtMoney} />
      {onCryptoUsd && <CoinbaseCard fmtMoney={fmtMoney} onBalance={onCryptoUsd} />}
    </div>
  );
}

/** A plain line of net worth by day (last value per day), today's figure at the end. */
function NetWorthLine({ history, today, fmtMoney }: { history: { net_worth: number; captured_at: string }[]; today: number; fmtMoney: (n: number) => string }) {
  const byDay = new Map<string, number>();
  for (const h of history) byDay.set(h.captured_at.slice(0, 10), Number(h.net_worth));
  byDay.set(new Date().toISOString().slice(0, 10), today);
  const points = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-365);
  const card: React.CSSProperties = { background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 28, boxShadow: "var(--uf-card-sh)", padding: 22, display: "grid", gap: 10 };
  if (points.length < 2) {
    return (
      <div style={card}>
        <div className="uf-t-body" style={{ fontWeight: 700 }}>Your net worth over time</div>
        <div className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Your line starts today. Come back tomorrow to see it move.</div>
      </div>
    );
  }
  const W = 600, H = 120, pad = 6;
  const vals = points.map((p) => p[1]);
  const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1;
  const xy = points.map(([, v], i) => [pad + (i / (points.length - 1)) * (W - 2 * pad), pad + (1 - (v - lo) / span) * (H - 2 * pad)]);
  const change = vals[vals.length - 1] - vals[0];
  const since = new Date(points[0][0] + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const label = `Net worth ${change >= 0 ? "up" : "down"} ${fmtMoney(Math.abs(change))} since ${since}`;
  return (
    <div style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span className="uf-t-body" style={{ fontWeight: 700 }}>Your net worth over time</span>
        <span className="uf-t-small" style={{ color: change >= 0 ? "var(--uf-pos-ink)" : "var(--uf-neg-ink)", fontWeight: 600 }}>
          {change >= 0 ? "▲" : "▼"} <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmtMoney(Math.abs(change))}</span> since {since}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label={label}>
        <defs>
          <linearGradient id="uf-nw-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--uf-teal)" stopOpacity=".35" />
            <stop offset="1" stopColor="var(--uf-teal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`${xy.map((p) => p.join(",")).join(" ")} ${xy[xy.length - 1][0]},${H} ${xy[0][0]},${H}`} fill="url(#uf-nw-fill)" />
        <polyline points={xy.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--uf-ink)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
}

// ─── Assets Tab ───────────────────────────────────────────────────────────────
function AssetsTab({ focusBankSetup, k401, setK401, rothIRA, setRothIRA, taxable, setTaxable, cashSavings, setCashSavings, totalDebt = 0, mortgageBalance = 0, growthRate: _growthRate, setGrowthRate: _setGrowthRate, withdrawalRate: _withdrawalRate, setWithdrawalRate: _setWithdrawalRate, actualNetCashflow = 0, displayCurrency, displayRates, plaidAccounts = [], onRefreshAccounts, onUpgradeClick, emergencyFundMonthlyBase = 0, efOverride = null, plaidHoldings = [], plaidSecurities = {}, holdingsNeedsReconnect = [], holdingsLoading = false, accountShares = {}, onShareToggle }: {
  accountShares?: AccountShares; onShareToggle?: (plaidAccountId: string, shared: boolean) => void;
  /** An emergency fund amount set by hand on Contributions, which counts here too (D-37). */
  efOverride?: number | null;
  /** Typed debts, for What you owe (connected ones come from plaidAccounts). */
  totalDebt?: number; mortgageBalance?: number;
  k401: number; setK401: (v: number) => void;
  rothIRA: number; setRothIRA: (v: number) => void;
  taxable: number; setTaxable: (v: number) => void;
  focusBankSetup?: boolean;
  cashSavings: number; setCashSavings: (v: number) => void;
  growthRate: number; setGrowthRate: (v: number) => void;
  withdrawalRate: number; setWithdrawalRate: (v: number) => void;
  actualNetCashflow?: number;
  displayCurrency: string; displayRates: Record<string, number>;
  plaidAccounts?: (PlaidAccount & Partial<ConvertedFields>)[];
  onUpgradeClick?: () => void;
  onRefreshAccounts?: () => void;
  emergencyFundMonthlyBase?: number;
  plaidHoldings?: PlaidHolding[];
  plaidSecurities?: Record<string, PlaidSecurity>;
  holdingsNeedsReconnect?: string[];
  holdingsLoading?: boolean;
}) {
  const fmtMoney = (n: number) => fmt(n, displayCurrency, displayRates);
  const currencyPrefix = getCurrencySymbol(displayCurrency);

  const bankAssets = plaidAccounts.filter(a => a.type === "depository" || a.type === "investment");
  const [hideZeroAssets, setHideZeroAssets] = useState(true);
  // Zero by the bank's own figure: a balance with no exchange rate reads $0
  // after conversion, and hiding it would hide the warning that it isn't counted.
  const visibleAssets = hideZeroAssets
    ? bankAssets.filter(a => (a.native_balance_current ?? a.balance_current ?? 0) !== 0)
    : bankAssets;
  const hiddenAssetCount = bankAssets.length - visibleAssets.length;

  // ── Account type metadata ────────────────────────────────────────────────
  const ACCOUNT_TYPE_META: Record<string, { label: string; emoji: string; color: string }> = {
    checking:        { label: "Checking",      emoji: "🏧", color: ACCOUNT_TYPE_COLORS.cash },
    savings:         { label: "Savings",       emoji: "🏦", color: ACCOUNT_TYPE_COLORS.cash },
    "money market":  { label: "Money market",  emoji: "💰", color: ACCOUNT_TYPE_COLORS.cash },
    money_market:    { label: "Money market",  emoji: "💰", color: ACCOUNT_TYPE_COLORS.cash },
    cd:              { label: "CD",            emoji: "📄", color: ACCOUNT_TYPE_COLORS.cash },
    "credit card":   { label: "Credit card",   emoji: "💳", color: "var(--uf-ink-3)" },
    mortgage:        { label: "Mortgage",      emoji: "🏠", color: "var(--uf-ink-3)" },
    auto:            { label: "Auto loan",     emoji: "🚗", color: "var(--uf-ink-3)" },
    brokerage:       { label: "Brokerage",     emoji: "📈", color: ACCOUNT_TYPE_COLORS.brokerage },
    ira:             { label: "IRA",           emoji: "📈", color: ACCOUNT_TYPE_COLORS.retirement },
  };
  const getTypeMeta = (subtype: string | null, type: string) => {
    const key = (subtype ?? "").toLowerCase().replace(/-/g, " ");
    return ACCOUNT_TYPE_META[key] ?? ACCOUNT_TYPE_META[type?.toLowerCase()] ?? { label: subtype ?? type, emoji: "💼", color: "var(--uf-ink-3)" };
  };

  // ── APY state (optimistic overrides while saving) ───────────────────────
  const [apyMap, setApyMap] = useState<Record<string, number | null>>({});
  const effectiveApy = (a: PlaidAccount) => apyMap[a.id] !== undefined ? apyMap[a.id] : a.apy;

  const handleSaveApy = async (accountId: string, apy: number | null) => {
    setApyMap(prev => ({ ...prev, [accountId]: apy }));
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const res = await fetch(`/api/plaid/accounts/${accountId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ apy }),
    }).catch(() => null);
    if (!res?.ok) {
      const orig = plaidAccounts.find(a => a.id === accountId)?.apy ?? null;
      setApyMap(prev => ({ ...prev, [accountId]: orig }));
    } else {
      onRefreshAccounts?.();
    }
  };

  function ApyField({ account }: { account: PlaidAccount }) {
    const currentApy = effectiveApy(account);
    const [editing, setEditing] = useState(false);
    const [val, setVal] = useState(currentApy != null ? String(currentApy) : "");
    useEffect(() => { setVal(currentApy != null ? String(currentApy) : ""); }, [currentApy]);

    const commit = () => {
      const n = parseFloat(val);
      handleSaveApy(account.id, isNaN(n) || n <= 0 ? null : n);
      setEditing(false);
    };

    if (editing) return (
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
        <input autoFocus type="number" step="0.01" min="0" max="20" value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }}
          onBlur={commit}
          style={{ width: 68, border: "1px solid var(--uf-green)", borderRadius: 6, padding: "3px 6px", fontSize: 12, outline: "none", fontFamily: "inherit" }}
          placeholder="e.g. 4.8"
        />
        <span style={{ fontSize: 12, color: "var(--uf-ink-2)" }}>% APY</span>
      </div>
    );

    return (
      <button onClick={() => setEditing(true)}
        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "var(--uf-ink-3)", textAlign: "left", padding: 0, fontFamily: "inherit", marginTop: 2 }}>
        {currentApy != null ? `${currentApy}% APY ✏️` : "＋ Enter APY"}
      </button>
    );
  }

  // ── Monthly withdrawal limit (savings) ──────────────────────────────────
  const [limitMap, setLimitMap] = useState<Record<string, number | null>>({});
  const effectiveLimit = (a: PlaidAccount) => limitMap[a.id] !== undefined ? limitMap[a.id] : a.withdrawal_limit ?? null;

  const handleSaveLimit = async (accountId: string, withdrawal_limit: number | null) => {
    setLimitMap(prev => ({ ...prev, [accountId]: withdrawal_limit }));
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const res = await fetch(`/api/plaid/accounts/${accountId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ withdrawal_limit }),
    }).catch(() => null);
    if (!res?.ok) {
      const orig = plaidAccounts.find(a => a.id === accountId)?.withdrawal_limit ?? null;
      setLimitMap(prev => ({ ...prev, [accountId]: orig }));
    } else {
      onRefreshAccounts?.();
    }
  };

  function LimitField({ account }: { account: PlaidAccount }) {
    const current = effectiveLimit(account);
    const known = knownWithdrawalLimit(bankOf(account)?.institution_name);
    const [editing, setEditing] = useState(false);
    const [val, setVal] = useState(current != null ? String(current) : known != null ? String(known) : "");
    useEffect(() => { setVal(current != null ? String(current) : known != null ? String(known) : ""); }, [current, known]);

    const commit = () => {
      handleSaveLimit(account.id, parseWithdrawalLimit(val));
      setEditing(false);
    };

    if (editing) return (
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
        <input autoFocus type="number" step="1" min="1" max="99" value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }}
          onBlur={commit}
          aria-label="Withdrawals allowed per month"
          style={{ width: 52, border: "1px solid var(--uf-green)", borderRadius: 6, padding: "3px 6px", fontSize: 12, outline: "none", fontFamily: "inherit" }}
          placeholder="6"
        />
        <span style={{ fontSize: 12, color: "var(--uf-ink-2)" }}>withdrawals a month (blank for none)</span>
      </div>
    );

    return (
      <button onClick={() => setEditing(true)}
        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "var(--uf-ink-3)", textAlign: "left", padding: 0, fontFamily: "inherit", marginTop: 2 }}>
        {current != null ? `${current} withdrawals a month ✏️` : known != null ? `＋ Track withdrawal limit (this bank usually allows ${known})` : "＋ Track withdrawal limit"}
      </button>
    );
  }

  // ── Emergency fund logic ─────────────────────────────────────────────────
  const HYSA_THRESHOLD = 3.5;
  const savingsAccts = bankAssets.filter(isSavingsAccount);
  const hasPlaidSavings = savingsAccts.length > 0;
  const hasHysa = savingsAccts.some(a => (effectiveApy(a) ?? 0) >= HYSA_THRESHOLD);
  // Which accounts are the emergency fund is chosen here, on the tiles below,
  // because this is where the accounts are organised. Plan → Contributions
  // and Home read the same saved choice. Until one is made, savings and
  // money market count; a current account is spending money, not a buffer.
  const { ids: savedEfIds, choose: chooseEfIds, saveState: efSaveState } = useSavedEmergencyAccountIds();
  const efMeasured = measuredEmergencyFund(savedEfIds, {
    cashAccounts: toCashAccounts(bankAssets),
    manualCashSavings: cashSavings,
  });
  const emergencyFundBalance = efOverride ?? efMeasured.balance;
  const efIds = new Set(efMeasured.accounts.map((a) => a.id));
  // Toggle from what is ticked on screen, not from the stored list: after a
  // relink the stored ids match nothing and the savings default is showing.
  const toggleEfAccount = (id: string) => {
    const current = efMeasured.accounts.map((a) => a.id);
    chooseEfIds(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  const connectedBreakdown = {
    brokerageCash: bankAssets
      .filter(a => a.type === "investment")
      .reduce((s, a) => s + (a.balance_current ?? 0), 0),
  };
  const brokerageCashExcluded = connectedBreakdown.brokerageCash > 0;
  const emergencyFundHealthyNow = emergencyFundMonthlyBase > 0 && (emergencyFundBalance / emergencyFundMonthlyBase) >= EMERGENCY_FUND_TARGET_MONTHS;
  const hasEverHealthyEmergencyFund = useEmergencyFundHistory(emergencyFundHealthyNow);
  const emergencyFundPlan = getEmergencyFundPlan(emergencyFundBalance, emergencyFundMonthlyBase, hasEverHealthyEmergencyFund);
  const efFloor = emergencyFundPlan.floorAmount;
  const efTarget = emergencyFundPlan.targetAmount;
  const efPct = emergencyFundPlan.progressToTargetPct;
  const monthsCovered = emergencyFundPlan.coverageMonths;
  const avgApy = savingsAccts.length > 0
    ? savingsAccts.filter(a => effectiveApy(a) != null).reduce((s, a) => s + (effectiveApy(a) ?? 0), 0) /
      Math.max(1, savingsAccts.filter(a => effectiveApy(a) != null).length)
    : 0;

  // Calm Net Worth (D-53): one row per account with its bank's logo, a typed
  // row only for a kind with nothing connected (connected replaces typed, as
  // in the headline), the emergency fund as one row, banks as rows.
  const bankSetupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusBankSetup) return;
    const target = bankSetupRef.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [focusBankSetup]);
  const [banks, setBanks] = useState<PlaidItem[]>([]);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const toggleRow = (k: string) => setOpenRow((o) => (o === k ? null : k));
  const bankOf = (a: PlaidAccount) => banks.find((b) => b.id === a.plaid_item_id);
  const cashConnected = bankAssets.some((a) => a.type === "depository");
  const retirementConnected = plaidAccounts.some(isRetirementInvestmentAccount);
  const brokerageConnected = plaidAccounts.some(isBrokerageInvestmentAccount);
  const typedRows = [
    { key: "cash", name: "Cash & savings", value: cashSavings, set: setCashSavings, show: !cashConnected, color: ACCOUNT_TYPE_COLORS.cash, icon: "🏦", note: "Savings and your emergency fund. Includes your safety pot toward freedom, at cash returns." },
    { key: "k401", name: "401(k)", value: k401, set: setK401, show: !retirementConnected, color: ACCOUNT_TYPE_COLORS.retirement, icon: "🏖️", note: "Retirement savings through work." },
    { key: "roth", name: "Roth IRA", value: rothIRA, set: setRothIRA, show: !retirementConnected, color: ACCOUNT_TYPE_COLORS.retirement, icon: "🏖️", note: "Your own retirement account." },
    { key: "taxable", name: "Taxable brokerage", value: taxable, set: setTaxable, show: !brokerageConnected, color: ACCOUNT_TYPE_COLORS.brokerage, icon: "📈", note: "Investments outside retirement accounts." },
  ].filter((t) => t.show);
  const haveTotal = visibleAssets.reduce((sum, a) => sum + Math.max(0, a.balance_current ?? 0), 0) + typedRows.reduce((sum, t) => sum + Math.max(0, t.value), 0);
  const eff = effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts });
  const cards = plaidAccounts.filter((a) => a.type === "credit" && (a.balance_current ?? 0) !== 0);
  const efInk = emergencyFundPlan.state === "healthy" ? "var(--uf-pos-ink)" : emergencyFundPlan.state === "rebuilding" ? "var(--uf-ink-2)" : "var(--uf-warn-ink)";
  const nwSection = (t: string) => <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700, marginTop: 8 }}>{t}</div>;
  // A joint account: half of it on your own figures; the household date counts it once (lib/account-share).
  const isShared = (a: PlaidAccount) => shareOf(a.plaid_account_id, accountShares) < 1;
  const sharedField = (a: PlaidAccount) => onShareToggle && (
    <label className="uf-nw-ef">
      <Checkbox checked={isShared(a)} onChange={(e) => onShareToggle(a.plaid_account_id, e.target.checked)} />
      <span style={{ flex: 1, minWidth: 0 }}>Shared with a partner. Count half of its balance and spending on my freedom date.</span>
    </label>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 12 }}>
      {(visibleAssets.length > 0 || typedRows.length > 0) && <>
        {nwSection("What you have")}
        <MoneyList footer={hiddenAssetCount > 0 || !hideZeroAssets ? (
          <button type="button" onClick={() => setHideZeroAssets((h) => !h)} className="uf-t-small" style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--uf-ink-2)", fontWeight: 600 }}>
            {hideZeroAssets ? `Show ${hiddenAssetCount} account${hiddenAssetCount === 1 ? "" : "s"} at $0` : "Hide accounts at $0"}
          </button>
        ) : undefined}>
          {visibleAssets.map((a) => {
            const meta = getTypeMeta(a.subtype, a.type);
            const bank = bankOf(a);
            const apy = effectiveApy(a);
            const stale = (daysSinceSync(a.updated_at) ?? 0) > STALE_AFTER_DAYS;
            const native = a.native_currency && a.native_currency !== "USD" && a.native_balance_current != null
              ? `${a.native_balance_current.toLocaleString("en-US", { style: "currency", currency: a.native_currency, maximumFractionDigits: 0 })}${a.converted === false ? ", no exchange rate, not counted" : ""}` : null;
            const line = [bank?.institution_name, meta.label, a.mask ? `•••• ${a.mask}` : null, isShared(a) ? "Shared, your half" : null, apy != null ? `${apy}% APY` : null, native,
              stale ? `balance from ${new Date(a.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : null].filter(Boolean).join(" · ");
            const value = a.balance_current ?? 0;
            const limit = effectiveLimit(a);
            const used = a.withdrawals?.length ?? 0;
            const countdown = limit != null && isSavingsAccount(a) ? withdrawalsLeftLabel(limit, used) : null;
            return (
              <MoneyRow key={a.id} dot={meta.color} name={a.name}
                meta={countdown ? <>{line}<br /><span style={used > limit! ? { color: "var(--uf-neg-ink)", fontWeight: 600 } : undefined}>{countdown}</span></> : line} value={fmtMoney(value)}
                icon={<BankLogo logo={bank?.institution_logo} name={bank?.institution_name ?? a.name} color={bank?.institution_color} />}
                bar={haveTotal > 0 && value > 0 ? <MoneyTrack share={value / haveTotal} color={meta.color} label={`${a.name}: ${Math.round((value / haveTotal) * 100)}% of what you have`} /> : undefined}
                onClick={() => toggleRow(a.id)}
                after={openRow === a.id && <>{sharedField(a)}{isSavingsAccount(a) && <><ApyField account={a} /><LimitField account={a} /></>}
                  {(a.withdrawals?.length ?? 0) > 0 && (
                    <ul className="uf-t-small" style={{ margin: "4px 0 0", padding: 0, listStyle: "none", color: "var(--uf-ink-2)" }}>
                      {a.withdrawals!.map((w, i) => (
                        <li key={i}>{new Date(`${w.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {w.description ?? "Transfer"} · <span className="uf-t-data">{fmtMoney(w.amount)}</span>{w.pending ? " · pending" : ""}</li>
                      ))}
                    </ul>
                  )}</>} />
            );
          })}
          {typedRows.map((t) => (
            <MoneyRow key={t.key} dot={t.color} icon={t.icon} name={t.name} meta="Not connected · typed by you"
              value={t.value ? fmtMoney(t.value) : "Add ›"} valueTone={t.value ? undefined : "var(--uf-ink-3)"} onClick={() => toggleRow(t.key)}
              bar={haveTotal > 0 && t.value > 0 ? <MoneyTrack share={t.value / haveTotal} color={t.color} label={`${t.name}: ${Math.round((t.value / haveTotal) * 100)}% of what you have`} /> : undefined}
              after={openRow === t.key && (
                <div style={{ display: "grid", gap: 6, maxWidth: 320 }}>
                  <NumberInput value={t.value} onChange={t.set} placeholder="0" prefix={currencyPrefix} currency={displayCurrency} rates={displayRates} />
                  <span className="uf-t-small" style={{ color: "var(--uf-ink-3)" }}>
                    {t.note}{t.key === "cash" && actualNetCashflow !== 0 ? <> Cashflow this month: <Fig tone={actualNetCashflow >= 0 ? "var(--uf-pos-ink)" : "var(--uf-neg-ink)"}>{actualNetCashflow >= 0 ? "+" : "−"}{fmtMoney(Math.abs(actualNetCashflow))}</Fig>.</> : null}
                  </span>
                </div>
              )} />
          ))}
        </MoneyList>
      </>}

      {(cards.length > 0 || eff.otherDebt > 0 || eff.mortgage > 0) && <>
        {nwSection("What you owe")}
        <MoneyList footer={<span className="uf-t-small" style={{ color: "var(--uf-ink-3)" }}>Loans, and what each debt started at, are on Debts.</span>}>
          {cards.map((a) => {
            const bank = bankOf(a);
            return <MoneyRow key={a.id} dot="var(--uf-ink-3)" name={a.name} value={`−${fmtMoney(Math.abs(a.balance_current ?? 0))}`}
              icon={<BankLogo logo={bank?.institution_logo} name={bank?.institution_name ?? a.name} color={bank?.institution_color} />}
              meta={[bank?.institution_name, "Credit card", isShared(a) ? "Shared, your half" : null, a.balance_limit ? `of ${fmtMoney(a.balance_limit)} limit` : null].filter(Boolean).join(" · ")}
              onClick={() => toggleRow(a.id)} after={openRow === a.id && sharedField(a)} />;
          })}
          {eff.otherDebt > 0 && <MoneyRow dot="var(--uf-ink-3)" icon="🧾" name="Loans and other debt" meta={plaidAccounts.some((a) => a.type === "loan") ? "Connected" : "Typed on Debts"} value={`−${fmtMoney(eff.otherDebt)}`} />}
          {eff.mortgage > 0 && <MoneyRow dot="var(--uf-ink-3)" icon="🏠" name="Mortgage" meta="On Debts" value={`−${fmtMoney(eff.mortgage)}`} />}
        </MoneyList>
      </>}

      {emergencyFundMonthlyBase > 0 && <>
        {nwSection("Safety net")}
        <MoneyList>
          <MoneyRow dot="var(--uf-teal)" icon="🛟" name="Emergency fund" strong onClick={() => toggleRow("ef")}
            meta={<><Fig>{monthsCovered.toFixed(1)}</Fig> months of needs · {emergencyFundPlan.stateLabel}{hasHysa && avgApy > 0 && Math.round(emergencyFundBalance * avgApy / 100 / 12) > 0 ? <> · earning about <Fig>{fmtMoney(Math.round(emergencyFundBalance * avgApy / 100 / 12))}</Fig> a month</> : null}</>}
            value={emergencyFundPlan.priorityMode === "protect" ? `${fmtMoney(emergencyFundPlan.gapToFloor)} to floor ›` : emergencyFundPlan.priorityMode === "balance" ? `${fmtMoney(emergencyFundPlan.gapToTarget)} to target ›` : `${fmtMoney(emergencyFundBalance)} ›`}
            valueTone={efInk}
            bar={<MoneyTrack share={Math.min(1, efPct / 100)} label={`${fmtMoney(emergencyFundBalance)} of a ${fmtMoney(efTarget)} target`} />}
            after={openRow === "ef" && (
              <div style={{ display: "grid", gap: 8 }}>
                <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>
                  {emergencyFundPlan.guidance} Floor <Fig>{fmtMoney(efFloor)}</Fig> ({EMERGENCY_FUND_FLOOR_MONTHS} months) and target <Fig>{fmtMoney(efTarget)}</Fig> ({EMERGENCY_FUND_TARGET_MONTHS} months) of <Fig>{fmtMoney(emergencyFundMonthlyBase)}</Fig> a month in needs, from need-tagged spending.
                  {brokerageCashExcluded ? <> Investment accounts don&apos;t count.</> : null}
                </span>
                {bankAssets.some((a) => a.type === "depository") ? <>
                  <span className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700 }}>Accounts that hold it</span>
                  {bankAssets.filter((a) => a.type === "depository").map((a) => (
                    <label key={a.id} className="uf-nw-ef">
                      <Checkbox checked={efIds.has(a.id)} onChange={() => toggleEfAccount(a.id)} />
                      <span style={{ flex: 1, minWidth: 0 }}>{a.name}</span><Fig>{fmtMoney(a.balance_current ?? 0)}</Fig>
                    </label>
                  ))}
                  <div className="uf-nw-ef-summary" data-testid="uf-nw-ef-summary">
                    <span>
                      <strong>Emergency fund {fmtMoney(emergencyFundBalance)}</strong>
                      {" — "}
                      {efMeasured.accounts.length > 0 ? `${describeAccounts(efMeasured.accounts)}.` : "no accounts ticked."}
                      {" "}
                      {savedEfIds === null ? "Savings accounts count until you choose. Contributions and Home use the same choice." : "Contributions and Home use the same choice."}
                    </span>
                    {savedEfIds !== null && <button type="button" className="uf-nw-ef-reset" onClick={() => chooseEfIds(null)}>Back to my savings accounts</button>}
                    {efSaveState === "failed" && <span style={{ color: "var(--uf-warn-ink)" }}>Saved on this device — it didn&apos;t reach your account. It will retry when you change it again.</span>}
                  </div>
                </> : <span className="uf-t-small" style={{ color: "var(--uf-ink-3)" }}>Using Cash &amp; savings above until you connect a bank.</span>}
                {!hasHysa && hasPlaidSavings && <span className="uf-t-small" style={{ color: "var(--uf-ink-3)" }}>Tap a savings account above to add its APY.</span>}
              </div>
            )} />
        </MoneyList>
      </>}

      {nwSection("Banks")}
      <div tabIndex={-1} ref={bankSetupRef}>
        <PlaidConnect layout="rows" onItems={setBanks} onTransactionsImported={onRefreshAccounts} onUpgradeClick={onUpgradeClick} />
      </div>
      <style>{`
        .uf-nw-ef { display: flex; align-items: center; gap: 10px; min-height: 36px; font-size: 14px; color: var(--uf-ink-2); cursor: pointer; }
        .uf-nw-ef:has(input:checked) { color: var(--uf-ink); }
        .uf-nw-ef input:focus-visible, .uf-nw-ef-reset:focus-visible { outline: 2px solid var(--uf-green); outline-offset: 2px; }
        .uf-nw-ef-summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; font-size: 12px; line-height: 1.5; color: var(--uf-ink-2); }
        .uf-nw-ef-summary strong { color: var(--uf-ink); font-weight: 700; }
        .uf-nw-ef-reset { background: none; border: none; padding: 4px 0; min-height: 24px; cursor: pointer; font: inherit; font-weight: 600; color: var(--uf-ink); text-decoration: underline; }
      `}</style>

      {plaidAccounts.some(a => a.type === "investment") && (plaidHoldings.length > 0 || holdingsLoading || holdingsNeedsReconnect.length > 0) && (
        <div className="uf-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <SectionLabel icon="📊" text="Holdings" />
            {holdingsLoading && <span style={{ fontSize: 11, color: "var(--uf-ink-3)" }}>Refreshing…</span>}
          </div>
          {holdingsNeedsReconnect.length > 0 && (
            <Alert
              tone="warning"
              title="Reconnect to enable holdings data"
              where={holdingsNeedsReconnect.join(", ")}
              style={{ marginBottom: 12 }}
            />
          )}
          {plaidHoldings.length === 0 && !holdingsLoading ? (
            <div style={{ fontSize: 13, color: "var(--uf-ink-3)", textAlign: "center", padding: "20px 0" }}>
              No holdings data yet.{holdingsNeedsReconnect.length > 0 ? " Reconnect your account above." : ""}
            </div>
          ) : (
            <>
              <div className="uf-holdings-grid" style={{ fontSize: 11, fontWeight: 700, color: "var(--uf-ink-3)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingBottom: 8, borderBottom: "1px solid var(--uf-surface-2)" }}>
                <span>Ticker</span><span className="uf-holdings-security">Security</span><span style={{ textAlign: "right" }}>Qty</span><span style={{ textAlign: "right" }}>Price</span><span style={{ textAlign: "right" }}>Value</span>
              </div>
              {[...plaidHoldings]
                .sort((a, b) => (b.institution_value ?? 0) - (a.institution_value ?? 0))
                .map((h, i) => {
                  const sec = plaidSecurities[h.security_id];
                  return (
                    <div key={i} className="uf-holdings-grid" style={{ fontSize: 13, padding: "7px 0", borderBottom: "1px solid var(--uf-surface)", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, color: "var(--uf-pos-ink)", fontFamily: "monospace" }}>{sec?.ticker_symbol ?? "—"}</span>
                      <span className="uf-holdings-security" style={{ color: "var(--uf-ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sec?.name ?? "Unknown"}</span>
                      <span style={{ textAlign: "right", color: "var(--uf-ink-2)" }}>{h.quantity.toFixed(h.quantity % 1 === 0 ? 0 : 4)}</span>
                      <span style={{ textAlign: "right", color: "var(--uf-ink-2)" }}>{h.institution_price != null ? `$${h.institution_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}</span>
                      <span style={{ textAlign: "right", fontWeight: 600, color: "var(--uf-ink)" }}>{h.institution_value != null ? `$${Math.round(h.institution_value).toLocaleString()}` : "—"}</span>
                    </div>
                  );
                })}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 10, borderTop: "2px solid var(--uf-border)", fontSize: 14, fontWeight: 700 }}>
                <span style={{ color: "var(--uf-ink-2)" }}>Total portfolio value</span>
                <span style={{ color: "var(--uf-pos-ink)" }}>${Math.round(plaidHoldings.reduce((s, h) => s + (h.institution_value ?? 0), 0)).toLocaleString()}</span>
              </div>
            </>
          )}
        </div>
      )}

    </div>
  );
}

// ─── Liabilities Tab ──────────────────────────────────────────────────────────
function LiabilitiesTab({ totalDebt, setTotalDebt, mortgages, setMortgages, connectedMortgages, mortgageTerms, setMortgageTerms, displayCurrency, displayRates, plaidAccounts = [], onRefreshAccounts, originals = {}, onOriginal, planDebts = [] }: {
  totalDebt: number; setTotalDebt: (v: number) => void;
  /** Typed mortgages, each with its own rate and payment (D-61), and the terms of connected ones by account id. */
  mortgages: Mortgage[]; setMortgages: (next: Mortgage[]) => void;
  connectedMortgages: { id: string }[];
  mortgageTerms: MortgageTerms; setMortgageTerms: (next: MortgageTerms) => void;
  displayCurrency: string; displayRates: Record<string, number>;
  plaidAccounts?: PlaidAccount[];
  onRefreshAccounts?: () => void;
  /** What each debt started at, in USD, by key (D-40). */
  originals?: Record<string, number>;
  onOriginal?: (key: string, usd: number) => void;
  /** Debts with rates from Plan → Contributions, matched here by name. */
  planDebts?: { name: string; balance: number; ratePct: number }[];
}) {
  const fmtMoney = (n: number) => fmt(n, displayCurrency, displayRates);
  const currencyPrefix = getCurrencySymbol(displayCurrency);
  // The same rule as net worth (effectiveDebts): connected replaces typed, cards included.
  const mortgageBalance = mortgages.reduce((s, m) => s + m.balance, 0);
  const debtsEff = effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts });
  const [hideZero, setHideZero] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);

  const isMortgageAcct = (a: PlaidAccount) => a.type === "loan" && normalizePlaidSubtype(a.subtype).includes("mortgage");
  const connected = plaidAccounts.filter(a => a.type === "credit" || a.type === "loan");
  const hiddenCount = connected.filter(a => (a.balance_current ?? 0) === 0).length;
  const rateFor = (name: string) => planDebts.find(d => d.name.trim().toLowerCase() === name.trim().toLowerCase())?.ratePct;

  type Debt = { key: string; name: string; meta: string; balance: number; card: boolean; limit?: number | null; rate?: number; typed?: "debt" | "mortgage"; mortgageId?: string; plaidMortgageId?: string; payoff?: number | null };
  // Payment and payoff year beside a mortgage's rate, so each one reads as its own loan.
  const mortgageMeta = (monthly: number, ratePct: number | undefined, balance: number) => {
    const year = monthly > 0 ? payoffYear(balance, monthly, ratePct) : null;
    return [`${ratePct ?? DEFAULT_MORTGAGE_RATE_PCT}%${ratePct == null ? " (assumed)" : ""}`, monthly > 0 ? `${fmtMoney(monthly)}/mo` : "Add payment", year ? `paid off ${year}` : null].filter(Boolean).join(" · ");
  };
  const connectedIds = new Set(connectedMortgages.map((m) => m.id));
  const list: Debt[] = [
    ...connected.filter(a => !hideZero || (a.balance_current ?? 0) !== 0).map(a => ({
      key: `plaid:${a.id}`, name: a.name || a.official_name || "Account",
      meta: connectedIds.has(a.id)
        ? `Mortgage · Connected · ${mortgageMeta(mortgageTerms[a.id]?.monthly ?? 0, mortgageTerms[a.id]?.ratePct, Math.max(0, a.balance_current ?? 0))}`
        : [(a.subtype?.replace(/-/g, " ") ?? a.type).replace(/^./, c => c.toUpperCase()), a.mask ? `•••• ${a.mask}` : null, "Connected"].filter(Boolean).join(" · "),
      balance: Math.max(0, a.balance_current ?? 0), card: a.type === "credit", limit: a.balance_limit,
      plaidMortgageId: connectedIds.has(a.id) ? a.id : undefined,
      rate: (connectedIds.has(a.id) ? mortgageTerms[a.id]?.ratePct : undefined) ?? rateFor(a.name || ""),
      payoff: connectedIds.has(a.id) && (mortgageTerms[a.id]?.monthly ?? 0) > 0 ? payoffYear(Math.max(0, a.balance_current ?? 0), mortgageTerms[a.id]!.monthly!, mortgageTerms[a.id]?.ratePct) : null,
    })),
    // Typed figures stand in only where nothing of that kind is connected, as net worth counts them.
    ...(!connected.some(a => a.type === "loan" && !isMortgageAcct(a)) ? [{ key: "typed_debt", name: "Other debt", meta: "Typed · loans and cards not connected", balance: totalDebt, card: false, typed: "debt" as const }] : []),
    ...(!connected.some(isMortgageAcct) ? mortgages.map((m) => ({ key: m.id === "m1" ? "mortgage" : `mortgage:${m.id}`, name: m.name, mortgageId: m.id,
      meta: `Mortgage · ${mortgageMeta(m.monthly, m.ratePct, m.balance)}`, balance: m.balance, card: false, typed: "mortgage" as const, rate: m.ratePct,
      payoff: m.monthly > 0 ? payoffYear(m.balance, m.monthly, m.ratePct) : null })) : []),
  ];
  // A card is debt only when you carry it: a rate entered on Contributions says so. Without one it is
  // this month's spending, paid in full by the next bill, so it stays out of the total and the date.
  const carried = (r: Debt) => r.balance > 0 && (!r.card || r.rate != null);
  const carriedRows = list.filter(carried);
  const carriedTotal = carriedRows.reduce((t, r) => t + r.balance, 0);
  const paidInFull = list.filter((r) => r.card && r.balance > 0 && r.rate == null).reduce((t, r) => t + r.balance, 0);
  // Debt-free year: the last payoff, known only when every debt you carry has a payment.
  const debtFreeYear = carriedRows.length > 0 && carriedRows.every((r) => r.payoff != null) ? Math.max(...carriedRows.map((r) => r.payoff!)) : null;
  const rows = list.sort((x, y) => (y.rate ?? -1) - (x.rate ?? -1) || y.balance - x.balance);

  // Paid off, across the debts whose starting balance is known.
  const tracked = rows.filter(r => !r.card && (originals[r.key] ?? 0) > 0);
  const startTotal = tracked.reduce((s, r) => s + originals[r.key], 0);
  const paidTotal = tracked.reduce((s, r) => s + Math.max(0, originals[r.key] - r.balance), 0);

  // Rate as a percent; empty means the default the plan uses.
  const rateField = (value: number | undefined, onChange: (v: number | undefined) => void) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Rate (%)</span>
      <Input aria-label="Interest rate, percent" numeric inputMode="decimal" placeholder={String(DEFAULT_MORTGAGE_RATE_PCT)} value={value ?? ""}
        onChange={(e) => { const v = e.target.value.trim(); onChange(v === "" ? undefined : Math.max(0, Math.min(30, Number(v) || 0))); }} />
    </label>
  );
  const addMortgage = () => {
    const m: Mortgage = { id: newMortgageId(), name: mortgages.length ? `Mortgage ${mortgages.length + 1}` : "Mortgage", balance: 0, monthly: 0 };
    setMortgages([...mortgages, m]);
    setEditing(m.id === "m1" ? "mortgage" : `mortgage:${m.id}`);
  };
  const field = (label: string, value: number, onChange: (v: number) => void) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>{label}</span>
      <NumberInput value={value} onChange={onChange} placeholder="0" prefix={currencyPrefix} currency={displayCurrency} rates={displayRates} />
    </label>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <MoneyHead
        label="Debt you carry"
        value={fmtMoney(carriedTotal)}
        sub={<>
          {carriedTotal === 0 ? (paidInFull > 0 ? "None. Cards you pay in full don't count." : "None. Nice.")
            : debtFreeYear ? <>Debt-free by <Fig>{debtFreeYear}</Fig></> : "Add a monthly payment to each debt to see your debt-free year."}
          {carriedTotal > 0 && <><br />{startTotal > 0
            ? <><Fig>{fmtMoney(paidTotal)}</Fig> paid off of <Fig>{fmtMoney(startTotal)}</Fig></>
            : rows.some(r => r.rate != null) ? "Highest rate first" : "Choose a debt to add what it started at and see it paid down."}</>}
        </>}
      >
        {startTotal > 0 && <MoneyTrack share={paidTotal / startTotal} label={`${Math.round((paidTotal / startTotal) * 100)}% of tracked debt paid off`} />}
        <MoneyKey items={[["c", "Cards", debtsEff.cards], ["l", "Loans and other", debtsEff.otherDebt], ["m", "Mortgage", debtsEff.mortgage]]
          .filter(([, , v]) => Number(v) > 0)
          .map(([k, l, v]) => <span key={String(k)}>{l} <Fig>{fmtMoney(Number(v))}</Fig></span>)} />
      </MoneyHead>

      <MoneyList footer={(hiddenCount > 0 || onRefreshAccounts || !connected.some(isMortgageAcct)) && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {hiddenCount > 0 && <Button variant="ghost" size="sm" onClick={() => setHideZero(h => !h)}>{hideZero ? `Show $0 accounts (${hiddenCount})` : "Hide $0 accounts"}</Button>}
          {onRefreshAccounts && connected.length > 0 && <Button variant="ghost" size="sm" onClick={onRefreshAccounts}>Refresh balances</Button>}
          {!connected.some(isMortgageAcct) && <Button variant="ghost" size="sm" onClick={addMortgage}>+ Add a mortgage</Button>}
        </div>
      )}>
        {rows.map(r => {
          const orig = originals[r.key] ?? 0;
          const paid = orig > 0 ? Math.max(0, orig - r.balance) : 0;
          const meta = [r.meta, r.rate != null && !r.mortgageId && !r.plaidMortgageId ? `${r.rate}%` : null,
            r.card && r.limit ? `of ${fmtMoney(r.limit)} limit` : null,
            r.card && r.rate == null && r.balance > 0 ? "Paid in full, not counted" : null,
            !r.card && orig > 0 ? `${Math.round((paid / orig) * 100)}% paid off` : null].filter(Boolean).join(" · ");
          const open = editing === r.key;
          return (
            <MoneyRow
              key={r.key}
              dot="var(--uf-ink-3)"
              icon={r.card ? "💳" : r.typed === "mortgage" ? "🏠" : "🧾"}
              name={r.name}
              meta={meta}
              value={r.typed && r.balance === 0 ? "Add" : fmtMoney(r.balance)}
              valueTone={r.typed && r.balance === 0 ? "var(--uf-pos-ink)" : undefined}
              bar={r.card
                ? (r.limit ? <MoneyTrack share={r.balance / r.limit} color="var(--uf-ink-3)" label={`${r.name}: ${fmtMoney(r.balance)} of ${fmtMoney(r.limit)} limit`} /> : undefined)
                : orig > 0 ? <MoneyTrack share={paid / orig} label={`${r.name}: ${fmtMoney(paid)} of ${fmtMoney(orig)} paid off`} /> : undefined}
              onClick={r.card && !r.typed ? undefined : () => setEditing(open ? null : r.key)}
              after={open && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, alignItems: "end" }}>
                  {r.typed === "debt" && field("Balance", totalDebt, setTotalDebt)}
                  {r.mortgageId && (() => {
                    const m = mortgages.find((x) => x.id === r.mortgageId)!;
                    const set = (patch: Partial<Mortgage>) => setMortgages(mortgages.map((x) => (x.id === m.id ? { ...x, ...patch } : x)));
                    return <>
                      <label style={{ display: "grid", gap: 4 }}><span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Name</span>
                        <Input aria-label="Mortgage name" value={m.name} onChange={(e) => set({ name: e.target.value })} /></label>
                      {field("Balance", m.balance, (v) => set({ balance: v }))}
                      {rateField(m.ratePct, (v) => set({ ratePct: v }))}
                      {field("Monthly payment", m.monthly, (v) => set({ monthly: v }))}
                    </>;
                  })()}
                  {r.plaidMortgageId && (() => {
                    const id = r.plaidMortgageId, t = mortgageTerms[id] ?? {};
                    const set = (patch: { monthly?: number; ratePct?: number }) => setMortgageTerms({ ...mortgageTerms, [id]: { ...t, ...patch } });
                    return <>{rateField(t.ratePct, (v) => set({ ratePct: v }))}{field("Monthly payment", t.monthly ?? 0, (v) => set({ monthly: v }))}</>;
                  })()}
                  {field("Started at", orig, v => onOriginal?.(r.key, v))}
                  <div style={{ display: "flex", gap: 6 }}><Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Done</Button>
                    {r.mortgageId && <Button variant="ghost" size="sm" onClick={() => { setMortgages(mortgages.filter((x) => x.id !== r.mortgageId)); setEditing(null); }}>Remove</Button>}</div>
                </div>
              )}
            />
          );
        })}
      </MoneyList>
    </div>
  );
}

// ─── Investment Simulations Tab ──────────────────────────────────────────────
type SimHolding = { ticker: string; name: string; pct: number; ret: number; color: string };
type GeoMix = { na: number; eu: number; ap: number; em: number };
type GeoRegion = keyof GeoMix;
type SimScenario = {
  name: string;
  risk: string;
  geo: GeoMix;
  stats: { vol: string; sharpe: string; dd: string; beta: string };
  holdings: SimHolding[];
};

const SIM_TICKER_COLORS = ["#16A06A", "#14B8A6", "#6366F1", "#F59E0B", "#0EA5E9", "#8B5CF6", "#334155", "#EC4899", "#10B981", "#F43F5E"];

// Ticker picker for the edit-holdings modal. `ret` is an illustrative modeled
// 1-year return (historical CAGR), not advice. Keep tickers uppercase.
const SIM_TICKER_LIBRARY: Record<string, { name: string; ret: number; color: string }> = {
  VOO:   { name: "Vanguard S&P 500 ETF",            ret: 24.2, color: "#16A06A" },
  VTI:   { name: "Vanguard Total Stock Market ETF",  ret: 23.8, color: "#15A05F" },
  SPY:   { name: "SPDR S&P 500 ETF",                ret: 24.1, color: "#22C55E" },
  IVV:   { name: "iShares Core S&P 500 ETF",        ret: 24.2, color: "#16A06A" },
  SCHB:  { name: "Schwab US Broad Market ETF",       ret: 23.7, color: "#15A05F" },
  QQQ:   { name: "Invesco Nasdaq-100 ETF",           ret: 31.5, color: "#14B8A6" },
  XLK:   { name: "Technology Select Sector SPDR",    ret: 29.0, color: "#0D9488" },
  SOXX:  { name: "iShares Semiconductor ETF",        ret: 35.0, color: "#0EA5E9" },
  ARKK:  { name: "ARK Innovation ETF",               ret: 18.0, color: "#38BDF8" },
  VT:    { name: "Vanguard Total World Stock ETF",   ret: 18.9, color: "#6366F1" },
  VXUS:  { name: "Vanguard Total Intl Stock ETF",    ret: 12.1, color: "#F59E0B" },
  VEA:   { name: "Vanguard Developed Markets ETF",   ret: 11.2, color: "#FB923C" },
  VWO:   { name: "Vanguard Emerging Markets ETF",    ret: 10.4, color: "#FBBF24" },
  EFA:   { name: "iShares MSCI EAFE ETF",            ret: 11.0, color: "#FB923C" },
  BND:   { name: "Vanguard Total Bond Market ETF",   ret: 2.1,  color: "#334155" },
  AGG:   { name: "iShares Core US Aggregate Bond",   ret: 2.0,  color: "#475569" },
  BNDX:  { name: "Vanguard Total Intl Bond ETF",     ret: 3.2,  color: "#64748B" },
  SCHD:  { name: "Schwab US Dividend Equity ETF",    ret: 9.8,  color: "#0EA5E9" },
  VIG:   { name: "Vanguard Dividend Appreciation",   ret: 16.5, color: "#0284C7" },
  VYM:   { name: "Vanguard High Dividend Yield ETF", ret: 8.4,  color: "#8B5CF6" },
  VNQ:   { name: "Vanguard Real Estate ETF",         ret: 11.8, color: "#A855F7" },
  GLD:   { name: "SPDR Gold Trust",                  ret: 26.3, color: "#EAB308" },
  IWM:   { name: "iShares Russell 2000 ETF",         ret: 11.5, color: "#EC4899" },
  AVUV:  { name: "Avantis US Small Value ETF",       ret: 14.0, color: "#DB2777" },
  AAPL:  { name: "Apple Inc.",                       ret: 20.0, color: "#6366F1" },
  MSFT:  { name: "Microsoft Corp.",                  ret: 14.0, color: "#4F46E5" },
  NVDA:  { name: "NVIDIA Corp.",                     ret: 70.0, color: "#16A06A" },
  GOOGL: { name: "Alphabet Inc.",                    ret: 35.0, color: "#EF4444" },
  AMZN:  { name: "Amazon.com Inc.",                  ret: 30.0, color: "#F97316" },
  TSLA:  { name: "Tesla Inc.",                       ret: 40.0, color: "#E11D48" },
};

const SIM_INITIAL_SCENARIOS: SimScenario[] = [
  { name: "Current Plan", risk: "Balanced 70/30", geo: { na: 62, eu: 16, ap: 14, em: 8 }, stats: { vol: "13.1%", sharpe: "0.71", dd: "-18.2%", beta: "0.88" },
    holdings: [
      { ticker: "VOO", name: "Vanguard S&P 500 ETF", pct: 60, ret: 24.2, color: "#16A06A" },
      { ticker: "BND", name: "Vanguard Total Bond",  pct: 20, ret: 2.1,  color: "#334155" },
      { ticker: "VT",  name: "Vanguard Total World", pct: 20, ret: 18.9, color: "#6366F1" },
    ] },
  { name: "Aggressive Growth", risk: "High Growth 90/10", geo: { na: 78, eu: 9, ap: 9, em: 4 }, stats: { vol: "19.8%", sharpe: "0.68", dd: "-31.4%", beta: "1.18" },
    holdings: [
      { ticker: "QQQ", name: "Invesco Nasdaq-100 ETF", pct: 80, ret: 31.5, color: "#14B8A6" },
      { ticker: "VT",  name: "Vanguard Total World",   pct: 20, ret: 18.9, color: "#6366F1" },
    ] },
  { name: "Conservative Income", risk: "Capital Preservation", geo: { na: 74, eu: 14, ap: 8, em: 4 }, stats: { vol: "8.4%", sharpe: "0.79", dd: "-9.8%", beta: "0.61" },
    holdings: [
      { ticker: "BND",  name: "Vanguard Total Bond",  pct: 50, ret: 2.1,  color: "#334155" },
      { ticker: "VOO",  name: "Vanguard S&P 500 ETF", pct: 30, ret: 24.2, color: "#16A06A" },
      { ticker: "SCHD", name: "Schwab US Dividend",   pct: 20, ret: 9.8,  color: "#0EA5E9" },
    ] },
  { name: "Dividend Focus", risk: "Income Tilt", geo: { na: 58, eu: 20, ap: 14, em: 8 }, stats: { vol: "10.2%", sharpe: "0.83", dd: "-12.1%", beta: "0.74" },
    holdings: [
      { ticker: "SCHD", name: "Schwab US Dividend",      pct: 50, ret: 9.8,  color: "#0EA5E9" },
      { ticker: "VYM",  name: "Vanguard High Div Yield", pct: 30, ret: 8.4,  color: "#8B5CF6" },
      { ticker: "VXUS", name: "Vanguard Total Intl",     pct: 20, ret: 12.1, color: "#F59E0B" },
    ] },
];

// Dot-grid world map — ellipse "blobs" tagged by region, sampled on a 64×32 grid.
const SIM_GEO_MAP: { x: number; y: number; region: GeoRegion }[] = (() => {
  const E: [number, number, number, number, GeoRegion][] = [
    [13, 9, 6, 5, "na"], [7, 7, 2.6, 1.7, "na"], [16, 14.5, 2.4, 1.9, "na"],
    [19, 19, 2.4, 3, "em"], [21, 24, 1.9, 2.7, "em"],
    [33, 9, 3.3, 2.1, "eu"],
    [35, 17, 4, 5, "em"], [37, 21, 2.2, 2, "em"], [39, 13, 2, 1.6, "em"],
    [46, 6, 12, 2, "ap"], [48, 11, 7, 3.2, "ap"], [44, 14.5, 2, 2, "em"], [51, 16.5, 2.4, 1.5, "em"], [49.5, 12.5, 2.4, 1.8, "em"],
    [55, 23, 3, 2, "ap"],
  ];
  const dots: { x: number; y: number; region: GeoRegion }[] = [];
  for (let gx = 0; gx < 64; gx++) {
    for (let gy = 0; gy < 32; gy++) {
      let reg: GeoRegion | null = null;
      for (const e of E) { const dx = (gx - e[0]) / e[2], dy = (gy - e[1]) / e[3]; if (dx * dx + dy * dy <= 1) { reg = e[4]; break; } }
      if (reg) dots.push({ x: gx, y: gy, region: reg });
    }
  }
  return dots;
})();

function simDonut(holdings: { pct: number; color: string }[], r: number) {
  const tot = holdings.reduce((a, h) => a + (h.pct || 0), 0) || 1;
  const circ = 2 * Math.PI * r;
  let cum = 0;
  return holdings.map(h => {
    const frac = (h.pct || 0) / tot;
    const d = frac * circ;
    const seg = { c: h.color, dash: `${d.toFixed(2)} ${(circ - d).toFixed(2)}`, offset: (-cum).toFixed(2), barW: `${(frac * 100).toFixed(2)}%` };
    cum += d;
    return seg;
  });
}
function simWeightedRet(h: { pct: number; ret: number }[]) {
  const tot = h.reduce((a, x) => a + (x.pct || 0), 0) || 1;
  return h.reduce((a, x) => a + (x.pct || 0) * x.ret, 0) / tot;
}
function simFmtPct(n: number) { return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`; }
function simSeries(seed: number, target: number, n: number) {
  let v = 0, r = seed % 233280;
  const out = [0];
  for (let i = 1; i < n; i++) { r = (r * 9301 + 49297) % 233280; const rnd = r / 233280; v += 0.8 + (rnd - 0.4) * 3.4; out.push(v); }
  const last = out[out.length - 1] || 1;
  return out.map(x => +(x * (target / last)).toFixed(2));
}
function simPts(s: number[], w: number, h: number, mx: number) {
  return s.map((val, i) => { const x = (i / (s.length - 1)) * w; const y = h - (Math.max(val, -10) / mx) * (h - 16) - 8; return `${x.toFixed(1)},${y.toFixed(1)}`; }).join(" ");
}
function simArea(p: string, w: number, h: number) { return `M0,${h} L${p.split(" ").join(" L")} L${w},${h} Z`; }
function simEndpt(s: number[], w: number, h: number, mx: number) { const val = s[s.length - 1]; return { x: w, y: h - (Math.max(val, -10) / mx) * (h - 16) - 8 }; }
function simGeoColor(w: number) { if (w >= 40) return "#0E7A4E"; if (w >= 13) return "#36A877"; if (w >= 6) return "#82CDA6"; if (w >= 2) return "#B7E2CB"; return "#DCEFE4"; }

const SIM_GROWTH_RANGES = [
  { key: "1Y", years: 1, title: "1 Year", labels: ["Jul", "Sep", "Nov", "Jan", "Mar", "Jun"] },
  { key: "5Y", years: 5, title: "5 Years", labels: ["Y1", "Y2", "Y3", "Y4", "Y5", "Now"] },
  { key: "Max", years: 10, title: "10 Years", labels: ["Y1", "Y3", "Y5", "Y7", "Y9", "Now"] },
] as const;
function simCompound(ret1y: number, years: number) { return (Math.pow(1 + ret1y / 100, years) - 1) * 100; }

function InvestSimTab({ onBack }: { onBack: () => void }) {
  // Next Horizon: actions are ink; gains and losses keep their own colours.
  const GREEN = "var(--uf-ink)", GREEN_TEXT = "var(--uf-pos-ink)", RED = "var(--uf-neg-ink)";

  const [scenarios, setScenarios] = useState<SimScenario[]>(
    () => SIM_INITIAL_SCENARIOS.map(s => ({ ...s, geo: { ...s.geo }, stats: { ...s.stats }, holdings: s.holdings.map(h => ({ ...h })) }))
  );
  const [selected, setSelected] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<SimHolding[]>([]);
  const [newTicker, setNewTicker] = useState("");
  const [growthRange, setGrowthRange] = useState<"1Y" | "5Y" | "Max">("1Y");

  const base = scenarios[0];
  const sel = scenarios[selected] ?? base;
  const bench = "S&P 500";

  function openEdit(i: number) {
    setSelected(i); setEditingIdx(i); setDraft(scenarios[i].holdings.map(h => ({ ...h }))); setNewTicker(""); setModalOpen(true);
  }
  function closeModal() { setModalOpen(false); }
  function updatePct(k: number, val: number) {
    setDraft(d => d.map((h, i) => i === k ? { ...h, pct: Math.max(0, Math.min(100, Math.round(val || 0))) } : h));
  }
  function removeRow(k: number) { setDraft(d => d.filter((_, i) => i !== k)); }
  function addRow() {
    const t = ((newTicker || "").trim().toUpperCase() || "NEW").slice(0, 5);
    const known = SIM_TICKER_LIBRARY[t];
    const used = new Set(draft.map(h => h.color));
    let color = known?.color ?? SIM_TICKER_COLORS[draft.length % SIM_TICKER_COLORS.length];
    if (used.has(color)) color = SIM_TICKER_COLORS.find(c => !used.has(c)) ?? color;
    setDraft(d => d.concat([{ ticker: t, name: known?.name ?? "New holding", pct: 0, ret: known?.ret ?? 10.0, color }]));
    setNewTicker("");
  }
  function save() {
    if (editingIdx == null) return;
    const idx = editingIdx;
    setScenarios(prev => prev.map((s, i) => i === idx ? { ...s, holdings: draft.map(h => ({ ...h })) } : s));
    setModalOpen(false);
  }
  function newScenario() {
    const n = scenarios.length;
    const sc: SimScenario = {
      name: `New Scenario ${n}`, risk: "Custom mix", geo: { ...base.geo },
      stats: { vol: "—", sharpe: "—", dd: "—", beta: "—" }, holdings: base.holdings.map(h => ({ ...h })),
    };
    setScenarios(prev => prev.concat([sc]));
    setSelected(n); setEditingIdx(n); setDraft(sc.holdings.map(h => ({ ...h }))); setNewTicker(""); setModalOpen(true);
  }
  function removeScenario(i: number) {
    if (scenarios.length <= 1) return;
    const newLen = scenarios.length - 1;
    setScenarios(prev => prev.filter((_, idx) => idx !== i));
    setSelected(prevSel => {
      const s = i < prevSel ? prevSel - 1 : (i === prevSel ? Math.min(prevSel, newLen - 1) : prevSel);
      return Math.max(0, Math.min(s, newLen - 1));
    });
    if (editingIdx === i) { setModalOpen(false); setEditingIdx(null); }
  }

  const railTot = (s: SimScenario) => s.holdings.reduce((a, h) => a + (h.pct || 0), 0) || 1;

  const mapDots = SIM_GEO_MAP.map(d => ({ cx: d.x, cy: d.y, color: simGeoColor(sel.geo[d.region]) }));
  const mapLegend = ([
    { label: "North America", pct: sel.geo.na },
    { label: "Europe", pct: sel.geo.eu },
    { label: "Asia-Pacific", pct: sel.geo.ap },
    { label: "Emerging markets", pct: sel.geo.em },
  ]).map(r => ({ label: r.label, pct: `${r.pct}%`, c: simGeoColor(r.pct) }));

  const range = SIM_GROWTH_RANGES.find(r => r.key === growthRange) ?? SIM_GROWTH_RANGES[0];
  const baseRet = simCompound(simWeightedRet(base.holdings), range.years);
  const selRet = simCompound(simWeightedRet(sel.holdings), range.years);
  const benchRet = simCompound(24.2, range.years);
  const N = 40;
  const mx = Math.max(32, Math.max(Math.abs(baseRet), Math.abs(selRet), Math.abs(benchRet)) * 1.25);
  const GW = 840, GH = 196;
  const gBase = simPts(simSeries(11, baseRet, N), GW, GH, mx);
  const sSel = simSeries(selected * 7 + 5, selRet, N);
  const gSel = simPts(sSel, GW, GH, mx);
  const gSelArea = simArea(gSel, GW, GH);
  const gSp = simPts(simSeries(23, benchRet, N), GW, GH, mx);
  const gSelEnd = simEndpt(sSel, GW, GH, mx);

  const draftScn = editingIdx != null ? scenarios[editingIdx] : null;
  const draftName = draftScn ? draftScn.name : "";
  const draftTotal = draft.reduce((a, h) => a + (h.pct || 0), 0);
  const draftRet = draft.length ? simWeightedRet(draft) : 0;
  const draftDonut = simDonut(draft, 1);

  const uppercaseLabel: React.CSSProperties = { fontFamily: "Inter, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.9px", textTransform: "uppercase", color: "var(--uf-text-3)" };

  return (
    <>
      <style>{`
        .uf-scn-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 22px; }
        .uf-scn-grid { display: grid; grid-template-columns: 300px 1fr; gap: 20px; align-items: start; }
        .uf-scn-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .uf-scn-modal-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 900px) {
          .uf-scn-head { flex-direction: column; align-items: stretch; }
          .uf-scn-grid { grid-template-columns: 1fr; }
          .uf-scn-cols { grid-template-columns: 1fr; }
        }
      `}</style>

      <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--uf-text-3)", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, fontFamily: "inherit", marginBottom: 10 }}>
        ← Back to Calculator
      </button>

      <div className="uf-scn-head">
        <div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 27, fontWeight: 800, color: "var(--uf-text)", letterSpacing: "-0.5px" }}>Investment simulations</div>
          <div style={{ fontSize: 15, color: "var(--uf-text-2)", marginTop: 4 }}>Compare strategies side-by-side. Click a scenario to adjust its holdings.</div>
        </div>
        <button onClick={newScenario} style={{ flexShrink: 0, background: GREEN, color: "var(--uf-card)", border: "none", borderRadius: "var(--uf-r-pill)", padding: "12px 20px", fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 1px 2px rgba(22,160,106,0.3)" }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Scenario
        </button>
      </div>

      <div className="uf-scn-grid">
        {/* rail */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ ...uppercaseLabel, paddingLeft: 2 }}>Your scenarios</div>
          {scenarios.map((s, i) => {
            const ret = simWeightedRet(s.holdings);
            const tot = railTot(s);
            const isSel = i === selected;
            const border = isSel ? `2px solid ${GREEN}` : (i === 0 ? "1px solid var(--uf-border-2)" : "1px solid var(--uf-border)");
            const tag = i === 0 ? "YOUR PLAN" : (isSel ? "COMPARING" : "");
            return (
              <div key={i} onClick={() => setSelected(i)} style={{ background: "var(--uf-card)", borderRadius: 12, padding: 16, cursor: "pointer", transition: "all .15s", border, boxShadow: isSel ? "0 4px 14px rgba(22,160,106,0.14)" : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "var(--uf-text)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    {tag && <div style={{ fontFamily: "Inter, sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.5px", color: GREEN_TEXT, background: "var(--uf-mint)", padding: "3px 8px", borderRadius: 9999 }}>{tag}</div>}
                    {scenarios.length > 1 && (
                      <button onClick={e => { e.stopPropagation(); removeScenario(i); }} title="Remove scenario" aria-label={`Remove ${s.name}`} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--uf-text-3)", fontSize: 16, lineHeight: 1, padding: 0, width: 16, textAlign: "center" }}>×</button>
                    )}
                  </div>
                </div>
                <div style={{ fontSize: 12, color: "var(--uf-text-3)", marginTop: 2 }}>{s.risk}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 12 }}>
                  <div style={{ fontSize: 21, fontWeight: 800, color: ret >= 0 ? GREEN_TEXT : RED, letterSpacing: "-0.4px" }}>{simFmtPct(ret)}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--uf-text-3)" }}>1Y return</div>
                </div>
                <div style={{ display: "flex", height: 7, borderRadius: 9999, overflow: "hidden", marginTop: 12, gap: 2 }}>
                  {s.holdings.map((h, j) => <div key={j} style={{ width: `${(h.pct || 0) / tot * 100}%`, background: h.color }} />)}
                </div>
                <button onClick={e => { e.stopPropagation(); openEdit(i); }} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 11, fontWeight: 700, color: GREEN, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", width: "fit-content" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth="2.2"><path d="M4 14l6-6 1.5 1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 6h4v4" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 6l-6 6" strokeLinecap="round" /></svg>
                  Edit holdings
                </button>
              </div>
            );
          })}
        </div>

        {/* comparison panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <div className="uf-scn-cols">
            {[{ s: base, who: "YOUR PLAN", whoColor: "var(--uf-text-3)", idx: 0 }, { s: sel, who: selected === 0 ? "YOUR PLAN" : "COMPARING", whoColor: GREEN, idx: selected }].map((col, ci) => {
              const ret = simWeightedRet(col.s.holdings);
              const tot = railTot(col.s);
              const donut = simDonut(col.s.holdings, 44);
              const stats = [{ l: "1Y Return", v: simFmtPct(ret) }, { l: "Volatility", v: col.s.stats.vol }, { l: "Sharpe", v: col.s.stats.sharpe }, { l: "Max DD", v: col.s.stats.dd }];
              return (
                <div key={ci} style={{ background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", padding: "20px 22px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ ...uppercaseLabel, color: col.whoColor }}>{col.who}</div>
                    <div onClick={() => openEdit(col.idx)} style={{ fontSize: 11, fontWeight: 700, color: GREEN, cursor: "pointer" }}>Edit</div>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "var(--uf-text)", marginTop: 4 }}>{col.s.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 14 }}>
                    <svg width="118" height="118" viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
                      <g transform="rotate(-90 60 60)">
                        {donut.map((seg, k) => <circle key={k} cx="60" cy="60" r="44" fill="none" stroke={seg.c} strokeWidth="18" strokeDasharray={seg.dash} strokeDashoffset={seg.offset} />)}
                      </g>
                      <text x="60" y="57" textAnchor="middle" style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 800, fill: "var(--uf-text)" }}>1Y</text>
                      <text x="60" y="70" textAnchor="middle" style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 800, fill: ret >= 0 ? GREEN_TEXT : RED }}>{simFmtPct(ret)}</text>
                    </svg>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                      {col.s.holdings.map((h, k) => (
                        <div key={k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 9, height: 9, borderRadius: 3, background: h.color, flexShrink: 0 }} />
                          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--uf-text)", flex: 1 }}>{h.ticker}</div>
                          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: "var(--uf-text-2)" }}>{`${((h.pct || 0) / tot * 100).toFixed(0)}%`}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "var(--uf-border)", border: "1px solid var(--uf-border)", borderRadius: 9, overflow: "hidden", marginTop: 16 }}>
                    {stats.map((st, k) => (
                      <div key={k} style={{ background: "var(--uf-card)", padding: "11px 14px" }}>
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 10, fontWeight: 600, color: "var(--uf-text-3)", marginBottom: 3 }}>{st.l}</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: "var(--uf-text)" }}>{st.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* world map */}
          <div style={{ background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, gap: 16, flexWrap: "wrap" }}>
              <div>
                <div style={uppercaseLabel}>Geographic diversification</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "var(--uf-text)", marginTop: 3 }}>Where {sel.name} is invested</div>
              </div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {mapLegend.map((r, k) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 11, height: 11, borderRadius: 3, background: r.c }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--uf-text)" }}>{r.label}</span>
                    <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 800, color: "var(--uf-text)" }}>{r.pct}</span>
                  </div>
                ))}
              </div>
            </div>
            <svg viewBox="0 0 64 32" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "auto", display: "block" }}>
              {mapDots.map((d, k) => <circle key={k} cx={d.cx} cy={d.cy} r="0.36" fill={d.color} />)}
            </svg>
          </div>

          {/* growth */}
          <div style={{ background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
              <div style={uppercaseLabel}>Modeled Growth · {range.title}</div>
              <div style={{ display: "flex", gap: 4, background: "var(--uf-surface-2)", borderRadius: 9999, padding: 3 }}>
                {SIM_GROWTH_RANGES.map(r => (
                  <div key={r.key} onClick={() => setGrowthRange(r.key)} style={{ padding: "5px 14px", borderRadius: 9999, background: growthRange === r.key ? GREEN : "transparent", color: growthRange === r.key ? "var(--uf-card)" : "var(--uf-text-2)", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{r.key}</div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 18, marginBottom: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}><div style={{ width: 18, height: 3, borderRadius: 2, background: "var(--uf-ink-2)" }} /><span style={{ fontSize: 12, fontWeight: 700, color: "var(--uf-text-2)" }}>Your plan</span><span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: "var(--uf-text-2)" }}>{simFmtPct(baseRet)}</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}><div style={{ width: 18, height: 3, borderRadius: 2, background: GREEN }} /><span style={{ fontSize: 12, fontWeight: 700, color: GREEN_TEXT }}>{sel.name}</span><span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: GREEN_TEXT }}>{simFmtPct(selRet)}</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}><div style={{ width: 18, height: 3, borderRadius: 2, background: "var(--uf-border-2)" }} /><span style={{ fontSize: 12, fontWeight: 700, color: "var(--uf-text-3)" }}>{bench}</span><span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: "var(--uf-text-3)" }}>{simFmtPct(benchRet)}</span></div>
            </div>
            <svg width="100%" viewBox={`0 0 ${GW} ${GH}`} preserveAspectRatio="none" style={{ display: "block", height: 196 }}>
              <line x1="0" y1="52" x2={GW} y2="52" stroke="var(--uf-border)" />
              <line x1="0" y1="100" x2={GW} y2="100" stroke="var(--uf-border)" />
              <line x1="0" y1="148" x2={GW} y2="148" stroke="var(--uf-border)" />
              <path d={gSelArea} fill="rgba(22,160,106,0.07)" />
              <polyline points={gSp} fill="none" stroke="var(--uf-border-2)" strokeWidth="2" strokeDasharray="5 4" />
              <polyline points={gBase} fill="none" stroke="var(--uf-ink-2)" strokeWidth="2" />
              <polyline points={gSel} fill="none" stroke={GREEN} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={gSelEnd.x} cy={gSelEnd.y} r="4" fill={GREEN} />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              {range.labels.map((l, k) => <span key={k} style={{ fontSize: 11, color: "var(--uf-text-3)" }}>{l}</span>)}
            </div>
          </div>
        </div>
      </div>

      {/* edit modal */}
      {modalOpen && (
        <div onClick={closeModal} style={{ position: "fixed", inset: 0, background: "rgba(15,23,20,0.45)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 32 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "var(--uf-card)", borderRadius: 16, width: 580, maxWidth: "100%", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.28)" }}>
            <div style={{ position: "sticky", top: 0, background: "var(--uf-card)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "24px 26px 16px", borderBottom: "1px solid var(--uf-border)" }}>
              <div>
                <div style={uppercaseLabel}>Edit holdings</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-text)", marginTop: 3 }}>{draftName}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={uppercaseLabel}>Projected 1Y</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: GREEN_TEXT, letterSpacing: "-0.4px" }}>{simFmtPct(draftRet)}</div>
              </div>
            </div>
            <div style={{ padding: "18px 26px 6px" }}>
              <div className="uf-scn-modal-2" style={{ marginBottom: 18 }}>
                <div>
                  <div style={{ ...uppercaseLabel, letterSpacing: "0.7px", marginBottom: 6 }}>Starting amount</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--uf-surface-2)", border: "1px solid var(--uf-border)", borderRadius: 9, padding: "11px 14px" }}>
                    <span style={{ color: "var(--uf-text-3)", fontWeight: 700 }}>$</span><span style={{ fontSize: 15, fontWeight: 700, color: "var(--uf-text)" }}>10,000</span>
                  </div>
                </div>
                <div>
                  <div style={{ ...uppercaseLabel, letterSpacing: "0.7px", marginBottom: 6 }}>Monthly contribution</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--uf-surface-2)", border: "1px solid var(--uf-border)", borderRadius: 9, padding: "11px 14px" }}>
                    <span style={{ color: "var(--uf-text-3)", fontWeight: 700 }}>$</span><span style={{ fontSize: 15, fontWeight: 700, color: "var(--uf-text)" }}>500</span><span style={{ marginLeft: "auto", fontSize: 12, color: "var(--uf-text-3)", fontWeight: 600 }}>/mo</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={uppercaseLabel}>Holdings</div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 800, color: draftTotal === 100 ? GREEN_TEXT : "var(--uf-warn-ink)" }}>Total {draftTotal}%</div>
              </div>
              <div style={{ height: 7, borderRadius: 9999, background: "var(--uf-surface-2)", overflow: "hidden", display: "flex", marginBottom: 6 }}>
                {draftDonut.map((g, k) => <div key={k} style={{ width: g.barW, background: g.c }} />)}
              </div>

              {draft.map((h, k) => (
                <div key={k} style={{ padding: "13px 0", borderBottom: "1px solid var(--uf-border)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ background: h.color, color: "#fff", fontFamily: "Inter, sans-serif", fontSize: 10, fontWeight: 800, padding: "4px 7px", borderRadius: 5, letterSpacing: "0.3px", minWidth: 42, textAlign: "center" }}>{h.ticker}</span>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: "var(--uf-text)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.name}</span>
                    <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: h.ret >= 0 ? GREEN_TEXT : RED }}>{simFmtPct(h.ret)}</span>
                    <div onClick={() => removeRow(k)} style={{ cursor: "pointer", color: "var(--uf-text-3)", fontSize: 18, lineHeight: 1, width: 18, textAlign: "center" }}>×</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
                    <input type="range" min={0} max={100} value={h.pct} onChange={e => updatePct(k, Number(e.target.value))} style={{ flex: 1, accentColor: GREEN, height: 4, cursor: "pointer" }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <input type="number" min={0} max={100} value={h.pct} onChange={e => updatePct(k, Number(e.target.value))} style={{ width: 56, border: "1px solid var(--uf-border)", borderRadius: 8, padding: "7px 9px", fontSize: 14, fontWeight: 700, color: "var(--uf-text)", textAlign: "right", outline: "none", background: "var(--uf-card)" }} />
                      <span style={{ fontSize: 13, color: "var(--uf-text-3)", fontWeight: 600 }}>%</span>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <input type="text" list="sim-ticker-list" value={newTicker} onChange={e => setNewTicker(e.target.value)} onKeyDown={e => { if (e.key === "Enter") addRow(); }} placeholder="Add ticker (e.g. VTI)…" autoComplete="off" style={{ flex: 1, border: "1px solid var(--uf-border)", borderRadius: 9, padding: "11px 14px", fontSize: 14, color: "var(--uf-text)", outline: "none", background: "var(--uf-card)" }} />
                <datalist id="sim-ticker-list">
                  {Object.entries(SIM_TICKER_LIBRARY).map(([t, info]) => <option key={t} value={t}>{info.name}</option>)}
                </datalist>
                <button onClick={addRow} style={{ background: GREEN, color: "var(--uf-card)", border: "none", borderRadius: "var(--uf-r-pill)", width: 46, fontSize: 22, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
              </div>
              <div style={{ fontSize: 11.5, color: "var(--uf-text-3)", marginTop: 12, fontStyle: "italic" }}>Returns model 1-year historical CAGR. Past performance doesn&apos;t guarantee future results.</div>
            </div>
            <div style={{ position: "sticky", bottom: 0, background: "var(--uf-card)", display: "flex", justifyContent: "flex-end", gap: 10, padding: "16px 26px", borderTop: "1px solid var(--uf-border)" }}>
              <button onClick={closeModal} style={{ background: "var(--uf-card)", color: "var(--uf-text-2)", border: "1px solid var(--uf-border)", borderRadius: 9, padding: "11px 20px", fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Cancel</button>
              <button onClick={save} style={{ background: GREEN, color: "var(--uf-card)", border: "none", borderRadius: "var(--uf-r-pill)", padding: "11px 22px", fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Save changes</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Tax Profile Card ─────────────────────────────────────────────────────────
function TaxProfileCard({
  cityName, income, monthlyExpenses, withdrawalRate,
  taxEnabled, setTaxEnabled,
  retirementTaxRate, setRetirementTaxRate,
  rothPct, setRothPct,
  displayCurrency, displayRates,
}: {
  cityName: string; income: number; monthlyExpenses: number; withdrawalRate: number;
  taxEnabled: boolean; setTaxEnabled: (v: boolean) => void;
  retirementTaxRate: number; setRetirementTaxRate: (v: number) => void;
  rothPct: number; setRothPct: (v: number) => void;
  displayCurrency: string; displayRates: Record<string, number>;
}) {
  const fmtMoney = (n: number, compact = false) => fmt(n, displayCurrency, displayRates, compact);

  const city = CITIES.find(c => c.name === cityName);
  const taxInfo = city ? STATE_TAX[city.state] : null;
  const isUS = city?.flag === "🇺🇸";
  const stateRate = taxInfo?.rate ?? 0;
  const ficaRate = isUS ? 0.0765 : 0;
  const suggestedRetirementRate = taxInfo
    ? (isUS ? Math.max(0.05, Math.min(stateRate + 0.12, 0.35)) : Math.max(0.05, Math.min(stateRate * 0.75, 0.40)))
    : 0.15;
  const jurisdictionLabel = taxInfo
    ? taxInfo.label.split("—")[0].trim()
    : cityName ? "Set in Profile" : "No location set";

  function handleToggle() {
    const next = !taxEnabled;
    setTaxEnabled(next);
    if (next && retirementTaxRate === 0.15) {
      setRetirementTaxRate(suggestedRetirementRate);
    }
  }

  const baseFireTarget = monthlyExpenses > 0 && withdrawalRate > 0
    ? monthlyExpenses * 12 / withdrawalRate
    : 0;
  const taxGrossup = taxEnabled && retirementTaxRate > 0
    ? ((1 - rothPct / 100) / (1 - Math.min(retirementTaxRate, 0.6)) + rothPct / 100)
    : 1;
  const adjFireTarget = baseFireTarget * taxGrossup;
  const delta = adjFireTarget - baseFireTarget;

  return (
    <div className="uf-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--uf-text-2)", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "Inter, sans-serif" }}>
            Tax Profile
          </div>
          <div style={{ fontSize: 14, color: "var(--uf-text-2)", marginTop: 2, fontFamily: "Inter, sans-serif" }}>
            {city?.flag ? <Flag emoji={city.flag} size={11} /> : "🌍"} {jurisdictionLabel}
          </div>
        </div>
        <button
          onClick={handleToggle}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}
        >
          <span style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>
            Include taxes
          </span>
          <div style={{
            width: 40, height: 22, borderRadius: 11,
            background: taxEnabled ? "#151719" : "var(--uf-border)",
            position: "relative", transition: "background 0.2s",
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: 9, background: "#fff",
              position: "absolute", top: 2, left: taxEnabled ? 20 : 2,
              transition: "left 0.2s",
            }} />
          </div>
        </button>
      </div>

      {/* Off state */}
      {!taxEnabled && (
        <div style={{ fontSize: 13, color: "var(--uf-text-2)", lineHeight: 1.6, fontFamily: "Inter, sans-serif" }}>
          {taxInfo
            ? `${taxInfo.label} detected. Turn on to include taxes.`
            : "Set your city in Plan to include taxes."}
        </div>
      )}

      {/* Enabled state */}
      {taxEnabled && (
        <>
          {/* Key facts grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { label: "State / local income tax", value: `${(stateRate * 100).toFixed(1)}%` },
              { label: isUS ? "Payroll (FICA) → 0% at FIRE" : "Payroll tax → check locally", value: ficaRate > 0 ? `${(ficaRate * 100).toFixed(1)}%` : "N/A" },
              { label: isUS ? "Federal income tax" : "Income tax", value: isUS ? "10–37% (brackets)" : "Varies by bracket" },
              { label: isUS ? "Long-term capital gains" : "Capital gains", value: isUS ? "0–20% (LTCG)" : "Verify locally" },
            ].map(row => (
              <div key={row.label} style={{ background: "var(--uf-surface)", border: "1px solid var(--uf-border)", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 10, color: "var(--uf-text-2)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", fontFamily: "Inter, sans-serif" }}>
                  {row.label}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--uf-text)", marginTop: 4, fontFamily: "Inter, sans-serif" }}>
                  {row.value}
                </div>
              </div>
            ))}
          </div>

          {/* Editable rates */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--uf-text)", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>
                Retirement effective rate
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="number" min={0} max={60} step={1}
                  value={Math.round(retirementTaxRate * 100)}
                  onChange={e => setRetirementTaxRate(Math.min(0.6, Math.max(0, Number(e.target.value) / 100)))}
                  style={{
                    width: 64, padding: "8px 10px", borderRadius: 8,
                    border: "1px solid var(--uf-border)", background: "var(--uf-surface)",
                    color: "var(--uf-text)", fontSize: 15, fontWeight: 700, fontFamily: "Inter, sans-serif",
                  }}
                />
                <span style={{ color: "var(--uf-text)", fontWeight: 700 }}>%</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", marginTop: 4, fontFamily: "Inter, sans-serif" }}>
                On withdrawals in retirement (no payroll taxes)
              </div>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--uf-text)", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>
                Roth / tax-free %
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="number" min={0} max={100} step={5}
                  value={Math.round(rothPct)}
                  onChange={e => setRothPct(Math.min(100, Math.max(0, Number(e.target.value))))}
                  style={{
                    width: 64, padding: "8px 10px", borderRadius: 8,
                    border: "1px solid var(--uf-border)", background: "var(--uf-surface)",
                    color: "var(--uf-text)", fontSize: 15, fontWeight: 700, fontFamily: "Inter, sans-serif",
                  }}
                />
                <span style={{ color: "var(--uf-text)", fontWeight: 700 }}>%</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--uf-text-2)", marginTop: 4, fontFamily: "Inter, sans-serif" }}>
                Roth IRA, Roth 401k, ISA, tax-free accounts
              </div>
            </div>
          </div>

          {/* Impact summary */}
          {baseFireTarget > 0 && (
            <div style={{
              background: "rgba(5,150,105,0.07)", border: "1px solid rgba(5,150,105,0.18)",
              borderRadius: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6,
            }}>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#17684B", fontFamily: "Inter, sans-serif" }}>
                FIRE Number Impact
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>Without tax adjustment</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--uf-text)", fontFamily: "Inter, sans-serif" }}>{fmtMoney(baseFireTarget, true)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ fontSize: 13, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>Tax-adjusted FIRE number</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#17684B", fontFamily: "Inter, sans-serif" }}>{fmtMoney(adjFireTarget, true)}</span>
              </div>
              {delta > 500 && (
                <div style={{ fontSize: 12, color: "var(--uf-text-2)", fontFamily: "Inter, sans-serif" }}>
                  +{fmtMoney(delta, true)} extra needed to cover taxes on retirement withdrawals
                </div>
              )}
              {ficaRate > 0 && income > 0 && (
                <div style={{ fontSize: 12, color: "#17684B", marginTop: 2, fontFamily: "Inter, sans-serif" }}>
                  Payroll taxes (FICA) drop at FIRE → saves ~{fmtMoney(income * ficaRate, true)}/yr
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── FIRE Calculator Menu Tab ────────────────────────────────────────────────
/**
 * The freedom date on Plan, above the assumptions that move it. Without it,
 * changing growth, city or lifestyle here visibly did nothing: the date only
 * showed on Home. Same numbers as Home (freedomProjection).
 */
/**
 * The shape of the way to freedom, in the sky: today's savings rising to the FIRE
 * number on the date shown. Drawn for the eye only (a growth-shaped line between
 * the two real figures), so it carries no values of its own.
 */
function FreedomPath({ share, years, growthPct }: { share: number; years: number; growthPct: number }) {
  const W = 320, H = 120, L = 14, R = 16, T = 16, B = 30;
  const k = Math.max(0.01, growthPct / 100) * 2.2;
  const n = 40;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const rise = (Math.exp(k * Math.min(years, 40) * t) - 1) / (Math.exp(k * Math.min(years, 40)) - 1);
    const v = share + (1 - share) * rise;
    return [L + t * (W - L - R), T + (1 - v) * (H - T - B)] as const;
  });
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[n][0]} ${H - B} L${pts[0][0]} ${H - B} Z`;
  const [x0, y0] = pts[0], [x1, y1] = pts[n];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The path from your savings today to your freedom date" style={{ display: "block", width: "100%", maxWidth: 520, margin: "6px auto 14px" }}>
      <defs>
        <linearGradient id="uf-fp-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--uf-sky-ink)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--uf-sky-ink)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#uf-fp-fill)" />
      <path d={line} fill="none" stroke="var(--uf-sky-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x0} cy={y0} r="5" fill="var(--uf-sky-ink)" />
      <circle cx={x1} cy={y1} r="6.5" fill="var(--uf-sky-ink)" />
      <text x={x0} y={H - 8} fontSize="12" fontWeight="600" fill="var(--uf-sky-ink)" opacity=".75">Now</text>
      <text x={x1 - 13} y={y1 + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="var(--uf-sky-ink)" opacity=".75">Free</text>
    </svg>
  );
}

function PlanFreedomDate({ date, fireAge, years, growthPct, deltaYears, invested = 0, target = 0, fmtCompact }: {
  date: Date | null; fireAge: number; years: number | null; growthPct: number; deltaYears: number | null;
  /** Short money in the person's currency ("€43k"); a euro plan read "$43k" before (walkthrough 3 Nov 2026). */
  fmtCompact?: (usd: number) => string;
  /** For the bar to the FIRE number; optional so the summary renders without it. */
  invested?: number; target?: number;
}) {
  const label = date ? date.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : null;
  const age = date && fireAge > 0 && years !== null ? freedomAgeAt(fireAge, years) : null;
  const share = target > 0 ? Math.min(1, Math.max(0, invested / target)) : null;
  const mono = { fontFamily: "var(--uf-font-mono)", fontVariantNumeric: "tabular-nums" } as const;
  const compact = fmtCompact ?? ((n: number) => n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${Math.round(n / 1000)}k`);
  // The calm headline (D-42): self-contained, because a test renders it alone.
  return (
    <PageSky tone="freedom" overlap={false} label="Your freedom date" center={age !== null}
      eyebrow={label ? (age !== null ? "You could stop working at" : "Your freedom date") : "Your freedom date"}
      big={label ? (age !== null ? age : label) : "Not yet"}
      sub={label ? (
        <span aria-live="polite">
          {age !== null ? <>{label} · </> : null}at {growthPct.toFixed(1)}% growth a year after inflation.
          {deltaYears !== null && Math.abs(deltaYears) >= 0.05 && (
            <> That&apos;s <b>{Math.abs(deltaYears).toFixed(1)} years {deltaYears > 0 ? "later" : "earlier"}</b> than at the {(REAL_RETURN * 100).toFixed(1)}% default.</>
          )}
        </span>
      ) : "Not reached yet. Save more or spend less to bring it in."}>
      {share !== null && years !== null && years > 0.05 && (
        <FreedomPath share={share} years={years} growthPct={growthPct} />
      )}
      {share !== null && (
        <div style={{ display: "grid", gap: 8, maxWidth: 520, margin: "0 auto" }}>
          <div role="progressbar" aria-label="Progress to your FIRE number" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}
            style={{ position: "relative", height: 10, borderRadius: 5, background: "color-mix(in srgb, var(--uf-sky-ink) 14%, transparent)", overflow: "hidden" }}>
            <i style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${share * 100}%`, background: "linear-gradient(90deg, color-mix(in srgb, var(--uf-sky-line) 35%, transparent), var(--uf-sky-line))", borderRadius: 5 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, opacity: 0.85 }}>
            <span><b style={mono}>{compact(invested)}</b> of <span style={mono}>{compact(target)}</span> FIRE number</span>
            <b style={mono}>{Math.round(share * 100)}%</b>
          </div>
        </div>
      )}
    </PageSky>
  );
}

function FireCalcMenuTab({
  fireAge,
  onOpenInvestSim,
}: {
  fireAge: number;
  onOpenInvestSim: () => void;
}) {
  // Rows like every other Plan list (D-57), in place of three cards with
  // gradient buttons. Neutral dots: these are links, not money.
  const go = (href: string) => { window.location.href = href; };
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700 }}>More tools</div>
      <MoneyList>
        <MoneyRow dot="var(--uf-ink-3)" icon="📈" name="Investing simulator" meta="Model monthly investing with your own mix and inflation" value="Open ›" onClick={onOpenInvestSim} />
        {/* FIRE type lives in Profile (CLAUDE.md); listing it here too showed it twice. */}
        <MoneyRow dot="var(--uf-ink-3)" icon="🧮" name="All calculators" meta="Coast FIRE, the 4% rule, net worth by age and more" value="Browse ›" onClick={() => go("/calculators")} />
      </MoneyList>
    </div>
  );
}

// ─── Trends Tab (kept for reference, not wired to sidebar) ───────────────────

// ─── Learning Hub Tab ────────────────────────────────────────────────────────
// ─── Sidebar items ────────────────────────────────────────────────────────────
const SIDEBAR_ITEMS: { key: TabKey; label: string; mobileLabel?: string; svg: string; activeTabs?: TabKey[] }[] = [
  {
    key: "overview",
    label: "Home",
    svg: ICON_PATHS.home,
  },
  {
    key: "cashflow",
    label: "Money",
    activeTabs: ["cashflow", "income", "reports", "assets", "liabilities", "offers"],
    svg: ICON_PATHS.money,
  },
  {
    key: "fire-calculator",
    label: "Plan",
    activeTabs: ["fire-calculator", "expat-fire", "goals", "contributions", "account-setup", "citizenship", "learning-hub"],
    svg: ICON_PATHS.plan,
  },
  { key: "profile", label: "Profile", svg: '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>' },
];

// Section switches for the two multi-tab groups. Grouped on one axis: Money holds
// what already happened (facts you record), Plan holds what might happen
// (hypotheses you test). Home synthesises both and owns no inputs of its own.
// See docs/design/app-structure.md — adding a tab means adding it here, nowhere else.
const MONEY_SECTIONS: { label: string; tab: TabKey }[] = [
  { label: "Cashflow",  tab: "cashflow"    },
  { label: "Income",    tab: "income"      },
  { label: "Net Worth", tab: "assets"      },
  { label: "Debts",     tab: "liabilities" },
  { label: "Insights",  tab: "reports"     },
  // Where to keep your money: partner savings, bank and brokerage accounts.
  { label: "Accounts & tools",    tab: "offers"      },
];

// Plan's destinations. Two of them are sub-tab states of fire-calculator rather
// than tabs of their own, hence the optional subTab. Feeds the sidebar sub-nav
// and the mobile section switch — one array, per rule 6.
type PlanSection = { label: string; tab: TabKey; subTab?: "menu" | "invest-sim" | "compare" };
const PLAN_SECTIONS: PlanSection[] = [
  { label: "Freedom Date", tab: "fire-calculator", subTab: "menu"       },
  // What if: life changes tried on top of your plan (D-69), with Scenarios (investment
  // mixes) one switch away inside it, so Plan lists one place to try a different future
  // rather than two (choice overload, Oct 2026). The phone does the same.
  { label: "What if",      tab: "fire-calculator", subTab: "compare"    },
  { label: "Goals",        tab: "goals"        },
  { label: "Contributions", tab: "contributions" },
  { label: "Explore",      tab: "expat-fire"   },
  { label: "Learn",        tab: "learning-hub" },
];

type CashflowSubTab = "cashflow" | "expected" | "budgets";

// Single source of truth for the Cashflow sub-nav — the sidebar sub-sub-nav and
// the horizontal switcher both render from this. They used to be two hand-kept
// arrays, which is how Categories and Recurring ended up rendered but unreachable.
// Mini line icons for the sidebar's second level, by page label (D-55).
// Quiet ink-3 strokes; only the selected page's icon takes the green.
const SUB_ICONS: Record<string, string> = {
  Transactions: "M4 7h13l-3-3M20 17H7l3 3",
  Calendar: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",
  Compare: "M8 4v16M16 4v16M3 8h5M16 16h5M3 16h5M16 8h5",
  "What if": "M8 4v16M16 4v16M3 8h5M16 16h5M3 16h5M16 8h5",
  Categories: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  Budget: "M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z",
  Income: "M3 7h18v12H3zM8 7V5h8v2M3 12h18",
  "Net Worth": "M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z",
  Debts: "M3 6h18v12H3zM3 10h18M7 15h3",
  Insights: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  "Freedom Date": "M3 18h18M6 18a6 6 0 0 1 12 0M12 4v3M4.9 8.9l2.1 2.1M19.1 8.9 17 11",
  Scenarios: "M6 3v6a6 6 0 0 0 6 6h6M6 9v12M18 15l-3-3M18 15l-3 3",
  Goals: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  Contributions: "M12 3v12M7 10l5 5 5-5M4 21h16",
  "Explore": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  Citizenship: "M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 17h6",
  Learn: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8",
  // Wallet: where your money is kept (renamed from Offers in #354; the old key left it iconless).
  "Accounts & tools": "M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01",
};
/** Scenarios sits inside What if, so the section list lights What if for it. */
const whatIfOf = (sub: "menu" | "invest-sim" | "compare") => (sub === "invest-sim" ? "compare" : sub);

function SubIcon({ label }: { label: string }) {
  const d = SUB_ICONS[label];
  return d ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="uf-sidebar-sub-icon"><path d={d} /></svg>
    // A page with no icon yet keeps the same left edge instead of falling back to a dot.
    : <span aria-hidden className="uf-sidebar-sub-icon" style={{ display: "inline-block", width: 15, height: 15 }} />;
}

const CASHFLOW_SUB_TABS: { key: CashflowSubTab; label: string }[] = [
  { key: "cashflow",   label: "Transactions" },
  // Recurring and Expected were one story told twice — what is coming and
  // when, once by guessing and once by being told. They are now one tab, and
  // detection feeds it as suggestions rather than as a second list.
  // Upcoming became Calendar (D-61): the same list, plus the month with cash
  // day by day and the invest day on it, which Contributions used to show.
  { key: "expected",   label: "Calendar"     },
  // Categories folded into Budget (D-134): the same list twice, as the phone already had it.
  { key: "budgets",    label: "Budget"       },
];

type MobilePrimaryKey = "home" | "cashflow" | "plan" | "profile";

const MOBILE_PRIMARY_ITEMS: { key: MobilePrimaryKey; label: string; svg: string }[] = [
  {
    key: "home",
    label: "Home",
    svg: ICON_PATHS.home,
  },
  {
    key: "cashflow",
    label: "Money",
    svg: ICON_PATHS.money,
  },
  {
    key: "plan",
    label: "Plan",
    svg: ICON_PATHS.plan,
  },
  {
    key: "profile",
    label: "Profile",
    svg: ICON_PATHS.profile,
  },
];

// ─── Root ────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [tab, setTab] = useState<TabKey>("overview");
  // Keeps a used bank connected (lib/bank-cleanup drops idle free ones).
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => { if (session) stampActive(supabase as never, session.user.id); });
  }, []);
  const [cashflowSubTab, setCashflowSubTab] = useState<CashflowSubTab>("cashflow");
  const [paydaySetupOpen, setPaydaySetupOpen] = useState(false);
  const [bankSetupRequested, setBankSetupRequested] = useState(false);
  useEffect(() => { if (tab !== "assets") setBankSetupRequested(false); }, [tab]);
  useEffect(() => { if (tab !== "cashflow" || cashflowSubTab !== "expected") setPaydaySetupOpen(false); }, [tab, cashflowSubTab]);
  const [budgetKey, setBudgetKey] = useState(0);
  const [categoriesStart, setCategoriesStart] = useState<"categories" | "needs" | null>(null);
  // Home's Needs & wants link opens the editor once; Budget opens normally after that.
  useEffect(() => { if (cashflowSubTab !== "budgets") setCategoriesStart(null); }, [cashflowSubTab]);
  const [fireCalcSubTab, setFireCalcSubTab] = useState<"menu" | "invest-sim" | "compare">("menu");
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  // Set when a creator referred this account: its trial is 60 days, not 30 (D-27).
  const [referredTrial, setReferredTrial] = useState(false);
  const [upgradeSource, setUpgradeSource] = useState("dashboard_upgrade_modal");
  const [upgradedBanner, setUpgradedBanner] = useState(false);
  const wasUpgradedRef = useRef(false);
  // hadSubscription, not just plan: someone who subscribed once and cancelled
  // cannot have another trial, and the upgrade modal has to know that before it
  // offers one. Same source of truth the checkout route uses.
  const [subscription, setSubscription] = useState<{ plan: "free" | "pro"; hadSubscription: boolean; billing?: ProBilling } | null>(null);
  // As stored: each balance in its account's own currency. Everything below
  // reads `plaidAccounts`, the converted list defined after `rates`.
  const [rawPlaidAccounts, setPlaidAccounts] = useState<PlaidAccount[]>([]);
  const [plaidHoldings, setPlaidHoldings] = useState<PlaidHolding[]>([]);
  const [plaidSecurities, setPlaidSecurities] = useState<Record<string, PlaidSecurity>>({});
  const [holdingsNeedsReconnect, setHoldingsNeedsReconnect] = useState<string[]>([]);
  const [holdingsLoading, setHoldingsLoading] = useState(false);

  // Read initial tab from URL query string (e.g. ?tab=cashflow)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tab") as TabKey | null;
    const valid: TabKey[] = [
      "overview", "cashflow", "income", "assets", "liabilities",
      "fire-calculator", "expat-fire", "goals", "contributions", "citizenship", "reports", "offers", "account-setup", "learning-hub", "profile",
    ];
    if (t && valid.includes(t)) setTab(t);
    if (params.get("upgraded") === "true") {
      const sessionId = params.get("session_id");
      wasUpgradedRef.current = true;
      setUpgradedBanner(true);
      const url = new URL(window.location.href);
      url.searchParams.delete("upgraded");
      url.searchParams.delete("session_id");
      window.history.replaceState(null, "", url.toString());

      if (sessionId) {
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (!session) return;
          fetch("/api/stripe/sync-subscription", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ session_id: sessionId }),
          }).catch(() => { /* best-effort */ });
        });
      }
    }
  }, []);

  // Keep URL in sync so bookmarks / back-button work
  useEffect(() => {
    const url = new URL(window.location.href);
    if (tab === "overview") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tab);
    }
    window.history.replaceState(null, "", url.toString());
  }, [tab]);

  // Refresh Plaid account balances whenever the user navigates to assets/liabilities (60s TTL)
  useEffect(() => {
    if (tab === "assets" || tab === "liabilities") {
      const now = Date.now();
      if (now - plaidFetchedAt.current > 60_000) {
        plaidFetchedAt.current = now;
        refreshPlaidAccounts();
      }
    }
    if (tab === "assets") {
      refreshPlaidHoldings();
    }
  }, [tab]);

  // Budget state
  const [income,   setIncome]   = useState(0);
  const [expenses, setExpenses] = useState<Expenses>({ housing: 0, food: 0, transport: 0, subscriptions: 0, healthcare: 0, entertainment: 0, other: 0 });
  const monthlyExpenses = Object.entries(expenses)
    .filter(([k]) => !k.startsWith("_"))
    .reduce((s, [, v]) => s + ((v as number) || 0), 0);

  // FIRE profile state (stored in expenses._fire_profile to avoid schema changes)
  const [fireAge,         setFireAge]         = useState(30);
  const [k401,            setK401]            = useState(0);
  const [rothIRA,         setRothIRA]         = useState(0);
  const [taxable,         setTaxable]         = useState(0);
  const [cashSavings,     setCashSavings]     = useState(0);
  const [totalDebt,       setTotalDebt]       = useState(0);
  // Every mortgage on its own (D-61); the totals the rest of the dashboard reads are summed from them.
  const [mortgages, setMortgages] = useState<Mortgage[]>([]);
  const [mortgageTerms, setMortgageTerms] = useState<MortgageTerms>({});
  // The contribution marked as made on the Calendar (D-61): until the next one,
  // nothing more is safe to invest, so the same money is never invested twice.
  const [contributionDone, setContributionDone] = useState<{ iso: string; amount: number } | null>(null);
  // Saved what-ifs from Plan → Compare (D-69), kept with the profile; never the plan itself.
  const [comparisons, setComparisons] = useState<LifeVersion[]>([]);
  const mortgageBalance = useMemo(() => mortgages.reduce((s, m) => s + m.balance, 0), [mortgages]);
  const mortgageMonthly = useMemo(() => mortgages.reduce((s, m) => s + m.monthly, 0), [mortgages]);
  const [growthRate,      setGrowthRate]      = useState(REAL_RETURN);
  const [withdrawalRate,  setWithdrawalRate]  = useState(0.04);
  const [taxEnabled,        setTaxEnabled]        = useState(false);
  const [retirementTaxRate, setRetirementTaxRate] = useState(0.15);
  const [rothPct,           setRothPct]           = useState(0);
  // Spending once free, pay growth, pension access and the rest (D-59); age joins from the profile.
  const [planSettings, setPlanSettings] = useState<PlanSettings>({});
  const [cityName,            setCityName]            = useState("");
  const [retirementCityName,  setRetirementCityName]  = useState("");
  const [retirementCityCol,   setRetirementCityCol]   = useState(0);
  const [lifestyleMultiplier, setLifestyleMultiplier] = useState(1.0);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [nwSnapshots, setNwSnapshots] = useState<{ portfolio_value: number; captured_at: string }[]>([]);
  // Net worth over time (Net Worth page line): rows that carry net_worth, oldest first.
  const [nwHistory, setNwHistory] = useState<{ net_worth: number; captured_at: string }[] | null>(null);
  const [banksLoaded, setBanksLoaded] = useState(false);
  const lastSnapshotRef = useRef<number | null>(null);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userJoinedAt, setUserJoinedAt] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const usTaxHome = TAX_US_STATES.some((t) => t.value === CITIES.find(c => c.name === cityName)?.state);
  const planBase = useMemo<PlanSettings>(() => ({ ...planSettings, currentAge: fireAge || undefined,
    taxFreeGainsLocked: taxFreeFor(defaultCurrency, usTaxHome)?.gainsLocked ?? true }), [planSettings, fireAge, defaultCurrency, usTaxHome]);
  const [preferredCurrencies, setPreferredCurrencies] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("subscriptions")
      .select("plan, stripe_subscription_id, source, auto_renew, current_period_end")
      .eq("user_id", userId)
      .maybeSingle()
      .then(async ({ data }) => {
        const ownPlan = (data?.plan as "free" | "pro") ?? "free";
        setSubscription({
          plan: ownPlan,
          hadSubscription: Boolean(data?.stripe_subscription_id),
          // Only your own Pro can be cancelled here: not a household member's,
          // not Apple's, not a reward month (D-99).
          billing: ownPlan === "pro" ? {
            source: data?.source === "apple" ? "apple" : data?.stripe_subscription_id ? "stripe" : "other",
            renews: data?.auto_renew !== false,
            endsAt: data?.current_period_end ?? null,
          } : undefined,
        });
        // One Pro subscription covers the household. Checked only when this
        // user has none of their own, so the paying member never waits on it,
        // and asked as a boolean so the partner learns the entitlement
        // without the billing detail attached to it.
        if (ownPlan !== "pro") {
          try {
            const { data: shared } = await supabase.rpc("household_has_pro");
            if (shared === true) {
              setSubscription({ plan: "pro", hadSubscription: Boolean(data?.stripe_subscription_id) });
            }
          } catch { /* a household lookup must never remove your own access */ }
        }
      });
  }, [userId]);

  useEffect(() => {
    if (!upgradedBanner || !userId) return;
    setSubscription({ plan: "pro", hadSubscription: true });
  }, [upgradedBanner, userId]);

  // A household invitation clicked while signed out stashes its token, then
  // goes through Google and lands here, because /login takes no return path.
  // Hand it back to the page that knows what to do with it.
  useEffect(() => {
    if (!userId) return;
    let pending: string | null = null;
    try { pending = localStorage.getItem(HOUSEHOLD_INVITE_KEY); } catch { return; }
    if (pending) { window.location.replace(`/household/join?token=${encodeURIComponent(pending)}`); return; }
    // The same trip for a freedom buddy invite: sign-up first, then back to say yes.
    let buddy: string | null = null;
    try { buddy = localStorage.getItem(BUDDY_INVITE_KEY); } catch { return; }
    if (buddy) window.location.replace(`/buddy/${encodeURIComponent(buddy)}`);
  }, [userId]);

  // Picking a tax home also moves the dashboard's city and suggests a
  // retirement tax rate from that jurisdiction. Named rather than inlined
  // because the assumptions card in Plan is now its only caller, and an
  // inline copy at the call site was how it read when Profile owned it.
  function handleTaxKeyChange(key: string) {
    // Keep where they live when it is already in this tax home (D-82).
    const repCity = CITIES.find(c => c.state === key);
    if (repCity && CITIES.find(c => c.name === cityName)?.state !== key) setCityName(repCity.name);
    const taxInfo = STATE_TAX[key];
    if (taxInfo) {
      const isUSKey = !key.startsWith("ca_");
      const stateRate = taxInfo.rate;
      const suggested = isUSKey
        ? Math.max(0.05, Math.min(stateRate + 0.12, 0.35))
        : Math.max(0.05, Math.min(stateRate * 0.75, 0.40));
      setRetirementTaxRate(suggested);
    }
  }

  async function handleManageBilling() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const res = await fetch("/api/stripe/portal", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    const { url } = await res.json();
    if (url) window.location.href = url;
  }

  const [rawActuals, setRawActuals] = useState<{ category: string; amount: number; refund_amount: number; currency: string; transaction_type?: string }[]>([]);

  type CommittedRow = { id?: string; match_merchant?: string | null; amount: number; currency: string | null; transaction_type: string; due_date: string; completed_at: string | null; category: string | null; description?: string | null; recurrence?: string | null;
    sub_category?: string | null; lease_ends_on?: string | null; lease_rise_pct?: number | null };
  const [committedRows, setCommittedRows] = useState<CommittedRow[]>([]);
  const [rawPrevActuals, setRawPrevActuals] = useState<{ category: string; amount: number; refund_amount: number; currency: string; transaction_type?: string }[]>([]);
  const [transactionHistory, setTransactionHistory] = useState<TransactionHistoryStatus>("loading");
  const [recentTransactions, setRecentTransactions] = useState<{ date: string; amount: number; refund_amount: number; currency: string; transaction_type?: string; tags?: string[]; category?: string; description?: string; sub_category?: string | null; plaid_account_id?: string | null }[]>([]);
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  /* The budget as typed in the account's own currency (D-86). USD stays stored
     beside it for every other reader; this keeps ¥3,000 at ¥3,000 as rates move. */
  const [budgetLocal, setBudgetLocal] = useState<{ currency?: string; values?: Record<string, number> } | null>(null);
  const [ratesStatus, setRatesStatus] = useState<"loading" | "live" | "failed">("loading");
  /* Pending until converted at the live rate: autosave keeps the stored copy
     meanwhile, so a fallback-rate conversion is never written back as typed. */
  const budgetLocalPending = useRef(false);
  budgetLocalPending.current = budgetLocal !== null;
  useEffect(() => {
    if (!budgetLocal?.values || !budgetLocal.currency) { if (budgetLocal) setBudgetLocal(null); return; }
    const cur = budgetLocal.currency;
    const rate = (ratesStatus === "live" ? rates[cur] : undefined) ?? FALLBACK_RATES[cur];
    if (rate) setExpenses((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(budgetLocal.values!).filter(([, v]) => typeof v === "number").map(([k, v]) => [k, v / rate])) }));
    if (!rate || ratesStatus !== "loading") setBudgetLocal(null);
  }, [budgetLocal, rates, ratesStatus]);
  /* Every balance in dollars, converted once here so that every total built
     from them — net worth, cash, the emergency fund, the contribution
     forecast, the freedom-date projection — is in one currency. Adding them
     raw counted HK$20,000 as $20,000. Recomputed when rates arrive. */
  // Joint accounts count at your share on your own figures (lib/account-share).
  const [accountShares, setAccountShares] = useState<AccountShares>({});
  const plaidAccounts = useMemo(
    () => applyAccountShares(rawPlaidAccounts.map((a) => accountInUSD(a, rates)), accountShares),
    [rawPlaidAccounts, rates, accountShares],
  );
  // The plan as every freedom date projects it: settings, age, and each mortgage at its own rate (D-61).
  const connectedMortgages = useMemo(() => plaidAccounts
    .filter((a) => a.type === "loan" && normalizePlaidSubtype(a.subtype).includes("mortgage") && (a.balance_current ?? 0) > 0)
    .map((a) => ({ id: a.id, name: a.name || a.official_name || "Mortgage", balance: a.balance_current ?? 0 })), [plaidAccounts]);
  const plan = useMemo<PlanSettings>(() => ({ ...planBase, mortgages: engineMortgages(mortgages, connectedMortgages, mortgageTerms) }),
    [planBase, mortgages, connectedMortgages, mortgageTerms]);
  const [freedomDate, setFreedomDate] = useState<Date | null>(null);
  const freedomDateLabel = freedomDate
    ? freedomDate.toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : null;
  const freedomDateCompactLabel = freedomDate
    ? freedomDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : null;
  /* Real spending per complete month over the last 12 (D-86): what the
     freedom date runs on once there are three months, so trips and yearly
     bills count. A mortgage payment is left out because the engine pays the
     mortgage separately and would otherwise count it twice. */
  // Real spending by the shared rule (lib/real-spending): same months, partial-month and mortgage handling as the phone.
  const hasMortgage = mortgageMonthly > 0 || mortgages.some((m) => m.monthly > 0 || m.balance > 0)
    || effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts }).mortgage > 0;
  const realSpending = useMemo(() => {
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const rows = recentTransactions.filter(t => t.transaction_type === "expense")
      .map(t => ({ date: t.date, usd: toUSD(netAmt(t), t.currency, rates) * shareOf(t.plaid_account_id, accountShares), description: t.description, sub_category: t.sub_category }));
    return spendingAverage(rows, curMonth, { excludeMortgage: hasMortgage, firstDate: recentTransactions[0]?.date ?? null });
  }, [recentTransactions, rates, hasMortgage, accountShares]);
  const histExpensesAvg = realSpending.average ?? 0;
  /* Needs per complete month, newest first. The average is what the emergency
     fund sizes itself against; the most recent month is what someone means
     when they say "what I spend", so the contribution ladder offers both. */
  // Need or want by the shared rule (lib/needs): the category, or a tag on the row; the last 12 complete months.
  const [categoryNeeds, setCategoryNeeds] = useState<NeedOverrides>({});
  const [spreadCategories, setSpreadCategories] = useState<string[]>([]);
  const [homeValue, setHomeValue] = useState(0);
  const needsByMonth = useMemo(() => {
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const byMonth: Record<string, number> = {};
    recentTransactions.filter(t => t.transaction_type === "expense" && inLastTwelve(t.date.slice(0, 7), curMonth) && transactionNeed(t, categoryNeeds) === "need")
      .forEach(t => { const m = t.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + toUSD(netAmt(t), t.currency, rates) * shareOf(t.plaid_account_id, accountShares); });
    return Object.entries(byMonth).sort((a, b) => b[0].localeCompare(a[0]));
  }, [recentTransactions, rates, categoryNeeds, accountShares]);
  // Average a month on wants over the last 12 complete months that have any, for What if's ideas.
  const wantsMonthly = useMemo(() => {
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const byMonth: Record<string, number> = {};
    recentTransactions.filter(t => t.transaction_type === "expense" && inLastTwelve(t.date.slice(0, 7), curMonth) && transactionNeed(t, categoryNeeds) === "want")
      .forEach(t => { const m = t.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + toUSD(netAmt(t), t.currency, rates) * shareOf(t.plaid_account_id, accountShares); });
    const vals = Object.values(byMonth);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  }, [recentTransactions, rates, categoryNeeds, accountShares]);
  /* Last complete month's spending, split by tag, in dollars. The
     contribution forecast's day-to-day estimate is built from the needs; the
     wants and untagged totals are shown beside it so it is clear what was
     left out — a trip in an untagged month is not a daily cost. */
  const lastMonthSpending = useMemo(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const key = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
    const month = recentTransactions.filter(t => t.transaction_type === "expense" && t.date.startsWith(key));
    const inUsd = (t: typeof month[number]) => toUSD(netAmt(t), t.currency, rates) * shareOf(t.plaid_account_id, accountShares);
    const filed = month.filter(t => !!t.category);
    return {
      year: first.getFullYear(),
      monthIndex: first.getMonth(),
      needs: filed.filter(t => transactionNeed(t, categoryNeeds) === "need").map(t => ({
        description: t.description ?? "", category: t.category ?? null, amountUSD: inUsd(t),
      })),
      wants: filed.filter(t => transactionNeed(t, categoryNeeds) === "want").reduce((sum, t) => sum + inUsd(t), 0),
      untagged: month.filter(t => !t.category).reduce((sum, t) => sum + inUsd(t), 0),
    };
  }, [recentTransactions, rates, categoryNeeds, accountShares]);
  const histNeedsAvg = useMemo(() => {
    const vals = needsByMonth.map(([, v]) => v);
    return vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
  }, [needsByMonth]);
  const lastMonthNeeds = needsByMonth.length > 0 ? needsByMonth[0][1] : 0;
  const histWorkAvg = useMemo(() => {
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const byMonth: Record<string, number> = {};
    recentTransactions.filter(t => t.transaction_type === "expense" && !t.date.startsWith(curMonth) && (t.tags || []).includes("work"))
      .forEach(t => { const m = t.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + toUSD(netAmt(t), t.currency, rates); });
    const vals = Object.values(byMonth);
    return vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
  }, [recentTransactions, rates]);
  const histMonthsCount = realSpending.months;
  // Real spending, not the budget, once there are three months (D-86); the phone uses the same rule. Income stays the take-home typed in.
  const budgetMode: "manual" | "history" = histExpensesAvg > 0 ? "history" : "manual";
  const effectiveIncome = income;
  const effectiveExpenses = useMemo((): Expenses => {
    if (histExpensesAvg <= 0) return expenses;
    const numericEntries = Object.entries(expenses).filter(([k, v]) => !k.startsWith("_") && typeof v === "number");
    const currentTotal = numericEntries.reduce((s, [, v]) => s + (v as number), 0);
    if (currentTotal <= 0) return { ...expenses, other: histExpensesAvg };
    const scale = histExpensesAvg / currentTotal;
    return { ...expenses, ...Object.fromEntries(numericEntries.map(([k, v]) => [k, Math.round((v as number) * scale)])) };
  }, [histExpensesAvg, expenses]);
  /* What the freedom date spends: before three months of data the budget, with
     the mortgage payment taken out of Housing, since the engine pays it on its
     own (D-86); the real-spending average already leaves it out. */
  const freedomExpenses = useMemo((): Expenses => {
    if (histExpensesAvg > 0 || !hasMortgage) return effectiveExpenses;
    const payment = mortgageMonthly || mortgages.reduce((s, m) => s + (m.monthly || 0), 0);
    return { ...effectiveExpenses, housing: Math.max(0, (effectiveExpenses.housing || 0) - payment) };
  }, [effectiveExpenses, histExpensesAvg, hasMortgage, mortgageMonthly, mortgages]);
  const manualEmergencyNeeds = useMemo(() => budgetNeeds(expenses, categoryNeeds), [expenses, categoryNeeds]);
  const emergencyFundMonthlyBase = histNeedsAvg > 0 ? histNeedsAvg : manualEmergencyNeeds;
  const sharedPlan = useContributionPlan();
  // Which accounts are spending money (D-29); the freedom date leaves them out too.
  const [spendToggles, setSpendToggles] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!userId) return;
    supabase.from("profiles").select("free_to_spend_accounts").eq("user_id", userId).single()
      .then(({ data }) => { if (data?.free_to_spend_accounts) setSpendToggles(data.free_to_spend_accounts as Record<string, boolean>); });
  }, [userId]);
  const setSpendToggle = useCallback((id: string, on: boolean) => {
    setSpendToggles((prev) => {
      const next = { ...prev, [id]: on };
      if (userId) supabase.from("profiles").update({ free_to_spend_accounts: next }).eq("user_id", userId)
        .then(({ error }) => { if (error) { console.error("[free-to-spend] saving account toggles", error); setSaveStatus("error"); setTimeout(() => setSaveStatus("idle"), 6000); } });
      return next;
    });
  }, [userId]);
  // Marked shared: half of a joint account on your own date. Written straight into the profile so autosave keeps it.
  const setAccountShared = useCallback((plaidAccountId: string, shared: boolean) => {
    setAccountShares((prev) => {
      const next = { ...prev };
      if (shared) next[plaidAccountId] = SHARED_PCT; else delete next[plaidAccountId];
      if (userId) void (async () => {
        const { data } = await supabase.from("user_budget").select("expenses").eq("user_id", userId).maybeSingle();
        const ex = (data?.expenses as Record<string, unknown>) ?? {};
        const { error } = await supabase.from("user_budget").update({
          expenses: { ...ex, _fire_profile: { ...((ex._fire_profile as Record<string, unknown>) ?? {}), accountShares: next } },
        }).eq("user_id", userId);
        if (error) { console.error("[account-share] saving", error); setSaveStatus("error"); setTimeout(() => setSaveStatus("idle"), 6000); }
      })();
      return next;
    });
  }, [userId]);
  // The freedom date Home shows, computed here too so Plan can show it beside
  // the assumptions that move it, and what the growth choice changed.
  const planFreedomInputs = useMemo(() => ({
    income: effectiveIncome, expenses: freedomExpenses as Record<string, number>, k401, rothIRA, taxable, cashSavings,
    totalDebt, mortgageBalance, mortgageMonthly, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier,
    monthlyWorkCosts: histWorkAvg > 0 ? histWorkAvg : undefined, currentCityCol: CITIES.find((c) => c.name === cityName)?.col ?? 0,
    taxEnabled, retirementTaxRate, rothPct, plan, spendToggles, safetyNeeds: emergencyFundMonthlyBase, ladderDebts: sharedPlan?.ladder?.debts ?? [],
  }), [sharedPlan, spendToggles, emergencyFundMonthlyBase, plan, effectiveIncome, freedomExpenses, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly, withdrawalRate, plaidAccounts, retirementCityCol, lifestyleMultiplier, histWorkAvg, cityName, taxEnabled, retirementTaxRate, rothPct]);
  const planFreedom = useMemo(() => freedomProjection({ ...planFreedomInputs, growthRate }), [planFreedomInputs, growthRate]);
  // Where Learn starts someone: from the freedom date itself (D-86), so it reads the same spending and cash.
  const learnPlace = useMemo<{ stage: LearnStageId; progress: number | null; years: number | null }>(() => {
    const inputs = projectionInputs({ ...planFreedomInputs, growthRate });
    const investable = inputs.k401 + inputs.rothIRA + inputs.taxable + inputs.cashSavings;
    const { fireYear, fireTarget } = planFreedom;
    const progress = fireTarget > 0 ? (investable / fireTarget) * 100 : 0;
    const place = (stage: LearnStageId) => ({ stage, progress: fireTarget > 0 && (investable > 0 || income > 0) ? Math.min(1, progress / 100) : null, years: fireYear });
    if (progress >= 85 || (fireYear !== null && fireYear <= 5)) return place("living-in-fire");
    if (progress >= 45 || (fireYear !== null && fireYear <= 12)) return place("approaching-fire");
    if (investable > 0 || income > 0) return place("building-momentum");
    return place("starting-out");
  }, [planFreedomInputs, planFreedom, growthRate, income]);
  // Plan → Compare (D-69): the plan with a set of life changes, on the same engine as the date (D-66).
  const compareSpendNow = useMemo(() => Object.entries(effectiveExpenses).filter(([k, v]) => !k.startsWith("_") && typeof v === "number")
    .reduce((t, [, v]) => t + (v as number), 0), [effectiveExpenses]);
  // The lease on the Rent bill (lib/lease.ts), for Compare's renew-or-move tries. A what-if only.
  const compareLease = useMemo(() => {
    const r = committedRows.find((b) => b.transaction_type === "expense" && isRent(b) && b.lease_ends_on);
    return r ? { endsOn: String(r.lease_ends_on).slice(0, 10), rentUsd: toUSD(Number(r.amount) || 0, r.currency ?? "USD", rates), risePct: r.lease_rise_pct ?? null } : null;
  }, [committedRows, rates]);
  const compareRetireAge = planSettings.accessAge || pensionFor(defaultCurrency, usTaxHome).age || 60;
  const runChanges = useCallback((changes: EngineChange[]) =>
    freedomProjection({ ...planFreedomInputs, growthRate, changes }), [planFreedomInputs, growthRate]);
  // Years the freedom date moves if monthly spending changed for good (Insights).
  const freedomShift = useCallback((monthlyUsd: number) => {
    const a = runChanges([]).exactDate, b = runChanges([{ startYear: 0, annualSpend: Math.max(0, compareSpendNow + monthlyUsd) * 12 }]).exactDate;
    return a && b ? (b.getTime() - a.getTime()) / (365.25 * 864e5) : null;
  }, [runChanges, compareSpendNow]);
  const compareCtx = useMemo(() => ({ thisYear: new Date().getFullYear(), currentAge: fireAge, takeHomeMonthly: effectiveIncome, spendMonthly: compareSpendNow }),
    [fireAge, effectiveIncome, compareSpendNow]);
  const planFreedomAtDefault = useMemo(
    () => (growthRate === REAL_RETURN ? planFreedom : freedomProjection({ ...planFreedomInputs, growthRate: REAL_RETURN })),
    [planFreedomInputs, growthRate, planFreedom],
  );
  /* Plan's tools (purchase impact, the tax card, Explore) use the freedom
     date's own numbers (D-33): the same target, balances (connected replacing
     typed), savings after mortgage and debt, growth, withdrawal rate and tax.
     Each had its own copy of the math and inputs, so none matched the date
     shown above it. */
  /* What moves Plan's date most (D-42), worked out from Plan's own inputs so
     the dates match the one above them. The same three moves as Home's. */
  const planMoves = useMemo(() => {
    if (!planFreedom.exactDate) return [];
    const base = projectionInputs({ ...planFreedomInputs, growthRate });
    if (!(base.annualIncome > 0)) return [];
    const from = planFreedom.exactDate.getTime();
    const run = (over: Partial<typeof base>) => { const r = calcProjection({ ...base, ...over }); return exactFreedomDateFrom(r.data, r.fireYear, r.fireTarget); };
    return [
      { key: "save", icon: "💰", color: COLOR_PALETTE[2], label: `Save ${fmt(500, defaultCurrency, rates)} more a month`, note: "", date: run({ monthlyExpenses: Math.max(0, base.monthlyExpenses - 500) }) },
      { key: "spend", icon: "✂️", color: COLOR_PALETTE[1], label: "Spend 10% less", note: "", date: run({ monthlyExpenses: base.monthlyExpenses * 0.9 }) },
      { key: "earn", icon: "📈", color: COLOR_PALETTE[6], label: "Earn 10% more", note: "if the raise is saved", date: run({ annualIncome: base.annualIncome * 1.1 }) },
    ].map((m) => ({ ...m, years: m.date ? Math.max(0, (from - m.date.getTime()) / (365.25 * 864e5)) : 0 }))
      .sort((x, y) => y.years - x.years);
  }, [planFreedom, planFreedomInputs, growthRate, defaultCurrency, rates]);
  const planFacts = useMemo(() => {
    const inputs = projectionInputs({ ...planFreedomInputs, growthRate });
    const retirementMonthly = inputs.targetMonthlyExpenses ?? inputs.monthlyExpenses;
    return {
      invested: inputs.k401 + inputs.rothIRA + inputs.taxable + inputs.cashSavings,
      monthlySavings: Math.max(0, planFreedom.firstYearInvested / 12),
      fireTarget: planFreedom.fireTarget,
      retirementMonthly,
      currentMonthly: inputs.monthlyExpenses,
      // FIRE target per dollar of a year's retirement spending: 1 / withdrawal rate, with the tax gross-up.
      targetPerDollar: retirementMonthly > 0 ? planFreedom.fireTarget / (retirementMonthly * 12) : 1 / withdrawalRate,
    };
  }, [planFreedomInputs, growthRate, planFreedom, withdrawalRate]);
  // The one-page plan (D-60), built from the freedom date's own numbers when asked for.
  const [report, setReport] = useState<ReportData | null>(null);
  const reportMoney = useCallback((n: number) => fmt(n, defaultCurrency, rates), [defaultCurrency, rates]);
  const reportCompact = useCallback((n: number) => fmt(n, defaultCurrency, rates, true), [defaultCurrency, rates]);
  const openReport = useCallback(() => {
    const date = planFreedom.exactDate;
    if (!date) return;
    const yearsTo = (d: Date | null) => (d ? (d.getTime() - Date.now()) / (365.25 * 864e5) : null);
    const ageAt = (d: Date | null) => { const y = yearsTo(d); return y === null ? null : fireAge > 0 ? freedomAgeAt(fireAge, y) : Math.ceil(y); };
    // Spending a round step either side (12,500 around 112,500), so the rows read as choices, not percentages.
    const spend = planFacts.retirementMonthly * 12, mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, spend * 0.11))));
    const step = [1, 1.25, 2, 2.5, 5, 10].map((m) => m * mag).reduce((a, c) => (Math.abs(c - spend * 0.11) < Math.abs(a - spend * 0.11) ? c : a));
    const spends = [Math.max(0, spend - step), spend, spend + step], growths = [growthRate - 0.01, growthRate, growthRate + 0.01];
    const ages = spends.map((sp) => growths.map((g) => ageAt(freedomProjection({ ...planFreedomInputs, growthRate: g, plan: { ...plan, retirementAnnualSpend: sp } }).exactDate)));
    const inputs = projectionInputs({ ...planFreedomInputs, growthRate });
    const pension = planSettings.pensionAnnual ?? 0, employer = planSettings.employerAnnual ?? 0, afterTax = Math.max(0, planFreedom.annualSavings);
    const pensionName = pensionFor(defaultCurrency, usTaxHome), account = taxFreeFor(defaultCurrency, usTaxHome);
    const ownSplit = planSettings.taxFreeAnnual != null || pension > 0, taxFree = Math.min(afterTax, planSettings.taxFreeAnnual ?? 0);
    const saving = ownSplit ? [
      ...(pension > 0 ? [{ label: `${pensionName.payroll}, before tax`, value: pension }] : []),
      ...(employer > 0 ? [{ label: `${pensionName.payroll}, employer`, value: employer }] : []),
      ...(taxFree > 0 && account ? [{ label: account.name, value: taxFree }] : []),
      { label: "Investing account", value: afterTax - taxFree },
    ] : [...(employer > 0 ? [{ label: "Employer adds", value: employer }] : []), { label: "Saved from take-home", value: afterTax }];
    const total = pension + employer + afterTax, gross = planSettings.grossAnnual ?? 0;
    const fy = planFreedom.fireYear ?? 0, b = planFreedom.bridge;
    const stateKey = CITIES.find(c => c.name === cityName)?.state ?? "";
    const stateLabel = STATE_TAX[stateKey]?.label.split(" —")[0] ?? "";
    setReport({
      date, age: fireAge > 0 ? ageAt(date) : null, currentAge: fireAge || null,
      place: usTaxHome ? `United States${stateLabel ? ` (${stateLabel})` : ""}` : stateLabel,
      target: planFreedom.fireTarget, spend, spendIsGoal: (planSettings.retirementAnnualSpend ?? 0) > 0, withdrawalRate, growthRate,
      invested: planFacts.invested,
      balances: [{ label: "taxable", value: inputs.taxable }, { label: "cash", value: inputs.cashSavings }, { label: pensionName.payroll, value: inputs.k401 }, { label: account?.name ?? "tax-free", value: inputs.rothIRA }],
      saving, savingTotal: total, savingPct: gross > 0 ? total / (gross + employer) : effectiveIncome > 0 ? total / (effectiveIncome * 12 + pension + employer) : null,
      spendingToday: planFacts.currentMonthly * 12, gross: gross || null,
      path: planFreedom.data.slice(0, Math.min(planFreedom.data.length, fy + 3)).map((r, i) => ({ age: fireAge > 0 ? fireAge + i : i, total: r["Investable"] ?? 0, reachable: r["Reachable"] ?? 0 })),
      bridge: b && planSettings.accessAge ? { accessAge: ageLabel(planSettings.accessAge), at: planSettings.accessAge, years: b.years, needed: b.needed, reachable: b.reachable, locked: b.locked, ok: b.reachable >= b.needed, name: pensionName.payroll } : null,
      grid: { spends, growths, ages },
      conservative: [usTaxHome ? "No Social Security counted" : "No state pension counted",
        ...((planSettings.payGrowth ?? 0) > 0 ? [] : [`No raises: saving stays at ${fmt(total, defaultCurrency, rates, true)} a year`]),
        "Your home is not counted", `${+(withdrawalRate * 100).toFixed(1)}% a year withdrawal, a common long-run rule`],
      notIncluded: [...(TAX_ESTIMATES_AVAILABLE && taxEnabled ? [] : ["Tax on withdrawals in retirement"]), ...(usTaxHome ? ["Health insurance before 65"] : []), "Year-to-year market swings"],
    });
  }, [planFreedom, planFacts, fireAge, growthRate, planFreedomInputs, plan, planSettings, defaultCurrency, usTaxHome, cityName, withdrawalRate, effectiveIncome, taxEnabled, rates]);
  // Plan → Explore (D-58): every city at your plan's numbers, with the same
  // lifestyle and tax in retirement as the freedom date (amounts are USD).
  const explorePlan = useMemo(() => ({
    saved: planFacts.invested, monthlySaving: planFacts.monthlySavings, age: fireAge || undefined,
    realReturn: growthRate, targetMultiple: lifestyleMultiplier * planFacts.targetPerDollar,
    // Freedom badges (D-67): take-home for Gold, money within reach before the pension opens, and when it opens.
    // Spending itself, not take-home less saving: saving here includes pension money paid before take-home.
    monthlyIncome: effectiveIncome, monthlySpend: Object.entries(effectiveExpenses).filter(([k, v]) => !k.startsWith("_") && typeof v === "number").reduce((t, [, v]) => t + (v as number), 0),
    reachable: Math.min(planFacts.invested, taxable + cashSavings + rothIRA),
    retireAge: planSettings.accessAge || undefined, withdrawalMultiple: 1 / withdrawalRate,
  }), [planFacts, fireAge, growthRate, lifestyleMultiplier, effectiveIncome, effectiveExpenses, taxable, cashSavings, rothIRA, planSettings.accessAge, withdrawalRate]);
  /* The contribution ladder reads the emergency fund from real accounts, so
     it needs the accounts rather than a total: which ones count is the user's
     to decide, and a savings account and a current account are not the same
     kind of money. */
  const contributionCashAccounts = useMemo(() => toCashAccounts(plaidAccounts), [plaidAccounts]);
  /* Accounts & tools, "Is your money in the right place?" (John, 5 Nov 2026):
     checks from your own accounts. Idle cash is money in accounts paying
     under 1% (or a current account with no rate given) beyond one month of
     spending; cards count as carried only with a rate on Contributions, as Debts reads them. */
  const moneyCheck = useMemo(() => {
    const low = contributionCashAccounts.filter((a) => (a.apy != null ? a.apy < 1 : !a.isSavings));
    const debts = sharedPlan?.ladder?.debts ?? [];
    const cards = plaidAccounts.filter((a) => a.type === "credit" && (a.balance_current ?? 0) > 0);
    return {
      idle: Math.max(0, low.reduce((t, a) => t + a.balance, 0) - compareSpendNow),
      cards: cards.length,
      cardsCarried: cards.filter((a) => debts.some((d) => d.name.trim().toLowerCase() === (a.name || "").trim().toLowerCase())).length,
      retirement: k401 + rothIRA > 0,
      linked: contributionCashAccounts.length > 0,
    };
  }, [contributionCashAccounts, sharedPlan, plaidAccounts, compareSpendNow, k401, rothIRA]);
  /* Expected outgoings in USD with their due dates. What is due before the
     next contribution is money already spoken for, so it is not available to
     invest — the same rule the committed total on Home already applies. */
  // Upcoming expense bills for Home's month (the same shape Transactions uses).
  const listedHomeBills: Bill[] = useMemo(() => committedRows
    .filter((r) => r.transaction_type === "expense" && r.due_date)
    .map((r) => ({ id: r.id, description: r.description ?? null, category: r.category, merchant: r.match_merchant ?? null,
      usd: toUSD(Number(r.amount) || 0, r.currency ?? "USD", rates), due: r.due_date.slice(0, 10),
      recurrence: (["weekly", "biweekly", "monthly", "quarterly", "annual"].includes(r.recurrence ?? "") ? r.recurrence : "none") as Recurrence })),
  [committedRows, rates]);
  // A payment that looks like a listed bill counts as paying it until the
  // person answers "Upcoming bill?" on Transactions (D-49), so Home, Budget
  // and Free to spend do not count paid rent as still owed.
  // An overdue bill already paid under its own name counts as paid too (the phone's rule).
  const homeBills: Bill[] = useMemo(() => {
    const txs = recentTransactions.filter((t) => t.transaction_type === "expense")
      .map((t, i) => ({ id: String(i), date: t.date.slice(0, 10), usd: toUSD(netAmt(t), t.currency, rates), description: t.description ?? "", category: t.category ?? null }));
    const asks = unlinkedBillPayments(txs, listedHomeBills, (t) => !!recentTransactions[Number(t.id)]?.tags?.includes("ok:bill"));
    const asked = new Set([...asks.values()].map((b) => b.id));
    const d = new Date(), todayIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    for (const [id, b] of paidByName(txs.filter((t) => !asks.has(t.id)), listedHomeBills.filter((b) => !asked.has(b.id)), todayIso)) asks.set(id, b);
    return presumePaid(listedHomeBills, asks);
  }, [listedHomeBills, recentTransactions, rates]);
  // Each listed bill's due date once payments already made are counted, for the
  // Calendar: null when a one-off is presumed paid. A bill missing from this map
  // was added after load, so its own date stands.
  const billDue = useMemo(() => {
    const due = new Map(homeBills.map((b) => [b.id, b.due]));
    return Object.fromEntries(listedHomeBills.filter((b) => b.id).map((b) => [b.id!, { from: b.due, due: due.get(b.id) ?? null }])) as Record<string, { from: string; due: string | null }>;
  }, [homeBills, listedHomeBills]);
  // Upcoming as Free to spend and Contributions read it: an expense bill takes
  // the due date homeBills counts from, so a presumed-paid rent is not owed twice.
  const contributionItems = useMemo(() => {
    const counted = new Map(homeBills.map((b) => [b.id, b.due]));
    return committedRows.flatMap((r) => {
      const due = r.transaction_type === "expense" && r.id && r.due_date ? counted.get(r.id) : r.due_date;
      if (!due) return [];
      return [{
        description: r.description || (r.transaction_type === "income" ? "Income" : "Payment"),
        amountUSD: toUSD(Number(r.amount) || 0, r.currency ?? "USD", rates),
        type: r.transaction_type === "income" ? "income" as const : "expense" as const,
        dueDate: due,
        recurrence: (["weekly", "biweekly", "monthly", "quarterly", "annual"].includes(r.recurrence ?? "")
          ? r.recurrence : "none") as Recurrence,
        category: r.category,
      }];
    });
  }, [committedRows, homeBills, rates]);
  // Months with a 3rd (or 5th) payday, for Income: money a usual-month budget never counts.
  const extraPay = useMemo(() => extraPayMonths(contributionItems, new Date()), [contributionItems]);
  // Goals with a date take a rung on the ladder (lib/goal-monthly), the same list Plan -> Goals edits.
  const [ladderGoals, setLadderGoals] = useState<GoalLike[]>([]);
  useEffect(() => {
    if (!userId) return;
    supabase.from("goals").select("name, target_amount, current_saved, target_date").eq("user_id", userId)
      .then(({ data }) => setLadderGoals((data as GoalLike[] | null) ?? []));
  }, [userId]);
  const cardCharges = useMemo(() => recentTransactions.filter((t) => t.transaction_type === "expense" && t.plaid_account_id)
    .map((t) => ({ plaid_account_id: t.plaid_account_id, date: t.date, usd: toUSD(t.amount, t.currency, rates) * shareOf(t.plaid_account_id, accountShares) })), [recentTransactions, rates, accountShares]);
  const contributionFacts: AccountFacts = useMemo(() => ({
    cashAccounts: contributionCashAccounts,
    manualCashSavings: cashSavings,
    lastMonthNeeds: lastMonthNeeds > 0 ? lastMonthNeeds : manualEmergencyNeeds,
    averageNeeds: histNeedsAvg > 0 ? histNeedsAvg : manualEmergencyNeeds,
    realReturn: growthRate,
    // Debts the rest of the app knows of, offered on Contributions as rows (D-34).
    knownDebts: [
      // Cards paid in full each month aren't debts to clear (lib/freedom-debt carriedCards).
      ...carriedCards(plaidAccounts.filter((a) => a.type === "credit").map((a) => ({ plaid_account_id: a.plaid_account_id, name: a.name || a.official_name || "Credit card", balance: a.balance_current ?? 0 })),
        cardCharges).map(({ name, balance }) => ({ name, balance })),
      ...plaidAccounts.filter((a) => a.type === "loan" && (a.balance_current ?? 0) > 0)
        .map((a) => ({ name: a.name || a.official_name || "Loan", balance: a.balance_current ?? 0 })),
      // Typed figures only where no connected account replaces them (effectiveDebts).
      ...(((d) => [
        ...(d.otherDebt === totalDebt && totalDebt > 0 ? [{ name: "Other debt", balance: totalDebt }] : []),
        ...(d.mortgage === mortgageBalance ? mortgages.filter((m) => m.balance > 0).map((m) => ({ name: m.name, balance: m.balance })) : []),
      ])(effectiveDebts({ totalDebt, mortgageBalance, plaidAccounts }))),
    ],
    expectedItems: contributionItems,
    lastMonthSpending,
    budgetMonthlySpending: Object.entries(effectiveExpenses)
      .filter(([k, v]) => !k.startsWith("_") && typeof v === "number")
      .reduce((sum, [, v]) => sum + (v as number), 0),
    contributionDone,
    goals: goalRungs(ladderGoals),
  }), [ladderGoals, contributionCashAccounts, cashSavings, lastMonthNeeds, histNeedsAvg, manualEmergencyNeeds, growthRate, contributionItems, effectiveExpenses, lastMonthSpending, plaidAccounts, cardCharges, totalDebt, mortgageBalance, mortgages, contributionDone]);
  // The emergency fund as Contributions defines it (D-34): its needs basis and
  // any amount set by hand. The Assets tab reads it too (D-37), so "months
  // covered" is one number on Home, Contributions and Assets.
  const sharedEf = useMemo(() => emergencyFundFromPlan(sharedPlan, contributionFacts), [sharedPlan, contributionFacts]);
  const efNeedsBase = sharedEf.monthlyNeeds > 0 ? sharedEf.monthlyNeeds : emergencyFundMonthlyBase;
  // Already-committed outgoings still ahead of us this month, in USD.
  // Overdue rows count too: an unpaid bill is still owed.
  //
  // The query behind committedRows has no date bound and includes income,
  // because the contribution forecast needs both. These totals are the Budget
  // tab's "committed this month", so they filter back to this month's bills —
  // without that, widening the query quietly widened them too.
  // Each bill's dates from its stored due date (an overdue one is still owed)
  // to the end of this month, so a weekly bill counts every week, the same
  // rule as Transactions' "left" (dueByCategory, D-35).
  const thisMonthBills = useMemo(() => {
    const now = new Date();
    const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, "0")}`;
    return homeBills.map((b) => ({ bill: b, owed: occurrences(b, b.due, end).length * b.usd })).filter((x) => x.owed > 0);
  }, [homeBills]);
  // Linked bills settle here as well as on Transactions, so Home, the Budget
  // tab and Free to spend never count rent that is already paid as still owed
  // (D-31). Conditional on the due date read, so it cannot roll twice.
  const settledRef = useRef(new Set<string>());
  useEffect(() => {
    if (!committedRows.length || !recentTransactions.length) return;
    const txs = recentTransactions.filter((t) => t.transaction_type === "expense")
      .map((t, i) => ({ id: String(i), date: t.date.slice(0, 10), usd: toUSD(netAmt(t), t.currency, rates), description: t.description ?? "", category: t.category ?? null }));
    for (const r of committedRows) {
      if (!r.id || r.transaction_type !== "expense") continue;
      const recurrence = (["weekly", "biweekly", "monthly", "quarterly", "annual"].includes(r.recurrence ?? "") ? r.recurrence : "none") as Recurrence;
      const patch = settleBill({ id: r.id, description: r.description ?? null, category: r.category, merchant: r.match_merchant,
        usd: toUSD(Number(r.amount) || 0, r.currency ?? "USD", rates), due: r.due_date.slice(0, 10), recurrence }, txs, new Date().toISOString(), listedHomeBills);
      const key = `${r.id}|${r.due_date}`;
      if (!patch || settledRef.current.has(key)) continue;
      settledRef.current.add(key);
      supabase.from("expected_payments").update(patch).eq("id", r.id).eq("due_date", r.due_date).select("id").then(({ data, error }) => {
        if (error || !data?.length) { settledRef.current.delete(key); return; }
        setCommittedRows((prev) => "completed_at" in patch ? prev.filter((x) => x.id !== r.id) : prev.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));
      });
    }
  }, [committedRows, recentTransactions, rates, listedHomeBills]);

  const committedRemainingUSD = useMemo(
    () => thisMonthBills.reduce((sum, x) => sum + x.owed, 0),
    [thisMonthBills],
  );

  const committedByCat = useMemo(() => {
    const m: Record<string, number> = {};
    for (const { bill, owed } of thisMonthBills) {
      // Uncategorised bills take the category their name suggests ("Rent" is
      // housing), the same guess Transactions makes, not "other" (D-31).
      const k = bill.category || guessBillCategory(bill.description) || "other";
      m[k] = (m[k] || 0) + owed;
    }
    return m;
  }, [thisMonthBills]);

  /* Free to spend until payday (D-29): checking balance less bills before the
     next paycheck, against what is left in the flexible budget. Categories
     with a repeating bill in Upcoming are fixed, not flexible: their money is
     already counted on the cash side as bills. */
  // What each debt started at (D-40), so Debts can show how much is paid off.
  const [debtOriginals, setDebtOriginals] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!userId) return;
    supabase.from("profiles").select("debt_originals").eq("user_id", userId).single()
      .then(({ data }) => { if (data?.debt_originals) setDebtOriginals(data.debt_originals as Record<string, number>); });
  }, [userId]);
  const setDebtOriginal = useCallback((key: string, usd: number) => {
    setDebtOriginals((prev) => {
      const next = { ...prev };
      if (usd > 0) next[key] = usd; else delete next[key];
      if (userId) supabase.from("profiles").update({ debt_originals: next }).eq("user_id", userId)
        .then(({ error }) => { if (error) { console.error("[debts] saving original balances", error); setSaveStatus("error"); setTimeout(() => setSaveStatus("idle"), 6000); } });
      return next;
    });
  }, [userId]);
  const spendAccounts: SpendAccount[] = useMemo(() => plaidAccounts.map((a) => ({
    id: a.id, name: a.name || a.official_name || "Account", type: a.type, subtype: a.subtype,
    balanceUSD: a.type === "credit" ? (a.balance_current ?? 0) : (a.balance_available ?? a.balance_current ?? 0),
  })), [plaidAccounts]);

  const actuals = useMemo(() => {
    const agg: Record<string, number> = {};
    rawActuals
      .filter(e => e.transaction_type === "expense")
      .forEach(e => { agg[e.category] = (agg[e.category] || 0) + toUSD(netAmt(e), e.currency, rates); });
    return agg;
  }, [rawActuals, rates]);
  const freeResult: FreeToSpend | null = useMemo(() => {
    const fixed = new Set(contributionItems.filter((i) => i.type === "expense" && i.recurrence !== "none")
      .map((i) => i.category || guessBillCategory(i.description)).filter((c): c is string => !!c));
    const labels = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.key, c.label]));
    const budget = Object.entries(expenses)
      .filter(([k, v]) => !k.startsWith("_") && typeof v === "number" && v > 0 && !fixed.has(k))
      .map(([k, v]) => ({ key: k, label: labels[k] ?? k, budget: v, left: v - (actuals[k] || 0) - (committedByCat[k] || 0) }));
    return freeToSpend({ today: new Date(), accounts: spendAccounts, toggles: spendToggles, expected: contributionItems, budget });
  }, [contributionItems, expenses, actuals, committedByCat, spendAccounts, spendToggles]);
  /* What Home's money card shows, for the Transactions pill that says it is "the same number as on Home"
     (walkthrough 3 Nov 2026: it showed the flexible-budget figure instead). With a bank and a paycheck:
     Until payday, cash after bills less the everyday estimate. Otherwise the everyday budget left this month. */
  const homeLeft = useMemo((): { amount: number; untilIso: string } | null => {
    const now = new Date();
    const view = untilPayday(freeResult, homeBills.map((b) => b.description));
    if (view) {
      const rows = recentTransactions.filter((t) => t.transaction_type === "expense")
        .map((t) => ({ date: t.date.slice(0, 10), usd: toUSD(netAmt(t), t.currency ?? defaultCurrency, rates), description: t.description ?? "", category: t.category ?? "other" }));
      const monthly = Object.entries(freedomExpenses).filter(([k]) => !k.startsWith("_")).reduce((t, [, v]) => t + ((v as number) || 0), 0);
      const estimate = paydaySpending({ today: now, days: view.days, rows, bills: homeBills, budget: freedomExpenses as Record<string, number>, monthlyBudget: monthly > 0 ? monthly : null });
      const remaining = paydayRemainder(view.free, estimate?.amount ?? null, 0);
      return remaining === null ? null : { amount: remaining, untilIso: view.payday.iso };
    }
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const monthRows = recentTransactions.filter((t) => t.date.startsWith(key))
      .map((t) => ({ ...t, usd: toUSD(netAmt(t), t.currency ?? defaultCurrency, rates) }));
    const typed = Object.fromEntries(Object.entries(expenses).filter((e): e is [string, number] => typeof e[1] === "number"));
    const left = everydayLeft({ budget: typed, bills: homeBills, spreadCategories, monthRows });
    if (left.everydayBudget <= 0) return null;
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { amount: left.left, untilIso: `${key}-${String(end.getDate()).padStart(2, "0")}` };
  }, [freeResult, homeBills, recentTransactions, rates, defaultCurrency, freedomExpenses, expenses, spreadCategories]);
  const actualIncome = useMemo(
    () => rawActuals
      .filter(e => e.transaction_type === "income")
      .reduce((s, e) => s + toUSD(e.amount, e.currency, rates), 0),
    [rawActuals, rates]
  );
  const actualExpenses = useMemo(
    () => rawActuals
      .filter(e => e.transaction_type === "expense")
      .reduce((s, e) => s + toUSD(netAmt(e), e.currency, rates), 0),
    [rawActuals, rates]
  );
  const prevIncome = useMemo(
    () => rawPrevActuals
      .filter(e => e.transaction_type === "income")
      .reduce((s, e) => s + toUSD(e.amount, e.currency, rates), 0),
    [rawPrevActuals, rates]
  );
  const prevExpenses = useMemo(
    () => rawPrevActuals
      .filter(e => e.transaction_type === "expense")
      .reduce((s, e) => s + toUSD(netAmt(e), e.currency, rates), 0),
    [rawPrevActuals, rates]
  );
  const saveTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLoaded   = useRef(false);
  const quietSave  = useRef(false);
  const plaidFetchedAt = useRef<number>(0);
  const [profileLoading, setProfileLoading] = useState(true);
  // A failed read is not a new account: keep the plan hidden, never open the
  // welcome form and never auto-save defaults over the saved row.
  const [planLoadFailed, setPlanLoadFailed] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [tourOpen,       setTourOpen]       = useState(false);
  function closeTour() {
    setTourOpen(false);
    try { localStorage.setItem('uf_tour_done', '1') } catch {}
  }

  const openTransactions = () => {
    setCashflowSubTab("cashflow");
    openDashboardTab("cashflow");
  };

  const openDashboardTab = (nextTab: TabKey) => {
    setTab(nextTab);
    if (nextTab !== "fire-calculator") setFireCalcSubTab("menu");
  };

  const openMobilePrimary = (key: MobilePrimaryKey) => {
    if (key === "home") openDashboardTab("overview");
    if (key === "cashflow") { setCashflowSubTab("cashflow"); openDashboardTab("cashflow"); }
    if (key === "plan") { setFireCalcSubTab("menu"); openDashboardTab("fire-calculator"); }
    if (key === "profile") openDashboardTab("profile");
  };

  const isMobilePrimaryActive = (key: MobilePrimaryKey) => {
    if (key === "home") return tab === "overview";
    if (key === "cashflow") return MONEY_SECTIONS.some(s => s.tab === tab);
    if (key === "plan") return tab === "fire-calculator" || tab === "expat-fire" || tab === "goals" || tab === "contributions" || tab === "account-setup" || tab === "citizenship" || tab === "learning-hub";
    return tab === "profile";
  };


  // Refresh actuals when returning from Transactions, including after the first add or import.
  useEffect(() => {
    if (!userId) return;
    let active = true;

    // Fetch current-month and previous-month actuals
    // Use gte/lt instead of LIKE — more reliable on PostgreSQL date columns
    const nowD = new Date();
    const thisStart = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}-01`;
    const nextMonthD = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 1);
    const thisEnd = `${nextMonthD.getFullYear()}-${String(nextMonthD.getMonth() + 1).padStart(2, '0')}-01`;
    const prevD = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1);
    const prevStart = `${prevD.getFullYear()}-${String(prevD.getMonth() + 1).padStart(2, '0')}-01`;

    fetchAllPages((from, to) => supabase.from("expenses").select("category, amount, refund_amount, currency, transaction_type")
      .eq("user_id", userId)
      .gte("date", thisStart)
      .lt("date", thisEnd)
      .order("id")
      .range(from, to))
      .then(({ data: expData }) => {
        if (active && expData) {
          setRawActuals(expData.map(e => ({ category: e.category, amount: e.amount, refund_amount: e.refund_amount || 0, currency: e.currency ?? "USD", transaction_type: e.transaction_type ?? "expense" })));
        }
      });

    fetchAllPages((from, to) => supabase.from("expenses").select("category, amount, refund_amount, currency, transaction_type")
      .eq("user_id", userId)
      .gte("date", prevStart)
      .lt("date", thisStart)
      .order("id")
      .range(from, to))
      .then(({ data: prevData }) => {
        if (active && prevData) {
          setRawPrevActuals(prevData.map(e => ({ category: e.category, amount: e.amount, refund_amount: e.refund_amount || 0, currency: e.currency ?? "USD", transaction_type: e.transaction_type ?? "expense" })));
        }
      });

    const historyStartDate = new Date(nowD.getFullYear(), nowD.getMonth() - 36, nowD.getDate());
    const historyStart = `${historyStartDate.getFullYear()}-${String(historyStartDate.getMonth() + 1).padStart(2, '0')}-${String(historyStartDate.getDate()).padStart(2, '0')}`;
    // Every page: this read used to stop at the first 1,000 rows, oldest
    // first, so a busy account never loaded its recent months at all.
    fetchAllPages((from, to) => supabase.from("expenses").select("date, amount, refund_amount, currency, transaction_type, tags, category, sub_category, description, plaid_account_id")
      .eq("user_id", userId)
      .gte("date", historyStart)
      .order("date", { ascending: true })
      .order("id")
      .range(from, to))
      .then(async ({ data: txData }) => {
        if (!active) return;
        if (!txData) { setTransactionHistory("error"); return; }
        if (txData.length === 0) {
          const { data: olderRows } = await supabase.from("expenses").select("id")
            .eq("user_id", userId).limit(1);
          if (!active) return;
          setTransactionHistory(olderRows ? olderRows.length === 0 ? "empty" : "ready" : "error");
        } else {
          setTransactionHistory("ready");
        }
        setRecentTransactions(txData.map(tx => ({
          date: tx.date,
          amount: tx.amount,
          refund_amount: tx.refund_amount || 0,
          currency: tx.currency ?? "USD",
          transaction_type: tx.transaction_type ?? "expense",
          tags: tx.tags || [],
          category: tx.category ?? "other",
          description: tx.description ?? "",
          sub_category: tx.sub_category ?? null,
          plaid_account_id: tx.plaid_account_id ?? null,
        })));
      });

    return () => { active = false; };
  }, [userId, tab, cashflowSubTab]);

  // Load from Supabase on mount
  useEffect(() => {
    fetch("https://api.frankfurter.app/latest?from=USD")
      .then(r => r.json())
      .then(d => { if (d.rates) setRates({ ...FALLBACK_RATES, ...d.rates }); setRatesStatus(d.rates ? "live" : "failed"); })
      .catch(() => setRatesStatus("failed"));

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { window.location.href = "/login"; return; }

      setUserId(session.user.id);
      setUserEmail(session.user.email ?? "");
      setUserJoinedAt(session.user.created_at ?? "");

      supabase
        .from("profiles")
        .select("default_currency, preferred_currencies")
        .eq("user_id", session.user.id)
        .maybeSingle()
        .then(({ data: profile }) => {
          if (profile?.default_currency) setDefaultCurrency(profile.default_currency);
          if (profile?.preferred_currencies) setPreferredCurrencies(profile.preferred_currencies as string[]);
          if (!profile?.default_currency) {
            try {
              const raw = localStorage.getItem("uf_calc_prefill");
              if (raw) {
                const prefill = JSON.parse(raw) as { defaultCurrency?: string };
                if (prefill.defaultCurrency) {
                  setDefaultCurrency(prefill.defaultCurrency);
                  setPreferredCurrencies([prefill.defaultCurrency]);
                  // .then(), not void: a query builder sends nothing until it
                  // is awaited or .then()'d, so this save never happened and
                  // the choice was lost on any other device.
                  supabase.from("profiles").upsert(
                    {
                      user_id: session.user.id,
                      default_currency: prefill.defaultCurrency,
                      preferred_currencies: [prefill.defaultCurrency],
                      updated_at: new Date().toISOString(),
                    },
                    { onConflict: "user_id" },
                  ).then(({ error }) => {
                    if (error) console.warn("[profile] saving the onboarding currency failed:", error.message);
                  });
                }
              }
            } catch {}
          }
        });

      // The greeting's name: the one saved in Profile, then the sign-in
      // provider's. Never the email handle: "Good afternoon, ngjohn101"
      // reads like a bug (page rating, 5 Nov 2026).
      // The provider's name comes from the session already in hand. A second
      // supabase.auth.getUser() here took the auth lock while the rest of the
      // load held it; when another request stole the lock it rejected, the
      // whole Promise.all with it, and the greeting lost the saved name too
      // (Sentry UNTILFIRE-WEB-8, unhandled rejection on /dashboard).
      const providerName = (session.user.user_metadata?.full_name as string | undefined) || "";
      supabase.from("profiles").select("display_name").eq("user_id", session.user.id).maybeSingle()
        .then(({ data: p }) => {
          const saved = (p?.display_name as string | null | undefined)?.trim();
          setUserName(saved || providerName);
        }, () => setUserName(providerName));

      // Bills already committed for the rest of this month. Budget "remaining"
      // is misleading without them: money earmarked for rent is not money you
      // can spend, and until now the two tabs never spoke to each other.
      supabase.from("expected_payments")
        .select("id, amount, currency, transaction_type, due_date, completed_at, category, description, recurrence, match_merchant, sub_category, lease_ends_on, lease_rise_pct")
        .eq("user_id", session.user.id)
        .is("completed_at", null)
        // Both directions. The contribution forecast needs income — payday
        // is when there is money to contribute — and the Budget tab's
        // committed totals below filter back down to expenses themselves.
        // No date bound: the forecast only expands what falls in its own
        // window, and the day-to-day estimate needs every listed bill — an
        // annual one paid last month must still come out of last month's
        // needs, exactly as it does in the month view in Expected.
        .then(({ data: cmt }) => {
          if (cmt) setCommittedRows(cmt as CommittedRow[]);
        });

      // Fetch Plaid account balances
      fetch("/api/plaid/accounts", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).then(r => r.ok ? r.json() : null).then(d => {
        if (d?.accounts) setPlaidAccounts(d.accounts);
      }).catch(() => {}).finally(() => setBanksLoaded(true));

      supabase.from("user_budget").select("*").eq("user_id", session.user.id).maybeSingle().then(({ data, error }) => {
        if (error) {
          console.error("[dashboard] loading saved plan", error);
          setPlanLoadFailed(true);
          return;
        }
        // Consume calculator wizard prefill (written by landing page before login redirect)
        let prefill: import("@/lib/journey").CalculatorPrefill = {};
        let hadPrefill = false;
        try {
          const raw = localStorage.getItem("uf_calc_prefill");
          if (raw) { hadPrefill = true; prefill = JSON.parse(raw); localStorage.removeItem("uf_calc_prefill"); }
        } catch {}
        // Home explains, once, why its date can differ from the calculator's (walkthrough 3 Nov 2026).
        try {
          if (hadPrefill && prefill.retireYear) localStorage.setItem("uf_calc_handoff", JSON.stringify({ year: prefill.retireYear, ageAssumed: !prefill.currentAge }));
        } catch {}
        const prefillIncome = prefill.monthlyIncome ?? prefill.income;
        if (prefill.defaultCurrency) {
          setDefaultCurrency(prefill.defaultCurrency);
          setPreferredCurrencies((prev) => (prev.length > 0 ? prev : [prefill.defaultCurrency!]));
        }

        if (data) {
          setIncome(prefillIncome || data.income || 0);
          const raw = data.expenses || {};
          const fp  = raw._fire_profile || {};
          const { _fire_profile: _, _custom_cats: _cc, _custom_subcats: _cs, _budget_local: local, ...budgetExpenses } = raw;
          // Typed in the account's own currency (D-86): converted to USD at today's rate, above.
          if (local && typeof local === "object") setBudgetLocal(local);
          const mergedExpenses = Object.fromEntries(EXPENSE_CATEGORIES.map(c => [c.key, 0])) as Record<string, number>;
          Object.assign(mergedExpenses, budgetExpenses);
          setExpenses(mergedExpenses);
          // Apply wizard spend estimate only when existing budget is all-zero
          const hasAnyExpense = Object.values(mergedExpenses).some(v => (v as number) > 0);
          if (!hasAnyExpense && prefill.monthlySpendEstimate) {
            setExpenses(prev => ({ ...prev, other: prefill.monthlySpendEstimate! }));
          }
          setFireAge(data.fire_age || 30);
          setK401(fp.k401 || data.fire_assets || 0);
          setRothIRA(fp.rothIRA || 0);
          setTaxable(fp.taxable || 0);
          // Seed cashSavings from wizard portfolio balance when no existing data
          setCashSavings(fp.cashSavings || (prefill.portfolioBalance && prefill.portfolioBalance > 0 ? prefill.portfolioBalance : 0));
          setTotalDebt(fp.totalDebt || 0);
          setMortgages(loadMortgages(fp));
          setMortgageTerms(fp.mortgageTerms && typeof fp.mortgageTerms === "object" ? fp.mortgageTerms : {});
          setHomeValue(Number(fp.homeValue) > 0 ? Number(fp.homeValue) : 0);
          setSpreadCategories(Array.isArray(fp.spreadCategories) ? fp.spreadCategories.filter((k: unknown) => typeof k === "string") : []);
          setAccountShares(readAccountShares(fp.accountShares));
          setCategoryNeeds(fp.categoryNeeds && typeof fp.categoryNeeds === "object" && !Array.isArray(fp.categoryNeeds) ? fp.categoryNeeds : {});
          setComparisons(Array.isArray(fp.comparisons) ? fp.comparisons.filter((c: LifeVersion) => c && typeof c.id === "string" && Array.isArray(c.changes)) : []);
          setContributionDone(fp.contributionDone && typeof fp.contributionDone.iso === "string" ? { iso: fp.contributionDone.iso, amount: Number(fp.contributionDone.amount) || 0 } : null);
          // 0.07 was the typed default every profile saved before growth could be
          // chosen (D-24), so it means "never chosen": use today's measured default.
          setGrowthRate(fp.growthRate && fp.growthRate !== 0.07 ? fp.growthRate : (prefill.realReturn || REAL_RETURN));
          setWithdrawalRate(fp.withdrawalRate || 0.04);
          setCityName(fp.cityName || prefill.cityName || "");
          setRetirementCityName(fp.retirementCityName || "");
          setRetirementCityCol(fp.retirementCityCol || 0);
          setLifestyleMultiplier(fp.lifestyleMultiplier || 1.0);
          setTaxEnabled(fp.taxEnabled ?? false);
          setRetirementTaxRate(fp.retirementTaxRate ?? 0.15);
          setRothPct(fp.rothPct ?? 0);
          setPlanSettings(fp.plan && typeof fp.plan === "object" ? fp.plan : {});
        } else {
          // New user — no saved budget yet, seed everything from wizard
          if (prefillIncome) setIncome(prefillIncome);
          if (prefill.monthlySpendEstimate) setExpenses(prev => ({ ...prev, other: prefill.monthlySpendEstimate! }));
          if (prefill.currentAge) setFireAge(prefill.currentAge);
          if (prefill.cityName) setCityName(prefill.cityName);
          if (prefill.portfolioBalance && prefill.portfolioBalance > 0) setCashSavings(prefill.portfolioBalance);
          if (prefill.realReturn) setGrowthRate(prefill.realReturn);
        }
        isLoaded.current = true;
        // Loading itself triggers one save (to store normalised values); it is
        // not a change the person made, so it is not announced as "Saved".
        quietSave.current = true;
        setTimeout(() => { quietSave.current = false; }, 2500);
        setProfileLoading(false);
        if (!sessionStorage.getItem('uf_dv')) {
          sessionStorage.setItem('uf_dv', '1');
          trackDashboardFirstView({ hadCalculatorPrefill: hadPrefill, viaUpgrade: wasUpgradedRef.current });
          // A creator's /r/<code> link left a cookie; the server credits this
          // account to them if it is new (D-27). Fire and forget.
          fetch("/api/referrals/claim", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } })
            .then((r) => r.json()).then((d) => { if (d?.referred) setReferredTrial(true); }).catch(() => {});
        } else {
          fetch("/api/referrals/claim", { headers: { Authorization: `Bearer ${session.access_token}` } })
            .then((r) => r.json()).then((d) => { if (d?.referred) setReferredTrial(true); }).catch(() => {});
        }
      });
      // Load net worth snapshot history for the "actual progress" chart line.
      // The user_id filter is redundant against today's RLS, which already
      // scopes this to the owner — but it is the only client-side read that
      // relies on RLS alone, so it is the only one that would silently start
      // returning a partner's rows when the household peer-read policies land
      // (docs/design/family-accounts.md). Interleaved with limit(120) that
      // renders a wrong line rather than an obviously merged one.
      supabase.from("net_worth_snapshots")
        .select("portfolio_value, captured_at")
        .eq("user_id", session.user.id)
        .order("captured_at", { ascending: false })
        .limit(120)
        .then(({ data: snaps }) => { if (snaps) setNwSnapshots([...snaps].reverse()); });
      supabase.from("net_worth_snapshots")
        .select("net_worth, captured_at")
        .eq("user_id", session.user.id)
        .not("net_worth", "is", null)
        .order("captured_at", { ascending: false })
        .limit(400)
        .then(({ data: rows }) => { if (rows) setNwHistory([...rows].reverse() as { net_worth: number; captured_at: string }[]); });
    });
  }, []);

  // One net worth row per day, written once the plan and the banks have loaded
  // (a figure taken earlier would leave connected accounts out). A changed
  // figure later the same day adds a row; the line keeps the day's last one.
  // Coinbase view-only balance (USD); null until asked, so the snapshot waits for it.
  const [cryptoUsd, setCryptoUsd] = useState<number | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { setCryptoUsd(0); return; }
      const r = await fetch("/api/coinbase", { headers: { Authorization: `Bearer ${session.access_token}` } }).catch(() => null);
      const d = r?.ok ? await r.json().catch(() => null) : null;
      setCryptoUsd(d?.connected ? Number(d.balance_usd) || 0 : 0);
    });
  }, []);
  const netWorthToday = fullNetWorth({ k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, homeValue, plaidAccounts, cryptoUsd: cryptoUsd ?? 0 });
  useEffect(() => {
    if (profileLoading || !banksLoaded || nwHistory === null || !userId || cryptoUsd === null) return;
    const today = new Date().toISOString().slice(0, 10);
    const last = nwHistory[nwHistory.length - 1];
    if (last && last.captured_at.slice(0, 10) === today && Math.round(Number(last.net_worth)) === Math.round(netWorthToday)) return;
    if (!last && netWorthToday === 0) return;
    const t = setTimeout(() => {
      const row = { user_id: userId, portfolio_value: effectiveInvested(), net_worth: Math.round(netWorthToday), captured_at: new Date().toISOString() };
      supabase.from("net_worth_snapshots").insert(row).then(({ error }) => {
        if (!error) setNwHistory((prev) => [...(prev ?? []), { net_worth: row.net_worth, captured_at: row.captured_at }]);
      });
    }, 3000);
    return () => clearTimeout(t);
    function effectiveInvested() {
      const e = effectiveBalances({ k401, rothIRA, taxable, cashSavings, plaidAccounts });
      return e.k401 + e.rothIRA + e.taxable + e.cashSavings;
    }
  }, [profileLoading, banksLoaded, nwHistory, userId, netWorthToday, cryptoUsd]); // eslint-disable-line react-hooks/exhaustive-deps

  // Show onboarding modal for new users (income=0, never dismissed)
  useEffect(() => {
    if (!profileLoading && income === 0 && !localStorage.getItem('uf_onboarding_dismissed')) {
      setOnboardingOpen(true);
    }
  }, [profileLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep startup calm: do not auto-open the survey.
  // The feedback widget remains available when users choose to send feedback.

  // Warn if user closes the tab while a save is in flight
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (saveStatus === "saving") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveStatus]);

  // Auto-save with 1s debounce
  useEffect(() => {
    if (!isLoaded.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (!quietSave.current) setSaveStatus("saving");
    saveTimer.current = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const fireProfile = { k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly, growthRate, withdrawalRate, cityName, retirementCityName, retirementCityCol, lifestyleMultiplier, taxEnabled, retirementTaxRate, rothPct, plan: planSettings, mortgages, mortgageTerms, contributionDone, comparisons };
      // Read first so this write can't clobber _custom_cats/_custom_subcats written
      // independently (and asynchronously) by useCustomCategories().
      const { data: existingRow, error: readError } = await supabase.from("user_budget").select("expenses").eq("user_id", session.user.id).maybeSingle();
      if (readError) {
        setSaveStatus("error");
        setTimeout(() => setSaveStatus("idle"), 6000);
        return;
      }
      const existingExpenses = (existingRow?.expenses as Record<string, unknown>) || {};
      const preserved: Record<string, unknown> = {};
      if (existingExpenses._custom_cats !== undefined) preserved._custom_cats = existingExpenses._custom_cats;
      if (existingExpenses._custom_subcats !== undefined) preserved._custom_subcats = existingExpenses._custom_subcats;
      const localRate = defaultCurrency !== "USD" ? rates[defaultCurrency] ?? FALLBACK_RATES[defaultCurrency] : undefined;
      if (budgetLocalPending.current) { if (existingExpenses._budget_local !== undefined) preserved._budget_local = existingExpenses._budget_local; }
      else if (localRate) preserved._budget_local = {
        currency: defaultCurrency,
        values: Object.fromEntries(Object.entries(expenses).filter(([k, v]) => !k.startsWith("_") && typeof v === "number").map(([k, v]) => [k, Math.round((v as number) * localRate * 100) / 100])),
      };
      // This month's budget, so past months keep theirs on the phone too (D-86).
      const now = new Date(), monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      preserved._budget_history = { ...((existingExpenses._budget_history as Record<string, unknown>) ?? {}),
        [monthKey]: Object.fromEntries(Object.entries(expenses).filter(([k, v]) => !k.startsWith("_") && typeof v === "number")) };
      const { error: saveError } = await supabase.from("user_budget").upsert({
        user_id:     session.user.id,
        income,
        // Keep fields the dashboard does not own (the app's Today progress, D-73) by layering this save over what is stored.
        expenses:    { ...expenses, ...preserved, _fire_profile: { ...((existingExpenses._fire_profile as Record<string, unknown>) ?? {}), ...fireProfile } },
        fire_age:    fireAge,
        fire_assets: k401, // keep backwards-compatible
        updated_at:  new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (saveError) {
        setSaveStatus("error");
        setTimeout(() => setSaveStatus("idle"), 6000);
      } else {
        if (quietSave.current) { quietSave.current = false; setSaveStatus("idle"); }
        else { setSaveStatus("saved"); setTimeout(() => setSaveStatus("idle"), 2000); }
        // Capture net worth snapshot when portfolio value changes
        const currentInvestable = k401 + rothIRA + taxable + cashSavings;
        if (currentInvestable !== lastSnapshotRef.current) {
          lastSnapshotRef.current = currentInvestable;
          supabase.from("net_worth_snapshots").insert({
            user_id: session.user.id,
            portfolio_value: currentInvestable,
          }).then(({ error }) => {
            if (!error) setNwSnapshots(prev => {
              const today = new Date().toISOString().slice(0, 10);
              const filtered = prev.filter(s => s.captured_at.slice(0, 10) !== today);
              return [...filtered, { portfolio_value: currentInvestable, captured_at: new Date().toISOString() }];
            });
          });
        }
      }
    }, 1000);
  }, [income, expenses, fireAge, k401, rothIRA, taxable, cashSavings, totalDebt, mortgageBalance, mortgageMonthly, growthRate, withdrawalRate, cityName, retirementCityName, retirementCityCol, lifestyleMultiplier, planSettings, mortgages, mortgageTerms, contributionDone, comparisons]);

  async function refreshPlaidAccounts() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const r = await fetch("/api/plaid/accounts", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    }).catch(() => null);
    if (!r?.ok) return;
    const d = await r.json().catch(() => null);
    if (d?.accounts) setPlaidAccounts(d.accounts);
  }

  async function refreshPlaidHoldings() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setHoldingsLoading(true);
    try {
      const r = await fetch("/api/plaid/holdings", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).catch(() => null);
      if (!r?.ok) return;
      const d = await r.json().catch(() => null);
      if (d?.holdings) setPlaidHoldings(d.holdings);
      if (d?.securities) setPlaidSecurities(d.securities);
      if (d?.needs_reconnect) setHoldingsNeedsReconnect(d.needs_reconnect);
    } finally {
      setHoldingsLoading(false);
    }
  }

  return (
    <>
      <style>{`
        /* Theme tokens live in app/globals.css — see docs/design/design-system.md.
           They were moved out of here because defining them in a page component
           is why dark mode only ever worked on this one route. */

        *, *::before, *::after { box-sizing: border-box; }
        body { background: var(--uf-ground); color: var(--uf-ink); font-family: var(--uf-font); margin: 0; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        input[type=range] { -webkit-appearance: none; height: 4px; border-radius: 2px; background: var(--uf-border); outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: var(--uf-green); border: 3px solid var(--uf-ground); cursor: pointer; box-shadow: 0 0 0 2px var(--uf-green); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: var(--uf-border); border-radius: 4px; }

        .uf-card { background: var(--uf-surface); border: 1px solid var(--uf-border); border-radius: var(--uf-r-card); padding: 20px 24px; }
        .uf-card-glow { box-shadow: 0 0 0 1px rgba(6,78,59,0.3), 0 0 24px rgba(6,78,59,0.08); border-color: rgba(6,78,59,0.35) !important; }
        .uf-tag { font-size: 11px; padding: 3px 9px; border-radius: 20px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; }

        .uf-shell { display: flex; min-height: 100vh; }
        .uf-sidebar { width: 248px; min-height: 100vh; position: sticky; top: 0; height: 100vh; overflow-y: auto; background: var(--uf-surface); border-right: 1px solid var(--uf-border); display: flex; flex-direction: column; flex-shrink: 0; }
        .uf-main { flex: 1; overflow-y: auto; min-width: 0; }
        .uf-content { padding: 32px 36px 60px; max-width: 1152px; margin: 0 auto; }
        /* Explore's globe fills everything right of the sidebar (computer only; the phone keeps its padding). */
        @media (min-width: 901px) { .uf-content.uf-content-bleed { padding: 0; max-width: none; } }

        .uf-sidebar-logo { padding: 22px 20px 20px; font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 800; color: var(--uf-ink); letter-spacing: -0.04em; text-decoration: none; display: block; border-bottom: 1px solid var(--uf-border); }
        .uf-sidebar-logo span { color: var(--uf-teal); }
        .uf-sidebar-freedom { padding: 14px 20px; border-bottom: 1px solid var(--uf-border); display: flex; flex-direction: column; gap: 2px; }
        .uf-sidebar-freedom-label { font-size: 12px; font-weight: 600; color: var(--uf-ink-2); }
        .uf-sidebar-freedom-value { align-self: flex-start; margin-top: 2px; background: var(--uf-yellow); color: #151719; border-radius: 999px; padding: 3px 10px; font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; font-family: 'Inter', sans-serif; }
        .uf-budget-grid { display: grid; grid-template-columns: 1fr 260px; gap: 16px; align-items: start; }
        @media (max-width: 720px) { .uf-budget-grid { grid-template-columns: 1fr; } }
        .uf-budget-row { display: grid; grid-template-columns: 68px 1fr auto; align-items: center; gap: 16px; padding: 10px 18px; margin: 0 -18px; border-bottom: 1px solid var(--uf-border); border-radius: 8px; transition: background 0.12s; cursor: pointer; }
        .uf-budget-figs { text-align: right; display: flex; flex-direction: column; gap: 2px; }
        /* Narrow: the figures column has nowrap money in it, so at phone width
           the 1fr collapses and the note runs underneath the amount. Drop the
           figures to their own line instead of letting the two columns fight. */
        @media (max-width: 560px) {
          .uf-budget-row { grid-template-columns: 58px 1fr; gap: 12px; }
          .uf-budget-figs { grid-column: 2; text-align: left; }
        }
        .uf-budget-row:last-child { border-bottom: none; }
        .uf-budget-row:hover { background: var(--uf-surface); }
        .uf-budget-pencil { opacity: 0; transition: opacity 0.12s; }
        .uf-budget-row:hover .uf-budget-pencil { opacity: 1; }
        .uf-sidebar-nav { padding: 16px 10px 4px; display: flex; flex-direction: column; gap: 2px; }
        .uf-sidebar-item { display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 999px; font-size: 14px; font-weight: 700; color: var(--uf-text-2); cursor: pointer; border: 1px solid transparent; transition: background-color 160ms ease, color 160ms ease; background: transparent; width: 100%; text-align: left; font-family: 'Inter', sans-serif; }
        .uf-sidebar-item:hover { background: var(--uf-surface-2); color: var(--uf-ink); }
        /* You are here: freedom yellow with fixed dark ink in both themes, no outline. */
        .uf-sidebar-item.active { background: var(--uf-yellow); border-color: transparent; color: #151719; }
        .uf-sidebar-icon { width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; color: inherit; }
        .uf-sidebar-bottom { margin-top: auto; padding: 14px 16px; border-top: 1px solid var(--uf-border); display: flex; flex-direction: column; gap: 8px; }

        .uf-sidebar-sub-nav { display: flex; flex-direction: column; gap: 1px; margin: 2px 0 4px; padding: 0 10px 0 28px; }
        .uf-sidebar-sub-item { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--uf-text-2); cursor: pointer; border: none; background: transparent; width: 100%; text-align: left; font-family: 'Inter', sans-serif; transition: all 0.13s; position: relative; }
        .uf-sidebar-sub-item::before { content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 4px; height: 4px; border-radius: 50%; background: var(--uf-border); transition: all 0.13s; }
        .uf-sidebar-sub-item:hover { background: var(--uf-surface-2); color: var(--uf-ink); }
        .uf-sidebar-sub-item:hover::before { background: var(--uf-green); }
        .uf-sidebar-sub-item.active { color: var(--uf-ink); font-weight: 800; }
        .uf-sidebar-sub-item.active::before { background: var(--uf-green); width: 6px; height: 6px; }
        .dark .uf-sidebar-sub-item:hover { background: var(--uf-surface-2); color: var(--uf-ink); }
        .dark .uf-sidebar-sub-item.active { color: var(--uf-ink); }
        .dark .uf-sidebar-sub-item.active::before { background: var(--uf-green); }
        .uf-sidebar-sub-item:has(.uf-sidebar-sub-icon)::before { display: none; }
        .uf-sidebar-sub-icon { flex: none; color: var(--uf-ink-3); transition: color 0.13s; }
        .uf-sidebar-sub-item:hover .uf-sidebar-sub-icon { color: var(--uf-ink-2); }
        .uf-sidebar-sub-item.active:has(.uf-sidebar-sub-icon) { background: var(--uf-surface-2); }
        .uf-sidebar-sub-item.active .uf-sidebar-sub-icon { color: var(--uf-ink); }
        /* Desktop has the sidebar, which already carries all three nav levels —
           the horizontal switches are the mobile equivalent and would just
           duplicate it. These class names must match the ones in the JSX:
           they had drifted to uf-money-/uf-freedom-section-switch, which are
           rendered nowhere, so both bars were showing on desktop. */
        @media(min-width: 901px) {
          .uf-cashflow-section-switch,
          .uf-plan-section-switch,
          .uf-cashflow-subtab-switch { display: none !important; }
        }



        select option { background: var(--uf-card); color: var(--uf-text); }

        .dark .uf-sidebar-item:hover { background: var(--uf-surface-2); color: var(--uf-ink); }
        .dark .uf-sidebar-item.active { background: var(--uf-yellow); border-color: transparent; color: #151719; }
        .dark .uf-sidebar-logo { color: var(--uf-green); }

        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
        .uf-nav-label-mobile { display: none; }
        .uf-mobile-topbar, .uf-mobile-bottom-nav, .uf-mobile-drawer-backdrop, .uf-mobile-drawer { display: none; }
        .uf-section-switch { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 22px; }
        .uf-section-button { border: 1px solid var(--uf-border); background: var(--uf-card); color: var(--uf-text-2); border-radius: 999px; padding: 9px 13px; font-size: 12px; font-weight: 800; white-space: nowrap; font-family: 'Inter', sans-serif; cursor: pointer; box-shadow: var(--uf-e1); }
        .uf-section-button.active { border-color: var(--uf-yellow); background: var(--uf-yellow); color: #151719; }
        .uf-holdings-grid { display: grid; grid-template-columns: 80px minmax(0, 1fr) 80px 90px 100px; gap: 8px; min-width: 0; }
        .uf-holdings-grid > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        @media(max-width: 900px) {
          .uf-shell { flex-direction: column; min-height: 100dvh; }
          .uf-sidebar { display: none; }
          .uf-mobile-topbar { display: flex; position: fixed; top: 0; left: 0; right: 0; z-index: 120; height: calc(56px + env(safe-area-inset-top, 0px)); padding: calc(8px + env(safe-area-inset-top, 0px)) 16px 8px; background: var(--uf-topbar-glass); border-bottom: 1px solid var(--uf-border); backdrop-filter: blur(14px); align-items: center; gap: 12px; }
          .uf-mobile-menu-button { width: 40px; height: 40px; border: 1px solid var(--uf-border); background: var(--uf-card); color: var(--uf-text); border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
          .uf-mobile-top-title { display: flex; flex-direction: column; min-width: 0; flex: 1; }
          .uf-mobile-top-title strong { font-size: 15px; font-weight: 800; color: var(--uf-ink); letter-spacing: -0.02em; }
          .uf-mobile-top-title span { font-size: 11px; color: var(--uf-text-2); font-weight: 600; }
          .uf-mobile-bottom-nav { display: grid; grid-template-columns: repeat(4, 1fr); position: fixed; left: 0; right: 0; bottom: 0; z-index: 120; background: var(--uf-topbar-glass); border-top: 1px solid var(--uf-border); padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px)); box-shadow: var(--uf-e2); }
          .uf-mobile-bottom-item { border: none; background: transparent; color: var(--uf-text-2); border-radius: 14px; min-width: 0; padding: 7px 4px 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; }
          .uf-mobile-bottom-item.active { background: var(--uf-yellow); color: #151719; }
          .uf-mobile-bottom-icon { width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; }
          .uf-mobile-drawer-backdrop { display: block; position: fixed; inset: 0; z-index: 130; background: var(--uf-scrim); opacity: 0; pointer-events: none; transition: opacity 180ms ease; }
          .uf-mobile-drawer-backdrop.open { opacity: 1; pointer-events: auto; }
          .uf-mobile-drawer { display: flex; position: fixed; top: 0; bottom: 0; left: 0; z-index: 140; width: min(86vw, 340px); transform: translateX(-102%); transition: transform 220ms cubic-bezier(0.2,0,0,1); background: var(--uf-drawer-bg); box-shadow: 20px 0 42px rgba(15,23,42,0.2); flex-direction: column; padding: calc(18px + env(safe-area-inset-top, 0px)) 16px calc(18px + env(safe-area-inset-bottom, 0px)); }
          .uf-mobile-drawer.open { transform: translateX(0); }
          .uf-mobile-drawer-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--uf-border); margin-bottom: 10px; }
          .uf-mobile-drawer-close { border: none; background: var(--uf-surface-2); color: var(--uf-text-2); width: 36px; height: 36px; border-radius: 999px; cursor: pointer; font-size: 18px; }
          .uf-mobile-drawer-list { display: flex; flex-direction: column; gap: 4px; overflow-y: auto; padding: 4px 0; }
          .uf-mobile-drawer-item { border: 1px solid transparent; background: transparent; color: var(--uf-text); text-align: left; border-radius: 12px; padding: 12px 12px; cursor: pointer; font-family: 'Inter', sans-serif; display: flex; flex-direction: column; gap: 3px; }
          .uf-mobile-drawer-item strong { font-size: 14px; }
          .uf-mobile-drawer-item span { font-size: 12px; color: var(--uf-text-2); line-height: 1.4; }
          .uf-mobile-drawer-item.active { background: var(--uf-yellow); border-color: transparent; color: #151719; }
          .uf-mobile-drawer-item.active span { color: #3F434C; }
          .uf-mobile-drawer-actions { margin-top: auto; padding-top: 14px; border-top: 1px solid var(--uf-border); display: flex; flex-direction: column; gap: 8px; }
          .uf-mobile-drawer-link { color: var(--uf-text); text-decoration: none; font-size: 13px; font-weight: 800; padding: 10px 12px; border-radius: 10px; background: var(--uf-surface-2); }
          .uf-section-switch { display: flex; gap: 8px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; flex-wrap: nowrap; margin: -2px -16px 18px; padding: 0 16px 2px; }
          .uf-section-switch::-webkit-scrollbar { display: none; }
          .uf-section-button { border: 1px solid var(--uf-border); background: var(--uf-card); color: var(--uf-text-2); border-radius: 999px; padding: 9px 13px; font-size: 12px; font-weight: 800; white-space: nowrap; font-family: 'Inter', sans-serif; cursor: pointer; box-shadow: var(--uf-e1); }
          .uf-section-button.active { border-color: var(--uf-yellow); background: var(--uf-yellow); color: #151719; }
          .uf-main { overflow-y: unset; overflow-x: hidden; }
          .uf-content { padding: calc(72px + env(safe-area-inset-top, 0px)) 16px calc(112px + env(safe-area-inset-bottom, 0px)); }
          .uf-overview-grid-2,
          .uf-overview-grid-3,
          .uf-progress-metrics { grid-template-columns: 1fr !important; }
          .cf-mobile-bar { bottom: calc(82px + env(safe-area-inset-bottom, 0px)) !important; }
          .uf-nav-label-full { display: none; }
          .uf-nav-label-mobile { display: block; white-space: nowrap; overflow: hidden; max-width: 100%; }
          .uf-kpi-grid { display: flex !important; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; scroll-snap-type: x mandatory; grid-template-columns: none !important; }
          .uf-kpi-grid::-webkit-scrollbar { display: none; }
          .uf-kpi-grid > * { flex-shrink: 0 !important; min-width: 130px !important; scroll-snap-align: start; }
          .uf-holdings-grid { grid-template-columns: minmax(56px, 0.9fr) minmax(58px, 0.9fr) minmax(66px, 1fr) minmax(72px, 1fr); gap: 6px; }
          .uf-holdings-security { display: none; }
        }
        @media(max-width: 420px) {
          .uf-card { padding-left: 18px; padding-right: 18px; }
        }
      `}</style>

      {onboardingOpen && (
        <OnboardingModal
          defaultCurrency={defaultCurrency}
          onComplete={(inc, spend, save) => {
            setIncome(toUSD(inc, defaultCurrency, rates));
            setExpenses(prev => ({ ...prev, other: toUSD(spend, defaultCurrency, rates) }));
            setTaxable(toUSD(save, defaultCurrency, rates));
            localStorage.setItem('uf_onboarding_dismissed', '1');
            setOnboardingOpen(false);
          }}
          onDismiss={() => {
            localStorage.setItem('uf_onboarding_dismissed', '1');
            setOnboardingOpen(false);
          }}
        />
      )}
      {tourOpen && !onboardingOpen && (
        <TourModal onClose={closeTour} />
      )}

      <header className="uf-mobile-topbar" aria-label="Mobile dashboard header">
        <Link href="/" className="uf-sidebar-logo" style={{ padding: "0 4px" }}><Logo variant="auto" size={22} /></Link>
        {/* The logo already says UntilFire; the title says where you are (D-54). */}
        <div className="uf-mobile-top-title">
          <strong>{tab === "overview" ? "Home" : tab === "fire-calculator" ? "Freedom Date" : tab === "expat-fire" ? "Explore" : tab === "goals" ? "Goals" : tab === "contributions" ? "Contributions" : tab === "account-setup" ? "Account setup" : tab === "citizenship" ? "Citizenship" : tab === "learning-hub" ? "Learn" : tab === "profile" ? "Profile" : "Money"}</strong>
          {/* Home shows the date in its own card, so the bar doesn't repeat it there (D-108). */}
          {freedomDateCompactLabel && tab !== "overview" && <span>{`Free · ${freedomDateCompactLabel}`}</span>}
        </div>
        <button type="button" onClick={() => window.dispatchEvent(new Event("uf:feedback"))} aria-label="Send feedback" className="uf-mobile-menu-button">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </button>
      </header>

      <nav className="uf-mobile-bottom-nav" aria-label="Primary mobile navigation">
        {MOBILE_PRIMARY_ITEMS.map(item => {
          const active = isMobilePrimaryActive(item.key);
          return (
            <button
              key={item.key}
              className={`uf-mobile-bottom-item ${active ? "active" : ""}`}
              onClick={() => openMobilePrimary(item.key)}
            >
              <span className="uf-mobile-bottom-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: item.svg }} />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <a href="#uf-main" className="uf-skip">Skip to content</a>
      <div className="uf-shell">
        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <aside className="uf-sidebar">
          <Link href="/" className="uf-sidebar-logo"><Logo variant="auto" size={26} /></Link>

          {/* Home's own card shows the date; elsewhere the sidebar keeps it in view (D-108). */}
          {freedomDateLabel && tab !== "overview" && (
            <div className="uf-sidebar-freedom">
              <span className="uf-sidebar-freedom-label">Freedom date</span>
              <span className="uf-sidebar-freedom-value">{freedomDateLabel}</span>
            </div>
          )}

          <nav className="uf-sidebar-nav">
            {SIDEBAR_ITEMS.map(item => {
              const isActive = tab === item.key || (item.activeTabs?.includes(tab) ?? false);
              return (
                <div key={item.key}>
                  <button
                    data-tour-item={item.key}
                    className={`uf-sidebar-item ${isActive ? "active" : ""}`}
                    onClick={() => openDashboardTab(item.key)}
                  >
                    <span className="uf-sidebar-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: item.svg }} />
                    </span>
                    <span className="uf-nav-label-full">{item.label}</span>
                    <span className="uf-nav-label-mobile">{item.mobileLabel ?? item.label}</span>
                  </button>
                  {/* Money's pages on one level: Cashflow's four, then the rest (D-55).
                      Phones keep the section and Cashflow pills instead. */}
                  {isActive && item.key === "cashflow" && (
                    <div className="uf-sidebar-sub-nav">
                      {CASHFLOW_SUB_TABS.map(page => (
                        <button key={page.key} type="button"
                          className={`uf-sidebar-sub-item ${tab === "cashflow" && cashflowSubTab === page.key ? "active" : ""}`}
                          onClick={() => { setCashflowSubTab(page.key); openDashboardTab("cashflow"); }}>
                          <SubIcon label={page.label} />{page.label}
                        </button>
                      ))}
                      {MONEY_SECTIONS.filter(sub => sub.tab !== "cashflow").map(sub => (
                        <button key={sub.tab} type="button" className={`uf-sidebar-sub-item ${tab === sub.tab ? "active" : ""}`} onClick={() => openDashboardTab(sub.tab)}>
                          <SubIcon label={sub.label} />{sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {isActive && item.key === "fire-calculator" && (
                    <div className="uf-sidebar-sub-nav">
                      {PLAN_SECTIONS.map(sub => (
                        <button
                          key={sub.label}
                          className={`uf-sidebar-sub-item ${
                            tab === sub.tab && (!sub.subTab || whatIfOf(fireCalcSubTab) === sub.subTab) ? "active" : ""
                          }`}
                          onClick={() => {
                            if (sub.subTab) setFireCalcSubTab(sub.subTab);
                            openDashboardTab(sub.tab);
                          }}
                        >
                          <SubIcon label={sub.label} />{sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="uf-sidebar-bottom">
            <span role="status" className="uf-t-small" style={{ minHeight: 16, color: saveStatus === "saved" ? "var(--uf-pos-ink)" : "var(--uf-ink-3)" }}>
              {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "✓ Saved" : ""}
            </span>
            <button type="button" onClick={() => window.dispatchEvent(new Event("uf:feedback"))} className="uf-t-small"
              style={{ background: "none", border: "none", color: "var(--uf-ink-2)", cursor: "pointer", font: "inherit", fontSize: 12, padding: "2px 0", textAlign: "left", display: "flex", alignItems: "center", gap: 6 }}>
              <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              Send feedback
            </button>
            <div data-tour-item="profile">
              <UserNav onProfileClick={() => setTab("profile")} isProfileActive={tab === "profile"} />
            </div>
            <button
              onClick={() => setTourOpen(true)}
              style={{ background: "none", border: "none", color: "var(--uf-ink-3)", fontSize: 12, cursor: "pointer", fontFamily: "inherit", padding: "2px 0", textAlign: "left", display: "flex", alignItems: "center", gap: 5 }}
            >
              <span style={{ width: 16, height: 16, borderRadius: "50%", border: "1.5px solid var(--uf-border-2)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>?</span>
              Take a tour
            </button>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────────────── */}
        <main id="uf-main" tabIndex={-1} className="uf-main">
          <MotionScene className={tab === "expat-fire" ? "uf-content uf-content-bleed" : "uf-content"} scene={`${tab}:${cashflowSubTab}:${fireCalcSubTab}`}>
            {upgradedBanner && (
              <Alert
                tone="positive"
                title="Welcome to Pro"
                where="Your bank connections are now unlimited"
                action={
                  <Button size="sm" variant="ghost" aria-label="Dismiss" onClick={() => setUpgradedBanner(false)}>
                    Dismiss
                  </Button>
                }
                style={{ marginBottom: 16 }}
              />
            )}
            {MONEY_SECTIONS.some(s => s.tab === tab) && (
              <nav className="uf-section-switch uf-cashflow-section-switch" aria-label="Money sections">
                {MONEY_SECTIONS.map(item => (
                  <button
                    key={item.label}
                    className={`uf-section-button ${tab === item.tab ? "active" : ""}`}
                    onClick={() => {
                      if (item.tab === "cashflow") setCashflowSubTab("cashflow");
                      openDashboardTab(item.tab);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            )}
            {PLAN_SECTIONS.some(s => s.tab === tab) && (
              <nav className="uf-section-switch uf-plan-section-switch" aria-label="Plan sections">
                {PLAN_SECTIONS.filter(item => TAX_ESTIMATES_AVAILABLE || item.tab !== "citizenship").map(item => (
                  <button
                    key={item.label}
                    className={`uf-section-button ${
                      tab === item.tab && (!item.subTab || whatIfOf(fireCalcSubTab) === item.subTab) ? "active" : ""
                    }`}
                    onClick={() => {
                      if (item.subTab) setFireCalcSubTab(item.subTab);
                      openDashboardTab(item.tab);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            )}
            {/* Household, on Home: it interprets both people's Money and Plan,
                which is rule 3. Renders nothing without a household. */}
            {tab === "overview" && !profileLoading && (
              <div style={{ marginBottom: 24 }}>
                <HouseholdCard displayCurrency={defaultCurrency} />
              </div>
            )}
            {profileLoading && (planLoadFailed ? (
              <div style={{ maxWidth: 560, margin: "var(--uf-s7) auto" }}>
                <Alert tone="warning" title="We couldn't load your plan. Nothing has changed."
                  action={<Button variant="primary" size="sm" onClick={() => window.location.reload()}>Try again</Button>} />
              </div>
            ) : <SavedPlanLoading />)}
            {tab === "overview" && !profileLoading && (
              <DashTab homeValue={homeValue} spreadCategories={spreadCategories} coastRetireAge={compareRetireAge}
                plan={plan}
                contributionFacts={contributionFacts}
                freeResult={freeResult}
                hasUpcomingPayday={nextPayday(contributionItems, new Date()).source === "paycheck"}
                spendingAccounts={spendAccounts}
                onSpendToggle={setSpendToggle}
                onOpenBankSetup={() => { setBankSetupRequested(true); openDashboardTab("assets"); }}
                bills={homeBills}
                onOpenFreeToSpend={() => { setCashflowSubTab("budgets"); setTab("cashflow"); }}
                onOpenNeeds={() => { setCategoriesStart("needs"); setBudgetKey((k) => k + 1); setCashflowSubTab("budgets"); setTab("cashflow"); }}
                userId={userId}
                income={effectiveIncome} expenses={freedomExpenses}
                k401={k401} rothIRA={rothIRA} taxable={taxable} cashSavings={cashSavings}
                totalDebt={totalDebt} mortgageBalance={mortgageBalance}
                mortgageMonthly={mortgageMonthly} growthRate={growthRate}
                withdrawalRate={withdrawalRate}
                actuals={actuals}
                actualIncome={actualIncome}
                actualExpenses={actualExpenses}
                cityName={cityName}
                prevIncome={prevIncome}
                prevExpenses={prevExpenses}
                userName={userName}
                displayCurrency={defaultCurrency}
                displayRates={rates}
                plaidAccounts={plaidAccounts}
                retirementCityCol={retirementCityCol}
                retirementCityName={retirementCityName}
                lifestyleMultiplier={lifestyleMultiplier}
                fireAge={fireAge}
                nwSnapshots={nwSnapshots}
                recentTransactions={recentTransactions}
                plaidHoldings={plaidHoldings}
                budgetMode={budgetMode}
                histMonthsCount={histMonthsCount}
                userJoinedAt={userJoinedAt}
                monthlyNeedsExpenses={emergencyFundMonthlyBase > 0 ? emergencyFundMonthlyBase : undefined}
                spendToggles={spendToggles}
                monthlyWorkCosts={histWorkAvg > 0 ? histWorkAvg : undefined}
                taxEnabled={taxEnabled}
                retirementTaxRate={retirementTaxRate}
                rothPct={rothPct}
                transactionHistory={transactionHistory}
                onOpenTransactions={openTransactions}
                onTabChange={setTab}
                onOpenCompare={() => { setTab("fire-calculator"); setFireCalcSubTab("compare"); }}
                onFreedomDateChange={setFreedomDate}
                budget={expenses}
                expectedRows={committedRows}
                onExpectedAdded={(rows) => setCommittedRows((prev) => [...prev, ...rows])}
                onBillPaid={(id, patch) => setCommittedRows((prev) => "completed_at" in patch ? prev.filter((x) => x.id !== id) : prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))}
                onSetupStep={(step) => {
                  if (step === "income") setTab("income");
                  else if (step === "bank") setTab("assets");
                  else {
                    setPaydaySetupOpen(step === "payday");
                    setCashflowSubTab(step === "budget" ? "budgets" : "expected");
                    openDashboardTab("cashflow");
                  }
                }}
              />
            )}
            {tab === "cashflow" && !profileLoading && (
              <div>
                {/* New look: the page's card holds its one number and the sub-page pills (D-40). Budget shows "left to spend" once, in its own card below, not here too. */}
                <PageSky overlap={false} label={cashflowSubTab === "budgets" ? "Budget" : cashflowSubTab === "expected" ? "Calendar" : "Cashflow"}
                  eyebrow={cashflowSubTab === "budgets" ? undefined : cashflowSubTab === "expected" && homeLeft ? "Left before payday" : "Spent this month"}
                  big={cashflowSubTab === "budgets" ? undefined : fmt(cashflowSubTab === "expected" && homeLeft ? Math.max(0, homeLeft.amount) : actualExpenses, defaultCurrency, rates)}
                  sub={cashflowSubTab !== "budgets" && actualIncome > 0 ? `${fmt(actualIncome, defaultCurrency, rates)} in so far this month` : undefined}>
                  <div className="uf-cashflow-subtab-switch">
                    <PillTabs label="Cashflow" options={CASHFLOW_SUB_TABS} value={cashflowSubTab} onChange={setCashflowSubTab} />
                  </div>
                </PageSky>
                {cashflowSubTab === "cashflow" && <TransactionsTab usualSaving={planFacts.monthlySavings} categoryNeeds={categoryNeeds} budgets={expenses as Record<string, number>} expectedIncome={income} freeToSpend={freeResult} homeLeft={homeLeft} defaultCurrency={defaultCurrency} displayCurrency={defaultCurrency} displayRates={rates} preferredCurrencies={preferredCurrencies} isPro={subscription?.plan === "pro"} onUpgradeClick={() => { setUpgradeSource("cashflow_plaid_limit"); setUpgradeOpen(true); }} />}
                {cashflowSubTab === "expected" && <ExpectedPaymentsTab key={paydaySetupOpen ? "payday-setup" : "expected-payments"} paydaySetup={paydaySetupOpen ? {
                  onSaved: (row) => setCommittedRows((prev) => [...prev.filter((item) => item.id !== row.id), row]),
                  onReturnHome: () => openDashboardTab("overview"),
                } : undefined} userId={userId} defaultCurrency={defaultCurrency} displayCurrency={defaultCurrency} displayRates={rates} preferredCurrencies={preferredCurrencies} budgetMonthlySpending={contributionFacts.budgetMonthlySpending ?? 0} lastMonthSpending={lastMonthSpending} targetMultiple={planFacts.targetPerDollar} plan={sharedPlan} facts={contributionFacts} billDue={billDue} onMarkDone={(d) => {
                  setContributionDone(d);
                  // A finished step: the buddy sees its name only (never the amount).
                  const kind = d ? ladderViewFromPlan(sharedPlan, contributionFacts)?.next?.kind : null;
                  if (kind) void reportBuddyStep(kind);
                }}onOpenTransactions={() => setCashflowSubTab("cashflow")} />}
                {cashflowSubTab === "budgets" && (
                  <BudgetTab transactionHistory={transactionHistory} onOpenTransactions={openTransactions} income={income} setIncome={setIncome} expenses={expenses} setExpenses={setExpenses} actuals={actuals} committedRemaining={committedRemainingUSD} committedByCat={committedByCat} displayCurrency={defaultCurrency} freeResult={freeResult} spendAccounts={spendAccounts} spendToggles={spendToggles} onSpendToggle={setSpendToggle} displayRates={rates} recentTransactions={recentTransactions} bills={homeBills} onOpenUpcoming={() => setCashflowSubTab("expected")} spreadCategories={spreadCategories} categoryNeeds={categoryNeeds}
                    key={budgetKey} onCategoryNeeds={setCategoryNeeds} manageStart={categoriesStart}
                    renderCategories={(start) => <CategoriesTab displayCurrency={defaultCurrency} displayRates={rates} startOn={start} onCategoryNeeds={setCategoryNeeds} />} />
                )}
              </div>
            )}
            {tab === "assets" && profileLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[180, 120, 120].map((h, i) => (
                  <div key={i} style={{ background: "#E2E8F0", borderRadius: 16, height: h, animation: "pulse 1.5s ease-in-out infinite" }} />
                ))}
              </div>
            )}
            {tab === "assets" && !profileLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                <PortfolioOverviewTab homeValue={homeValue} history={nwHistory ?? []}
                  k401={k401} rothIRA={rothIRA} taxable={taxable} cashSavings={cashSavings}
                  totalDebt={totalDebt} mortgageBalance={mortgageBalance}
                  displayCurrency={defaultCurrency}
                  displayRates={rates}
                  plaidAccounts={plaidAccounts}
                  cryptoUsd={cryptoUsd ?? 0} onCryptoUsd={setCryptoUsd}
                />
                <AssetsTab focusBankSetup={bankSetupRequested} accountShares={accountShares} onShareToggle={setAccountShared}
                  totalDebt={totalDebt} mortgageBalance={mortgageBalance}
                  k401={k401} setK401={setK401}
                  rothIRA={rothIRA} setRothIRA={setRothIRA}
                  taxable={taxable} setTaxable={setTaxable}
                  cashSavings={cashSavings} setCashSavings={setCashSavings}
                  growthRate={growthRate} setGrowthRate={setGrowthRate}
                  withdrawalRate={withdrawalRate} setWithdrawalRate={setWithdrawalRate}
                  actualNetCashflow={actualIncome - actualExpenses}
                  displayCurrency={defaultCurrency}
                  displayRates={rates}
                  plaidAccounts={plaidAccounts}
                  onRefreshAccounts={refreshPlaidAccounts}
                  onUpgradeClick={() => { setUpgradeSource("plaid_limit"); setUpgradeOpen(true); }}
                  emergencyFundMonthlyBase={efNeedsBase}
                  efOverride={sharedPlan?.ladder?.efOverride ?? null}
                  plaidHoldings={plaidHoldings}
                  plaidSecurities={plaidSecurities}
                  holdingsNeedsReconnect={holdingsNeedsReconnect}
                  holdingsLoading={holdingsLoading}
                />
              </div>
            )}
            {report && <FreedomReport d={report} money={reportMoney} compact={reportCompact} onClose={() => setReport(null)} onExport={(format, branded) => trackFreedomReportExported({ format, branded })} />}
            {tab === "income" && !profileLoading && (
              <IncomeTab
                income={income} setIncome={setIncome}
                plan={planSettings} onPlanChange={setPlanSettings}
                taxKey={CITIES.find(c => c.name === cityName)?.state ?? ""}
                taxLabel={STATE_TAX[CITIES.find(c => c.name === cityName)?.state ?? ""]?.label ?? ""}
                usTaxHome={usTaxHome}
                displayCurrency={defaultCurrency}
                displayRates={rates}
                paidThisMonth={actualIncome} paidLastMonth={prevIncome} extraPay={extraPay}
                onOpenContributions={() => openDashboardTab("contributions")}
                onOpenTransactions={openTransactions}
              />
            )}
            {tab === "liabilities" && profileLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[100, 100].map((h, i) => (
                  <div key={i} style={{ background: "#E2E8F0", borderRadius: 16, height: h, animation: "pulse 1.5s ease-in-out infinite" }} />
                ))}
              </div>
            )}
            {tab === "liabilities" && !profileLoading && (
              <LiabilitiesTab
                totalDebt={totalDebt} setTotalDebt={setTotalDebt}
                mortgages={mortgages} setMortgages={setMortgages}
                connectedMortgages={connectedMortgages} mortgageTerms={mortgageTerms} setMortgageTerms={setMortgageTerms}
                displayCurrency={defaultCurrency}
                displayRates={rates}
                plaidAccounts={plaidAccounts}
                onRefreshAccounts={refreshPlaidAccounts}
                originals={debtOriginals}
                onOriginal={setDebtOriginal}
                planDebts={sharedPlan?.ladder?.debts ?? []}
              />
            )}
            {tab === "fire-calculator" && !profileLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                {fireCalcSubTab === "menu" && (
                  <>
                    {/* The inputs the freedom date is computed from, next to the
                        date itself. They lived in Profile until 18 Sep 2026. */}
                    <PlanFreedomDate
                      date={planFreedom.exactDate}
                      fireAge={fireAge}
                      years={planFreedom.exactDate ? (planFreedom.exactDate.getTime() - Date.now()) / (365.25 * 24 * 60 * 60 * 1000) : null}
                      growthPct={growthRate * 100}
                      deltaYears={planFreedom.exactDate && planFreedomAtDefault.exactDate
                        ? (planFreedom.exactDate.getTime() - planFreedomAtDefault.exactDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
                        : null}
                      invested={planFacts.invested}
                      target={planFacts.fireTarget}
                      fmtCompact={reportCompact}
                    />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {planFreedom.exactDate && <Button variant="secondary" size="sm" onClick={openReport}>Share one-page plan</Button>}
                      <Button variant="ghost" size="sm" onClick={() => setFireCalcSubTab("compare")}>Compare a different path ›</Button>
                    </div>
                    {planMoves.length > 0 && (
                      <>
                        <div className="uf-t-small" style={{ color: "var(--uf-ink-3)", fontWeight: 700, marginTop: 8 }}>What moves it most</div>
                        <MoneyList>
                          {planMoves.map((m) => (
                            <MoneyRow key={m.key} dot={m.color} icon={m.icon} name={m.label}
                              meta={m.date ? `Lands in ${m.date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}${m.note ? ` · ${m.note}` : ""}` : m.note}
                              value={m.years >= 0.05 ? `−${m.years.toFixed(1)} yrs` : "No change"} valueTone={m.years >= 0.05 ? "var(--uf-pos-ink)" : "var(--uf-ink-3)"} strong={m.years >= 0.05}
                              bar={<MoneyTrack share={planMoves[0].years > 0 ? m.years / planMoves[0].years : 0} color={m.color} label={`${m.label}: ${m.years.toFixed(1)} years sooner`} />} />
                          ))}
                        </MoneyList>
                      </>
                    )}
                    <PlanGoalCard
                      plan={planSettings}
                      onChange={setPlanSettings}
                      currentAnnualSpend={planFacts.currentMonthly * 12}
                      withdrawalRate={withdrawalRate}
                      fireAge={fireAge}
                      freeYears={planFreedom.fireYear}
                      totalYears={planFreedom.totalYear}
                      bridge={planFreedom.bridge}
                      usTaxHome={usTaxHome}
                      displayCurrency={defaultCurrency}
                      displayRates={rates}
                    />
                    <FireAssumptionsCard
                      freedomDateLabel={planFreedom.exactDate ? planFreedom.exactDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : null}
                      spendGoalSet={(planSettings.retirementAnnualSpend ?? 0) > 0}
                      fireAge={fireAge}
                      onFireAgeChange={setFireAge}
                      currentCityName={cityName}
                      onCurrentCityChange={setCityName}
                      retirementMonthly={planFacts.retirementMonthly}
                      moveYear={planSettings.moveYear}
                      movePayMonthly={planSettings.movePayMonthly}
                      onMoveChange={(moveYear, movePayMonthly) => setPlanSettings((p) => ({ ...p, moveYear, movePayMonthly }))}
                      takeHomeMonthly={effectiveIncome}
                      retirementCityName={retirementCityName}
                      retirementCityCol={retirementCityCol}
                      onRetirementCityChange={(name, col) => { if (!cityName) setCityName(name); setRetirementCityName(name); setRetirementCityCol(col); }}
                      lifestyleMultiplier={lifestyleMultiplier}
                      onLifestyleChange={setLifestyleMultiplier}
                      taxKey={CITIES.find(c => c.name === cityName)?.state ?? ""}
                      onTaxKeyChange={handleTaxKeyChange}
                      displayCurrency={defaultCurrency}
                      growthRate={growthRate}
                      onGrowthRateChange={setGrowthRate}
                      taxRow={{
                        on: taxEnabled,
                        summary: taxEnabled ? `${Math.round(retirementTaxRate * 100)}% effective on withdrawals` : "Off: withdrawals counted before tax",
                        editor: (
                          <TaxProfileCard
                        cityName={cityName}
                        income={effectiveIncome}
                        monthlyExpenses={planFacts.retirementMonthly}
                        withdrawalRate={withdrawalRate}
                        taxEnabled={taxEnabled}
                        setTaxEnabled={setTaxEnabled}
                        retirementTaxRate={retirementTaxRate}
                        setRetirementTaxRate={setRetirementTaxRate}
                        rothPct={rothPct}
                        setRothPct={setRothPct}
                        displayCurrency={defaultCurrency}
                        displayRates={rates}
                      />
                        ),
                      }}
                    />
                    <PurchaseImpactPanel
                      currentSavings={planFacts.invested}
                      monthlyContribution={planFacts.monthlySavings}
                      fireTarget={planFacts.fireTarget}
                      annualReturn={growthRate}
                      symbol={new Intl.NumberFormat("en-US", { style: "currency", currency: defaultCurrency }).formatToParts(0).find((x) => x.type === "currency")?.value ?? "$"}
                      toUSD={(n) => toUSD(n, defaultCurrency, rates)}
                      fmtMoney={reportCompact}
                    />

                    <FireCalcMenuTab
                      fireAge={fireAge}
                      onOpenInvestSim={() => setFireCalcSubTab("invest-sim")}
                    />
                  </>
                )}
                {(fireCalcSubTab === "compare" || fireCalcSubTab === "invest-sim") && (
                  <div style={{ marginBottom: 16 }}>
                    <SegmentedControl label="What if" value={fireCalcSubTab}
                      options={[{ value: "compare", label: "Life changes" }, { value: "invest-sim", label: "Investing" }] as const}
                      onChange={(v) => setFireCalcSubTab(v)} />
                  </div>
                )}
                {fireCalcSubTab === "compare" && (
                  <WhatIf pensionWord={usTaxHome ? "retirement accounts" : (n => (n === "Pension" ? "pension" : n))(pensionFor(defaultCurrency, usTaxHome).name)} run={runChanges} ctx={compareCtx} growth={growthRate} retireAge={compareRetireAge} lease={compareLease}
                    m={{ money: (n) => fmt(n, defaultCurrency, rates, true), local: (n) => convertUSDAmount(n, defaultCurrency, rates),
                      toUsd: (n) => (defaultCurrency === "USD" ? n : n / (rates[defaultCurrency] || 1)), currency: defaultCurrency }}
                    saved={comparisons}
                    onSave={(v) => setComparisons((prev) => [...prev.filter((x) => x.id !== v.id), v].slice(-6))}
                    onDelete={(id) => setComparisons((prev) => prev.filter((x) => x.id !== id))}
                    onTrack={(action) => trackPlanCompare({ action })}
                    ideas={[
                      ...(wantsMonthly >= 50 ? [{ icon: "🛍️", why: `You spend about ${fmt(wantsMonthly, defaultCurrency, rates, true)} a month on wants`,
                        item: { id: "idea-wants", kind: "custom" as const, name: "Spend 20% less on wants", on: true, from: compareCtx.thisYear, monthly: Math.round(wantsMonthly * 0.2) } }] : []),
                      // A year holds 2 extra paydays when paid every two weeks (26 vs 24), 4 when weekly (52 vs 48).
                      ...(extraPay.length > 0 ? (n => [{ icon: "🎁", why: `${n} extra paydays a year, about ${fmt(extraPay[0].amount, defaultCurrency, rates, true)} each`,
                        item: { id: "idea-extra-pay", kind: "custom" as const, name: "Save your extra paydays", on: true, from: compareCtx.thisYear, monthly: Math.round((extraPay[0].amount * n) / 12) } }])(extraPay[0].paydays === 3 ? 2 : 4) : []),
                    ]}
                    needs={[
                      ...(income > 0 ? [] : [{ key: "income", title: "Your income", why: "Every date here starts from it", button: "Add income", onClick: () => setTab("income") }]),
                      ...(histMonthsCount >= 3 ? [] : [{ key: "spending", title: "Your spending", why: `${histMonthsCount === 0 ? "No" : `Only ${histMonthsCount}`} ${histMonthsCount === 1 ? "month" : "months"} of transactions yet. Three months makes this your real life.`,
                        button: plaidAccounts.length > 0 ? "Add or import" : "Link bank", onClick: () => (plaidAccounts.length > 0 ? openTransactions() : openDashboardTab("assets")) }]),
                    ]} />
                )}
                {fireCalcSubTab === "invest-sim" && (
                  <InvestSimTab onBack={() => setFireCalcSubTab("menu")} />
                )}
              </div>
            )}
            {tab === "goals" && (
              <GoalsPageTab userId={userId} monthlyExpenses={monthlyExpenses} />
            )}
            {tab === "contributions" && (
              <div style={{ display: "grid", gap: 24 }}>
                <PageSky overlap={false} small eyebrow="Your steps to freedom, in order" big="Contributions" />
                <MoneyDisplay currency={defaultCurrency} rates={rates}>
                <ContributionsTab {...contributionFacts} onChooseAccounts={() => setTab("assets")}
                  onReviewCashflow={() => { setCashflowSubTab("expected"); setTab("cashflow"); }}
                  retirementSettings={<SavingSplitCard plan={planSettings} onChange={setPlanSettings}
                    afterTaxSaving={planFreedom.annualSavings} takeHomeAnnual={effectiveIncome * 12} usTaxHome={usTaxHome}
                    displayCurrency={defaultCurrency} displayRates={rates} onOpenIncome={() => setTab("income")} />} />
                </MoneyDisplay>
              </div>
            )}
            {tab === "citizenship" && (TAX_ESTIMATES_AVAILABLE ? <CitizenshipTab onOpenExpat={() => openDashboardTab("expat-fire")} /> : <div className="uf-card" style={{ padding: 24 }}>Passport tax comparisons are unavailable while we test them.</div>)}
            {tab === "reports" && <PageSky overlap={false} label="Insights" eyebrow="Spent this month" big={fmt(actualExpenses, defaultCurrency, rates)} sub="How your spending is changing" />}
            {tab === "reports" && userId && (
              <div style={{ marginBottom: 24 }}>
                <CardAdvice userId={userId} toUsd={(n, c) => toUSD(n, c, rates)}
                  money={(n) => formatUSDInCurrency(n, defaultCurrency, rates, n < 10 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined)}
                  onOpenCards={() => openDashboardTab("profile")} onOpenTransactions={openTransactions} />
              </div>
            )}
            {tab === "reports" && <ReportsTab onOpenTransactions={openTransactions} displayCurrency={defaultCurrency} displayRates={rates} targetMultiple={planFacts.targetPerDollar}
              freedomShift={freedomShift} budgets={Object.fromEntries(Object.entries(expenses as Record<string, number>).map(([k, v]) => [k, defaultCurrency === "USD" ? v : v / (rates[defaultCurrency] || 1)]))} />}
            {tab === "offers" && <OffersTab check={moneyCheck} money={(n) => fmt(n, defaultCurrency, rates, true)} retirementWord={usTaxHome ? "Retirement accounts" : "Pension"} onLinkBank={() => openDashboardTab("assets")} />}
            {tab === "account-setup" && <AccountSetupTab />}
            {tab === "learning-hub" && <LearnTab recommendedStageId={learnPlace.stage} progress={learnPlace.progress} yearsToGo={learnPlace.years} onOpenTab={openDashboardTab} />}
            {tab === "expat-fire" && (
              <ExploreClient appPlan={explorePlan} displayCurrency={defaultCurrency} displayRates={rates}
                homeKey={CITIES.find(x => x.name === (retirementCityName || cityName))?.key ?? null}
                onPlanFor={(key) => { const c = CITIES.find(x => x.key === key); if (c) { if (!cityName) setCityName(c.name); setRetirementCityName(c.name); setRetirementCityCol(c.col); } }} />
            )}
            {tab === "profile" && userId && (
              <>
              <PageSky overlap={false} small label="Profile" eyebrow="Account, billing and household" big={userName || "You"} sub={userEmail || undefined} />
              <ProfileTab
                userId={userId}
                userEmail={userEmail}
                defaultCurrency={defaultCurrency}
                onDefaultCurrencyChange={setDefaultCurrency}
                onPreferredCurrenciesChange={setPreferredCurrencies}
                onTabChange={(t) => setTab(t as TabKey)}
                subscription={subscription}
                onUpgradeClick={() => { setUpgradeSource("profile"); setUpgradeOpen(true); }}
                onManageBilling={handleManageBilling}
                onBillingChange={(billing) => setSubscription((s) => s && { ...s, billing })}
                freedomLabel={freedomDate ? freedomDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : null}
                trialLabel={referredTrial ? REFERRED_TRIAL_LABEL : TRIAL_LABEL}
              />
              </>
            )}
          </MotionScene>
        </main>
      </div>
      <FeedbackWidget />
      {saveStatus === "error" && (
        <div role="alert" className="uf-t-small" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: "calc(96px + env(safe-area-inset-bottom))", zIndex: 300, maxWidth: "calc(100vw - 32px)", padding: "10px 16px", borderRadius: 999, background: "var(--uf-neg-bg)", color: "var(--uf-neg-ink)", border: "1px solid var(--uf-neg)", fontWeight: 700 }}>
          Couldn&apos;t save your last change. Check your connection and try again.
        </div>
      )}
      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        source={upgradeSource}
        trialAvailable={subscription ? !subscription.hadSubscription : null}
        trialLabel={referredTrial ? REFERRED_TRIAL_LABEL : TRIAL_LABEL}
      />
    </>
  );
}
