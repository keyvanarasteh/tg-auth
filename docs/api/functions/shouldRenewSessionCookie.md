[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / shouldRenewSessionCookie

# Function: shouldRenewSessionCookie()

> **shouldRenewSessionCookie**(`exp`, `now?`, `opts?`): `boolean`

Defined in: [src/session-cookie.ts:108](https://github.com/keyvanarasteh/tg-auth/blob/master/src/session-cookie.ts#L108)

True once the cookie is older than `RENEW_AFTER`: issued `ttlSeconds` before its exp.

## Parameters

### exp

`number`

### now?

`number` = `...`

### opts?

#### renewAfterSeconds?

`number`

#### ttlSeconds?

`number`

## Returns

`boolean`
