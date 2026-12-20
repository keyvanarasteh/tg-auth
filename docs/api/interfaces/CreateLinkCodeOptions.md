[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / CreateLinkCodeOptions

# Interface: CreateLinkCodeOptions

Defined in: [src/link-codes.ts:17](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L17)

## Properties

### length?

> `optional` **length?**: `number`

Defined in: [src/link-codes.ts:22](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L22)

Code length. Default 8 (crypto-random, unambiguous alphabet).

***

### nowSec?

> `optional` **nowSec?**: `number`

Defined in: [src/link-codes.ts:23](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L23)

***

### telegramUserId

> **telegramUserId**: `number`

Defined in: [src/link-codes.ts:18](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L18)

***

### ttlSec?

> `optional` **ttlSec?**: `number`

Defined in: [src/link-codes.ts:20](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L20)

Lifetime in seconds. Default 600 (10 min).
