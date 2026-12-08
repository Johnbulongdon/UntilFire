"use client";

/**
 * Reads what the card helper needs (step 3): the person's cards, the account
 * ids that link a card to its purchases, and the last full months of
 * expenses. Shared by Insights and the Today item; read once per visit.
 */
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { fetchAllPages } from "@/lib/supabase-pages";
import { hasEnoughHistory, monthKey, toRewardCards, type UserCardRow } from "@/lib/card-advice";
import type { RewardCard, RewardTx } from "@/lib/card-rewards";

export type CardAdviceData =
  | { status: "loading" | "error" }
  | { status: "ready"; cards: RewardCard[]; txs: RewardTx[]; enough: boolean };

export function useCardAdvice(userId: string | undefined, months: number, toUsd: (amount: number, currency: string) => number): CardAdviceData {
  const [data, setData] = useState<CardAdviceData>({ status: "loading" });
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const now = new Date();
      const [cards, accounts, tx, first] = await Promise.all([
        supabase.from("user_cards").select("id, nickname, custom_base_rate, custom_category_rates, account_id, is_on").eq("user_id", userId),
        supabase.from("plaid_accounts").select("id, plaid_account_id").eq("user_id", userId),
        fetchAllPages((from, to) => supabase.from("expenses")
          .select("date, amount, refund_amount, currency, category, sub_category, transaction_type, plaid_account_id")
          .eq("user_id", userId).eq("transaction_type", "expense").gte("date", `${monthKey(now, months)}-01`)
          .order("date", { ascending: false }).order("id").range(from, to)),
        supabase.from("expenses").select("date").eq("user_id", userId).eq("transaction_type", "expense").order("date").limit(1),
      ]);
      if (cancelled) return;
      if (cards.error || accounts.error || tx.error || !tx.data) return setData({ status: "error" });
      setData({
        status: "ready",
        cards: toRewardCards((cards.data ?? []) as UserCardRow[], accounts.data ?? []),
        txs: tx.data.map((t) => ({
          date: String(t.date).slice(0, 10),
          amount: toUsd(t.amount ?? 0, t.currency ?? "USD"),
          refund_amount: toUsd(t.refund_amount ?? 0, t.currency ?? "USD"),
          transaction_type: "expense" as const,
          category: t.category ?? "other",
          sub_category: t.sub_category,
          plaid_account_id: t.plaid_account_id,
        })),
        enough: hasEnoughHistory(first.data?.[0]?.date ?? null, now),
      });
    })();
    return () => { cancelled = true; };
    // toUsd changes with rates only; read once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, months]);
  return data;
}
