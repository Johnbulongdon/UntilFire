"use client";
import { useEffect } from "react";

/**
 * Scroll reveals, count-ups and the sunrise disc for the night-sky landing. Adds
 * `ns-js` to the page root so content stays visible if scripts are blocked.
 */
export default function NightSkyEffects({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    root.classList.add("ns-js");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = (el: HTMLElement) => {
      const to = +(el.dataset.to ?? 0);
      if (still) { el.textContent = String(to); return; }
      const t0 = performance.now();
      const f = (t: number) => { const k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); el.textContent = String(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add("in");
      el.querySelectorAll<HTMLElement>(".ns-cu").forEach(count);
      io.unobserve(el);
    }), { threshold: .2 });
    // The markup holds the real values, so crawlers, screen readers and
    // no-script visitors never see 0; count up from 0 only once scripts run.
    if (!still) root.querySelectorAll<HTMLElement>(".ns-cu").forEach(el => { el.textContent = "0"; });
    root.querySelectorAll(".ns-rv,.ns-disc").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [rootId]);
  return null;
}
