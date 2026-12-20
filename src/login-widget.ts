/**
 * Telegram Login Widget verification
 * (https://core.telegram.org/widgets/login#checking-authorization).
 *
 * Ported from yashar `pro-panel/src/lib/server/telegram.ts`
 * (`validateLoginWidgetData`), rewritten from `node:crypto` to WebCrypto so
 * it runs on Workers. The secret here is the raw SHA-256 digest of the bot
 * token — deliberately distinct from initData's HMAC keyed by "WebAppData",
 * so the two checks are not interchangeable.
 */
import { hmacSha256Hex, sha256, timingSafeEqualHex } from "./crypto.ts";

export interface LoginWidgetUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface VerifyLoginWidgetOptions {
  /** Maximum age of auth_date in seconds. Default: 86400 (24 h). 0 disables the check. */
  maxAgeSeconds?: number;
  nowSeconds?: number;
  /**
   * Replay guard (iBone pattern): once a signature is verified, the payload's
   * hash is checked/stored via this store — a second use within maxAge returns
   * false. Only consulted AFTER the HMAC passes, so the key is trustworthy.
   */
  replay?: { has(key: string): boolean | Promise<boolean>; put(key: string): void | Promise<void> };
}

/**
 * Verifies a Login Widget payload (the flat object the widget injects /
 * your callback receives). Returns false on any mismatch; throws nothing.
 */
export async function verifyLoginWidgetData(
  data: Record<string, unknown>,
  botToken: string,
  options: VerifyLoginWidgetOptions = {}
): Promise<boolean> {
  if (!botToken) return false;

  const checkHash = typeof data.hash === "string" ? data.hash.toLowerCase() : "";
  // Buffer.from(x, "hex") silently stops at the first non-hex character, so a
  // malformed-but-prefix-valid hash could otherwise slip through — require
  // exactly 64 hex chars (sha256) first, like the yashar original.
  if (!checkHash || !/^[0-9a-f]{64}$/.test(checkHash)) return false;

  const authDate = Number(data.auth_date);
  if (!Number.isFinite(authDate) || authDate <= 0) return false;
  const maxAge = options.maxAgeSeconds ?? 86400;
  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (maxAge > 0 && nowSec - authDate > maxAge) return false;

  const dataCheckString = Object.entries(data)
    .filter(([key, value]) => key !== "hash" && value !== undefined && value !== null && value !== "")
    .map(([key, value]) => [key, String(value)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = await sha256(botToken);
  const expectedHash = await hmacSha256Hex(secretKey, dataCheckString);
  if (!timingSafeEqualHex(expectedHash, checkHash)) return false;

  if (options.replay) {
    const key = `lw:${checkHash}`;
    if (await options.replay.has(key)) return false; // already used
    await options.replay.put(key);
  }
  return true;
}

/** Reads the user identity out of an already-validated Login Widget payload. */
export function parseLoginWidgetUser(data: Record<string, unknown>): LoginWidgetUser | null {
  const id = Number(data.id);
  const firstName = data.first_name;
  if (!Number.isFinite(id) || id <= 0 || typeof firstName !== "string" || !firstName) return null;
  const user: LoginWidgetUser = { id, first_name: firstName };
  if (typeof data.last_name === "string" && data.last_name) user.last_name = data.last_name;
  if (typeof data.username === "string" && data.username) user.username = data.username;
  if (typeof data.photo_url === "string" && data.photo_url) user.photo_url = data.photo_url;
  return user;
}
