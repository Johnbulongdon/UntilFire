"use client";

// Coinbase view-only link on Net Worth. The user makes a key in their own
// Coinbase account with only "View" ticked and pastes it here; the server
// refuses any key that can trade or move money (lib/coinbase.ts).

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ACCOUNT_TYPE_COLORS } from "@/lib/categories";
import { MoneyRow, MoneyTrack, BankLogo } from "./MoneyCards";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

import { type CryptoValue, cryptoValueKnown } from "@/lib/net-worth-total";
type Status = CryptoValue;

const ERRORS: Record<string, string> = {
  invalid_key: "Coinbase didn't accept that key. Check you copied the whole key name and private key.",
  can_trade: "This key can place trades. Make a new key with only \"View (read-only)\" ticked.",
  can_transfer: "This key can move money. Make a new key with only \"View (read-only)\" ticked.",
  not_view: "This key can't view balances. Make a new key with \"View (read-only)\" ticked.",
  unavailable: "Coinbase isn't answering right now. Try again in a few minutes.",
  save_failed: "We couldn't save the link. Try again.",
};

async function authed(path: string, init: RequestInit = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  return fetch(path, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" } }).catch(() => null);
}

export default function CoinbaseCard({ fmtMoney, onBalance, initialStatus = null, accountTotal = 0 }: { fmtMoney: (usd: number) => string; onBalance: (state: CryptoValue) => void; initialStatus?: CryptoValue | null; accountTotal?: number }) {
  const [status, setStatus] = useState<Status | null>(initialStatus);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authed("/api/coinbase").then(async (r) => {
      const d: Status | null = r?.ok ? await r.json().catch(() => null) : null;
      if (d) { setStatus(d); onBalance(d); }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function connect() {
    setBusy(true); setError(null);
    const r = await authed("/api/coinbase", { method: "POST", body: JSON.stringify({ name, privateKey }) });
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) { setError(ERRORS[d.error] ?? ERRORS.unavailable); return; }
    setName(""); setPrivateKey(""); setOpen(false);
    setStatus(d);
    onBalance(d);
  }

  async function disconnect() {
    setBusy(true);
    const response = await authed("/api/coinbase", { method: "DELETE" });
    setBusy(false);
    if (!response?.ok) { setError(ERRORS.unavailable); return; }
    const disconnected: Status = { connected:false, balance_usd:0, valuation_complete:true };
    setStatus(disconnected); onBalance(disconnected);
  }

  if (!status) return null;

  if (status.connected) {
    const balance = status.balance_usd;
    const updated = status.last_synced_at ? `Updated ${new Date(status.last_synced_at).toLocaleString()}` : "Balance unavailable";
    const share = balance != null && balance > 0 && accountTotal > 0 ? balance / accountTotal : 0;
    return <MoneyRow name="Coinbase" dot={ACCOUNT_TYPE_COLORS.crypto}
      icon={<BankLogo name="Coinbase" color="#0052FF" />}
      meta={`Crypto · View only · ${updated}`}
      value={balance == null ? "Unavailable" : fmtMoney(balance)}
      bar={share > 0 ? <MoneyTrack share={share} color={ACCOUNT_TYPE_COLORS.crypto} label={`Coinbase: ${Math.round(share * 100)}% of what you have`} /> : undefined}
      onClick={() => setExpanded(v => !v)}
      after={expanded || error || !cryptoValueKnown(status) ? <>
        {!cryptoValueKnown(status) && <Alert tone="warning" title="Couldn’t refresh the full Coinbase value. Showing the last confirmed balance when available." />}
        {error && <Alert tone="warning" title={error} />}
        {status.needs_reconnect && <Alert tone="warning" title="Reconnect Coinbase with a new view-only key." />}
        {expanded && <div style={{paddingTop:8}}><Button variant="ghost" size="sm" onClick={disconnect} disabled={busy}>Disconnect Coinbase</Button></div>}
      </> : undefined}
    />;
  }

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>Add your Coinbase crypto</div>
          <div style={{ fontSize: 13, color: "var(--uf-ink-2)" }}>View only. UntilFire can never trade or move your crypto.</div>
        </div>
        {!open && <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Connect Coinbase</Button>}
      </div>
      {open && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--uf-ink-2)", lineHeight: 1.6 }}>
            <li>In Coinbase, open Settings → API, then <b>Create API key</b>.</li>
            <li>Tick only <b>View (read-only)</b>. Leave Trade, Transfer and Receive unticked.</li>
            <li>Create and download, then paste the key name and private key below.</li>
          </ol>
          <Field label="API key name" htmlFor="cb-name">
            <Input id="cb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="organizations/…/apiKeys/…" autoComplete="off" spellCheck={false} />
          </Field>
          <Field label="Private key" htmlFor="cb-secret" hint="Stored encrypted. Only used to read your balances.">
            <textarea id="cb-secret" value={privateKey} onChange={(e) => setPrivateKey(e.target.value)} rows={3} autoComplete="off" spellCheck={false}
              style={{ fontFamily: "var(--uf-font-mono)", fontSize: 13, padding: "11px 14px", border: "1px solid var(--uf-border-2)", borderRadius: "var(--uf-r-control)", background: "var(--uf-card)", color: "var(--uf-ink)", width: "100%", boxSizing: "border-box", resize: "vertical" }} />
          </Field>
          {error && <Alert tone="critical" title={error} />}
          <div style={{ display: "flex", gap: 8 }}>
            <Button onClick={connect} disabled={busy || !name || !privateKey}>{busy ? "Checking…" : "Connect"}</Button>
            <Button variant="ghost" onClick={() => { setOpen(false); setError(null); }}>Cancel</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
