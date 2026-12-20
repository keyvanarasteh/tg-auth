[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / readSessionCookie

# Function: readSessionCookie()

> **readSessionCookie**\<`T`\>(`cookie`, `secret`, `opts?`): `Promise`\<`T` & `object` \| `null`\>

Defined in: [src/session-cookie.ts:76](https://github.com/keyvanarasteh/tg-auth/blob/master/src/session-cookie.ts#L76)

Verified payload plus its `exp`, for sliding renewal. Null on ANY failure (tamper, expiry, shape).

## Type Parameters

### T

`T` *extends* [`SessionPayload`](../interfaces/SessionPayload.md)

## Parameters

### cookie

`string` \| `null` \| `undefined`

### secret

`string`

### opts?

[`ReadSessionOptions`](../interfaces/ReadSessionOptions.md) = `{}`

## Returns

`Promise`\<`T` & `object` \| `null`\>
