<p align="center">
  <img src="assets/cover.png" alt="@tgstack/tg-auth" width="100%" />
</p>
<!-- COVER_IMAGE_PROMPT: Minimalist modern dark tech banner (16:9, 1600x900) for @tgstack/tg-auth: sleek glowing cyan and electric blue cryptographic shield, HMAC key verification waves, and subtle Telegram paper-plane geometric silhouette on a deep obsidian #0B0F17 background, clean vector-inspired developer tool aesthetic, crisp typography space, no cluttered text -->

# @tgstack/tg-auth

[![PR checks](https://github.com/keyvanarasteh/tg-auth/actions/workflows/pr.yml/badge.svg)](https://github.com/keyvanarasteh/tg-auth/actions/workflows/pr.yml)
[![Publish](https://github.com/keyvanarasteh/tg-auth/actions/workflows/publish.yml/badge.svg)](https://github.com/keyvanarasteh/tg-auth/actions/workflows/publish.yml)
[![npm](https://img.shields.io/npm/v/@tgstack/tg-auth.svg)](https://www.npmjs.com/package/@tgstack/tg-auth)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/github/stars/keyvanarasteh/tg-auth?style=flat)](https://github.com/keyvanarasteh/tg-auth)

Worker and Bun-safe Telegram authentication: initData & Login Widget verification, RBAC roles/permissions, HMAC session cookies, link codes, and JWKS.

## Why

Verifying Telegram Mini App initData and Login Widget payloads in edge runtimes often pulls in Node crypto polyfills or ad-hoc HMAC code. @tgstack/tg-auth provides WebCrypto-only verification, replay guards, signed session cookies, and RBAC primitives with zero runtime dependencies.

## Install

```bash
bun add @tgstack/tg-auth
# or
npm install @tgstack/tg-auth
```

## Abilities

| Module / Feature | Description |
| --- | --- |
| `initData` | HMAC-SHA-256 verification, auth_date expiry, user/chat parsing |
| `Login Widget` | Telegram Login Widget hash verification + replay guard |
| `RBAC` | Roles, permissions, and route/action guards |
| `Session Cookies` | HMAC-signed stateless session cookies |
| `Link Codes & JWKS` | One-time account link codes + RS256 JWKS verification |

## Development

```bash
bun install
bun run typecheck
bun run test
bun run build
```

## Publishing

```bash
npm login
npm publish --access public
```

Or trigger the **Publish Package** GitHub Actions workflow (`.github/workflows/publish.yml`) with npm Trusted Publishing (OIDC) or `NPM_TOKEN`.

## License

Apache-2.0 License. See [LICENSE](LICENSE).
