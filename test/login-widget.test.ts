import { describe, expect, it } from "vitest";
import { parseLoginWidgetUser, verifyLoginWidgetData } from "../src/login-widget.ts";

// Fixed test token — never a real secret.
const TOKEN = "12345:TEST-NOT-A-REAL-TOKEN";
const AUTH_DATE = 1700000000;

/**
 * Golden vector produced independently with node:crypto (secret = SHA256 of
 * the bot token, per the Login Widget docs). Pins the WebCrypto path to
 * ground truth.
 */
const GOLDEN_WIDGET_FIELDS: Record<string, string> = {
  id: "7",
  first_name: "Ada",
  last_name: "Lovelace",
  username: "ada",
  photo_url: "https://example.com/a.png",
  auth_date: String(AUTH_DATE),
};
const GOLDEN_WIDGET_HASH = "bcf919becf5c4b49c48f8d62514c646ef9595034459fbb79984e4a32f3e8106e";

/**
 * Independent WebCrypto signer for roundtrip variations; correctness is
 * anchored by the golden vector above.
 */
async function signWidget(fields: Record<string, unknown>, token = TOKEN): Promise<Record<string, unknown>> {
  const checkString = Object.entries(fields)
    .filter(([k, v]) => k !== "hash" && v !== undefined && v !== null && v !== "")
    .map(([k, v]) => [k, String(v)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const enc = new TextEncoder();
  const secret = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(token)));
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sigBytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(checkString)));
  const hash = [...sigBytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { ...fields, hash };
}

const basePayload = (): Record<string, unknown> => ({ ...GOLDEN_WIDGET_FIELDS });

describe("verifyLoginWidgetData", () => {
  it("accepts the node:crypto golden vector", async () => {
    const payload = { ...GOLDEN_WIDGET_FIELDS, hash: GOLDEN_WIDGET_HASH };
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(true);
  });

  it("accepts a freshly signed payload", async () => {
    const payload = await signWidget(basePayload());
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(true);
  });

  it("rejects a tampered field", async () => {
    const payload = await signWidget(basePayload());
    expect(await verifyLoginWidgetData({ ...payload, id: 8 }, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(false);
  });

  it("rejects the wrong bot token (secret is SHA256(token), not the initData HMAC)", async () => {
    const payload = await signWidget(basePayload(), "54321:OTHER");
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(false);
  });

  it("drops empty values before checking, like the yashar original", async () => {
    const { photo_url: _photo, ...withoutPhoto } = basePayload();
    const payload = await signWidget(withoutPhoto);
    const withEmpties = { ...payload, photo_url: "", extra: "" }; // empty fields are ignored by the check
    expect(await verifyLoginWidgetData(withEmpties, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(true);
  });

  it("enforces the auth_date max age, and 0 disables it", async () => {
    const payload = await signWidget(basePayload());
    expect(await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: AUTH_DATE + 86400 + 1 })).toBe(false);
    expect(
      await verifyLoginWidgetData(payload, TOKEN, { nowSeconds: AUTH_DATE + 86400 + 1, maxAgeSeconds: 0 }),
    ).toBe(true);
  });

  it("rejects missing or malformed hashes", async () => {
    const payload = await signWidget(basePayload());
    const { hash: _hash, ...noHash } = payload;
    expect(await verifyLoginWidgetData(noHash, TOKEN)).toBe(false);
    expect(await verifyLoginWidgetData({ ...payload, hash: "zz" }, TOKEN)).toBe(false);
  });

  it("normalizes an uppercase hash", async () => {
    const payload = await signWidget(basePayload());
    const upper = { ...payload, hash: String(payload.hash).toUpperCase() };
    expect(await verifyLoginWidgetData(upper, TOKEN, { nowSeconds: AUTH_DATE + 10 })).toBe(true);
  });

  it("rejects invalid auth_date and a missing token", async () => {
    expect(await verifyLoginWidgetData(await signWidget({ ...basePayload(), auth_date: 0 }), TOKEN)).toBe(false);
    expect(await verifyLoginWidgetData(await signWidget({ ...basePayload(), auth_date: "soon" }), TOKEN)).toBe(false);
    expect(await verifyLoginWidgetData(await signWidget(basePayload()), "")).toBe(false);
  });
});

describe("parseLoginWidgetUser", () => {
  it("reads the identity from a validated payload", () => {
    expect(parseLoginWidgetUser({ ...GOLDEN_WIDGET_FIELDS, hash: GOLDEN_WIDGET_HASH })).toEqual({
      id: 7,
      first_name: "Ada",
      last_name: "Lovelace",
      username: "ada",
      photo_url: "https://example.com/a.png",
    });
  });

  it("returns null for unusable payloads", () => {
    expect(parseLoginWidgetUser({})).toBeNull();
    expect(parseLoginWidgetUser({ id: 0, first_name: "Ada" })).toBeNull();
    expect(parseLoginWidgetUser({ id: "7", first_name: "Ada" })).toEqual({ id: 7, first_name: "Ada" }); // Number() coercion, yashar parity
    expect(parseLoginWidgetUser({ id: Number.NaN, first_name: "Ada" })).toBeNull();
    expect(parseLoginWidgetUser({ id: 7 })).toBeNull();
    expect(parseLoginWidgetUser({ id: 7, first_name: "" })).toBeNull();
  });

  it("omits empty optional fields", () => {
    const user = parseLoginWidgetUser({ id: 7, first_name: "Ada", username: "", photo_url: null });
    expect(user).toEqual({ id: 7, first_name: "Ada" });
  });
});
