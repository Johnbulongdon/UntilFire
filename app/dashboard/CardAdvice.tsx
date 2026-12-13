"use client";

/**
 * Money > Insights > Use the right card (card helper, step 3). What the best
 * card would have earned on last month's spending, against what the cards
 * actually used earned. Free for everyone; Pro also sees six months.
 * Money logic is lib/card-advice.ts and lib/card-rewards.ts.
 */
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Icon } from "@/components/ui";
import { isPro } from "@/lib/supabase";
import { trackCardAdviceViewed } from "@/lib/analytics";
import { bestRate, CATEGORY_WORDS, monthKey, monthlyMissed, ROW_MIN_MISSED } from "@/lib/card-advice";
import { monthSummary, yearlyMissed, type RewardCategory } from "@/lib/card-rewards";
import { useCardAdvice } from "./useCardAdvice";

const mono: React.CSSProperties = { fontFamily: "var(--uf-font-mono)", fontVariantNumeric: "tabular-nums" };

/** Line icons on the 24px grid, same stroke as components/ui/Icon. */
const CATEGORY_PATH: Record<RewardCategory, string> = {
  groceries: '<path d="M3 4h2.5l2 10h10l2-7.5H7"/><circle cx="9" cy="18.5" r="1.3"/><circle cx="16.5" cy="18.5" r="1.3"/>',
  dining: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2.5 1.5-3.5 4-3.5 7.5H17"/>',
  gas: '<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11"/><path d="M7.5 8h4M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-2.5-2.5"/>',
  travel: '<path d="M10.5 13.5 3 11l1-1.5 8 .5 4.5-5.5a1.6 1.6 0 0 1 2.5 2L14.5 12l.5 8-1.5 1-2.5-7.5z"/>',
  other: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
};
function CategoryIcon({ cat }: { cat: RewardCategory }) {
  return <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: CATEGORY_PATH[cat] }} />;
}

export default function CardAdvice({ userId, money, toUsd, onOpenCards, onOpenTransactions }: {
  userId: string;
  /** Dollars (USD) in the person's currency. */
  money: (usd: number) => string;
  toUsd: (amount: number, currency: string) => number;
  /** Profile > My cards. */
  onOpenCards: () => void;
  onOpenTransactions: () => void;
}) {
  const data = useCardAdvice(userId, 6, toUsd);
  const [pro, setPro] = useState(false);
  useEffect(() => { void isPro().then(setPro); }, []);

  const view = useMemo(() => {
    if (data.status !== "ready") return null;
    const now = new Date();
    const cards = data.cards.filter((c) => c.isOn);
    const state = !cards.length ? "no_cards" as const : !data.enough ? "no_data" as const : "ready" as const;
    const last = monthKey(now, 1);
    const summary = monthSummary(data.txs.filter((t) => t.date.slice(0, 7) === last), data.cards);
    const history = monthlyMissed(data.txs, data.cards, now, 6);
    return { state, summary, history, cards: data.cards, yearly: yearlyMissed(history.slice(0, 3).map((m) => m.missed)) };
  }, [data]);

  const state = view?.state;
  const missedAny = (view?.summary.totalMissed ?? 0) > ROW_MIN_MISSED;
  useEffect(() => {
    if (state) trackCardAdviceViewed({ state, missedAny });
  }, [state, missedAny]);

  if (data.status === "loading") return null;
  if (data.status === "error" || !view) return null;

  if (view.state === "no_cards") {
    return (
      <Card style={{ display: "grid", gap: 8, justifyItems: "start" }}>
        <h2 className="uf-t-h3" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}><Icon name="card" size={22} />Use the right card</h2>
        <p className="uf-t-body" style={{ margin: 0, color: "var(--uf-ink-2)" }}>Add your cards to see which one to use.</p>
        <Button size="sm" onClick={onOpenCards}>Add your cards</Button>
      </Card>
    );
  }
  if (view.state === "no_data") {
    return (
      <Card style={{ display: "grid", gap: 8, justifyItems: "start" }}>
        <h2 className="uf-t-h3" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}><Icon name="card" size={22} />Use the right card</h2>
        <p className="uf-t-body" style={{ margin: 0, color: "var(--uf-ink-2)" }}>We need about a month of spending to tell. Link a bank or add your transactions.</p>
        <Button size="sm" onClick={onOpenTransactions}>Add transactions</Button>
      </Card>
    );
  }

  const { summary, cards, yearly, history } = view;
  const missed = summary.totalMissed;
  const rows = summary.categories.filter((c) => c.spent > 0);
  return (
    <section aria-label="Use the right card" style={{ display: "grid", gap: 12 }}>
      <Card className="uf-freedom-panel" style={{ background: "var(--uf-yellow)", color: "var(--uf-on-accent)", border: "none", display: "grid", gap: 6 }}>
        {missed >= ROW_MIN_MISSED ? (
          <>
            <span className="uf-t-display" style={{ ...mono }}>{money(missed)}</span>
            <span className="uf-t-body" style={{ fontWeight: 600 }}>more you could have earned last month.</span>
            <span className="uf-t-small">About {money(yearly)} a year toward freedom.</span>
          </>
        ) : (
          <span className="uf-t-h2" style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon name="positive" size={26} />You used the best card everywhere.</span>
        )}
      </Card>
      {rows.length > 0 && (
        <Card style={{ display: "grid", gap: 0, padding: "8px 20px" }}>
          {rows.map((r, i) => {
            const best = cards.find((c) => c.id === r.bestCardId);
            const rate = bestRate(cards, r.bestCardId, r.category);
            return (
              <div key={r.category} style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 64, padding: "10px 0", borderTop: i > 0 ? "1px solid var(--uf-border)" : "none" }}>
                <span style={{ color: "var(--uf-ink-2)", display: "grid" }}><CategoryIcon cat={r.category} /></span>
                <span style={{ flex: 1, minWidth: 0, display: "grid" }}>
                  <span style={{ fontWeight: 600 }}>{CATEGORY_WORDS[r.category].label} <span style={{ ...mono, fontWeight: 400, color: "var(--uf-ink-2)" }}>{money(r.spent)}</span></span>
                  {best && rate != null && <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Use {best.name} · {Number(rate.toFixed(2))}% back</span>}
                </span>
                {r.missed > ROW_MIN_MISSED && <span className="uf-t-small" style={{ ...mono, fontWeight: 700 }}>Missed {money(r.missed)}</span>}
              </div>
            );
          })}
        </Card>
      )}
      {pro && (
        <Card style={{ display: "grid", gap: 6 }}>
          <h3 className="uf-t-body" style={{ margin: 0, fontWeight: 700 }}>Missed each month</h3>
          {history.map((m) => (
            <div key={m.month} style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>{new Date(`${m.month}-01T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
              <span className="uf-t-small" style={{ ...mono, fontWeight: 600 }}>{m.missed > ROW_MIN_MISSED ? money(m.missed) : "Nothing missed"}</span>
            </div>
          ))}
        </Card>
      )}
    </section>
  );
}
