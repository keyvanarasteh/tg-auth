/**
 * Generic RS256 JWT verification against a JWKS — one helper that serves
 * Cloudflare Access tokens, Q-ID id tokens, or any RS256 issuer. Ported and
 * generalized from my-severless-engine `src/auth/gate.ts` (`verifyAdmin`) and
 * FW-Invisibles `web/qid.ts`. Issuer-specific role checks stay with callers.
 */
import { base64UrlToBytes, decodeJsonSegment } from './jwt-internal.ts';

export interface JwkKey extends JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

export interface JwksDocument {
  keys: JwkKey[];
}

export interface JwtPayload {
  iss?: string;
  aud?: string | string[];
  sub?: string;
  exp?: number;
  nbf?: number;
  [key: string]: unknown;
}

export interface VerifyJwksJwtOptions {
  /** Required issuer claim, when set. */
  issuer?: string;
  /** Required audience claim, when set (string or array contains). */
  audience?: string;
  /** JWKS document — skips fetching when provided. */
  jwks?: JwksDocument;
  /** `${issuer}/jwks.json` by default. */
  jwksUrl?: string;
  fetchImpl?: typeof fetch;
  nowSeconds?: number;
}

/** Verifies an RS256 JWT against the JWKS. Returns the payload, or null on ANY failure. */
export async function verifyJwksJwt(token: string, options: VerifyJwksJwtOptions = {}): Promise<JwtPayload | null> {
  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('malformed JWT');
    const [headerSeg, payloadSeg, sigSeg] = parts as [string, string, string];

    const header = decodeJsonSegment<{ alg?: string; kid?: string; typ?: string }>(headerSeg);
    if (header.alg !== 'RS256') throw new Error('unsupported algorithm');
    const payload = decodeJsonSegment<JwtPayload>(payloadSeg);

    if (options.issuer && payload.iss !== options.issuer) throw new Error('invalid issuer');
    if (options.audience) {
      const aud = payload.aud;
      const hit = typeof aud === 'string' ? aud === options.audience : Array.isArray(aud) && aud.includes(options.audience);
      if (!hit) throw new Error('invalid audience');
    }
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) throw new Error('token expired');
    if (typeof payload.nbf === 'number' && payload.nbf > nowSec) throw new Error('not yet valid');

    const jwks = options.jwks ?? (await fetchJwks(options));
    const candidates = header.kid ? jwks.keys.filter((k) => k.kid === header.kid) : jwks.keys;
    if (candidates.length === 0) throw new Error('no matching JWKS key');

    const dataBytes = new Uint8Array(new TextEncoder().encode(`${headerSeg}.${payloadSeg}`));
    const sigBytes = new Uint8Array(base64UrlToBytes(sigSeg));
    for (const jwk of candidates) {
      const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
      if (await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sigBytes, dataBytes)) {
        return payload;
      }
    }
    throw new Error('invalid signature');
  } catch {
    return null;
  }
}

async function fetchJwks(options: VerifyJwksJwtOptions): Promise<JwksDocument> {
  if (!options.jwksUrl && !options.issuer) throw new Error('no JWKS source');
  const url = options.jwksUrl ?? `${options.issuer!.replace(/\/+$/, '')}/jwks.json`;
  const res = await (options.fetchImpl ?? fetch)(url);
  if (!res.ok) throw new Error(`JWKS fetch failed (${res.status})`);
  return (await res.json()) as JwksDocument;
}
