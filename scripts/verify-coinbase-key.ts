// Coinbase view-only link: refuses keys that can trade or move money,
// signs a well-formed JWT, and round-trips the encrypted key.
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { buildJwt, cleanKey, decryptKey, encryptKey, permissionProblem, valueAccountsUsd, getPortfolioUsd } from "../lib/coinbase.ts";

assert.equal(permissionProblem({ can_view: true, can_trade: false, can_transfer: false }), null);
assert.equal(permissionProblem({ can_view: true, can_trade: true, can_transfer: false }), "can_trade");
assert.equal(permissionProblem({ can_view: true, can_trade: false, can_transfer: true }), "can_transfer");
assert.equal(permissionProblem({ can_view: false, can_trade: false, can_transfer: false }), "not_view");

assert.equal(cleanKey({ name: "x", privateKey: "y" }), null);

// Ed25519 key in Coinbase's format: base64 of seed + public key.
const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
const seed = (privateKey.export({ format: "der", type: "pkcs8" }) as Buffer).subarray(-32);
const pub = (publicKey.export({ format: "der", type: "spki" }) as Buffer).subarray(-32);
const ed = cleanKey({ name: "organizations/o/apiKeys/k", privateKey: Buffer.concat([seed, pub]).toString("base64") })!;
const jwt = buildJwt(ed, "GET", "/api/v3/brokerage/key_permissions", 1000);
const [h, p, sig] = jwt.split(".");
const header = JSON.parse(Buffer.from(h, "base64url").toString());
const payload = JSON.parse(Buffer.from(p, "base64url").toString());
assert.equal(header.alg, "EdDSA");
assert.equal(payload.uri, "GET api.coinbase.com/api/v3/brokerage/key_permissions");
assert.equal(payload.exp - payload.nbf, 120);
assert.ok(crypto.verify(null, Buffer.from(`${h}.${p}`), publicKey, Buffer.from(sig, "base64url")));

// ECDSA (legacy) PEM key with escaped new lines, as people often paste it.
const ec = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const pem = (ec.privateKey.export({ format: "pem", type: "sec1" }) as string).replace(/\n/g, "\\n");
const ecKey = cleanKey({ name: "organizations/o/apiKeys/k2", privateKey: pem })!;
const [eh, ep, esig] = buildJwt(ecKey, "GET", "/x").split(".");
assert.equal(JSON.parse(Buffer.from(eh, "base64url").toString()).alg, "ES256");
assert.ok(crypto.verify("sha256", Buffer.from(`${eh}.${ep}`), { key: ec.publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(esig, "base64url")));

process.env.COINBASE_KEY_ENC_SECRET = "test-secret-that-is-at-least-32-characters";
const blob = encryptKey(ed);
assert.ok(!blob.includes(ed.privateKey));
assert.deepEqual(decryptKey(blob), ed);

assert.equal(Math.round(valueAccountsUsd([
  { currency: "BTC", available_balance: { value: "0.5" }, hold: { value: "0.5" } },
  { currency: "USD", available_balance: { value: "100" } },
], { BTC: "0.00001" })), 100100);

assert.throws(()=>valueAccountsUsd([{currency:"XYZ",available_balance:{value:"9"}}],{}),/incomplete_valuation/);
console.log("coinbase key: ok");

const originalFetch=globalThis.fetch;
try {
 globalThis.fetch=async()=>Response.json({accounts:[{currency:'USD',available_balance:{value:'10'}}],has_next:true});
 await assert.rejects(()=>getPortfolioUsd(ed),/incomplete_valuation/);
 globalThis.fetch=async()=>Response.json({accounts:[],has_next:true,cursor:'more'});
 await assert.rejects(()=>getPortfolioUsd(ed),/incomplete_valuation/);
 globalThis.fetch=async()=>Response.json({unexpected:true});
 await assert.rejects(()=>getPortfolioUsd(ed),/incomplete_valuation/);
 assert.throws(()=>valueAccountsUsd([{currency:'BTC',available_balance:{value:'invalid'}}],{BTC:'1'}),/incomplete_valuation/);
} finally { globalThis.fetch=originalFetch; }
