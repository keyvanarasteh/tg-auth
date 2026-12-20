[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / VerifyJwksJwtOptions

# Interface: VerifyJwksJwtOptions

Defined in: [src/jwks.ts:28](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L28)

## Properties

### audience?

> `optional` **audience?**: `string`

Defined in: [src/jwks.ts:32](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L32)

Required audience claim, when set (string or array contains).

***

### fetchImpl?

> `optional` **fetchImpl?**: *typeof* `fetch`

Defined in: [src/jwks.ts:37](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L37)

***

### issuer?

> `optional` **issuer?**: `string`

Defined in: [src/jwks.ts:30](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L30)

Required issuer claim, when set.

***

### jwks?

> `optional` **jwks?**: [`JwksDocument`](JwksDocument.md)

Defined in: [src/jwks.ts:34](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L34)

JWKS document — skips fetching when provided.

***

### jwksUrl?

> `optional` **jwksUrl?**: `string`

Defined in: [src/jwks.ts:36](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L36)

`${issuer}/jwks.json` by default.

***

### nowSeconds?

> `optional` **nowSeconds?**: `number`

Defined in: [src/jwks.ts:38](https://github.com/keyvanarasteh/tg-auth/blob/master/src/jwks.ts#L38)
