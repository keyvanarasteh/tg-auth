[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / randomToken

# Function: randomToken()

> **randomToken**(`bytes?`): `string`

Defined in: [src/crypto.ts:52](https://github.com/keyvanarasteh/tg-auth/blob/master/src/crypto.ts#L52)

A URL-safe random token — `bytes` random bytes (default 32 = 256 bits) as
base64url. What the browser keeps for bearer-style sessions; only its
SHA-256 belongs in storage (workers-lab `web/sessions.ts` newToken).

## Parameters

### bytes?

`number` = `32`

## Returns

`string`
