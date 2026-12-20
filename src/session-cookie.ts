/**
 * HMAC-signed session cookie — the WebCrypto port of yashar pro-panel
 * `src/lib/server/auth.ts` (`signTgSession`/`readTgSession`/`shouldRenewTgSession`),
 * rewritten off `node:crypto`. The signing key is derived from a secret (in yashar:
 * the bot token, via `HMAC(secret, 'bp-panel-tg-session')`), the payload is
 * base64url JSON with an `exp`, the signature rides after a dot, and expiry +
 * tamper checks happen on read. Sliding renewal: `shouldRenewSessionCookie` says
 * when to re-issue (an active session renews at most once a day).
 *
 * Cookie handling (`httpOnly`, `secure`, `sameSite`) stays with the caller — the
 * framework's cookie adapters differ; this module is the token itself.
 */
import { hmacSha256Hex, timingSafeEqualHex } from './crypto.ts';

export interface SessionPayload {
  [key: string]: unknown;
  /** unix seconds — set by `signSessionCookie` when not supplied */
  exp?: number;
}

export interface SessionCookieOptions {
  /** lifetime in seconds; default 30 days */
  ttlSeconds?: number;
  /** key-derivation info string; default 'tgstack-tg-session' */
  salt?: string;
  nowSec?: number;
}

export interface ReadSessionOptions {
  nowSec?: number;
  salt?: string;
}

const enc = new TextEncoder();
const b64url = (input: string | Uint8Array): string => {
  const bytes = typeof input === 'string' ? enc.encode(input) : input;
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\_/g, '/').replace(/=+$/, '');
};
const b64urlJson = (value: unknown) => b64url(JSON.stringify(value));
const fromB64urlJson = <T>(segment: string): T => JSON.parse(new TextDecoder().decode(b64urlBytes(segment))) as T;

function b64urlBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=');
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/** The derived signing key: HMAC(secret, salt) — one secret can serve several cookie families. */
async function sessionKey(secret: string, salt: string): Promise<Uint8Array> {
  const hex = await hmacSha256Hex(new TextEncoder().encode(secret), salt);
  return hexToBytes(hex);
}

const hexToBytes = (hex: string): Uint8Array => {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
};

/** Signs the payload (adding `exp`) into `payload.signature`, both base64url. */
export async function signSessionCookie<T extends SessionPayload>(
  payload: T,
  secret: string,
  opts: SessionCookieOptions = {},
): Promise<string> {
  const ttl = opts.ttlSeconds ?? 60 * 60 * 24 * 30;
  const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
  const body: SessionPayload = { ...payload, exp: typeof payload.exp === 'number' ? payload.exp : now + ttl };
  const encoded = b64urlJson(body);
  const sig = await hmacSha256Hex(await sessionKey(secret, opts.salt ?? 'tgstack-tg-session'), encoded);
  return `${encoded}.${b64url(sig)}`;
}

/** Verified payload plus its `exp`, for sliding renewal. Null on ANY failure (tamper, expiry, shape). */
export async function readSessionCookie<T extends SessionPayload>(
  cookie: string | undefined | null,
  secret: string,
  opts: ReadSessionOptions = {},
): Promise<(T & { exp: number }) | null> {
  if (!cookie || !secret) return null;
  const dot = cookie.indexOf('.');
  if (dot < 0) return null;
  const payloadSeg = cookie.slice(0, dot);
  const sigSeg = cookie.slice(dot + 1);
  if (!payloadSeg || !sigSeg) return null;

  const expected = await hmacSha256Hex(await sessionKey(secret, opts.salt ?? 'tgstack-tg-session'), payloadSeg);
  const sigHex = String.fromCharCode(...b64urlBytes(sigSeg)); // the segment decodes straight back to the hex HMAC
  if (!timingSafeEqualHex(sigHex, expected)) return null;

  try {
    const data = fromB64urlJson<T>(payloadSeg);
    if (typeof data.exp !== 'number') return null;
    const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
    if (data.exp < now) return null;
    return { ...data, exp: data.exp };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 30;
/** Re-issue once the cookie is older than this (yashar: once a day on a 30-day session). */
export const SESSION_COOKIE_RENEW_AFTER_SECONDS = 60 * 60 * 24;

/** True once the cookie is older than `RENEW_AFTER`: issued `ttlSeconds` before its exp. */
export function shouldRenewSessionCookie(
  exp: number,
  now = Math.floor(Date.now() / 1000),
  opts: { ttlSeconds?: number; renewAfterSeconds?: number } = {},
): boolean {
  const ttl = opts.ttlSeconds ?? SESSION_COOKIE_DEFAULT_TTL_SECONDS;
  const renewAfter = opts.renewAfterSeconds ?? SESSION_COOKIE_RENEW_AFTER_SECONDS;
  return exp - now < ttl - renewAfter;
}
