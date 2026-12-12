import crypto from "crypto";

// Plaid access tokens are encrypted at rest with AES-256-GCM (same scheme as
// lib/coinbase.ts). Stored as "enc:v1:<iv>.<tag>.<body>" (base64). Values
// without the prefix are legacy plain tokens and pass through unchanged, so no
// migration is needed: they are encrypted when the item is next connected.
const PREFIX = "enc:v1:";

function secret(): string | null {
  const s = process.env.PLAID_TOKEN_KEY || process.env.COINBASE_KEY_ENC_SECRET;
  return s && s.length >= 32 ? s : null;
}

function key(s: string) {
  return crypto.createHash("sha256").update(s).digest();
}

/** Encrypts a Plaid access token for storage. With no key configured it logs and stores the token as is. */
export function encryptPlaidToken(token: string): string {
  const s = secret();
  if (!s) {
    console.warn("PLAID_TOKEN_KEY missing: storing Plaid access token unencrypted");
    return token;
  }
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(s), iv);
  const body = Buffer.concat([c.update(token, "utf8"), c.final()]);
  return PREFIX + [iv.toString("base64"), c.getAuthTag().toString("base64"), body.toString("base64")].join(".");
}

/** Returns the usable Plaid access token for a stored value (encrypted or legacy plain). */
export function decryptPlaidToken(stored: string): string {
  if (!stored.startsWith(PREFIX)) return stored;
  const s = secret();
  if (!s) throw new Error("PLAID_TOKEN_KEY missing");
  const [iv, tag, body] = stored.slice(PREFIX.length).split(".");
  const d = crypto.createDecipheriv("aes-256-gcm", key(s), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(body, "base64")), d.final()]).toString("utf8");
}
