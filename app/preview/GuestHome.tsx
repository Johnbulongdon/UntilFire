"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Button, Card } from "@/components/ui";
import Logo from "@/app/components/Logo";
import SignInCard from "@/app/components/auth/SignInCard";
import { moneyIn, projection } from "@/app/components/auth/HomeBackdrop";
import { FreedomCard, NextMoveCard } from "@/app/dashboard/HomeCards";
import FreeDaysStarlight from "@/app/dashboard/FreeDaysStarlight";
import { peekCalculatorPrefill, saveCalculatorPrefill, type CalculatorPrefill } from "@/lib/journey";
import { backdropMove, backdropMoveWords } from "@/lib/backdrop-sample";
import { freeDays, freeDaysLabel, freeNextLabel, freePaceLabel, progressPercent } from "@/lib/freedom-progress";
import { monthGain } from "@/lib/starfield";
import { supabase } from "@/lib/supabase";
import { isInternalTestSession, isInternalUser, trackGuestHomeRedirected, trackGuestHomeViewed, trackGuestSaveClicked, trackRevealCtaClicked } from "@/lib/analytics";
import type { GuestSavePlacement } from "@/lib/analytics-events";

/**
 * Peek before sign-up (6 December 2026). A read-only Home drawn with the real
 * Home cards from the answers kept in this browser (lib/journey): the freedom
 * date, free days and the first next move. Nothing here is saved to an account
 * and every figure comes from the calculator; "Save your plan" opens the same
 * Google / email sign-up the calculator's save step uses.
 */
export default function GuestHome() {
  const router = useRouter();
  const [prefill, setPrefill] = useState<CalculatorPrefill | null>(null);
  const [sheet, setSheet] = useState(false);
  const viewed = useRef(false);

  useEffect(() => {
    const kept = peekCalculatorPrefill();
    // No answers in this browser: nothing to preview, so back to the calculator.
    if (!kept?.fireTarget) { trackGuestHomeRedirected({ reason: "no_result" }); router.replace("/"); return; }
    setPrefill(kept);
  }, [router]);

  // Someone already signed in has the real Home.
  useEffect(() => {
    if (isInternalTestSession()) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && !isInternalUser(session.user.id)) router.replace("/dashboard");
    });
  }, [router]);

  useEffect(() => {
    if (!prefill || viewed.current) return;
    viewed.current = true;
    trackGuestHomeViewed({ hasAge: prefill.freedomAge != null, landingSource: prefill.landingSource });
  }, [prefill]);

  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSheet(false); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); openerRef.current?.focus(); };
  }, [sheet]);

  if (!prefill) return <div style={{ minHeight: "100vh", background: "var(--uf-ground)" }} aria-busy="true" />;

  const askSave = (placement: GuestSavePlacement) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    trackGuestSaveClicked({ placement, landingSource: prefill.landingSource });
    setSheet(true);
  };

  const now = new Date();
  const year = now.getFullYear();
  const currency = prefill.defaultCurrency ?? "USD";
  const fmt = moneyIn(currency);
  const points = projection(prefill, year);
  const retireYear = prefill.retireYear ?? null;
  const yearsAway = retireYear == null ? null : Math.max(0, retireYear - year);
  const free = freeDays(prefill.portfolioBalance ?? 0, prefill.fireTarget ?? 0, points.map((p) => p.value));
  const move = backdropMove({
    monthlySpend: prefill.monthlySpendEstimate ?? (prefill.annualCost ?? 0) / 12,
    monthlySavings: prefill.monthlySavings,
    saved: prefill.portfolioBalance,
    alreadyFree: (prefill.portfolioBalance ?? 0) >= (prefill.fireTarget ?? Infinity),
  });
  const words = backdropMoveWords(move, fmt);
  const place = prefill.cityName && prefill.stateKey !== "custom" ? ` · ${prefill.cityName}` : "";

  return (
    <div style={{ minHeight: "100vh", background: "var(--uf-ground)", color: "var(--uf-ink)", fontFamily: "var(--uf-font)" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px 16px 132px", display: "grid", gap: 16, alignContent: "start" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 44 }}>
          <Logo variant="auto" size={22} />
          <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Preview from your answers</span>
        </header>

        <h1 style={{ position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>Your Home, as a preview</h1>

        <FreedomCard
          greeting={{ hello: "Here is your Home", date: `${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${place}` }}
          dateLabel={retireYear != null ? String(retireYear) : null}
          yearsAway={yearsAway}
          age={prefill.freedomAge ?? null}
          onOpen={() => askSave("freedom_card")}
          free={free ? {
            label: freeDaysLabel(free), days: free.days, pct: progressPercent(free.share), pace: freePaceLabel(free.hoursPerMonth),
            next: freeNextLabel(free, fmt, retireYear != null ? String(retireYear) : null),
          } : undefined}
        >
          <div role="img" aria-label={`Your savings growing from ${fmt(points[0].value)} towards your freedom number`}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={points} margin={{ top: 16, right: 24, bottom: 0, left: 24 }}>
                <XAxis dataKey="label" tick={{ fill: "var(--uf-ink-3)", fontSize: 12 }} axisLine={{ stroke: "var(--uf-border)" }} tickLine={false} interval="preserveStartEnd" minTickGap={28} />
                <YAxis hide domain={[0, "auto"]} />
                {prefill.fireTarget ? <ReferenceLine y={prefill.fireTarget} stroke="var(--uf-ink-3)" strokeDasharray="4 4" /> : null}
                <Area dataKey="value" stroke="var(--uf-teal)" strokeWidth={3} fill="var(--uf-teal-soft)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FreedomCard>

        {free && (
          <div className="uf-sky-overlap">
            <FreeDaysStarlight
              days={free.days >= 1 ? free.days : free.hours}
              unit={free.days >= 1 ? (free.days === 1 ? "day" : "days") : (free.hours === 1 ? "hour" : "hours")}
              label={`${freeDaysLabel(free)} of 365 days filled. That is ${progressPercent(free.share)} of your freedom number.`}
              gain={monthGain(free.hoursPerMonth)}
            />
          </div>
        )}

        <NextMoveCard
          fmt={fmt}
          onOpen={() => askSave("next_move")}
          move={{ key: "guest", title: words.title, payoff: words.payoff, door: "plan", tab: "contributions", button: "Save your plan to start", split: move.split }}
        />

        <Card style={{ display: "grid", gap: 8 }}>
          <div className="uf-t-h3" style={{ margin: 0 }}>Save to keep this</div>
          <p className="uf-t-small" style={{ margin: 0, color: "var(--uf-ink-2)" }}>
            Your date and sky stay yours, and Home gives you one next move at a time. Link a bank later if you want. Links are read-only.
          </p>
        </Card>
      </div>

      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 50, background: "var(--uf-card)", borderTop: "1px solid var(--uf-border)", padding: "12px 16px calc(12px + env(safe-area-inset-bottom, 0px))" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span className="uf-t-small" style={{ flex: 1, minWidth: 0, color: "var(--uf-ink-2)" }}>Only you can see this. Save it to keep it.</span>
          <Button variant="primary" size="lg" onClick={() => askSave("sticky_bar")}>Save your plan</Button>
        </div>
      </div>

      {sheet && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,.5)" }} onClick={(e) => { if (e.target === e.currentTarget) setSheet(false); }}>
          <div role="dialog" aria-modal="true" aria-label="Save your plan" style={{ width: "100%", maxWidth: 480, maxHeight: "92vh", overflowY: "auto", background: "var(--uf-ground)", borderRadius: "24px 24px 0 0", padding: "16px 16px calc(20px + env(safe-area-inset-bottom, 0px))" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="uf-t-h3" style={{ margin: 0 }}>Save your plan</div>
              <button ref={closeRef} type="button" onClick={() => setSheet(false)} aria-label="Close" style={{ minWidth: 44, minHeight: 44, background: "none", border: 0, color: "var(--uf-ink-2)", font: "600 22px var(--uf-font)", cursor: "pointer" }}>✕</button>
            </div>
            <SignInCard
              verb="Save"
              onStart={() => {
                // Same hand-off as the calculator's save step: answers stay in this browser for the dashboard.
                saveCalculatorPrefill({ ...prefill, generatedAt: new Date().toISOString() });
                trackRevealCtaClicked({ placement: "guest_home", landingSource: prefill.landingSource });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
