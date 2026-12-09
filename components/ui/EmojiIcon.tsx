"use client";

import React from "react";

/**
 * Draws the line icon for an emoji the app stores as data (category, goal and
 * row icons). The new look has no emoji in the UI (D-109, redesign 2026-12), but
 * the stored values stay as they are, so this maps them at render time. An emoji
 * with no entry here is a person's own pick and is shown as typed.
 */
const P: Record<string, string> = {
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2.5 1.5-3.5 5-3.5 8h3.5"/>',
  car: '<path d="M5 16V12l1.7-4.3A2 2 0 0 1 8.6 6.5h6.8a2 2 0 0 1 1.9 1.2L19 12v4"/><path d="M3.5 12h17M5 16v2.5M19 16v2.5"/><circle cx="8" cy="14.5" r=".6"/><circle cx="16" cy="14.5" r=".6"/>',
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  health: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  film: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9.5h17M8 5l2 4.5M14 5l2 4.5"/>',
  plane: '<path d="M10.5 13.5 4 12l1.2-1.6 6.3.3L16 6a1.7 1.7 0 0 1 2.4 2.4l-4.6 4.5.3 6.3L12.5 20.5 11 14"/>',
  cap: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  care: '<path d="M12 20s-7.5-4.3-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10z"/>',
  paw: '<circle cx="7" cy="10" r="1.7"/><circle cx="11" cy="6.5" r="1.7"/><circle cx="16" cy="7.5" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/><path d="M8 17c0-2.5 2-4.5 4-4.5s4 2 4 4.5c0 1.8-1.5 2.5-4 2.5S8 18.8 8 17z"/>',
  work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  box: '<path d="M12 3 20.5 7.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  cash: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.1M17.5 12h.1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.4 5.2 1.2 5.2 3.7 0 1.1-1.2 1.8-2.7 1.8-1.2 0-2.2-.5-2.8-1.4M12 6.5V8M12 16v1.5"/>',
  receipt: '<path d="M6 3h12v18l-3-1.8-3 1.8-3-1.8L6 21z"/><path d="M9 8h6M9 12h6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>',
  swap: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5H3z"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3.5 20h17"/>',
  chart: '<path d="M4 20h16"/><path d="M6 16l4-4 3 3 5-7"/><path d="M14 8h4v4"/>',
  bars: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  spark: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  shield: '<path d="M12 3 19.5 6v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6z"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M3.5 13h17M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  cup: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9.5h1.5a2 2 0 0 1 0 4H16M8 3.5v2M11 3.5v2"/>',
  cart: '<path d="M3.5 4h2.2l2 11h9.6l2-8H7"/><circle cx="9" cy="19" r="1.2"/><circle cx="16.5" cy="19" r="1.2"/>',
  people: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 5.2a3.3 3.3 0 0 1 0 6.6M17.5 14.3c2.4.6 4 2.6 4 5.7"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>',
  building: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8h.1M12 8h.1M15 8h.1M9 12h.1M12 12h.1M15 12h.1M10 20.5v-4h4v4"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.2.8 2 1.6 2.4C10 8.5 11 5.5 12 3z"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  leaf: '<path d="M5 19c0-8 4-13 14-14 0 9-4 14-12 14"/><path d="M5 19c2-4 5-7 9-9"/>',
  lifebuoy: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M14.5 14.5 18 18M18 6l-3.5 3.5M9.5 14.5 6 18"/>',
  inbox: '<path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
  megaphone: '<path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M17 9.5a3.5 3.5 0 0 1 0 5"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1"/>',
  folder: '<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9.5V18A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8.5 6.5h7M8.5 17.5h7"/>',
  check: '<path d="M4.2 12.6l4.8 4.8L19.8 6.6"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  cut: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.4 8.6 20 19M8.4 15.4 20 5"/>',
  drop: '<path d="M12 3.5s6 6.6 6 10.6a6 6 0 0 1-12 0c0-4 6-10.6 6-10.6z"/>',
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>',
};

const MAP: Record<string, string> = {
  "🍔": "food", "🍽": "food", "🍕": "food", "🥗": "food", "🛒": "cart", "☕": "cup",
  "🚗": "car", "🚌": "car", "⛽": "car",
  "🏠": "home", "🏡": "home", "💡": "bulb", "🏥": "health", "💊": "health",
  "🛍": "bag", "🎬": "film", "🎮": "film", "✈": "plane", "🎓": "cap", "📱": "phone",
  "💆": "care", "🐾": "paw", "🐶": "paw", "🐱": "paw", "💼": "work", "📦": "box",
  "💵": "cash", "💰": "coin", "💱": "swap", "🧾": "receipt", "🎯": "target", "⇄": "swap", "🔁": "swap",
  "🏦": "bank", "🏛": "bank", "📈": "chart", "📊": "bars", "🌍": "globe", "🌎": "globe", "🌏": "globe",
  "🔒": "lock", "📅": "calendar", "🗓": "calendar", "🎂": "calendar", "🏖": "sun", "🌴": "sun", "🎉": "spark", "✨": "spark",
  "💳": "card", "🛡": "shield", "🎁": "gift", "👥": "people", "👤": "person", "🏢": "building",
  "🔥": "flame", "🧭": "compass", "🌱": "leaf", "🛟": "lifebuoy", "📥": "inbox", "📣": "megaphone",
  "🧮": "calc", "🗂": "folder", "🧬": "dna", "✓": "check", "💭": "chat", "✂": "cut", "💧": "drop", "💎": "spark", "☀": "sun", "🌙": "moon", "🌗": "moon",
};

const clean = (e: string) => e.replace(/[️‍]/g, "");

/** True when this emoji has a line icon. */
export const hasLineIcon = (emoji: unknown): boolean => typeof emoji === "string" && !!MAP[clean(emoji)];

/**
 * The line icon for `emoji` at `size`px, in the surrounding text colour; the
 * emoji itself when it is one the person picked and has no icon here.
 */
export default function EmojiIcon({ emoji, size = 18, strokeWidth = 1.7 }: { emoji: React.ReactNode; size?: number; strokeWidth?: number }) {
  const key = typeof emoji === "string" ? MAP[clean(emoji.trim())] : undefined;
  if (!key) return <>{emoji}</>;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" style={{ display: "block", flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: P[key] }} />
  );
}
