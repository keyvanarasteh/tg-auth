[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / verifyTelegramInitData

# Function: verifyTelegramInitData()

> **verifyTelegramInitData**(`initData`, `botToken`, `options?`): `Promise`\<[`VerifiedInitData`](../interfaces/VerifiedInitData.md)\>

Defined in: [src/init-data.ts:54](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L54)

Verifies Mini App `initData`. Throws on any failure (bad signature,
expired payload, malformed fields) and returns the parsed identity.

## Parameters

### initData

`string`

### botToken

`string`

### options?

[`VerifyInitDataOptions`](../interfaces/VerifyInitDataOptions.md) = `{}`

## Returns

`Promise`\<[`VerifiedInitData`](../interfaces/VerifiedInitData.md)\>
