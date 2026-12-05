/**
 * Bean as an inline SVG string for the night-sky landing (ported from the approved
 * prototype). Static markup only, no user data, so it is safe to inject. The canvas
 * hero swaps this string between moods, which is why it is a string and not JSX.
 */
export type NightBeanMood = "happy" | "cheer";

export function nightBean(mood: NightBeanMood, opts: { body?: string; glow?: string; wing?: string; id?: string } = {}): string {
  const b = opts.body ?? "#5B4BC4", g = opts.glow ?? "#7FF0C4", w = opts.wing ?? "#C9C0FF", id = opts.id ?? "nsbg";
  const eyes = mood === "cheer"
    ? `<path d="M33 53q7-9 14 0M53 53q7-9 14 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 64q8 7 16 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<g class="ns-eyes"><ellipse cx="40" cy="52" rx="6.5" ry="8.5" fill="#fff"/><ellipse cx="60" cy="52" rx="6.5" ry="8.5" fill="#fff"/><circle cx="42" cy="49" r="2.4" fill="${b}"/><circle cx="62" cy="49" r="2.4" fill="${b}"/></g>`;
  return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style="overflow:visible;filter:drop-shadow(0 0 18px rgba(127,240,196,.8)) drop-shadow(0 0 40px rgba(255,229,138,.45))"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="${b}"/><stop offset="1" stop-color="${g}"/></linearGradient></defs><path class="ns-wl" d="M40 30q-16-18-25-6q4 13 25 10z" fill="${w}" opacity=".9"/><path class="ns-wr" d="M60 30q16-18 25-6q-4 13-25 10z" fill="${w}" opacity=".9"/><path d="M18 54a32 32 0 0 1 64 0v12a32 20 0 0 1-64 0z" fill="url(#${id})"/>${eyes}</svg>`;
}
