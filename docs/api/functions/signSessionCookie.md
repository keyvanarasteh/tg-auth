[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / signSessionCookie

# Function: signSessionCookie()

> **signSessionCookie**\<`T`\>(`payload`, `secret`, `opts?`): `Promise`\<`string`\>

Defined in: [src/session-cookie.ts:62](https://github.com/keyvanarasteh/tg-auth/blob/master/src/session-cookie.ts#L62)

Signs the payload (adding `exp`) into `payload.signature`, both base64url.

## Type Parameters

### T

`T` *extends* [`SessionPayload`](../interfaces/SessionPayload.md)

## Parameters

### payload

`T`

### secret

`string`

### opts?

[`SessionCookieOptions`](../interfaces/SessionCookieOptions.md) = `{}`

## Returns

`Promise`\<`string`\>
