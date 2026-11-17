// Coinbase view-only link: a key the user creates in their own Coinbase
// account and pastes in. Coinbase no longer offers OAuth apps from account
// settings, so this is the read-only path until OAuth access is granted.
// Server only: imports node:crypto and reads COINBASE_KEY_ENC_SECRET.

import crypto from "node:crypto";

const API_HOST = "api.coinbase.com";

export type CoinbaseKey = { name: string; privateKey: string };

export type KeyPermissions = {
  can_view: boolean;
  can_trade: boolean;
  can_transfer: boolean;
  portfolio_uuid?: string;
};

/** A key is accepted only when it can view and can do nothing else. */
export function permissionProblem(p: KeyPermissions): "not_view" | "can_trade" | "can_transfer" | null {
  if (p.can_trade) return "can_trade";
  if (p.can_transfer) return "can_transfer";
  if (!p.can_view) return "not_view";
  return null;
}

/** Trim pasted text and turn literal "\n" sequences back into new lines. */
export function cleanKey(input: { name?: unknown; privateKey?: unknown }): CoinbaseKey | null {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const privateKey = typeof input.privateKey === "string" ? input.privateKey.trim().replace(/\\n/g, "\n") : "";
  if (name.length < 8 || name.length > 300 || privateKey.length < 32 || privateKey.length > 4000) return null;
  return { name, privateKey };
}

function b64url(buf: Buffer | string) {
  return Buffer.from(buf).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function signingKey(privateKey: string): { key: crypto.KeyObject; alg: "ES256" | "EdDSA" } {
  if (privateKey.includes("BEGIN")) {
    return { key: crypto.createPrivateKey(privateKey), alg: "ES256" };
  }
  // Ed25519 keys come as base64 of 64 bytes (seed then public key).
  const raw = Buffer.from(privateKey, "base64");
  if (raw.length !== 64 && raw.length !== 32) throw new Error("bad_key_format");
  const seed = raw.subarray(0, 32);
  const der = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), seed]);
  return { key: crypto.createPrivateKey({ key: der, format: "der", type: "pkcs8" }), alg: "EdDSA" };
}

export function buildJwt(k: CoinbaseKey, method: string, path: string, now = Math.floor(Date.now() / 1000)) {
  const { key, alg } = signingKey(k.privateKey);
  const header = { alg, typ: "JWT", kid: k.name, nonce: crypto.randomBytes(16).toString("hex") };
  const payload = { iss: "cdp", sub: k.name, nbf: now, exp: now + 120, uri: `${method} ${API_HOST}${path}` };
  const data = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const sig = alg === "EdDSA"
    ? crypto.sign(null, Buffer.from(data), key)
    : crypto.sign("sha256", Buffer.from(data), { key, dsaEncoding: "ieee-p1363" });
  return `${data}.${b64url(sig)}`;
}

async function get<T>(k: CoinbaseKey, path: string): Promise<T> {
  // Only GET is ever sent: this link never trades or moves money.
  const res = await fetch(`https://${API_HOST}${path}`, {
    // Coinbase signs the path without its query string.
    headers: { Authorization: `Bearer ${buildJwt(k, "GET", path.split("?")[0])}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) throw new Error("unauthorized");
  if (!res.ok) throw new Error(`coinbase_${res.status}`);
  return res.json() as Promise<T>;
}

export function getKeyPermissions(k: CoinbaseKey) {
  return get<KeyPermissions>(k, "/api/v3/brokerage/key_permissions");
}

type Amount = { value?: string; currency?: string };
type Account = { currency?: string; available_balance?: Amount; hold?: Amount };

/** Sum the key's accounts (available + held) and value each coin in USD. */
export function valueAccountsUsd(accounts: Account[], usdRates: Record<string, string>): number {
  let total = 0;
  for (const a of accounts) {
    const cur = (a.currency ?? a.available_balance?.currency ?? "").toUpperCase();
    const available = Number(a.available_balance?.value ?? 0), held = Number(a.hold?.value ?? 0);
    if (!Number.isFinite(available) || !Number.isFinite(held)) throw new Error("incomplete_valuation");
    const qty = available + held;
    if (qty === 0) continue;
    if (!cur) throw new Error("incomplete_valuation");
    if (cur === "USD") { total += qty; continue; }
    const perUsd = Number(usdRates[cur]); // units of cur for 1 USD
    if (!Number.isFinite(perUsd) || perUsd <= 0) throw new Error("incomplete_valuation");
    total += qty / perUsd;
  }
  return total;
}

/** Total value of the key's accounts in USD, at Coinbase's current rates. */
export async function getPortfolioUsd(k: CoinbaseKey, _portfolioUuid?: string): Promise<number> {
  const accounts: Account[] = [];
  let cursor = "";
  for (let i = 0; i < 10; i++) {
    const d = await get<{ accounts?: Account[]; has_next?: boolean; cursor?: string }>(
      k, `/api/v3/brokerage/accounts?limit=250${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
    );
    if (!Array.isArray(d.accounts)) throw new Error("incomplete_valuation");
    accounts.push(...d.accounts);
    if (!d.has_next) break;
    if (!d.cursor) throw new Error("incomplete_valuation");
    if (i === 9) throw new Error("incomplete_valuation");
    cursor = d.cursor;
  }
  const r = await fetch(`https://${API_HOST}/v2/exchange-rates?currency=USD`, { cache: "no-store" });
  if (!r.ok) throw new Error(`coinbase_rates_${r.status}`);
  const rates = ((await r.json()) as { data?: { rates?: Record<string, string> } }).data?.rates ?? {};
  return valueAccountsUsd(accounts, rates);
}

// ─── Encryption at rest (AES-256-GCM) ────────────────────────────────────────
function encKey() {
  const secret = process.env.COINBASE_KEY_ENC_SECRET;
  if (!secret || secret.length < 32) throw new Error("COINBASE_KEY_ENC_SECRET missing");
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptKey(k: CoinbaseKey): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", encKey(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(k), "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), body.toString("base64")].join(".");
}

export function decryptKey(blob: string): CoinbaseKey {
  const [v, iv, tag, body] = blob.split(".");
  if (v !== "v1") throw new Error("bad_blob");
  const d = crypto.createDecipheriv("aes-256-gcm", encKey(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(body, "base64")), d.final()]).toString("utf8"));
}
