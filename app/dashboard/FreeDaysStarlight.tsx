"use client";

import { useEffect, useMemo, useState } from "react";
import Bean from "@/components/ui/Bean";
import { STAR_H, STAR_W, starfield } from "@/lib/starfield";

/**
 * Free days, as a night sky (new look, Dec 2026): a black ceiling, one tiny
 * gold star for each day of a year your money already pays for, grouped in a
 * soft galaxy band, and a faint star for every day still to come. Same data as
 * the old twelve-month dots: `days` is whole days already paid for.
 * Star positions come from lib/starfield.ts and never move. Styles `.uf-sl-*`.
 */
export default function FreeDaysStarlight({ days, unit = "days", label, gain, onOpen }: {
  /** The headline count: whole days, or whole hours while there is not yet a day. */
  days: number;
  unit?: "days" | "day" | "hours" | "hour";
  /** Screen-reader sentence for the picture. */
  label: string;
  /** "+6 this month"; null leaves it out. */
  gain: string | null;
  onOpen?: () => void;
}) {
  // Today's date in the footer is read on the client so it never mismatches the server render.
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })); }, []);
  // Stars lit = whole days paid for; hours-only (under a day) lights none.
  const lit = unit === "days" || unit === "day" ? Math.min(365, Math.max(0, days)) : 0;
  const { dim, bright, glints } = useMemo(() => {
    const all = starfield();
    return { dim: all.slice(lit), bright: all.slice(0, lit), glints: all.slice(0, lit).filter((s) => s.v > 0.94) };
  }, [lit]);
  const verb = days === 1 ? "is" : "are";
  const inner = (
    <>
      <div className="uf-sl-hd">
        <div className="uf-sl-eb">Free days</div>
        <div className="uf-sl-n"><b>{days}</b><span>{unit} of every year {verb} already yours</span></div>
      </div>
      <div className="uf-sl-sky">
        <svg viewBox={`0 0 ${STAR_W} ${STAR_H}`} role="img" aria-label={label}>
          <defs>
            <linearGradient id="uf-sl-ss" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#FFF6DD" stopOpacity=".9" /></linearGradient>
          </defs>
          <g>{dim.map((s, i) => <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={(0.35 + s.v * 0.4).toFixed(2)} fill={s.v > 0.5 ? "#DCE2FF" : "#FFFFFF"} opacity={(0.1 + s.v * 0.22).toFixed(2)} />)}</g>
          <g>{bright.map((s, i) => {
            const r = 0.5 + s.v * 0.6;
            return (
              <g key={i}>
                <circle cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={(r * 3.2).toFixed(2)} fill="#FFE7A8" opacity={(0.06 + s.v * 0.07).toFixed(2)} />
                <circle cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={r.toFixed(2)} fill={s.v > 0.7 ? "#FFFFFF" : "#FFF1CC"} />
              </g>
            );
          })}</g>
          <g className="uf-sl-glints">{glints.map((s, i) => <path key={i} d={`M${s.x - 5} ${s.y}H${s.x + 5}M${s.x} ${s.y - 5}V${s.y + 5}`} stroke="#FFF6DD" strokeWidth={0.4} opacity={0.7} />)}</g>
          <g className="uf-sl-shoot"><path d="M232 30 L292 12" stroke="url(#uf-sl-ss)" strokeWidth={1} strokeLinecap="round" /><circle cx={292} cy={12} r={1.2} fill="#fff" /></g>
        </svg>
        <div className="uf-sl-bean"><Bean mood="sleepy" size={36} /></div>
      </div>
      <div className="uf-sl-ft"><span>Jan 1 — <b>{today || "today"}</b></span>{gain && <span>{gain}</span>}</div>
    </>
  );
  return onOpen ? (
    <button type="button" className="uf-sl uf-sl-btn" onClick={onOpen} aria-label={`${label} Open your freedom date`}>{inner}</button>
  ) : (
    <div className="uf-sl">{inner}</div>
  );
}
