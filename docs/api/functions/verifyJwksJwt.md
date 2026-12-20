[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / verifyJwksJwt

# Function: verifyJwksJwt()

> **verifyJwksJwt**(`token`, `options?`): `Promise`\<[`JwtPayload`](../interfaces/JwtPayload.md) \| `null`\>

Defined in: [src/jwks.ts:42](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L42)

Verifies an RS256 JWT against the JWKS. Returns the payload, or null on ANY failure.

## Parameters

### token

`string`

### options?

[`VerifyJwksJwtOptions`](../interfaces/VerifyJwksJwtOptions.md) = `{}`

## Returns

`Promise`\<[`JwtPayload`](../interfaces/JwtPayload.md) \| `null`\>
