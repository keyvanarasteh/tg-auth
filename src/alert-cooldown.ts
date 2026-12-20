/**
 * Alert cooldown gate — the port of core-api `config.php` `alertOncePerWindow` to a
 * KeyValueStore shape. The PHP original gates with a lock file: a burst of parallel
 * workers each wants to fire the same alert ("DB Connection Failed"), and only the
 * first within the cooldown window may send. Here the stamp is a KV entry; whoever
 * sets it first sends, the rest of the burst stays quiet. Store errors let the alert
 * through — better noisy than silent (the PHP `can't gate → alert` branch).
 */
export interface CooldownStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { ttlSeconds?: number }): Promise<void>;
}

export interface CooldownOptions {
  nowSec?: number;
}

/**
 * Takes the cooldown slot. True = you may alert now (and the slot is yours for `cooldownSeconds`);
 * false = an alert for this key went out inside the window, stay quiet.
 *
 * KV has no compare-and-swap, so two isolates arriving in the same instant can both win —
 * the same documented trade-off as the bot-core KV limiter: fine for alerts, not for locks.
 */
export async function oncePerWindow(store: CooldownStore, key: string, cooldownSeconds: number, opts: CooldownOptions = {}): Promise<boolean> {
  const stampKey = `alert:${key}`;
  const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
  try {
    const last = Number((await store.get(stampKey)) ?? 0);
    if (last > now - cooldownSeconds) return false;
    await store.put(stampKey, String(now), { ttlSeconds: Math.max(60, cooldownSeconds * 2) });
    return true;
  } catch {
    return true; // can't gate — better noisy than silent
  }
}

/** In-memory gate for tests and single-isolate dev. */
export class MemoryCooldownStore implements CooldownStore {
  readonly data = new Map<string, string>();
  async get(key: string): Promise<string | null> {
    return this.data.get(key) ?? null;
  }
  async put(key: string, value: string): Promise<void> {
    this.data.set(key, value);
  }
}
