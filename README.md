<p align="center">
  <img src="assets/cover.png" alt="@tgstack/tg-auth" width="100%" />
</p>
<!-- COVER_IMAGE_PROMPT: Apple-style minimalist product hero cover (16:9, 1600x900) on a clean #F5F5F7 off-white background: centered bold tight-tracked SF Pro sans-serif title "@tgstack/tg-auth" in #1D1D1F with subtle #86868B subtitle "Zero-dependency Telegram auth for Workers and Bun", and below it a sleek minimalist vector shield and cryptographic key icon in #0071E3 Apple blue and crisp #D2D2D7 hairlines, generous whitespace, ultra-clean vector aesthetic -->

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
