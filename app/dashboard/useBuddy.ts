"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";
import type { BuddyStatus } from "@/lib/buddy-shared";
import type { RungKind } from "@/lib/contribution-waterfall";

/**
 * Freedom buddy on the website: one shared copy of the status, so the Home
 * card, Today and Profile agree without three requests. All writes go through
 * /api/buddy/*; the browser never reads another person's rows itself.
 */
async function call<T>(path: string, body?: unknown): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`/api/buddy/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${session?.access_token ?? ""}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Please try again.");
  return data as T;
}

let state: { status: BuddyStatus | null; loaded: boolean } = { status: null, loaded: false };
let owner: string | undefined;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => state;

export function refreshBuddy(): Promise<void> {
  inflight ??= call<BuddyStatus>("status")
    .then((status) => { state = { status, loaded: true }; })
    .catch(() => { state = { status: state.status, loaded: false }; })
    .finally(() => { inflight = null; emit(); });
  return inflight;
}

/** Forget everything when the person changes, so one account's buddy never shows for the next. */
export function resetBuddy() { state = { status: null, loaded: false }; emit(); }

export function useBuddy(userId: string | undefined) {
  const s = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (!userId) return;
    if (owner !== userId) { owner = userId; if (state.loaded) { resetBuddy(); return; } }
    if (!s.loaded) void refreshBuddy();
  }, [userId, s.loaded]);
  const invite = useCallback(() => call<{ url: string; expiresAt: string }>("invite", {}), []);
  const cheer = useCallback(async (eventId: string) => { await call("cheer", { eventId }); await refreshBuddy(); }, []);
  const pause = useCallback(async (paused: boolean) => { await call("pause", { paused }); await refreshBuddy(); }, []);
  const remove = useCallback(async () => { await call("remove", {}); await refreshBuddy(); }, []);
  return { status: s.status, loaded: s.loaded, invite, cheer, pause, remove, refresh: refreshBuddy };
}

export const previewBuddyInvite = (token: string) => call<{ from: string | null }>("preview", { token });
export const acceptBuddyInvite = (token: string) => call<{ ok: true; name: string }>("accept", { token });

/** Tell the server how far you are, from your own freedom numbers. Quiet when you have no buddy. */
export function syncBuddySnapshot(pct: number, monthsToFreedom: number | null) {
  return call("sync", { pct, monthsToFreedom }).catch(() => {});
}
/** A contribution step was marked done: the buddy sees its name, never an amount. */
export function reportBuddyStep(kind: RungKind) {
  return call("sync", { step: { kind } }).catch(() => {}).then(() => refreshBuddy());
}
