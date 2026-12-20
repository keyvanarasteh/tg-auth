/**
 * WebCrypto helpers for the tg-auth package — Workers-compatible
 * (`crypto.subtle`), no `node:crypto`.
 */
export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += (bytes[i] as number).toString(16).padStart(2, "0");
  }
  return out;
}

/** Constant-time comparison of two equal-length hex strings. */
export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hmacSha256(keyBytes: Uint8Array, data: string): Promise<Uint8Array> {
  // new Uint8Array(keyBytes) copies onto a fresh ArrayBuffer: subtle.importKey
  // requires BufferSource over a plain ArrayBuffer, and a caller-provided view
  // may be typed Uint8Array<ArrayBufferLike>.
  const key = await crypto.subtle.importKey("raw", new Uint8Array(keyBytes), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return new Uint8Array(sig);
}

export async function hmacSha256Hex(keyBytes: Uint8Array, data: string): Promise<string> {
  return bytesToHex(await hmacSha256(keyBytes, data));
}

export async function sha256(data: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data)));
}

/** SHA-256 of a UTF-8 string as lowercase hex (hash-at-rest for link codes). */
export async function sha256Hex(data: string): Promise<string> {
  return bytesToHex(await sha256(data));
}

/**
 * A URL-safe random token — `bytes` random bytes (default 32 = 256 bits) as
 * base64url. What the browser keeps for bearer-style sessions; only its
 * SHA-256 belongs in storage (workers-lab `web/sessions.ts` newToken).
 */
export function randomToken(bytes = 32): string {
  const raw = new Uint8Array(bytes);
  crypto.getRandomValues(raw);
  let bin = '';
  for (const b of raw) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
