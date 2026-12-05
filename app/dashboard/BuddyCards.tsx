"use client";

import { useEffect, useState } from "react";
import { Button, Card, ConfirmDialog, Progress } from "@/components/ui";
import { BUDDY_NEVER, BUDDY_SEES, BUDDY_INVITE_TTL_DAYS } from "@/lib/buddy-shared";
import Bean from "@/components/ui/Bean";
import { buddyLook } from "@/lib/buddy-look";
import { useBuddy } from "./useBuddy";

const DISMISS_KEY = "uf_buddy_home_dismissed";

/** The buddy cards (new look): a white 28px card with the soft shadow, like every card on the new Home. */
function MintPanel({ gap, children }: { gap: number; children: React.ReactNode }) {
  return <div style={{ background: "var(--uf-card)", boxShadow: "var(--uf-card-sh)", borderRadius: 28, padding: "var(--uf-s5)", display: "grid", gap }}>{children}</div>;
}

/** What a buddy sees, and never sees, as two short rows of chips. Words and a mark, never colour alone. */
function SeesNever() {
  const chip: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, background: "var(--uf-card)", border: "1px solid var(--uf-border)" };
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="uf-t-small" style={{ color: "var(--uf-ink-2)", fontWeight: 700 }}>Your buddy sees</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{BUDDY_SEES.map((t) => <span key={t} style={chip}><span aria-hidden>✓</span>{t}</span>)}</span>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="uf-t-small" style={{ color: "var(--uf-ink-2)", fontWeight: 700 }}>Never</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{BUDDY_NEVER.map((t) => <span key={t} style={chip}><span aria-hidden>✕</span>{t}</span>)}</span>
      </div>
    </div>
  );
}

/** "Get a freedom buddy": copy a single-use link (14 days). Shown on Profile, and on Home until you have a buddy. */
export function BuddyInviteCard({ userId, onDismiss }: { userId: string; onDismiss?: () => void }) {
  const { invite } = useBuddy(userId);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true); setError(null);
    try {
      const { url } = await invite();
      setLink(url);
      try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't make your link. Try again.");
    } finally { setBusy(false); }
  }

  return (
    <MintPanel gap={14}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 4 }}>
          <h2 className="uf-t-h3" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}><Bean mood="happy" size={40} />Get a freedom buddy</h2>
          <span className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}>One friend. You cheer each other on.</span>
        </div>
        {onDismiss && <button type="button" onClick={onDismiss} aria-label="Hide this card" style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", color: "var(--uf-ink-3)", fontSize: 18, cursor: "pointer" }}>×</button>}
      </div>
      <SeesNever />
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Button variant="primary" onClick={send} disabled={busy}>{busy ? "Making your link…" : link ? "Copy link again" : "Send invite link"}</Button>
        {link && <span className="uf-t-small" role="status" style={{ color: "var(--uf-ink-2)" }}>{copied ? "Link copied ✓" : "Copy the link below"} · works once, expires in {BUDDY_INVITE_TTL_DAYS} days</span>}
      </div>
      {link && !copied && <input readOnly aria-label="Your invite link" value={link} onFocus={(e) => e.currentTarget.select()} style={{ minHeight: 44, borderRadius: 14, border: "1px solid var(--uf-border-2)", padding: "0 14px", background: "var(--uf-card)", color: "var(--uf-ink)", fontFamily: "inherit", fontSize: 13 }} />}
      {error && <span className="uf-t-small" role="alert" style={{ color: "var(--uf-neg-ink)" }}>{error}</span>}
    </MintPanel>
  );
}

/** Home's buddy card (mint): their name, how far, one bar, weeks closer. No ranking, no streaks. */
export function BuddyHomeCard({ userId }: { userId: string }) {
  const { status, loaded } = useBuddy(userId);
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => { try { setDismissed(localStorage.getItem(DISMISS_KEY) === "1"); } catch { setDismissed(false); } }, []);
  if (!loaded || !status) return null;
  if (!status.buddy) {
    if (dismissed) return null;
    return <BuddyInviteCard userId={userId} onDismiss={() => { setDismissed(true); try { localStorage.setItem(DISMISS_KEY, "1"); } catch {} }} />;
  }
  const { name, pct, weeksCloser } = status.buddy;
  return (
    <MintPanel gap={12}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <h2 className="uf-t-h3" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ display: "inline-flex" }}><Bean mood="happy" size={44} /><span style={{ marginLeft: -12, display: "inline-flex" }}><Bean mood="happy" size={44} {...buddyLook(name)} /></span></span>
          Your buddy
        </h2>
      </div>
      {status.paused ? (
        <span className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}>
          {status.mePaused ? "Sharing is paused. Nothing is shown or sent until you turn it back on in Profile." : `${name} paused sharing for now.`}
        </span>
      ) : pct == null ? (
        <span className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}>{name} is your buddy. Their progress shows up once they open UntilFire.</span>
      ) : (
        <>
          <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 18 }}>{name}</span>
            <span className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}><span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 700, color: "var(--uf-ink)" }}>{pct}%</span> of the way</span>
          </span>
          <Progress value={pct / 100} height={12} />
          {weeksCloser != null && weeksCloser > 0 && (
            <span className="uf-t-small" style={{ color: "var(--uf-ink-2)" }}>Moved <b style={{ fontVariantNumeric: "tabular-nums" }}>{weeksCloser}</b> {weeksCloser === 1 ? "week" : "weeks"} closer this month</span>
          )}
        </>
      )}
    </MintPanel>
  );
}

/** Profile: invite when you have no buddy; otherwise who it is, with Pause sharing and Remove buddy. */
export function BuddyProfile({ userId }: { userId: string }) {
  const { status, loaded, pause, remove } = useBuddy(userId);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!loaded || !status) return null;
  if (!status.buddy) return <BuddyInviteCard userId={userId} />;

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : "Try again."); } finally { setBusy(false); }
  }
  const mePaused = status.mePaused;
  return (
    <Card style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gap: 4 }}>
        <h2 className="uf-t-h3" style={{ margin: 0 }}>Your freedom buddy</h2>
        <span className="uf-t-body" style={{ color: "var(--uf-ink-2)" }}>
          {status.buddy.name} · {mePaused ? "you paused sharing" : status.paused ? `${status.buddy.name} paused sharing` : "sharing on"}
        </span>
      </div>
      <SeesNever />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(() => pause(!mePaused))}>{mePaused ? "Resume sharing" : "Pause sharing"}</Button>
        <Button variant="danger" size="sm" disabled={busy} onClick={() => setConfirm(true)}>Remove buddy</Button>
      </div>
      {error && <span className="uf-t-small" role="alert" style={{ color: "var(--uf-neg-ink)" }}>{error}</span>}
      <ConfirmDialog open={confirm} danger title={`Remove ${status.buddy.name} as your buddy?`}
        body="You will both stop seeing each other's progress and cheers. You can invite a buddy again any time."
        confirmLabel="Remove buddy" onCancel={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); void run(remove); }} />
    </Card>
  );
}
