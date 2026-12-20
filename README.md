# Public npm / Bun Plan: `@tgstack/tg-auth`

- **Source**: `packages/tg-auth`
- **Tier**: 1 (Best standalone candidate)
- **Internal dependencies**: None (`0` dependencies, WebCrypto-only)
- **Peer dependencies**: None

## Why publish
Solves Telegram `initData` and Login Widget verification, RBAC roles/permissions, HMAC session cookies, link codes, and JWKS in any WebCrypto-compatible runtime (Bun, Cloudflare Workers, Deno, Node 20+).

## Publish checklist
- [ ] Add `license` (`Apache-2.0`), `keywords`, `homepage`, and `description` in `tools/publish-prep.mjs`.
- [ ] Copy `packages/tg-auth/README.md` into the staged package.
- [ ] Decide on build output (`dist/*.js` + `dist/*.d.ts` for Node/tsc compatibility alongside Bun).
- [ ] Set `publishConfig: { "registry": "https://registry.npmjs.org", "access": "public" }`.
- [ ] Verify `bun add` and `npm publish --dry-run` in a clean temp directory.
