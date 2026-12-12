import Link from "next/link";
import DirectoryBadges from "./DirectoryBadges";
import type { HeroAmounts } from "./HeroEstimate";
import NightSkyHero from "./NightSkyHero";
import NightSkyEffects from "./NightSkyEffects";
import { nightBean } from "./nightBean";
import "./night-sky.css";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.untilfire.app";
const ROOT = "ns-root";

const icon = (d: string) => (
  <svg className="ns-ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
);
const buddyOrange = nightBean("happy", { body: "#E0884A", glow: "#FFE08A", wing: "#FFD2B0", id: "nsbg2" });

const curve = "M0 110 C60 108 110 98 150 82 S230 40 280 14";
const stars = Array.from({ length: 46 }, (_, i) => {
  const x = (i * 53) % 250 + 8, y = (i * 37) % 62 + 30, on = i < 17;
  return `<i style="position:absolute;left:${x}px;top:${y}px;width:${on ? 2 : 1.3}px;height:${on ? 2 : 1.3}px;border-radius:9px;background:${on ? "#FFF1CC" : "rgba(255,255,255,.25)"};${on ? "box-shadow:0 0 6px 1px rgba(255,220,140,.6)" : ""}"></i>`;
}).join("");
const segs = (n: number, a: number, b: number, h: number, r: number, gap: number) =>
  `<div style="display:flex;gap:${gap}px;margin-top:8px;height:${h}px">${Array.from({ length: n }, (_, i) => `<i style="flex:1;border-radius:${r}px;background:${i < a ? "#151719" : i < b ? "#E9B92E" : "#EEE9DE"}"></i>`).join("")}</div>`;
// Static markup for the example phone screen (placeholder numbers, not user data).
const phoneScreen = `<div style="background:radial-gradient(120% 90% at 85% 0%,#FFF4CC 0%,transparent 55%),#FFE58A;padding:46px 18px 70px;position:relative"><div style="font-size:12px;font-weight:600;opacity:.8">Good evening, Alex</div><div style="position:absolute;right:14px;top:36px;width:52px;height:52px">${nightBean("happy", { id: "nsbg3" })}</div><div style="font-size:10px;font-weight:700;letter-spacing:.1em;opacity:.6;margin-top:16px">WAY TO FREEDOM</div><div style="font-size:58px;font-weight:700;letter-spacing:-.06em;line-height:.95">32<span style="font-size:22px;opacity:.7">%</span></div><div style="font-size:12px;margin-top:4px">Free at 52 · Sep 2041</div><svg viewBox="0 0 280 120" style="width:100%;margin-top:10px;overflow:visible" aria-hidden="true"><path d="${curve} V120 H0Z" fill="#fff" opacity=".45"/><path d="${curve}" stroke="#151719" stroke-width="2.5" fill="none"/><circle cx="280" cy="14" r="4.5" fill="#151719"/></svg></div><div style="margin:-48px 12px 0;position:relative"><div style="background:#fff;border-radius:22px;padding:14px;box-shadow:0 12px 30px -18px rgba(40,20,80,.35)"><div style="font-size:11px;color:#6E6A72">Until payday · 11 days</div><div style="font-size:26px;font-weight:700;letter-spacing:-.04em">$214<span style="font-size:13px;color:#6E6A72">.40</span></div>${segs(24, 13, 17, 7, 2, 2)}</div><div style="background:#0C0B10;border-radius:22px;padding:14px;margin-top:10px;color:#fff;height:112px;position:relative;overflow:hidden"><div style="font-size:9px;letter-spacing:.3em;color:rgba(255,236,190,.6)">FREE DAYS</div><div style="font-size:34px;font-weight:200;color:#FFF3D6">74</div>${stars}</div></div>`;

export default function NightSkyLanding({ onStart, onGoal, signedIn }: { onStart: () => void; onGoal?: (goal: string) => void; signedIn?: boolean; onEstimate?: (amounts: HeroAmounts) => void; referred?: boolean }) {
  return (
    <div className="ns" id={ROOT}>
      <a href="#ns-main" className="uf-skip">Skip to content</a>
      <NightSkyHero onStart={onStart} onGoal={onGoal} signedIn={signedIn} />
      <main id="ns-main" tabIndex={-1}>
        <section className="ns-sec ns-how" id="how"><div className="ns-w">
          <div className="ns-eb ns-rv">HOW IT WORKS</div>
          <h2 className="ns-rv">Three steps. <b>No spreadsheets.</b></h2>
          <p className="ns-sub ns-rv">Two minutes from now, you&apos;ll see your own sky.</p>
          <div className="ns-grid3">
            <div className="ns-glass ns-rv"><span className="ns-num">1</span><h3>Answer a few quick questions</h3><p>Where you live, what you earn, what you save. Rough guesses are fine.</p>
              <div className="ns-mini"><div style={{ fontSize: 12, color: "rgba(255,255,255,.5)", marginBottom: 10 }}>How old are you?</div><span className="ns-chip">Under 25</span><span className="ns-chip is-on">25–34</span><span className="ns-chip">35–44</span><span className="ns-chip">45+</span></div></div>
            <div className="ns-glass ns-rv ns-d1"><span className="ns-num">2</span><h3>See your freedom age</h3><p>The age work becomes optional, and how many days you already have.</p>
              <div className="ns-mini"><div style={{ display: "flex", alignItems: "baseline", gap: 10 }}><span className="ns-cu ns-thin" data-to="52" style={{ fontSize: 44, fontWeight: 200, color: "#FFF3D6", letterSpacing: "-.05em" }}>52</span><span style={{ color: "rgba(255,255,255,.55)", fontSize: 13 }}>Freedom age</span></div>
                <svg viewBox="0 0 260 40" style={{ width: "100%", marginTop: 6 }} aria-hidden="true"><path className="ns-draw" d="M0 38 C70 36 130 30 180 20 S240 6 260 2" stroke="#FFE58A" strokeWidth="2" fill="none" /></svg></div></div>
            <div className="ns-glass ns-rv ns-d2"><span className="ns-num">3</span><h3>Take your next move</h3><p>One clear step at a time, picked from your own numbers.</p>
              <div className="ns-mini" style={{ display: "flex", gap: 12, alignItems: "center" }}><div style={{ width: 58, height: 58, flex: "none" }} dangerouslySetInnerHTML={{ __html: nightBean("happy", { id: "nsbg4" }) }} /><div><div style={{ fontSize: 11, color: "rgba(255,236,190,.6)", letterSpacing: ".14em" }}>YOUR NEXT MOVE</div><div style={{ color: "#FFF3D6", fontWeight: 600, marginTop: 4 }}>Fill your safety pot</div><div style={{ fontSize: 12, color: "rgba(255,255,255,.5)" }}>$40 a week · 3 months</div></div></div></div>
          </div>
        </div></section>

        <section className="ns-sec ns-dawn"><div className="ns-w ns-split">
          <div>
            <div className="ns-eb ns-rv">IN YOUR POCKET</div>
            <h2 className="ns-rv">Watch your sky <b>fill up</b>.</h2>
            <p className="ns-sub ns-rv">Every time you save, a new star lights. Bean keeps you company and tells you the next small step.</p>
            <div className="ns-list">
              <div className="ns-li ns-rv">{icon('<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>')}<div>Free days<small>How many days a year your money already pays for</small></div></div>
              <div className="ns-li ns-rv ns-d1">{icon('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>')}<div>Until payday<small>What you can spend after bills, right now</small></div></div>
              <div className="ns-li ns-rv ns-d2">{icon('<path d="M3 18c5 0 8-2 11-6s4-6 7-7"/><circle cx="21" cy="5" r="1.5"/>')}<div>Freedom age<small>Moves sooner every time you take a step</small></div></div>
            </div>
          </div>
          <div className="ns-rv ns-d1" style={{ position: "relative", paddingBottom: 90 }}>
            <div className="ns-flt" style={{ left: -10, top: 120, background: "#fff", color: "#151719" }}><span style={{ color: "#6E6A72" }}>Until payday</span><b>$412</b></div>
            <div className="ns-flt" style={{ right: -14, top: 330, background: "#0C0B10", color: "#fff", animationDelay: "-2.5s" }}><span style={{ color: "rgba(255,236,190,.6)", letterSpacing: ".2em", fontSize: 10 }}>FREE DAYS</span><b className="ns-thin" style={{ fontWeight: 200, color: "#FFF3D6", fontSize: 30 }}>74</b></div>
            <div className="ns-phone" role="img" aria-label="Example of the UntilFire app Home screen"><div className="ns-scr" dangerouslySetInnerHTML={{ __html: phoneScreen }} /></div>
          </div>
        </div></section>

        <section className="ns-sec ns-yel"><div className="ns-w">
          <div className="ns-eb ns-rv">ONE CALM PLACE</div>
          <h2 className="ns-rv" style={{ fontWeight: 300 }}>Everything about <b>your money</b>, in plain words.</h2>
          <p className="ns-sub ns-rv">Made for people who don&apos;t know what to ask yet.</p>
          <div className="ns-grid3">
            <div className="ns-card ns-rv"><div className="ns-vis"><div className="ns-bn">$<span className="ns-cu" data-to="214">214</span></div><div dangerouslySetInnerHTML={{ __html: segs(20, 11, 14, 9, 3, 3).replace("margin-top:8px", "margin-top:14px") }} /><div style={{ fontSize: 12, color: "#6E6A72", marginTop: 8 }}>11 days to payday</div></div><h3>Until payday</h3><p>What you can spend until your next pay, after bills.</p></div>
            <div className="ns-card ns-rv ns-d1"><div className="ns-vis"><div className="ns-bn"><span className="ns-cu" data-to="52">52</span> <span style={{ fontSize: 13, color: "#16865B", fontWeight: 700, letterSpacing: 0 }}>3 weeks sooner</span></div><svg viewBox="0 0 280 50" style={{ width: "100%", marginTop: 8 }} aria-hidden="true"><path className="ns-draw" d="M0 46 C80 44 150 36 200 24 S260 6 280 3" stroke="#151719" strokeWidth="2.5" fill="none" /></svg></div><h3>Freedom age</h3><p>Watch the age you can stop working move as you go.</p></div>
            <div className="ns-card ns-rv ns-d2"><div className="ns-vis" style={{ display: "flex", alignItems: "center" }}><div style={{ width: 58, height: 58 }} dangerouslySetInnerHTML={{ __html: nightBean("happy", { id: "nsbg5" }) }} /><div style={{ width: 58, height: 58, marginLeft: -14 }} dangerouslySetInnerHTML={{ __html: buddyOrange }} /><div style={{ marginLeft: 12, fontSize: 14 }}><b>Sam</b> finished a step<div style={{ color: "#6E6A72" }}>Safety pot is full</div></div></div><h3>Freedom buddy</h3><p>Go with a friend. They only see your % and steps.</p></div>
          </div>
        </div></section>

        <section className="ns-sec ns-cream" style={{ padding: "72px 0" }}><div className="ns-w ns-trust">
          <div className="ns-tr ns-rv">{icon('<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')}<div><b>Read-only bank links</b><span>We only read your numbers. We can&apos;t move your money.</span></div></div>
          <div className="ns-tr ns-rv ns-d1">{icon('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>')}<div><b>No bank needed to start</b><span>Rough guesses work. Link a bank later if you want.</span></div></div>
          <div className="ns-tr ns-rv ns-d2">{icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')}<div><b>Delete anytime</b><span>Remove your account and your data whenever you want.</span></div></div>
        </div></section>

        <section className="ns-sec ns-sun" id="start"><div className="ns-w">
          <div className="ns-eb ns-rv" style={{ color: "rgba(21,23,25,.5)" }}>READY?</div>
          <h2 className="ns-rv" style={{ margin: "14px auto 0", fontWeight: 200 }}>Your next move <b>toward freedom</b>.</h2>
        </div>
          <div className="ns-disc"><div style={{ width: 96, height: 96 }} dangerouslySetInnerHTML={{ __html: nightBean("cheer", { id: "nsbg6" }) }} />
            <button type="button" className="ns-cta-dark" onClick={onStart}>Find my freedom age →</button>
            <div style={{ fontSize: 14, color: "rgba(21,23,25,.6)", marginTop: 12 }}>2 minutes</div>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener" className="ns-play"><svg className="ns-ic" viewBox="0 0 24 24" style={{ width: 18, height: 18 }} aria-hidden="true"><path d="M5 3l14 9-14 9z" /></svg>Get it on Google Play</a></div>
        </section>
      </main>
      <footer className="ns-footer">
        <DirectoryBadges />
        <div className="ns-w"><div className="ns-fl">
          <span>© 2026 UntilFire · Numbers are estimates, not guarantees.</span>
          <nav aria-label="Legal"><Link href={signedIn ? "/dashboard" : "/login"}>{signedIn ? "Dashboard" : "Log in"}</Link><a href={PLAY_STORE_URL} target="_blank" rel="noopener">Google Play</a><Link href="/fire-calculator">FIRE calculator</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/delete-account">Delete account</Link></nav>
        </div></div>
      </footer>
      <NightSkyEffects rootId={ROOT} />
    </div>
  );
}
