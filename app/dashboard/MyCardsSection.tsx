"use client";

/**
 * Profile > My cards (card helper, step 2). The cards a person already has,
 * with the rate each pays back, so a later step can say which one to use.
 * Only their own cards: we never suggest new ones. Reads and writes
 * user_cards under owner-only RLS; reward_cards is an optional pick list.
 * Rates are percent back (2 = 2%); a blank category uses the base rate.
 */

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button, ConfirmDialog, Field, Input, Select } from "@/components/ui";
import { MoneyList, MoneyRow } from "./MoneyCards";
import { trackCardAction } from "@/lib/analytics";

type CatKey = "groceries" | "dining" | "gas" | "travel";
const CATS: { key: CatKey; label: string }[] = [
  { key: "groceries", label: "Groceries" },
  { key: "dining", label: "Eating out" },
  { key: "gas", label: "Gas" },
  { key: "travel", label: "Travel" },
];

interface UserCard {
  id: string;
  reward_card_id: string | null;
  nickname: string | null;
  custom_base_rate: number | null;
  custom_category_rates: Partial<Record<CatKey, number>> | null;
  account_id: string | null;
  is_on: boolean;
}
interface RefCard { id: string; name: string; issuer: string; base_rate: number; category_rates: Partial<Record<CatKey, number>> | null }
interface Account { id: string; name: string; mask: string | null; type: string }

interface Draft { id: string | null; refId: string; nickname: string; base: string; cats: Record<CatKey, string>; accountId: string }
const blank = (): Draft => ({ id: null, refId: "", nickname: "", base: "", cats: { groceries: "", dining: "", gas: "", travel: "" }, accountId: "" });

const pct = (n: number) => `${Number(n.toFixed(2))}%`;
const acctLabel = (a: Account) => `${a.name}${a.mask ? ` ···${a.mask}` : ""}`;

function summary(c: UserCard): string {
  const parts = [`${pct(c.custom_base_rate ?? 0)} on everything`];
  for (const { key, label } of CATS) {
    const r = c.custom_category_rates?.[key];
    if (r != null) parts.push(`${pct(r)} ${label.toLowerCase()}`);
  }
  return parts.join(" · ");
}

export default function MyCardsSection({ userId }: { userId: string }) {
  const [cards, setCards] = useState<UserCard[]>([]);
  const [refs, setRefs] = useState<RefCard[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<UserCard | null>(null);

  const load = useCallback(async () => {
    const [c, r, a] = await Promise.all([
      supabase.from("user_cards").select("id, reward_card_id, nickname, custom_base_rate, custom_category_rates, account_id, is_on").eq("user_id", userId).order("created_at"),
      supabase.from("reward_cards").select("id, name, issuer, base_rate, category_rates").order("name"),
      supabase.from("plaid_accounts").select("id, name, mask, type").eq("user_id", userId),
    ]);
    if (c.error) setError("We could not load your cards. Try again in a moment.");
    setCards((c.data as UserCard[]) ?? []);
    setRefs((r.data as RefCard[]) ?? []);
    // Credit cards first: that is where a card is paid.
    setAccounts(((a.data as Account[]) ?? []).sort((x, y) => Number(y.type === "credit") - Number(x.type === "credit")));
    setLoaded(true);
  }, [userId]);
  useEffect(() => { void load(); }, [load]);

  function edit(c: UserCard) {
    const cats = blank().cats;
    for (const { key } of CATS) { const v = c.custom_category_rates?.[key]; if (v != null) cats[key] = String(v); }
    setError("");
    setDraft({ id: c.id, refId: c.reward_card_id ?? "", nickname: c.nickname ?? "", base: String(c.custom_base_rate ?? ""), cats, accountId: c.account_id ?? "" });
  }

  function pickRef(refId: string) {
    const ref = refs.find((r) => r.id === refId);
    setDraft((d) => {
      if (!d) return d;
      if (!ref) return { ...d, refId: "" };
      const cats = blank().cats;
      for (const { key } of CATS) { const v = ref.category_rates?.[key]; if (v != null) cats[key] = String(v); }
      return { ...d, refId, nickname: d.nickname || ref.name, base: String(ref.base_rate), cats };
    });
  }

  async function save() {
    if (!draft) return;
    const base = Number(draft.base);
    if (!draft.nickname.trim()) return setError("Give the card a name.");
    if (draft.base.trim() === "" || !Number.isFinite(base) || base < 0 || base > 100) return setError("Type the percent it pays back on everything, like 1.5.");
    const rates: Partial<Record<CatKey, number>> = {};
    for (const { key, label } of CATS) {
      const raw = draft.cats[key].trim();
      if (raw === "") continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n > 100) return setError(`${label} needs a percent from 0 to 100, or leave it empty.`);
      rates[key] = n;
    }
    setSaving(true);
    setError("");
    const row = { nickname: draft.nickname.trim(), reward_card_id: draft.refId || null, custom_base_rate: base, custom_category_rates: rates, account_id: draft.accountId || null };
    const { error: err } = draft.id
      ? await supabase.from("user_cards").update(row).eq("id", draft.id).eq("user_id", userId)
      : await supabase.from("user_cards").insert({ ...row, user_id: userId });
    setSaving(false);
    if (err) return setError("We could not save that card. Try again.");
    if (!draft.id) trackCardAction("added");
    setDraft(null);
    await load();
  }

  async function toggle(c: UserCard) {
    const next = !c.is_on;
    setCards((all) => all.map((x) => (x.id === c.id ? { ...x, is_on: next } : x)));
    const { error: err } = await supabase.from("user_cards").update({ is_on: next }).eq("id", c.id).eq("user_id", userId);
    if (err) { setCards((all) => all.map((x) => (x.id === c.id ? { ...x, is_on: c.is_on } : x))); setError("We could not change that. Try again."); return; }
    trackCardAction("toggled");
  }

  async function remove() {
    const c = toDelete;
    setToDelete(null);
    if (!c) return;
    const { error: err } = await supabase.from("user_cards").delete().eq("id", c.id).eq("user_id", userId);
    if (err) return setError("We could not delete that card. Try again.");
    trackCardAction("deleted");
    setCards((all) => all.filter((x) => x.id !== c.id));
  }

  const accountName = (id: string | null) => { const a = accounts.find((x) => x.id === id); return a ? acctLabel(a) : null; };
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  return (
    <>
      <MoneyList footer={!draft && <Button variant="secondary" size="sm" onClick={() => { setError(""); setDraft(blank()); }}>Add a card</Button>}>
        <MoneyRow well dot="#E8F3FF" icon="💳" name="Cards you have" meta="Only cards you have. We never suggest new cards." value="" />
        {loaded && cards.length === 0 && !draft && (
          <MoneyRow dot="#E8F3FF" name="No cards yet" meta="Add one to see which card pays back the most." value="" />
        )}
        {cards.map((c) => (
          <MoneyRow key={c.id} dot="#E8F3FF" name={c.nickname || "My card"}
            meta={<>{summary(c)}{accountName(c.account_id) ? <><br />Paid from {accountName(c.account_id)}</> : null}</>}
            value={
              <button type="button" role="switch" aria-checked={c.is_on} aria-label={`${c.nickname || "Card"} is ${c.is_on ? "on" : "off"}`} onClick={() => toggle(c)}
                style={{ position: "relative", width: 44, height: 26, borderRadius: 999, border: "none", cursor: "pointer", background: c.is_on ? "var(--uf-ink)" : "var(--uf-surface-2)", boxShadow: "inset 0 0 0 1px var(--uf-border-2)" }}>
                <i style={{ position: "absolute", top: 3, left: c.is_on ? 21 : 3, width: 20, height: 20, borderRadius: 999, background: c.is_on ? "var(--uf-card)" : "var(--uf-ink-3)", transition: "left 120ms" }} />
              </button>}
            after={
              <div style={{ display: "flex", gap: 8 }}>
                <Button variant="secondary" size="sm" onClick={() => edit(c)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setToDelete(c)}>Delete</Button>
              </div>} />
        ))}
        {draft && (
          <MoneyRow dot="#E8F3FF" name={draft.id ? "Edit card" : "Add a card"} value=""
            after={
              <div style={{ display: "grid", gap: 12 }}>
                {refs.length > 0 && (
                  <Field label="Start from a card" htmlFor="card-ref">
                    <Select id="card-ref" value={draft.refId} onChange={(e) => pickRef(e.target.value)}>
                      <option value="">Type my own rates</option>
                      {refs.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.issuer})</option>)}
                    </Select>
                  </Field>
                )}
                <Field label="Card name" htmlFor="card-name"><Input id="card-name" value={draft.nickname} maxLength={40} placeholder="My everyday card" onChange={(e) => set({ nickname: e.target.value })} /></Field>
                <Field label="Pays back on everything (%)" htmlFor="card-base"><Input id="card-base" numeric inputMode="decimal" value={draft.base} placeholder="1.5" onChange={(e) => set({ base: e.target.value })} /></Field>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                  {CATS.map(({ key, label }) => (
                    <Field key={key} label={`${label} (%)`} htmlFor={`card-${key}`}>
                      <Input id={`card-${key}`} numeric inputMode="decimal" value={draft.cats[key]} placeholder="Same" onChange={(e) => set({ cats: { ...draft.cats, [key]: e.target.value } })} />
                    </Field>
                  ))}
                </div>
                {accounts.length > 0 && (
                  <Field label="Paid from (optional)" htmlFor="card-acct" hint="Pick the account you pay this card with, so we can match your spending to it.">
                    <Select id="card-acct" value={draft.accountId} onChange={(e) => set({ accountId: e.target.value })}>
                      <option value="">Not linked</option>
                      {accounts.map((a) => <option key={a.id} value={a.id}>{acctLabel(a)}{a.type === "credit" ? " (credit card)" : ""}</option>)}
                    </Select>
                  </Field>
                )}
                {error && <span className="uf-t-small" role="alert" style={{ color: "var(--uf-neg-ink)" }}>{error}</span>}
                <div style={{ display: "flex", gap: 8 }}>
                  <Button variant="primary" size="sm" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save card"}</Button>
                  <Button variant="ghost" size="sm" onClick={() => { setDraft(null); setError(""); }}>Cancel</Button>
                </div>
              </div>} />
        )}
      </MoneyList>
      {error && !draft && <span className="uf-t-small" role="alert" style={{ color: "var(--uf-neg-ink)" }}>{error}</span>}
      <ConfirmDialog open={!!toDelete} danger title="Delete this card?" body="It only leaves your list. Your bank accounts and spending are not touched."
        confirmLabel="Delete card" onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
