"use client";

/**
 * Home's calm cards (D-39): the freedom date, this month, and one quiet row.
 *
 * Progress is drawn, not described. Each card leads with one number and the
 * bar that number fills; colour is the category colours in "This month" and
 * teal for freedom and progress, nothing else. Read-only, like all of Home:
 * every figure is computed by the dashboard and passed in.
 */

import { Button, Card, Icon } from "@/components/ui";
import type { IconName } from "@/components/ui";
import type { NextMove } from "@/lib/next-move";
import Flag, { flagUri } from "@/app/components/Flag";
import FreeDaysDots from "./FreeDaysDots";

/** A drawn flag, or the emoji as-is when it is a pin or a house rather than a country. */
function RouteFlag({ emoji }: { emoji?: string }) {
  if (!emoji) return null;
  return flagUri(emoji) ? <Flag emoji={emoji} size={10} /> : <span aria-hidden>{emoji}</span>;
}

const mono: React.CSSProperties = { fontFamily: "var(--uf-font-mono)", fontVariantNumeric: "tabular-nums" };
const muted: React.CSSProperties = { color: "var(--uf-ink-3)" };
/**
 * Where a card leads, top right: the tab's name and an arrow, quiet enough
 * that every card can carry one without the page turning into chips (D-108).
 * Still a 44px target.
 */
export function DoorChip({ to, onClick }: { to: "plan" | "money"; onClick: () => void }) {
  const name = to === "plan" ? "Plan" : "Money";
  return (
    <button type="button" onClick={onClick} aria-label={`Open ${name}`}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, minHeight: 44, margin: "-12px -8px", padding: "0 8px", border: "none", borderRadius: 12,
        background: "transparent", color: "var(--uf-ink-2)", font: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
      {name}<span aria-hidden style={{ fontSize: 16, lineHeight: 1 }}>›</span>
    </button>
  );
}

/** A card's name, sentence case: one label style across Home (D-108). */
const cardLabel: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: "var(--uf-ink-2)" };

export function FreedomCard({ dateLabel, yearsAway, age, onOpen, route, free, note, children }: {
  /** "March 2041"; null until the plan has enough to project. */
  dateLabel: string | null;
  yearsAway: number | null;
  age: number | null;
  /** Opens Plan → Freedom Date. */
  onOpen: () => void;
  /** A planned move to the retirement city (D-82), shown under the date so the number says what it assumes. */
  route?: { from: string; fromFlag?: string; to: string; toFlag?: string; when: string; onOpen: () => void };
  /**
   * Free days (D-149, lib/freedom-progress): "18 days", how many of the 365
   * dots are filled, the next-day pill ("Next free day: about Jan 14"), the monthly
   * pace ("You add 11 hours every month") and the share behind it ("5%") for the hint.
   */
  free?: { label: string; days: number; next: string; pace?: string | null; pct: string };
  /** One-time line after sign-up: why this date differs from the calculator's. */
  note?: { text: string; onDismiss: () => void };
  /** The curve, drawn by the dashboard from the same projection as the date. */
  children: React.ReactNode;
}) {
  const big: React.CSSProperties = { fontFamily: "var(--uf-font-display)", fontSize: "clamp(32px, 6vw, 40px)", fontWeight: 700, color: "var(--uf-teal)", lineHeight: 1.1, fontVariantNumeric: "tabular-nums" };
  const away = yearsAway == null ? null
    : `${yearsAway === 0 ? "Target reached today" : yearsAway < 1 ? `In ${Math.max(1, Math.round(yearsAway * 12))} months` : `In ${Math.round(yearsAway * 10) / 10} ${Math.round(yearsAway * 10) / 10 === 1 ? "year" : "years"}`}${age ? `, at ${age}` : ""}`;
  const routeChip = route && (
    <button type="button" onClick={route.onOpen} aria-label={`Planned move to ${route.to} ${route.when}. Change it in Plan`}
      style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6, border: "1px solid var(--uf-border)", background: "var(--uf-surface-2)", borderRadius: 999, padding: "5px 12px", font: "inherit", fontSize: 13, fontWeight: 700, color: "var(--uf-ink)", cursor: "pointer" }}>
      {route.from && <><span><RouteFlag emoji={route.fromFlag} /> {route.from}</span><span aria-hidden style={{ color: "var(--uf-ink-3)" }}>→</span></>}
      <span><RouteFlag emoji={route.toFlag} /> {route.to}</span>
      <span style={{ color: "var(--uf-ink-3)", fontWeight: 500 }}>· {route.when} ›</span>
    </button>
  );
  const pill: React.CSSProperties = { display: "inline-flex", alignItems: "center", borderRadius: 999, padding: "6px 12px", fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums" };
  return (
    <Card className="uf-freedom-panel" style={{ display: "grid", gap: 14, background: "var(--uf-yellow)", color: "var(--uf-on-accent)", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          {!dateLabel ? (
            <>
              <div className="uf-t-small" style={muted}>Work becomes optional</div>
              <div className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}>Finish your setup to see your freedom date.</div>
            </>
          ) : free ? (
            // Free days lead (D-149): the share already there, as days of a year. The date follows under the dots.
            <>
              <div className="uf-t-small" style={muted}>Your money already pays for</div>
              <div style={{ display: "flex", alignItems: "baseline", columnGap: 10, flexWrap: "wrap" }}>
                <span style={big}>{free.label}</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: "var(--uf-ink)" }}>of every year</span>
              </div>
            </>
          ) : (
            <>
              <div className="uf-t-small" style={muted}>Work becomes optional</div>
              <div style={big}>{dateLabel}</div>
              {away && <div className="uf-t-small" style={{ color: "var(--uf-ink-2)", marginTop: 2 }}>{away}</div>}
              {routeChip}
            </>
          )}
        </div>
        <DoorChip to="plan" onClick={onOpen} />
      </div>
      {dateLabel && free && (
        <>
          <FreeDaysDots days={free.days} label={`${free.days} of 365 days filled. That is ${free.pct} of your freedom number.`} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span title={`${free.pct} of your freedom number is ${free.pct} of a year`} style={{ ...pill, background: "var(--uf-ink)", color: "var(--uf-yellow)" }}>{free.next}</span>
            {free.pace && <span style={{ ...pill, background: "var(--uf-card)", color: "var(--uf-ink)" }}>{free.pace}</span>}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", columnGap: 8, flexWrap: "wrap" }}>
              <span className="uf-t-small" style={muted}>Work becomes optional</span>
              <span className="uf-t-h3" style={{ color: "var(--uf-ink)" }}>{dateLabel}</span>
              {away && <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>{away}</span>}
            </div>
            {routeChip}
          </div>
        </>
      )}
      {note && (
        <div role="note" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", background: "var(--uf-card)", borderRadius: 16, padding: "10px 14px" }}>
          <span className="uf-t-small" style={{ flex: "1 1 220px", color: "var(--uf-ink)" }}>{note.text}</span>
          <Button size="sm" variant="secondary" onClick={note.onDismiss}>Got it</Button>
        </div>
      )}
      {children}
    </Card>
  );
}

/**
 * The one next move (lib/next-move): a sentence, what it is worth, and one
 * green button to where it is done. "Not now" hides it for a week and the
 * next rule takes its place, so the card never nags.
 */
export function NextMoveCard({ move, fmt, onOpen, onSnooze, icon, because }: {
  move: NextMove;
  /** Why this move, in one short line. */
  because?: string;
  fmt: (n: number) => string;
  onOpen: () => void;
  onSnooze: () => void;
  /** Defaults to one per destination tab. */
  icon?: IconName;
}) {
  const split = move.split && move.split.length > 1 ? move.split : null;
  // The one card on Home that looks different (Von Restorff): a green frame
  // and an icon, where every other card is a plain one.
  return (
    <Card style={{ display: "grid", gap: 12, alignContent: "start", border: "2px solid var(--uf-green)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span aria-hidden style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 12, background: "var(--uf-green-50)", color: "var(--uf-green)" }}>
            <Icon name={icon ?? MOVE_ICON[move.tab]} size={22} />
          </span>
          <span style={{ ...cardLabel, color: "var(--uf-green)", fontWeight: 700 }}>Your next move</span>
        </span>
        <DoorChip to={move.door} onClick={onOpen} />
      </div>
      <div className="uf-t-h3" style={{ margin: 0 }}>{move.title}</div>
      {because && <div className="uf-t-small" style={{ color: "var(--uf-ink-2)", marginTop: -6 }}>{because}</div>}
      {move.payoff && (
        <span style={{ justifySelf: "start", borderRadius: 999, padding: "4px 10px", background: "var(--uf-teal-soft)", color: "var(--uf-teal-deep)", fontSize: 12, fontWeight: 700 }}>
          {move.payoff}
        </span>
      )}
      {split && (
        <div style={{ display: "grid", gap: 6 }}>
          <div role="img" aria-label={split.map((f) => `${f.label} ${fmt(f.amount)}`).join(", ")} style={{ display: "flex", gap: 3 }}>
            {split.map((f, i) => (
              <i key={f.label} style={{ flex: `${Math.max(f.amount, 1)} 1 0`, height: 8, borderRadius: 4, background: "var(--uf-teal)", opacity: i === 0 ? 1 : 0.35 }} />
            ))}
          </div>
          <div className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>
            This month: {split.map((f, i) => <span key={f.label}>{i > 0 && " · "}{f.label} <span style={mono}>{fmt(f.amount)}</span></span>)}
          </div>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
        <Button variant="primary" onClick={onOpen} style={{ flex: 1 }}>{move.button}</Button>
        <Button variant="ghost" size="sm" onClick={onSnooze}>Not now</Button>
      </div>
    </Card>
  );
}

const MOVE_ICON: Record<NextMove["tab"], IconName> = { cashflow: "target", contributions: "money", "fire-calculator": "sliders" };

export interface MonthCategory { key: string; label: string; color: string; usd: number }

export interface UpcomingBill { label: string; date: string; usd: number }

/** "Nov 1" from an ISO date, read as a local day. */
const dayChip = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/**
 * The pace line: everyday spend so far (solid) against an even pace to the
 * budget by month end (dotted). Spending under the dotted line is ahead.
 */
function PaceLine({ soFar, days, budget }: { soFar: number[]; days: number; budget: number }) {
  const w = 300, h = 64;
  const top = Math.max(budget, soFar.at(-1) ?? 0) * 1.05 || 1;
  const x = (i: number) => (days > 1 ? (i / (days - 1)) * w : 0);
  const y = (v: number) => h - (v / top) * h;
  const path = soFar.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = soFar.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden style={{ width: "100%", height: h, display: "block", overflow: "visible" }}>
      <line x1={0} y1={h} x2={w} y2={y(budget)} stroke="var(--uf-border-2)" strokeWidth={2} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
      {last >= 0 && <path d={path} fill="none" stroke="var(--uf-teal)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
      {/* A zero-length round-capped stroke, not a circle: the stretched viewBox would draw a circle as an oval. */}
      {last >= 0 && <path d={`M${x(last).toFixed(1)},${y(soFar[last]).toFixed(1)}h0`} stroke="var(--uf-teal-deep)" strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

export function MonthCard({ spent, budget, left, paceSoFar, monthDays, nextBills, fmt, onOpen }: {
  /** Everyday spending this month: bills set aside (lib/everyday-left). */
  spent: number;
  /** The everyday budget; 0 when none is set. */
  budget: number;
  /** Budget less spent (D-86); only its sign is shown, as the red when over. Home's "left" is Until payday (D-90). */
  left: number;
  /** Everyday spend so far, summed day by day (lib/everyday-left everydayByDay). */
  paceSoFar: number[];
  monthDays: number;
  /** The next bills from today, soonest first; the card shows up to three. */
  nextBills: UpcomingBill[];
  fmt: (n: number) => string;
  onOpen: () => void;
}) {
  const over = left < 0;
  const evenSoFar = budget * (paceSoFar.length / Math.max(1, monthDays));
  // Within 5% of the budget either side of even pace reads as "on pace".
  const gap = spent - evenSoFar;
  const pace = Math.abs(gap) <= budget * 0.05 ? "On pace" : gap < 0 ? "Under pace" : "Over pace";
  return (
    <Card style={{ display: "grid", gap: 10, alignContent: "start" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <span style={cardLabel}>This month</span>
        <DoorChip to="money" onClick={onOpen} />
      </div>
      {budget > 0 ? (
        <>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <span style={{ ...mono, fontSize: 32, fontWeight: 600, color: over ? "var(--uf-neg-ink)" : "var(--uf-ink)" }}>{fmt(spent)}</span>
            <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>spent of <span style={mono}>{fmt(budget)}</span></span>
          </div>
          <div role="img" aria-label={`${pace}: spent ${fmt(spent)} so far, even pace would be ${fmt(evenSoFar)}`}>
            <PaceLine soFar={paceSoFar} days={monthDays} budget={budget} />
          </div>
          <div className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>{pace} for the month</div>
        </>
      ) : (
        <>
          <span style={{ ...mono, fontSize: 32, fontWeight: 600 }}>{fmt(spent)}</span>
          <span className="uf-t-small" style={muted}>spent so far. Set a budget to see what&apos;s left.</span>
        </>
      )}
      {nextBills.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {nextBills.slice(0, 3).map((b) => (
            <span key={`${b.label}-${b.date}`} className="uf-t-small" style={{ display: "inline-flex", gap: 6, padding: "4px 10px", borderRadius: 999, background: "var(--uf-surface-2)", color: "var(--uf-ink-2)" }}>
              <span style={{ fontWeight: 700, color: "var(--uf-ink)" }}>{dayChip(b.date)}</span>{b.label} <span style={mono}>{fmt(b.usd)}</span>
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}

export { UntilPaydayCard } from "./UntilPaydayCard";

// Each tile draws its own divider, so a row that wraps 2 + 1 leaves card, not a border-coloured hole.
const cell: React.CSSProperties = { display: "grid", gap: 10, alignContent: "start", padding: "16px 18px", background: "var(--uf-card)", color: "inherit", textAlign: "left", border: "none", font: "inherit", cursor: "pointer", boxShadow: "0 0 0 0.5px var(--uf-border)" };
const head: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 };

/** The reveal's comparison (RevealFlow): a common FIRE target, and the US personal saving rate (BEA/FRED), rounded. */
const FIRE_SAVER_RATE = 25;
const US_SAVING_RATE = 5;

function Sparkline({ values }: { values: number[] }) {
  const w = 120, h = 32;
  const lo = Math.min(...values), hi = Math.max(...values);
  const x = (i: number) => (i / Math.max(1, values.length - 1)) * w;
  const y = (v: number) => (hi > lo ? h - ((v - lo) / (hi - lo)) * h : h / 2);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden style={{ width: w, height: h, overflow: "visible" }}>
      <path d={values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} fill="none" stroke="var(--uf-teal)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A tile's label and the tab it opens, one line. */
function TileHead({ label }: { label: string; to: "money" | "plan" }) {
  return (
    <span style={head}>
      <span style={cardLabel}>{label}</span>
      <span aria-hidden style={{ color: "var(--uf-ink-3)", fontSize: 16, lineHeight: 1 }}>›</span>
    </span>
  );
}

export function HomeCardPrompt({ description, action }: { description: string; action: string }) {
  return (
    <>
      <span className="uf-t-small" style={muted}>{description}</span>
      <span className="uf-t-small" style={{ fontWeight: 700 }}>{action} <span aria-hidden>→</span></span>
    </>
  );
}

export function GlanceRow({ netWorthComplete = true, netWorth, invested, safety, savingsRate, fmt, onNetWorth, onSafety, onSavings, safetySetup, savingsSetup, usAverage = true, dividends = null, onDividends }: {
  netWorth: number | null;
  netWorthComplete?: boolean;
  /** Dividends a month against repeating bills (lib/dividend-cover.ts); null hides the tile, so only people paid a dividend see it. */
  dividends?: { monthly: number; bills: number; pct: number } | null;
  onDividends?: () => void;
  safetySetup?: { description: string; action: string };
  savingsSetup?: { description: string; action: string };
  /** Invested at each month end, oldest first, up to 12 (the snapshots behind the curve); fewer than 2 draws no line. */
  invested: number[];
  /** Months of needs in the safety pot, and the target; null without spending to measure. */
  safety: { months: number; target: number } | null;
  /** The plan's saving as a share of take-home, the same saving the freedom date runs on; null without income. */
  savingsRate: number | null;
  fmt: (n: number) => string;
  onNetWorth: () => void;
  onSafety: () => void;
  onSavings: () => void;
  /** The US average bar means nothing to someone saving in euros (walkthrough 3 Nov 2026). */
  usAverage?: boolean;
}) {
  const change = invested.length >= 2 ? invested[invested.length - 1] - invested[invested.length - 2] : null;
  const full = safety ? safety.months >= safety.target : false;
  const rates = savingsRate != null ? [
    { label: "You", pct: savingsRate, you: true },
    { label: "FIRE saver", pct: FIRE_SAVER_RATE, you: false },
    ...(usAverage ? [{ label: "US", pct: US_SAVING_RATE, you: false }] : []),
  ] : [];
  const maxRate = Math.max(1, ...rates.map((r) => r.pct));
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
        <button type="button" onClick={onNetWorth} aria-label={netWorth == null ? undefined : "Net worth, open Money"} style={cell}>
          <TileHead label="Net worth" to="money" />
          {netWorth == null ? <HomeCardPrompt description={netWorthComplete ? "Add your account balances." : "Some balances could not be loaded."} action={netWorthComplete ? "Add balances" : "Review accounts"} /> : <>
          <b style={{ ...mono, fontSize: 22, color: netWorth < 0 ? "var(--uf-neg-ink)" : "var(--uf-ink)" }}>{fmt(netWorth)}</b>
          {!netWorthComplete && <span className="uf-t-small" style={{color:"var(--uf-warn-ink)"}}>Balance incomplete or out of date</span>}
          <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            {change != null && (
              <span className="uf-t-small" style={{ ...mono, color: change >= 0 ? "var(--uf-pos-ink)" : "var(--uf-neg-ink)" }}>
                {change >= 0 ? "▲" : "▼"} {fmt(Math.abs(change))} net worth
              </span>
            )}
            {invested.length >= 2 && <Sparkline values={invested} />}
          </span>
          </>}
        </button>
        {safety ? (
          <button type="button" onClick={onSafety} aria-label="Safety pot, open Money" style={cell}>
            <TileHead label="Safety pot" to="money" />
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {/* Over target read "16.0 of 6 months"; a full pot just says so (walkthrough 3 Nov 2026). */}
              {full
                ? <><b style={{ fontSize: 22 }}>Full</b><span className="uf-t-small" style={muted}><span style={mono}>{Math.min(safety.months, 99).toFixed(0)}</span> months saved</span></>
                : <><b style={{ ...mono, fontSize: 22 }}>{safety.months.toFixed(1)}</b><span className="uf-t-small" style={muted}>of {safety.target} months</span></>}
              {full && <span style={{ color: "var(--uf-teal)" }}><Icon name="positive" size={18} /></span>}
            </span>
            <div role="img" aria-label={`${safety.months.toFixed(1)} of ${safety.target} months of needs saved`} style={{ display: "flex", gap: 3 }}>
              {Array.from({ length: safety.target }, (_, i) => {
                const fill = Math.max(0, Math.min(1, safety.months - i));
                return <i key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: `linear-gradient(90deg, var(--uf-teal) ${fill * 100}%, var(--uf-surface-2) ${fill * 100}%)` }} />;
              })}
            </div>
          </button>
        ) : safetySetup && (
          <button type="button" onClick={onSafety} style={cell}>
            <TileHead label="Safety pot" to="money" />
            <HomeCardPrompt {...safetySetup} />
          </button>
        )}
        {savingsRate != null ? (
          <button type="button" onClick={onSavings} aria-label="Savings rate, open Plan" style={cell}>
            <TileHead label="Savings rate" to="plan" />
            <b style={{ ...mono, fontSize: 22 }}>{Math.round(savingsRate)}%</b>
            <div role="img" aria-label={`You ${Math.round(savingsRate)}%, typical FIRE saver ${FIRE_SAVER_RATE}%, US ${US_SAVING_RATE}%`} style={{ display: "grid", gap: 4 }}>
              {rates.map((r) => (
                <span key={r.label} className="uf-t-small" style={{ display: "grid", gridTemplateColumns: "70px 1fr", alignItems: "center", gap: 8, color: "var(--uf-ink-2)" }}>
                  {r.label}
                  <i style={{ height: 6, borderRadius: 3, width: `${Math.max(2, (Math.max(0, r.pct) / maxRate) * 100)}%`, background: r.you ? "var(--uf-teal)" : "var(--uf-border-2)" }} />
                </span>
              ))}
            </div>
          </button>
        ) : savingsSetup && (
          <button type="button" onClick={onSavings} style={cell}>
            <TileHead label="Savings rate" to="plan" />
            <HomeCardPrompt {...savingsSetup} />
          </button>
        )}
        {dividends && (
          <button type="button" onClick={onDividends} aria-label="Dividends, open Income" style={cell}>
            <TileHead label="Dividends" to="money" />
            <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <b style={{ ...mono, fontSize: 22 }}>{dividends.pct < 1 ? "<1" : Math.round(dividends.pct)}%</b>
              <span className="uf-t-small" style={muted}>of your bills paid</span>
            </span>
            <div role="img" aria-label={`Dividends pay ${Math.round(dividends.pct)}% of your bills`} style={{ height: 8, borderRadius: 4, background: "var(--uf-surface-2)", overflow: "hidden" }}>
              <i style={{ display: "block", height: "100%", width: `${Math.max(2, Math.min(100, dividends.pct))}%`, borderRadius: 4, background: "var(--uf-teal)" }} />
            </div>
            <span className="uf-t-small" style={{ ...mono, ...muted }}>{fmt(dividends.monthly)} a month · bills {fmt(dividends.bills)}</span>
          </button>
        )}
      </div>
    </Card>
  );
}
