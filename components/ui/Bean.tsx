import { useId } from "react";

/**
 * Bean, UntilFire's mascot (new look, Dec 2026). One component for every place
 * Bean appears, so the Rive version can replace this file and nothing else.
 * Geometry is ported from docs/design/redesign-2026-12/yellow/bean.js.
 *
 * Bean shows up only at key moments (greeting, empty states, Free days,
 * celebrations), never on every card. Float, blink and glow are CSS
 * (`.uf-bean` in globals.css) and switch off with reduced motion.
 */
export type BeanMood = "happy" | "cheer" | "think" | "sleepy";
/** One small extra for a buddy's Bean (see lib/buddy-look.ts). */
export type BeanAccessory = "cap" | "glasses" | "scarf";

export interface BeanProps {
  mood?: BeanMood;
  size?: number;
  /** Body, glow and wing colours; the defaults are Bean's own purple, mint and lilac. */
  body?: string;
  glow?: string;
  wing?: string;
  accessory?: BeanAccessory;
  /** Gentle float, blink and glow. On by default; off when the system asks for reduced motion either way. */
  animate?: boolean;
  /** Decorative by default. Pass a label where Bean carries meaning. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function Bean({ mood = "happy", size = 100, body = "#5B4BC4", glow = "#7FF0C4", wing = "#C9C0FF", accessory, animate = true, label, className, style }: BeanProps) {
  const id = `bean-${useId().replace(/:/g, "")}`;
  const eyes = {
    happy: <path d="M34 54q6-8 12 0M54 54q6-8 12 0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />,
    cheer: (
      <>
        <ellipse cx={40} cy={52} rx={6.5} ry={8.5} fill="#fff" />
        <ellipse cx={60} cy={52} rx={6.5} ry={8.5} fill="#fff" />
        <circle cx={42} cy={49} r={2.2} fill={body} />
        <circle cx={62} cy={49} r={2.2} fill={body} />
      </>
    ),
    think: (
      <>
        <ellipse cx={40} cy={54} rx={6} ry={6} fill="#fff" />
        <ellipse cx={60} cy={51} rx={6} ry={8} fill="#fff" />
      </>
    ),
    sleepy: <path d="M34 54h12M54 54h12" stroke="#fff" strokeWidth={5} strokeLinecap="round" />,
  }[mood];
  const stop = mood === "sleepy" ? 0.62 : mood === "cheer" ? 0.3 : 0.45;
  const transform = mood === "think" ? "rotate(-8 50 60)" : mood === "cheer" ? "translate(0 -5)" : undefined;
  const extra = mood === "cheer" ? (
    <g fill={glow} className="uf-bean-sparkle">
      <path d="M12 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
      <path d="M88 40l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
    </g>
  ) : mood === "sleepy" ? (
    <text x={78} y={26} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={12} fill={body} opacity={0.45}>z</text>
  ) : mood === "think" ? (
    <text x={80} y={28} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={16} fill={body} opacity={0.5}>?</text>
  ) : null;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      className={["uf-bean", animate ? "uf-bean-live" : "", className ?? ""].join(" ").trim()} style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset={stop} stopColor={body} />
          <stop offset="1" stopColor={glow} />
        </linearGradient>
      </defs>
      {extra}
      <g transform={transform}>
        <path d="M38 26q-14-16-22-6q4 12 22 10z" fill={wing} />
        <path d="M62 26q14-16 22-6q-4 12-22 10z" fill={wing} />
        <path d="M18 54a32 32 0 0 1 64 0v12a32 20 0 0 1-64 0z" fill={`url(#${id})`} />
        <g className="uf-bean-eyes">{eyes}</g>
        {accessory === "cap" && <g fill="#FFD65C"><path d="M32 30a18 13 0 0 1 36 0z" /><rect x={30} y={29} width={40} height={3.5} rx={1.7} /></g>}
        {accessory === "glasses" && <g fill="none" stroke="#151719" strokeWidth={2}><circle cx={40} cy={53} r={9} /><circle cx={60} cy={53} r={9} /><path d="M49 53h2" /></g>}
        {accessory === "scarf" && <path d="M20 64q30 14 60 0v6q-30 14-60 0z" fill="#FFD65C" />}
      </g>
    </svg>
  );
}
