/**
 * One-time link codes — bind a Telegram identity to an app account without
 * exposing the id (pattern from core-api `QidTelegramService` and iBone
 * `TelegramConnect`): the app mints a short human-typable code, the user sends
 * it to the bot, the bot redeems it. Codes are stored as SHA-256 hashes
 * (hash-at-rest), TTL-bounded and single-use. Storage is injected — any
 * `KeyValueStore`-shaped map works (bot-core's Memory/KV stores fit as-is).
 */
import { sha256Hex } from './crypto.ts';

export interface LinkCodeStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { ttlSeconds?: number }): Promise<void>;
  delete(key: string): Promise<boolean>;
}

export interface CreateLinkCodeOptions {
  telegramUserId: number;
  /** Lifetime in seconds. Default 600 (10 min). */
  ttlSec?: number;
  /** Code length. Default 8 (crypto-random, unambiguous alphabet). */
  length?: number;
  nowSec?: number;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I/L/O/0/1 — human-typable

/**
 * Mints a single-use code bound to the Telegram user id. Returns the raw code
 * (shown once to the app; only its SHA-256 is stored).
 */
export async function createLinkCode(store: LinkCodeStore, opts: CreateLinkCodeOptions): Promise<string> {
  const length = opts.length ?? 8;
  const ttlSec = opts.ttlSec ?? 600;
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const b of bytes) code += ALPHABET[b % ALPHABET.length];

  const key = `linkcode:${await sha256Hex(code)}`;
  await store.put(key, String(opts.telegramUserId), { ttlSeconds: ttlSec });
  return code;
}

/**
 * Redeems a code for the bound Telegram user id. Single-use: the stored entry
 * is deleted before the id is returned, so a retry (even after a crash mid-
 * handler) cannot redeem twice. Null on unknown/expired codes.
 */
export async function consumeLinkCode(store: LinkCodeStore, code: string): Promise<number | null> {
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return null;
  const key = `linkcode:${await sha256Hex(trimmed)}`;
  const value = await store.get(key);
  if (value === null) return null;
  await store.delete(key);
  const id = Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
}
