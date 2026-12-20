[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / VerifyInitDataOptions

# Interface: VerifyInitDataOptions

Defined in: [src/init-data.ts:33](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L33)

## Extended by

- [`RequireInitDataOptions`](RequireInitDataOptions.md)

## Properties

### maxAgeSeconds?

> `optional` **maxAgeSeconds?**: `number`

Defined in: [src/init-data.ts:35](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L35)

Maximum age of auth_date in seconds. Default: 86400 (24 h). 0 disables the check.

***

### nowSeconds?

> `optional` **nowSeconds?**: `number`

Defined in: [src/init-data.ts:37](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L37)

Injectable clock for tests. Default: now.
