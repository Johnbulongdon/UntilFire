"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS_IN_YEAR } from "@/lib/freedom-progress";
import { SKY_H, SKY_W, starSky } from "@/lib/star-sky";
import { Button } from "@/components/ui";
import SignInCard from "@/app/components/auth/SignInCard";
import SkyShareCard from "@/app/components/SkyShareCard";

/**
 * The calculator's last two pages: your sky (free days as gold stars), then
 * the save page. A night sky in light and dark alike, so the colours are
 * fixed here and not theme tokens: logo yellow, Bean purple and mint.
 */

const GOLD = "#FFE58A";
const MINT = "#7FF0C4";
const PURPLE = "#5B4BC4";
const SKY_BG = "radial-gradient(120% 70% at 50% 0%, #1B1740 0%, #07080D 60%)";
const MUTED = "#B9B6C8";
const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

const page: React.CSSProperties = {
  minHeight: "100vh", position: "relative", overflow: "hidden", background: SKY_BG, color: "#F4F2EA", fontFamily: FONT,
  display: "flex", justifyContent: "center", colorScheme: "dark",
};
const column: React.CSSProperties = {
  width: "100%", maxWidth: 430, padding: "56px 24px 24px", display: "flex", flexDirection: "column", gap: 10, position: "relative", zIndex: 1,
};
const glow: React.CSSProperties = {
  position: "absolute", left: "-20%", right: "-20%", bottom: "-30%", height: "60%", pointerEvents: "none",
  background: "radial-gradient(closest-side, rgba(255,229,138,.16), transparent)",
};
const eyebrow: React.CSSProperties = { fontSize: 13, color: "#C9C3A0", letterSpacing: ".02em" };
const bigNumber: React.CSSProperties = {
  fontSize: "clamp(64px, 22vw, 84px)", fontWeight: 200, lineHeight: 1, color: GOLD,
  fontVariantNumeric: "tabular-nums", textShadow: "0 0 28px rgba(255,229,138,.35)",
};
const goldPill: React.CSSProperties = {
  fontSize: 17, fontWeight: 800, minHeight: 54, padding: "14px 28px", color: "#151719", borderColor: "transparent",
  background: "linear-gradient(180deg, #FFEDA8, #FFE58A)",
  boxShadow: "0 8px 30px rgba(255,229,138,.25), inset 0 1px 0 rgba(255,255,255,.6)",
};
const linkQuiet: React.CSSProperties = { minHeight: 44, background: "none", border: 0, color: MUTED, font: `600 14px ${FONT}`, cursor: "pointer", padding: "0 8px" };

/** Counts a whole number up from 0 (eased), or shows it at once when motion is off. */
function useCountUp(to: number, reduce: boolean) {
  const [shown, setShown] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce || to <= 0) { setShown(to); return; }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1300);
      setShown(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, reduce]);
  return shown;
}

/** 365 tiny stars; the first `days` are gold, glowing, on a soft purple band. Decorative: the caption is the text. */
function Sky({ days }: { days: number }) {
  const sky = useMemo(() => starSky(days), [days]);
  return (
    <svg viewBox={`0 0 ${SKY_W} ${SKY_H}`} role="img" aria-label={`${sky.gold.length} gold stars among ${DAYS_IN_YEAR}`} style={{ width: "100%", height: 280, display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="sky-gs"><stop offset="0" stopColor="#FFF6CF" /><stop offset=".4" stopColor={GOLD} /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
        <linearGradient id="sky-band" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={PURPLE} stopOpacity="0" /><stop offset=".5" stopColor="#7A6BE0" stopOpacity=".28" /><stop offset="1" stopColor={PURPLE} stopOpacity="0" /></linearGradient>
        <filter id="sky-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      <path filter="url(#sky-blur)" d="M-60 260 Q170 130 400 20 L400 110 Q170 210 -60 330Z" fill="url(#sky-band)" />
      {sky.dim.map((s, i) => <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r=".8" fill="#A9A6C8" opacity=".45" />)}
      {sky.gold.map((s, i) => (
        <g key={i}>
          <circle className="rf-tw" style={{ animationDelay: `${s.delay.toFixed(2)}s` }} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r="5" fill="url(#sky-gs)" />
          <circle cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r="1.3" fill="#FFF6CF" />
        </g>
      ))}
    </svg>
  );
}

/** Screen 1: the free days as stars already unlocked. "See my Home" is the way on; saving stays one tap away. */
export function StarsScreen({ days, reduce, onPeek, onSave, onBack }: { days: number; reduce: boolean; onPeek: () => void; onSave: () => void; onBack: () => void }) {
  const shown = useCountUp(days, reduce);
  return (
    <div className="rf-root" data-sky="stars" style={page}>
      <div aria-hidden style={glow} />
      <main style={column}>
        <div style={eyebrow}>Your sky so far</div>
        {days > 0 ? (
          <>
            <div style={bigNumber}>
              <span style={{ position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>{days}</span>
              <span aria-hidden>{shown}</span>
              <span aria-hidden style={{ fontSize: 24, color: "#8E8AA3", marginLeft: 6, textShadow: "none", fontWeight: 400 }}>/365</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{days === 1 ? "star already unlocked" : "stars already unlocked"}</h1>
          </>
        ) : (
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 300, lineHeight: 1.15, color: GOLD, textShadow: "0 0 28px rgba(255,229,138,.35)" }}>Your first star is close</h1>
        )}
        <Sky days={days} />
        <p style={{ margin: 0, fontSize: 15, color: MUTED, lineHeight: 1.5 }}>
          Every gold star is a day each year your money already pays for. See how Home keeps lighting the rest.
        </p>
        <div style={{ height: 8 }} />
        <Button variant="primary" size="lg" fullWidth onClick={onPeek} style={goldPill}>See my Home</Button>
        {/* Only with a real count of one day or more; the card itself decides. */}
        <SkyShareCard days={days} />
        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
          <button type="button" onClick={onSave} style={linkQuiet}>Save my plan</button>
          <button type="button" onClick={onBack} style={linkQuiet}>← Back to results</button>
        </div>
      </main>
    </div>
  );
}

/** Bean, drawn small: purple body with a mint glow. Decorative. */
function Bean() {
  return (
    <svg width={44} height={40} viewBox="0 0 64 56" aria-hidden="true">
      <ellipse cx="32" cy="32" rx="28" ry="24" fill={MINT} opacity=".22" />
      <ellipse cx="32" cy="32" rx="20" ry="18" fill={PURPLE} />
      <circle cx="25" cy="30" r="4" fill="#fff" /><circle cx="39" cy="30" r="4" fill="#fff" />
    </svg>
  );
}

const lineIcon = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: GOLD, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, style: { flex: "none" } } as const;
const PERKS: { title: string; line: string; icon: React.ReactNode }[] = [
  { title: "Every forgotten subscription, found", line: "One tap once your bank is linked", icon: <svg {...lineIcon}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg> },
  { title: "Your next move, every day", line: "One clear step each day. No guessing.", icon: <svg {...lineIcon}><path d="M5 12h14M13 6l6 6-6 6" /></svg> },
  { title: "Watch your sky fill up", line: "A new star for every free day you earn", icon: <svg {...lineIcon}><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" /></svg> },
];

/** Screen 2: the save page. The sign-up actions are SignInCard's own. */
export function SaveScreen({ label, value, improved, people, onKeepResult, onPeek, onBack, onShare }: {
  /** "Free at" with an age, "Free in" with a year. */
  label: string;
  value: string | null;
  /** A better age from the person's plan; null (not made up) when the app has none. */
  improved: string | null;
  /** The proof line, already checked against the minimum; null hides it. */
  people: string | null;
  onKeepResult: () => void;
  /** Opens the read-only Home preview first. */
  onPeek: () => void;
  onBack: () => void;
  onShare: () => void;
}) {
  return (
    <div className="rf-root" data-sky="save" style={page}>
      <div aria-hidden style={glow} />
      <main style={{ ...column, minHeight: "100vh", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Bean /><span style={{ ...eyebrow, margin: 0 }}>{label}</span></div>
        {value && (
          <h1 style={{ ...bigNumber, margin: 0 }}>
            {value}
            {improved && <span style={{ fontSize: 40, fontWeight: 300, marginLeft: 12, color: MINT, textShadow: "none" }}><span aria-hidden>→ </span><span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>, improving to </span>{improved}</span>}
          </h1>
        )}
        {improved && <div style={{ fontSize: 18, fontWeight: 600 }}>if you follow your plan</div>}
        <div aria-hidden style={{ height: 1, margin: "8px 0", background: "linear-gradient(90deg, transparent, rgba(255,229,138,.5), transparent)" }} />
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {PERKS.map((p) => (
            <li key={p.title} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              {p.icon}
              <div><b style={{ display: "block", fontSize: 16 }}>{p.title}</b><span style={{ fontSize: 14, color: MUTED }}>{p.line}</span></div>
            </li>
          ))}
        </ul>
        <div style={{ flex: 1, minHeight: 24 }} />
        {people && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: MUTED }}>
            <span aria-hidden style={{ width: 8, height: 8, borderRadius: "50%", background: MINT, boxShadow: `0 0 10px ${MINT}` }} />{people}
          </div>
        )}
        <SignInCard verb="Save" onStart={onKeepResult} tone="sky" />
        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
          <button type="button" onClick={onPeek} style={linkQuiet}>See my Home first</button>
          <button type="button" onClick={onBack} style={linkQuiet}>← Back to your sky</button>
          <button type="button" onClick={onShare} style={linkQuiet}>Share result</button>
        </div>
      </main>
    </div>
  );
}
