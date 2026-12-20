import { describe, expect, it } from "vitest";
import {
  extractInitDataFromRequest,
  isTruthyFlag,
  requireTelegramInitData,
  verifyTelegramInitData,
} from "../src/init-data.ts";

// Fixed test token — never a real secret.
const TOKEN = "12345:TEST-NOT-A-REAL-TOKEN";
const AUTH_DATE = 1700000000;
const NOW = AUTH_DATE + 100; // 100 s after auth_date

/**
 * Golden vector produced independently with node:crypto following Telegram's
 * documented algorithm — this pins the WebCrypto implementation to ground
 * truth instead of self-consistency.
 */
const GOLDEN_INIT =
  "auth_date=1700000000&query_id=AAF" +
  "&user=%7B%22id%22%3A7%2C%22first_name%22%3A%22Ada%22%2C%22username%22%3A%22ada%22%7D" +
  "&hash=37fda56eb09b8c1ecda78981d1d3e18660e6b99a7949ed54cd4a935d217b4eb4";

/**
 * Independent WebCrypto signer for roundtrip variations (tamper, expiry…).
 * Written separately from src/ so a shared mistake can't hide behind tests;
 * correctness against Telegram is anchored by GOLDEN_INIT above.
 */
async function signInitData(fields: Record<string, string>, token = TOKEN): Promise<string> {
  const checkString = Object.entries(fields)
    .filter(([k]) => k !== "hash")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const enc = new TextEncoder();
  const outer = await crypto.subtle.importKey("raw", enc.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const secret = new Uint8Array(await crypto.subtle.sign("HMAC", outer, enc.encode(token)));
  const inner = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sigBytes = new Uint8Array(await crypto.subtle.sign("HMAC", inner, enc.encode(checkString)));
  const hash = [...sigBytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const sp = new URLSearchParams(fields);
  sp.set("hash", hash);
  return sp.toString();
}

const baseFields = (): Record<string, string> => ({
  auth_date: String(AUTH_DATE),
  query_id: "AAF",
  user: JSON.stringify({ id: 7, first_name: "Ada", username: "ada" }),
});

describe("verifyTelegramInitData", () => {
  it("accepts the node:crypto golden vector", async () => {
    const verified = await verifyTelegramInitData(GOLDEN_INIT, TOKEN, { nowSeconds: NOW });
    expect(verified.user?.id).toBe(7);
    expect(verified.user?.username).toBe("ada");
    expect(verified.authDate).toBe(AUTH_DATE);
    expect(verified.queryId).toBe("AAF");
    expect(verified.params.auth_date).toBe(String(AUTH_DATE));
  });

  it("round-trips freshly signed payloads", async () => {
    const verified = await verifyTelegramInitData(await signInitData(baseFields()), TOKEN, { nowSeconds: NOW });
    expect(verified.user?.id).toBe(7);
    expect(verified.params.query_id).toBe("AAF");
  });

  it("rejects a tampered payload", async () => {
    const tampered = (await signInitData(baseFields())).replace("Ada", "Eve");
    await expect(verifyTelegramInitData(tampered, TOKEN, { nowSeconds: NOW })).rejects.toThrow(/signature/i);
  });

  it("rejects the wrong bot token", async () => {
    const signed = await signInitData(baseFields(), "54321:OTHER-TOKEN");
    await expect(verifyTelegramInitData(signed, TOKEN, { nowSeconds: NOW })).rejects.toThrow(/signature/i);
  });

  it("enforces the auth_date max age, and 0 disables it", async () => {
    const initData = await signInitData(baseFields());
    await expect(
      verifyTelegramInitData(initData, TOKEN, { nowSeconds: AUTH_DATE + 86400 + 1 }),
    ).rejects.toThrow(/expired/i);
    await expect(
      verifyTelegramInitData(initData, TOKEN, { nowSeconds: AUTH_DATE + 86400 + 1, maxAgeSeconds: 0 }),
    ).resolves.toBeDefined();
  });

  it("rejects missing or malformed hashes", async () => {
    await expect(verifyTelegramInitData("auth_date=1700000000", TOKEN)).rejects.toThrow(/hash/i);
    await expect(
      verifyTelegramInitData((await signInitData(baseFields())).replace(/hash=\w{20}/, "hash=zzzz"), TOKEN, {
        nowSeconds: NOW,
      }),
    ).rejects.toThrow(/hash/i);
  });

  it("accepts an uppercase hash (normalized)", async () => {
    const initData = (await signInitData(baseFields())).replace(
      /hash=([0-9a-f]{64})/,
      (_m, h) => `hash=${h.toUpperCase()}`,
    );
    await expect(verifyTelegramInitData(initData, TOKEN, { nowSeconds: NOW })).resolves.toBeDefined();
  });

  it("rejects invalid auth_date", async () => {
    await expect(
      verifyTelegramInitData(await signInitData({ auth_date: "0" }), TOKEN, { nowSeconds: NOW }),
    ).rejects.toThrow(/auth_date/i);
    await expect(
      verifyTelegramInitData(await signInitData({ auth_date: "yesterday" }), TOKEN, { nowSeconds: NOW }),
    ).rejects.toThrow(/auth_date/i);
    await expect(
      verifyTelegramInitData(await signInitData({ user: "{}" }), TOKEN, { nowSeconds: NOW }),
    ).rejects.toThrow(/auth_date/i);
  });

  it("parses the user payload and rejects malformed JSON", async () => {
    const good = await verifyTelegramInitData(
      await signInitData({ auth_date: String(AUTH_DATE), user: '{"id":42}' }),
      TOKEN,
      { nowSeconds: NOW },
    );
    expect(good.user?.id).toBe(42);

    await expect(
      verifyTelegramInitData(await signInitData({ auth_date: String(AUTH_DATE), user: "{nope" }), TOKEN, {
        nowSeconds: NOW,
      }),
    ).rejects.toThrow(/user/i);

    const noId = await verifyTelegramInitData(
      await signInitData({ auth_date: String(AUTH_DATE), user: '{"first_name":"Anon"}' }),
      TOKEN,
      { nowSeconds: NOW },
    );
    expect(noId.user).toBeUndefined();
  });

  it("requires both initData and a bot token", async () => {
    await expect(verifyTelegramInitData("  ", TOKEN)).rejects.toThrow(/initData/i);
    await expect(verifyTelegramInitData("auth_date=1", "")).rejects.toThrow(/token/i);
  });
});

describe("extractInitDataFromRequest", () => {
  it("prefers the X-Telegram-Init-Data header", () => {
    const request = new Request("https://x/api", {
      headers: { "X-Telegram-Init-Data": "auth_date=1", Authorization: "tma other=2" },
    });
    expect(extractInitDataFromRequest(request)).toBe("auth_date=1");
  });

  it("falls back to the tma Authorization scheme", () => {
    const request = new Request("https://x/api", { headers: { Authorization: "TMA auth_date=1&hash=x" } });
    expect(extractInitDataFromRequest(request)).toBe("auth_date=1&hash=x");
    expect(
      extractInitDataFromRequest(new Request("https://x/api", { headers: { Authorization: "Bearer x" } })),
    ).toBeNull();
    expect(extractInitDataFromRequest(new Request("https://x/api"))).toBeNull();
  });
});

describe("requireTelegramInitData", () => {
  const enabled = { enabled: true, botToken: TOKEN, nowSeconds: NOW };

  it("passes through when disabled (default), with verified null", async () => {
    const result = await requireTelegramInitData(new Request("https://x/api"), {});
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.verified).toBeNull();
  });

  it("returns 503 when enabled without a bot token", async () => {
    const result = await requireTelegramInitData(new Request("https://x/api"), { enabled: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(503);
  });

  it("returns 401 when initData is missing or invalid", async () => {
    const missing = await requireTelegramInitData(new Request("https://x/api"), enabled);
    if (!missing.ok) expect(missing.response.status).toBe(401);

    const invalid = await requireTelegramInitData(
      new Request("https://x/api", { headers: { "X-Telegram-Init-Data": "auth_date=1&hash=bad" } }),
      enabled,
    );
    if (!invalid.ok) expect(invalid.response.status).toBe(401);
  });

  it("returns the verified identity on success (tma Authorization)", async () => {
    const request = new Request("https://x/api", {
      headers: { Authorization: `tma ${await signInitData(baseFields())}` },
    });
    const result = await requireTelegramInitData(request, enabled);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.verified?.user?.id).toBe(7);
  });

  it("enforces the admin allow-list when configured", async () => {
    const admin = await requireTelegramInitData(
      new Request("https://x/api", {
        headers: { "X-Telegram-Init-Data": await signInitData(baseFields()) },
      }),
      { ...enabled, adminUserIds: [7] },
    );
    expect(admin.ok).toBe(true);

    const strangerFields = { ...baseFields(), user: '{"id":8,"first_name":"Eve"}' };
    const stranger = await requireTelegramInitData(
      new Request("https://x/api", { headers: { "X-Telegram-Init-Data": await signInitData(strangerFields) } }),
      { ...enabled, adminUserIds: [7] },
    );
    if (!stranger.ok) expect(stranger.response.status).toBe(403);

    const relaxed = await requireTelegramInitData(
      new Request("https://x/api", { headers: { "X-Telegram-Init-Data": await signInitData(strangerFields) } }),
      { ...enabled, adminUserIds: [7], requireAdmin: false },
    );
    expect(relaxed.ok).toBe(true);
  });
});

describe("isTruthyFlag", () => {
  it("accepts the usual env spellings", () => {
    expect(isTruthyFlag(true)).toBe(true);
    expect(isTruthyFlag("1")).toBe(true);
    expect(isTruthyFlag(" YES ")).toBe(true);
    expect(isTruthyFlag("on")).toBe(true);
    expect(isTruthyFlag(false)).toBe(false);
    expect(isTruthyFlag("0")).toBe(false);
    expect(isTruthyFlag("")).toBe(false);
    expect(isTruthyFlag(undefined)).toBe(false);
    expect(isTruthyFlag(null)).toBe(false);
  });
});
