"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { nightBean } from "./nightBean";
import { GOAL_OPTIONS, GOAL_QUESTION } from "@/lib/intake-inputs";

/**
 * The night-sky hero: a full-bleed canvas of 365 stars (one per day), with Bean
 * following the pointer (or a tap) and lighting stars. Ported from the approved
 * prototype. All behaviour is kept: seeded stars, star pop with ring and sparks,
 * constellation lines, Bean trail, shooting stars at 50/100/200/300, auto-finish
 * after 330, aurora finale at 365, paused when off screen, and reduced motion.
 */
export default function NightSkyHero({ onStart, onGoal, signedIn }: { onStart: () => void; onGoal?: (goal: string) => void; signedIn?: boolean }) {
  const heroRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const beanRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const nRef = useRef<HTMLElement>(null);
  const lblRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const hero = heroRef.current!, cv = cvRef.current!, beanEl = beanRef.current!, halo = haloRef.current!,
      nEl = nRef.current!, lbl = lblRef.current!, hint = hintRef.current!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let raf = 0, dead = false;

    function sprite(stops: [number, string][]) {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const g = c.getContext("2d")!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(([o, col]) => r.addColorStop(o, col));
      g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
    }
    const GOLD = sprite([[0, "rgba(255,246,220,1)"], [.18, "rgba(255,222,140,.55)"], [.5, "rgba(255,200,90,.12)"], [1, "rgba(255,190,80,0)"]]);
    const MINT = sprite([[0, "rgba(220,255,240,1)"], [.25, "rgba(127,240,196,.45)"], [1, "rgba(127,240,196,0)"]]);
    const PURP = sprite([[0, "rgba(150,130,255,1)"], [.4, "rgba(91,75,196,.4)"], [1, "rgba(91,75,196,0)"]]);
    const spr = (img: HTMLCanvasElement, x: number, y: number, s: number, a: number) => { ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(img, x - s / 2, y - s / 2, s, s); };

    type Star = { x: number; y: number; r: number; on: number; t: number; pop: number; tw: number; g: boolean; re?: number };
    let W = 0, H = 0, stars: Star[] = [], dust: { x: number; y: number; r: number; a: number }[] = [];
    let flies: { x: number; y: number; vx: number; vy: number; p: number }[] = [];
    let rings: { x: number; y: number; r: number; a: number; v: number }[] = [];
    let sparks: { x: number; y: number; vx: number; vy: number; l: number }[] = [];
    let links: { a: Star; b: Star; p: number }[] = [];
    let motes: { x: number; y: number; l: number; m: boolean }[] = [];
    let shoots: { x: number; y: number; vx: number; vy: number; l: number }[] = [];
    let lit = 0, seed = 7, boost = 0, finale = 0, lastBump = 0;
    const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7; const old = lit; stars = []; links = []; lit = 0;
      for (let i = 0; i < 365; i++) {
        let best = { x: 0, y: 0 }, bd = -1;
        for (let k = 0; k < 12; k++) {
          const x = 20 + R() * (W - 40), y = H * .12 + R() * (H * .84);
          let d = 1e9; for (const s of stars) { const q = (s.x - x) ** 2 + (s.y - y) ** 2; if (q < d) d = q; }
          if (d > bd) { bd = d; best = { x, y }; }
        }
        stars.push({ ...best, r: .9 + R() * 1.1, on: 0, t: 0, pop: 0, tw: R() * 6.28, g: R() > .88 });
      }
      dust = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: R() * W, y: R() * H, r: .3 + R() * .5, a: .08 + R() * .22 }));
      flies = Array.from({ length: 18 }, () => ({ x: R() * W, y: R() * H, vx: (R() - .5) * .3, vy: (R() - .5) * .3, p: R() * 6.28 }));
      for (let i = 0; i < Math.min(old, 365); i++) { stars[i].on = 1; stars[i].t = 1; lit++; }
    }
    const RAD = () => Math.min(W, H) * (W < 600 ? .16 : .12);
    const MS = new Set([50, 100, 200, 300]);
    function shoot() { const fromL = Math.random() < .5; shoots.push({ x: fromL ? W * .1 : W * .9, y: H * .12, vx: (fromL ? 1 : -1) * W * .012, vy: H * .006, l: 1 }); }
    function light(s: Star) {
      s.on = 1; s.pop = 1; lit = Math.min(365, lit + 1); boost = 1;
      rings.push({ x: s.x, y: s.y, r: 3, a: .9, v: 2.2 });
      const n = still ? 0 : 7;
      for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, sp = 1 + Math.random() * 2.4; sparks.push({ x: s.x, y: s.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 1 }); }
      let near: Star | null = null, nd = RAD() * 1.5;
      for (const o of stars) { if (o === s || !o.on) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < nd) { nd = d; near = o; } }
      if (near) links.push({ a: near, b: s, p: 0 });
      if (MS.has(lit)) shoot();
    }

    let px = hero.clientWidth * .62, py = hero.clientHeight * .55, bx = px, by = py, moved = false, idle = 0;
    const go = (e: PointerEvent) => { const b = hero.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; if (!moved) { moved = true; hint.style.opacity = "0"; } idle = 0; };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") go(e); };
    hero.addEventListener("pointermove", onMove); hero.addEventListener("pointerdown", go);
    const touch = matchMedia("(pointer:coarse), (hover:none)").matches || navigator.maxTouchPoints > 0;
    if (touch) { hint.textContent = "Tap the sky"; if (leadRef.current) leadRef.current.textContent = "Tap the sky to send Bean. Every star it lights is a day your money could pay for."; }
    let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(hero);

    function frame(t: number) {
      if (dead) return;
      if (!vis) { raf = requestAnimationFrame(frame); return; }
      idle++;
      if (!moved || idle > (touch ? 120 : 240)) { const k = t / 2600; px = W * (.55 + .3 * Math.cos(k)) + W * .05 * Math.sin(k * 2.3); py = H * (.58 + .2 * Math.sin(k * 1.3)); }
      const ox = bx, oy = by; bx += (px - bx) * .08; by += (py - by) * .08;
      const bob = still ? 0 : Math.sin(t / 420) * 5, speed = Math.hypot(bx - ox, by - oy);
      const bs = W < 600 ? 72 : 96;
      beanEl.style.transform = `translate(${bx - bs / 2}px,${by - bs / 2 + bob}px) rotate(${Math.max(-14, Math.min(14, (px - bx) * .15))}deg)`;
      const hs = W < 600 ? 360 : 520;
      halo.style.transform = `translate(${bx - hs / 2}px,${by - hs / 2}px) scale(${1 + boost * .12})`; halo.style.opacity = String(.65 + boost * .35); boost *= .93;
      const g = ctx.createRadialGradient(W * .7, 0, 0, W * .7, 0, Math.max(W, H));
      g.addColorStop(0, "#1D1A28"); g.addColorStop(.55, "#0B0A10"); g.addColorStop(1, "#050507");
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const d of dust) { ctx.globalAlpha = d.a; ctx.fillStyle = "#DCE2FF"; ctx.fillRect(d.x, d.y, d.r * 2, d.r * 2); }
      ctx.globalCompositeOperation = "lighter";
      if (finale) {
        const fa = Math.min(1, (t - finale) / 2500);
        for (let i = 0; i < 2; i++) for (let x = -40; x < W + 80; x += 36) { const y = H * (.2 + i * .08) + Math.sin(x / 170 + t / 1400 + i * 2) * 30; ctx.globalAlpha = .09 * fa; ctx.drawImage(i ? PURP : MINT, x - 70, y - 110, 140, 220); }
      }
      ctx.lineWidth = .8;
      for (const L of links) { if (L.p < 1) L.p = Math.min(1, L.p + .06); const { a, b } = L; ctx.globalAlpha = .16 + .3 * (1 - L.p); ctx.strokeStyle = "#FFE58A"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * L.p, a.y + (b.y - a.y) * L.p); ctx.stroke(); }
      if (speed > .4 && !still) for (let i = 0; i < 2; i++) motes.push({ x: bx + (Math.random() - .5) * 14, y: by + bob + 14 + (Math.random() - .5) * 10, l: 1, m: Math.random() < .5 });
      if (motes.length > 220) motes.splice(0, motes.length - 220);
      for (const m of motes) { m.l -= .018; m.y += .25; m.x += (Math.random() - .5) * .4; if (m.l > 0) spr(m.m ? MINT : GOLD, m.x, m.y, 4 + 10 * m.l, m.l * .7); }
      motes = motes.filter(m => m.l > 0);
      const rad = RAD();
      for (const s of stars) {
        const d = Math.hypot(s.x - bx, s.y - by);
        if (!s.on && (d < rad || (lit >= 330 && Math.random() < .03))) light(s);
        if (finale && !s.re && t - finale > d * 1.1) { s.re = 1; s.pop = 1; if (Math.random() < .25) rings.push({ x: s.x, y: s.y, r: 2, a: .6, v: 1.6 }); }
        if (s.on && s.t < 1) s.t = Math.min(1, s.t + .05);
        const tw = still ? 1 : .78 + .22 * Math.sin(t / 700 + s.tw), near = Math.max(0, 1 - d / (rad * 2.2));
        if (s.on) {
          const pop = s.pop;
          spr(GOLD, s.x, s.y, s.r * 16 * (1 + pop * 2.2) + near * 10, (.45 * s.t * tw) + pop * .7 + near * .25);
          ctx.globalAlpha = 1; ctx.fillStyle = pop > .25 ? "#FFFFFF" : "#FFF1CC"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1.25 + pop * 1.6), 0, 6.28); ctx.fill();
          const fl = (s.g ? 7 * s.t * tw : 0) + pop * 18;
          if (fl > .5) { ctx.globalAlpha = Math.min(1, .5 * s.t * tw + pop); ctx.strokeStyle = "#FFF6DD"; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(s.x - s.r * fl, s.y); ctx.lineTo(s.x + s.r * fl, s.y); ctx.moveTo(s.x, s.y - s.r * fl * .8); ctx.lineTo(s.x, s.y + s.r * fl * .8); ctx.stroke(); }
          s.pop *= .935;
        } else { ctx.globalAlpha = .22 + near * .5; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * .55, 0, 6.28); ctx.fill(); }
      }
      for (const r of rings) { r.r += r.v; r.v *= .97; r.a *= .92; ctx.globalAlpha = r.a * .7; ctx.strokeStyle = "#FFE58A"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.28); ctx.stroke(); }
      rings = rings.filter(r => r.a > .03);
      for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vx *= .94; p.vy = p.vy * .94 + .03; p.l -= .03; spr(GOLD, p.x, p.y, 7, p.l); }
      sparks = sparks.filter(p => p.l > 0);
      for (const s of shoots) {
        s.x += s.vx; s.y += s.vy; s.l -= .012;
        const lg = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
        lg.addColorStop(0, "rgba(255,246,220," + s.l + ")"); lg.addColorStop(1, "rgba(255,229,138,0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); ctx.stroke(); spr(GOLD, s.x, s.y, 22, s.l);
      }
      shoots = shoots.filter(s => s.l > 0);
      for (const f of flies) {
        if (!still) { f.p += .02; f.x += f.vx + Math.sin(f.p) * .2; f.y += f.vy + Math.cos(f.p * .8) * .2; if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 0) f.y = H; if (f.y > H) f.y = 0; }
        spr(GOLD, f.x, f.y, 18, .25 + .3 * Math.sin(f.p * 2));
      }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      const shown = String(Math.min(365, lit));
      if (nEl.textContent !== shown) {
        nEl.textContent = shown;
        if (!still && t - lastBump > 110) { lastBump = t; nEl.animate([{ transform: "scale(1.12)", color: "#FFE58A" }, { transform: "scale(1)", color: "#FFF3D6" }], { duration: 260, easing: "ease-out" }); }
      }
      if (lit >= 365 && !finale) {
        finale = t; lbl.classList.add("ns-done"); lbl.innerHTML = "every day lit.<br>Work is optional.";
        beanEl.innerHTML = nightBean("cheer"); rings.push({ x: bx, y: by, r: 10, a: 1, v: 14 });
        shoot(); timers.push(setTimeout(shoot, 500));
      }
      raf = requestAnimationFrame(frame);
    }
    nEl.textContent = "0"; build(); addEventListener("resize", build); raf = requestAnimationFrame(frame);
    return () => {
      dead = true; cancelAnimationFrame(raf); removeEventListener("resize", build); io.disconnect();
      hero.removeEventListener("pointermove", onMove); hero.removeEventListener("pointerdown", go);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <header className="ns-hero" ref={heroRef}>
      <canvas ref={cvRef} aria-hidden="true" />
      <div className="ns-halo" ref={haloRef} />
      <div className="ns-bean" ref={beanRef} dangerouslySetInnerHTML={{ __html: nightBean("happy") }} />
      <div className="ns-ui">
        <nav aria-label="Main">
          <div className="ns-logo"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="15" fill="#FFE58A" /><path d="M7 19a8 8 0 0 1 16 0" stroke="#151719" strokeWidth="2.6" fill="none" /></svg>UntilFire</div>
          <span className="ns-links">
            <a href="#how">How it works</a>
            <Link href="/calculators">Explore</Link>
            <Link href={signedIn ? "/dashboard" : "/login"}>{signedIn ? "Dashboard" : "Log in"}</Link>
          </span>
        </nav>
        <h1>Find when work becomes <b>optional</b>.</h1>
        <p className="ns-lead" ref={leadRef}>Move Bean around. Every star it lights is a day your money could pay for.</p>
        {onGoal && (
          <div className="ns-ask" role="group" aria-labelledby="ns-ask-q">
            <p className="ns-ask-q" id="ns-ask-q">{GOAL_QUESTION}</p>
            <div className="ns-ask-opts">
              {GOAL_OPTIONS.map((g) => <button type="button" key={g} className="ns-ask-opt" onClick={() => onGoal(g)}>{g}</button>)}
            </div>
            <small>Question 1 of 10 · about 2 minutes · no sign-up</small>
          </div>
        )}
        {/* In the flow, just above the count, so it never sits on Bean's path (taste audit, Dec 2026). */}
        <div className="ns-hint" ref={hintRef} aria-hidden="true">Move your firefly over the sky</div>
        <div className="ns-foot">
          <div className="ns-count"><b ref={nRef} suppressHydrationWarning /><span ref={lblRef}>of 365 days<br />lit so far</span></div>
          {!onGoal && <div className="ns-cta"><button type="button" className="ns-pill ns-big" onClick={onStart}>Light up my real sky →</button><small>2 minutes</small></div>}
        </div>
      </div>
    </header>
  );
}
