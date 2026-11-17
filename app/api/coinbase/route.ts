import { NextRequest, NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";
import {
  cleanKey, decryptKey, encryptKey, getKeyPermissions, getPortfolioUsd, permissionProblem,
} from "@/lib/coinbase";

export const runtime = "nodejs";

const STALE_MS = 60 * 60 * 1000; // refresh at most hourly, when the page asks

async function userFrom(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const { data: { user } } = await adminClient().auth.getUser(token);
  return user ?? null;
}

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

/** Status and balance. Refreshes from Coinbase when the last sync is over an hour old. */
export async function GET(req: NextRequest) {
  const user = await userFrom(req);
  if (!user) return unauthorized();
  const admin = adminClient();
  const { data: row, error: readError } = await admin.from("coinbase_connections")
    .select("key_ciphertext, portfolio_uuid, balance_usd, last_synced_at, last_error")
    .eq("user_id", user.id).maybeSingle();
  if (readError) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (!row) return NextResponse.json({ connected: false, balance_usd: 0, valuation_complete: true });

  let { balance_usd, last_synced_at, last_error } = row;
  const stale = !last_synced_at || Number(balance_usd) === 0 || last_error !== null || Date.now() - new Date(last_synced_at).getTime() > STALE_MS;
  if (stale || req.nextUrl.searchParams.get("refresh") === "1") {
    try {
      const value = await getPortfolioUsd(decryptKey(row.key_ciphertext), row.portfolio_uuid);
      balance_usd = value; last_synced_at = new Date().toISOString(); last_error = null;
    } catch (err) {
      last_error = (err as Error).message === "unauthorized" ? "reconnect" : "unavailable";
      if (last_error !== "reconnect") console.error("[coinbase/sync]", err);
    }
    await admin.from("coinbase_connections").update({ balance_usd, last_synced_at, last_error }).eq("user_id", user.id);
  }
  return NextResponse.json({ connected: true, balance_usd: last_synced_at ? Number(balance_usd) : null, last_synced_at, valuation_complete: !!last_synced_at && !last_error, sync_error: !!last_error, needs_reconnect: last_error === "reconnect" });
}

/** Connect: check the key is view-only, then store it encrypted. */
export async function POST(req: NextRequest) {
  const user = await userFrom(req);
  if (!user) return unauthorized();
  const key = cleanKey(await req.json().catch(() => ({})));
  if (!key) return NextResponse.json({ error: "invalid_key" }, { status: 400 });

  let perms;
  try {
    perms = await getKeyPermissions(key);
  } catch (err) {
    const m = (err as Error).message;
    const code = m === "unauthorized" || m === "bad_key_format" || m.includes("key") ? "invalid_key" : "unavailable";
    if (code === "unavailable") console.error("[coinbase/connect]", err);
    return NextResponse.json({ error: code }, { status: code === "invalid_key" ? 400 : 502 });
  }
  const problem = permissionProblem(perms);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  if (!perms.portfolio_uuid) return NextResponse.json({ error: "unavailable" }, { status: 502 });

  let balance = 0;
  let synced: string | null = new Date().toISOString();
  try { balance = await getPortfolioUsd(key, perms.portfolio_uuid); }
  catch (err) { synced = null; console.error("[coinbase/connect] balance", err); } // retried on the next GET

  const { error } = await adminClient().from("coinbase_connections").upsert({
    user_id: user.id,
    key_ciphertext: encryptKey(key),
    portfolio_uuid: perms.portfolio_uuid,
    balance_usd: balance,
    last_synced_at: synced,
    last_error: synced ? null : "unavailable",
  }, { onConflict: "user_id" });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  return NextResponse.json({ connected: true, balance_usd: synced ? balance : null, last_synced_at: synced, valuation_complete: !!synced, sync_error: !synced });
}

/** Disconnect: delete the stored key. */
export async function DELETE(req: NextRequest) {
  const user = await userFrom(req);
  if (!user) return unauthorized();
  const { error } = await adminClient().from("coinbase_connections").delete().eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  return NextResponse.json({ connected: false, balance_usd: 0, valuation_complete: true });
}
