/**
 * @tgstack/tg-auth — worker-safe Telegram auth verification.
 *
 * Zero dependencies, WebCrypto only (`crypto.subtle`), Request/Response from
 * the Workers runtime — no DOM, no Svelte, no `node:crypto`.
 *
 * Modules:
 * - `init-data.ts`    Mini App initData verify (HMAC-SHA256 keyed "WebAppData",
 *                     auth_date max-age, admin allow-list, request gate).
 *                     Reference: my-severless-engine `src/auth/telegram-webapp.ts`.
 * - `login-widget.ts` Login Widget verify — secret = SHA256(botToken),
 *                     deliberately distinct from initData's HMAC secret.
 *                     Source: yashar pro-panel `src/lib/server/telegram.ts`.
 * - `roles.ts`        id → role maps (ordered env rules, first match wins) +
 *                     TG-MiniApp-style assignments (levels, context, expiry).
 * - `permissions.ts`  the TG-MiniApp capability layer: rwxd + extended flags, zones,
 *                     deny-wins resolution, combinators, super-admin bypass, route registry.
 * - `session-cookie.ts` HMAC-signed session cookie (WebCrypto port of yashar's server auth).
 * - `alert-cooldown.ts` once-per-window alert gate (core-api `alertOncePerWindow`).
 * - `crypto.ts`       shared WebCrypto helpers.
 */
export const NAME = "@tgstack/tg-auth";
export const VERSION = "0.1.0";

export * from "./crypto.ts";
export * from "./init-data.ts";
export * from "./login-widget.ts";
export * from "./roles.ts";
export * from './jwks';
export * from './link-codes';
export * from './permissions';
export * from './session-cookie';
export * from './alert-cooldown';
