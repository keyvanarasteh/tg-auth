[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / requireTelegramInitData

# Function: requireTelegramInitData()

> **requireTelegramInitData**(`request`, `options?`): `Promise`\<[`TelegramGateResult`](../type-aliases/TelegramGateResult.md)\>

Defined in: [src/init-data.ts:154](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L154)

Gate for Mini App API routes. Mirrors the engine's semantics: disabled →
pass through (`verified: null`), enabled without a token → 503, missing or
invalid initData → 401, non-admin when adminUserIds is configured → 403.

## Parameters

### request

`Request`

### options?

[`RequireInitDataOptions`](../interfaces/RequireInitDataOptions.md) = `{}`

## Returns

`Promise`\<[`TelegramGateResult`](../type-aliases/TelegramGateResult.md)\>
