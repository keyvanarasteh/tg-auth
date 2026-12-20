/**
 * Telegram Mini App initData verification — the exact documented algorithm
 * (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app):
 *
 *   secret_key = HMAC-SHA256(key="WebAppData", message=bot_token)
 *   hash       = hex(HMAC-SHA256(key=secret_key, message=sorted_data_check_string))
 *
 * Ported from `my-severless-engine/src/auth/telegram-webapp.ts` (WebCrypto,
 * replay guard via auth_date age, optional admin allow-list) and reshaped
 * into a package API: `requireTelegramInitData` returns a result object
 * instead of the engine's identity-out-param + `Response | null` pair.
 */
import { bytesToHex, hmacSha256, hmacSha256Hex, timingSafeEqualHex } from "./crypto.ts";

export interface TelegramWebAppUser {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

export interface VerifiedInitData {
  user?: TelegramWebAppUser;
  authDate: number;
  queryId?: string;
  params: Record<string, string>;
}

export interface VerifyInitDataOptions {
  /** Maximum age of auth_date in seconds. Default: 86400 (24 h). 0 disables the check. */
  maxAgeSeconds?: number;
  /** Injectable clock for tests. Default: now. */
  nowSeconds?: number;
}

/** Parses truthy env-style flags ("true"/"1"/"on"/"yes", booleans). */
export function isTruthyFlag(value: string | boolean | null | undefined): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return v === "true" || v === "1" || v === "on" || v === "yes";
  }
  return false;
}

/**
 * Verifies Mini App `initData`. Throws on any failure (bad signature,
 * expired payload, malformed fields) and returns the parsed identity.
 */
export async function verifyTelegramInitData(
  initData: string,
  botToken: string,
  options: VerifyInitDataOptions = {}
): Promise<VerifiedInitData> {
  if (!initData || !initData.trim()) {
    throw new Error("Missing Telegram initData");
  }
  if (!botToken) {
    throw new Error("Missing bot token");
  }

  const sp = new URLSearchParams(initData);
  const receivedHash = sp.get("hash")?.toLowerCase();
  if (!receivedHash || !/^[0-9a-f]{64}$/.test(receivedHash)) {
    throw new Error("Missing or malformed initData hash");
  }

  const entries: [string, string][] = [];
  const params: Record<string, string> = {};
  for (const [k, v] of sp.entries()) {
    params[k] = v;
    if (k !== "hash") entries.push([k, v]);
  }
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join("\n");

  const secretKey = await hmacSha256(new TextEncoder().encode("WebAppData"), botToken);
  const expectedHash = bytesToHex(await hmacSha256(secretKey, dataCheckString));
  if (!timingSafeEqualHex(receivedHash, expectedHash)) {
    throw new Error("Invalid Telegram initData signature");
  }

  const authDate = Number.parseInt(params.auth_date ?? "", 10);
  if (!Number.isFinite(authDate) || authDate <= 0) {
    throw new Error("Invalid or missing auth_date");
  }

  const maxAge = options.maxAgeSeconds ?? 86400;
  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (maxAge > 0 && nowSec - authDate > maxAge) {
    throw new Error("Telegram initData expired");
  }

  let user: TelegramWebAppUser | undefined;
  if (params.user) {
    try {
      const parsed = JSON.parse(params.user) as TelegramWebAppUser;
      if (parsed && typeof parsed.id === "number") {
        user = parsed;
      }
    } catch {
      throw new Error("Malformed user payload in initData");
    }
  }

  return { user, authDate, queryId: params.query_id, params };
}

/**
 * Extracts initData from a request: the `X-Telegram-Init-Data` header first,
 * then the `Authorization: tma <initData>` scheme Telegram also sends.
 */
export function extractInitDataFromRequest(request: Request): string | null {
  const header = request.headers.get("X-Telegram-Init-Data");
  if (header && header.trim()) return header.trim();

  const auth = request.headers.get("Authorization");
  if (auth && /^tma /i.test(auth)) {
    const token = auth.slice(4).trim();
    return token || null;
  }
  return null;
}

function deny(status: number, message: string): TelegramGateResult {
  return {
    ok: false,
    response: new Response(message, { status, headers: { "Cache-Control": "private, no-store" } }),
  };
}

export interface RequireInitDataOptions extends VerifyInitDataOptions {
  /** Master switch (string env flags accepted). Default false — auth off, requests pass. */
  enabled?: string | boolean | null;
  botToken?: string;
  /** When set (and requireAdmin !== false), only these Telegram user ids pass. */
  adminUserIds?: Array<string | number>;
  requireAdmin?: boolean;
}

export type TelegramGateResult =
  | { ok: true; verified: VerifiedInitData | null }
  | { ok: false; response: Response };

/**
 * Gate for Mini App API routes. Mirrors the engine's semantics: disabled →
 * pass through (`verified: null`), enabled without a token → 503, missing or
 * invalid initData → 401, non-admin when adminUserIds is configured → 403.
 */
export async function requireTelegramInitData(
  request: Request,
  options: RequireInitDataOptions = {}
): Promise<TelegramGateResult> {
  if (!isTruthyFlag(options.enabled)) {
    return { ok: true, verified: null };
  }
  if (!options.botToken) {
    return deny(503, "Telegram Mini App auth is enabled but the bot token is missing.");
  }

  const initData = extractInitDataFromRequest(request);
  if (!initData) {
    return deny(401, "Telegram initData required.");
  }

  let verified: VerifiedInitData;
  try {
    verified = await verifyTelegramInitData(initData, options.botToken, options);
  } catch {
    return deny(401, "Invalid Telegram initData.");
  }

  const requireAdmin = options.requireAdmin ?? true;
  if (requireAdmin && options.adminUserIds && options.adminUserIds.length > 0) {
    const allowed = options.adminUserIds.map(String);
    if (!verified.user || !allowed.includes(String(verified.user.id))) {
      return deny(403, "Telegram admin user required.");
    }
  }

  return { ok: true, verified };
}
