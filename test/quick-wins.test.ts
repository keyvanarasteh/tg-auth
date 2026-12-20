import { describe, expect, it } from "vitest";
import { createLinkCode, consumeLinkCode, type LinkCodeStore } from "../src/link-codes";
import { verifyJwksJwt, type JwksDocument } from "../src/jwks";
import { verifyLoginWidgetData } from "../src/login-widget";
import { sha256Hex } from "../src/crypto";

// ---------------------------------------------------------------------------
// helpers

function memoryStore(): LinkCodeStore & { data: Map<string, { value: string; expiresAtSec?: number }> } {
  const data = new Map<string, { value: string; expiresAtSec?: number }>();
  return {
    data,
    async get(key) {
      const hit = data.get(key);
      if (!hit) return null;
      if (hit.expiresAtSec !== undefined && hit.expiresAtSec <= Math.floor(Date.now() / 1000)) return null;
      return hit.value;
    },
    async put(key, value, opts) {
      data.set(key, { value, expiresAtSec: opts?.ttlSeconds ? Math.floor(Date.now() / 1000) + opts.ttlSeconds : undefined });
    },
    async delete(key) {
      return data.delete(key);
    },
  };
}

const b64url = (input: string | Uint8Array): string => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\_/g, "/").replace(/=+$/, "");
};

// ---------------------------------------------------------------------------
// link codes

describe("link codes", () => {
  it("mints a typable code and redeems the bound id once", async () => {
    const store = memoryStore();
    const code = await createLinkCode(store, { telegramUserId: 42, ttlSec: 600, nowSec: 1000 });
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/); // unambiguous alphabet
    await expect(consumeLinkCode(store, code)).resolves.toBe(42);
    await expect(consumeLinkCode(store, code)).resolves.toBeNull(); // single use
  });

  it("is case/space tolerant on entry, null on unknown codes", async () => {
    const store = memoryStore();
    const code = await createLinkCode(store, { telegramUserId: 7 });
    await expect(consumeLinkCode(store, ` ${code.toLowerCase()} `)).resolves.toBe(7);
    await expect(consumeLinkCode(store, "AAAAAAAA")).resolves.toBeNull();
    await expect(consumeLinkCode(store, "")).resolves.toBeNull();
  });

  it("expires via the store TTL", async () => {
    const store = memoryStore();
    const code = await createLinkCode(store, { telegramUserId: 9, ttlSec: 1 });
    const hash = await sha256Hex(code);
    const entry = store.data.get(`linkcode:${hash}`);
    if (entry) entry.expiresAtSec = Math.floor(Date.now() / 1000) - 1;
    await expect(consumeLinkCode(store, code)).resolves.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// JWKS / RS256

async function makeSignerAndJwks(): Promise<{
  sign: (payload: Record<string, unknown>, kid?: string) => Promise<string>;
  jwks: JwksDocument;
}> {
  const pair = await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"],
  );
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const sign = async (payload: Record<string, unknown>, kid?: string): Promise<string> => {
    const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT", ...(kid ? { kid } : {}) }));
    const body = b64url(JSON.stringify(payload));
    const key = await crypto.subtle.importKey("jwk", privateJwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${body}`));
    return `${header}.${body}.${b64url(new Uint8Array(sig))}`;
  };
  return { sign, jwks: { keys: [{ ...publicJwk, kid: "k1", alg: "RS256", use: "sig" }] } };
}

describe("verifyJwksJwt", () => {
  const NOW = 1_700_000_000;

  it("verifies a signed token and returns the payload", async () => {
    const { sign, jwks } = await makeSignerAndJwks();
    const token = await sign({ iss: "https://id.test", aud: "client-1", sub: "user-1", exp: NOW + 60 });
    const payload = await verifyJwksJwt(token, { issuer: "https://id.test", audience: "client-1", jwks, nowSeconds: NOW });
    expect(payload?.sub).toBe("user-1");
  });

  it("rejects tampered payloads, wrong issuer/audience, expiry and nbf", async () => {
    const { sign, jwks } = await makeSignerAndJwks();
    const token = await sign({ iss: "https://id.test", aud: "client-1", sub: "user-1", exp: NOW + 60 });

    const [h, b, s] = token.split(".");
    const forged = `${h}.${b64url(JSON.stringify({ iss: "https://id.test", aud: "client-1", sub: "admin", exp: NOW + 60 }))}.${s}`;
    await expect(verifyJwksJwt(forged, { issuer: "https://id.test", audience: "client-1", jwks, nowSeconds: NOW })).resolves.toBeNull();
    await expect(
      verifyJwksJwt(await sign({ iss: "https://other", aud: "client-1", exp: NOW + 60 }), { issuer: "https://id.test", jwks, nowSeconds: NOW }),
    ).resolves.toBeNull();
    await expect(
      verifyJwksJwt(await sign({ iss: "https://id.test", aud: "other", exp: NOW + 60 }), { issuer: "https://id.test", audience: "client-1", jwks, nowSeconds: NOW }),
    ).resolves.toBeNull();
    await expect(
      verifyJwksJwt(await sign({ iss: "https://id.test", exp: NOW - 1 }), { issuer: "https://id.test", jwks, nowSeconds: NOW }),
    ).resolves.toBeNull();
    await expect(
      verifyJwksJwt(await sign({ iss: "https://id.test", exp: NOW + 60, nbf: NOW + 10 }), { issuer: "https://id.test", jwks, nowSeconds: NOW }),
    ).resolves.toBeNull();
  });

  it("matches kid when present and rejects unknown keys", async () => {
    const { sign, jwks } = await makeSignerAndJwks();
    const token = await sign({ iss: "https://id.test", exp: NOW + 60 }, "k1");
    await expect(verifyJwksJwt(token, { issuer: "https://id.test", jwks, nowSeconds: NOW })).resolves.toBeTruthy();

    const signedKid = await sign({ iss: "https://id.test", exp: NOW + 60 }, "unknown");
    await expect(verifyJwksJwt(signedKid, { issuer: "https://id.test", jwks, nowSeconds: NOW })).resolves.toBeNull();
  });

  it("rejects non-RS256 tokens", async () => {
    const { jwks } = await makeSignerAndJwks();
    const fake = `${b64url(JSON.stringify({ alg: "none" }))}.${b64url("{}")}.`;
    await expect(verifyJwksJwt(fake, { issuer: "https://id.test", jwks, nowSeconds: NOW })).resolves.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Login-Widget replay guard

const TOKEN = "12345:TEST-NOT-A-REAL-TOKEN";

async function signWidget(fields: Record<string, unknown>, token = TOKEN): Promise<Record<string, unknown>> {
  const check = Object.entries(fields)
    .filter(([k, v]) => k !== "hash" && v !== undefined && v !== null && v !== "")
    .map(([k, v]) => [k, String(v)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const enc = new TextEncoder();
  const secret = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(token)));
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(check)));
  const hash = [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { ...fields, hash };
}

describe("Login-Widget replay guard", () => {
  const fields = { id: "7", first_name: "Ada", auth_date: String(1_700_000_000) };

  it("without a replay store, the same payload verifies repeatedly", async () => {
    const payload = await signWidget(fields);
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: 1_700_000_010 })).toBe(true);
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: 1_700_000_010 })).toBe(true);
  });

  it("with a replay store, the second use of the same payload fails", async () => {
    const seen = new Set<string>();
    const replay = {
      has: async (key: string) => seen.has(key),
      put: async (key: string) => void seen.add(key),
    };
    const payload = await signWidget(fields);
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: 1_700_000_010, replay })).toBe(true);
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: 1_700_000_010, replay })).toBe(false);
  });

  it("a tampered payload never touches the replay store", async () => {
    const seen = new Set<string>();
    let puts = 0;
    const replay = {
      has: async (key: string) => seen.has(key),
      put: async (key: string) => {
        puts++;
        seen.add(key);
      },
    };
    const payload = await signWidget(fields);
    expect(await verifyLoginWidgetData({ ...payload, id: "8" }, TOKEN, { nowSeconds: 1_700_000_010, replay })).toBe(false);
    expect(puts).toBe(0);
  });
});
