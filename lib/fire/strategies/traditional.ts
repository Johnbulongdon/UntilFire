import type { FireInputs, FireOutput, FireStrategy } from '../types';
import { SP500_HISTORY } from '../../sp500-history.ts';

/**
 * The one growth assumption for the whole product.
 *
 * REAL, not nominal: what the S&P 500 returned a year since 1928 with
 * dividends reinvested, after inflation (lib/sp500-history.ts, generated from
 * Shiller's data and BLS CPI; 6.9% through 2025, from 10.2% before inflation).
 * It was typed as 7% before it was measured (D-07); people can choose other
 * periods of history, or a cautious 5%, where they plan (D-24). Because it is real, every
 * target derived from it (25x annual spending) stays in TODAY's dollars, which
 * is both what the FIRE convention quotes and the only version a human can
 * judge — "$1.25M" means something, "$2.24M in 2043 money" does not.
 *
 * Keeping it real also costs one assumption instead of three: a nominal model
 * needs a market return, an inflation rate to inflate the target, AND a wage
 * growth rate to inflate contributions. Both approaches produce the same
 * freedom date when done consistently; only this one is legible.
 *
 * This constant exists because the number used to be written out in six places
 * and two of them said 0.10 — which grew the portfolio at a nominal rate while
 * still comparing it against a today's-dollar target, reporting freedom dates
 * several years too early. Import it; never re-type the literal.
 */
export const REAL_RETURN = SP500_HISTORY.periods.find((p) => p.id === 'since1928')!.realPct / 100;

/**
 * Traditional FIRE: 25× annual expenses target (4% safe withdrawal), 7% real
 * return assumption, capped at 65 years of accumulation.
 *
 * Year-over-year balance update mirrors the v1 reveal exactly so this seam
 * does not move any user-visible numbers.
 */
/**
 * Years for a balance to reach a target: grows once a year at the real
 * return, with the year's contributions added at its end, and interpolated
 * to the fraction of the year when it crosses. Every calculator that answers
 * "how long until…" uses this, so the same inputs give the same answer
 * everywhere. Returns null if the target isn't reached within `maxYears`.
 */
export function yearsToTarget(
  startingBalance: number,
  annualContribution: number,
  target: number,
  realReturn: number = REAL_RETURN,
  maxYears = 65,
): number | null {
  if (startingBalance >= target) return 0;
  let bal = startingBalance;
  let balPrev = startingBalance;
  let yrs = 0;
  while (bal < target && yrs < maxYears) {
    balPrev = bal;
    bal = bal * (1 + realReturn) + annualContribution;
    yrs++;
  }
  if (bal < target) return null;
  // Interpolate to find the exact fractional year when balance crosses the target
  if (realReturn === 0) {
    return annualContribution > 0 ? (yrs - 1) + Math.min(1, Math.max(0, (target - balPrev) / annualContribution)) : yrs;
  }
  const k = annualContribution / realReturn;
  const ratio = (target + k) / (balPrev + k);
  if (!(ratio > 1)) return yrs;
  const t = Math.log(ratio) / Math.log(1 + realReturn);
  return (yrs - 1) + Math.min(Math.max(t, 0), 1);
}

/**
 * Traditional FIRE: 25× annual expenses target (4% safe withdrawal), 7% real
 * return assumption, capped at 65 years of accumulation.
 */
function compute({
  monthlySavings,
  annualExpenses,
  currentAge,
  startingBalance = 0,
  expectedRealReturn = REAL_RETURN,
  withdrawalRate = 0.04,
  maxYears = 65,
}: FireInputs): FireOutput {
  const fireTarget = annualExpenses * (1 / withdrawalRate);
  const years = yearsToTarget(startingBalance, monthlySavings * 12, fireTarget, expectedRealReturn, maxYears);
  if (years === null) {
    return { fireTarget, years: null, retireYear: null };
  }
  const out: FireOutput = {
    fireTarget,
    years,
    // The calendar year freedom falls in, counted from today (D-65). This year
    // plus whole years ignored how far through the year today is, so a date
    // next spring read as this year's, ahead of the dashboard's exact date.
    retireYear: new Date(Date.now() + years * 365.25 * 864e5).getFullYear(),
  };
  // The age then, rounded (D-65): a whole-number age is anywhere in that year
  // of life, so rounding is the middle estimate. With the year now counted from
  // today too, the two still agree; flooring both used to read a year early.
  if (typeof currentAge === 'number' && currentAge > 0) {
    out.age = Math.round(currentAge + years);
  }
  return out;
}

export const traditionalStrategy: FireStrategy = {
  id: 'traditional',
  label: 'Traditional FIRE',
  description: `25× annual expenses, 4% safe withdrawal rate, ${+(REAL_RETURN * 100).toFixed(1)}% real return.`,
  compute,
};

/**
 * Drop-in replacement for the legacy positional `calcFIRE` signature so the
 * landing wizard can adopt the engine without rewriting six call sites.
 */
export function calcFIRE(
  monthlySavings: number,
  annualExpenses: number,
  currentAge?: number,
  startingBalance: number = 0,
  expectedReturn: number = REAL_RETURN,
): FireOutput {
  return compute({ monthlySavings, annualExpenses, currentAge, startingBalance, expectedRealReturn: expectedReturn });
}
