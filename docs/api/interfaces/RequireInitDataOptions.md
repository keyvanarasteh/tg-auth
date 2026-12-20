[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RequireInitDataOptions

# Interface: RequireInitDataOptions

Defined in: [src/init-data.ts:136](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L136)

## Extends

- [`VerifyInitDataOptions`](VerifyInitDataOptions.md)

## Properties

### adminUserIds?

> `optional` **adminUserIds?**: (`string` \| `number`)[]

Defined in: [src/init-data.ts:141](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L141)

When set (and requireAdmin !== false), only these Telegram user ids pass.

***

### botToken?

> `optional` **botToken?**: `string`

Defined in: [src/init-data.ts:139](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L139)

***

### enabled?

> `optional` **enabled?**: `string` \| `boolean` \| `null`

Defined in: [src/init-data.ts:138](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L138)

Master switch (string env flags accepted). Default false — auth off, requests pass.

***

### maxAgeSeconds?

> `optional` **maxAgeSeconds?**: `number`

Defined in: [src/init-data.ts:35](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L35)

Maximum age of auth_date in seconds. Default: 86400 (24 h). 0 disables the check.

#### Inherited from

[`VerifyInitDataOptions`](VerifyInitDataOptions.md).[`maxAgeSeconds`](VerifyInitDataOptions.md#maxageseconds)

***

### nowSeconds?

> `optional` **nowSeconds?**: `number`

Defined in: [src/init-data.ts:37](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L37)

Injectable clock for tests. Default: now.

#### Inherited from

[`VerifyInitDataOptions`](VerifyInitDataOptions.md).[`nowSeconds`](VerifyInitDataOptions.md#nowseconds)

***

### requireAdmin?

> `optional` **requireAdmin?**: `boolean`

Defined in: [src/init-data.ts:142](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L142)
