[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / VerifyLoginWidgetOptions

# Interface: VerifyLoginWidgetOptions

Defined in: [src/login-widget.ts:21](https://github.com/keyvanarasteh/tg-auth/blob/master/src/login-widget.ts#L21)

## Properties

### maxAgeSeconds?

> `optional` **maxAgeSeconds?**: `number`

Defined in: [src/login-widget.ts:23](https://github.com/keyvanarasteh/tg-auth/blob/master/src/login-widget.ts#L23)

Maximum age of auth_date in seconds. Default: 86400 (24 h). 0 disables the check.

***

### nowSeconds?

> `optional` **nowSeconds?**: `number`

Defined in: [src/login-widget.ts:24](https://github.com/keyvanarasteh/tg-auth/blob/master/src/login-widget.ts#L24)

***

### replay?

> `optional` **replay?**: `object`

Defined in: [src/login-widget.ts:30](https://github.com/keyvanarasteh/tg-auth/blob/master/src/login-widget.ts#L30)

Replay guard (iBone pattern): once a signature is verified, the payload's
hash is checked/stored via this store — a second use within maxAge returns
false. Only consulted AFTER the HMAC passes, so the key is trustworthy.

#### has()

> **has**(`key`): `boolean` \| `Promise`\<`boolean`\>

##### Parameters

###### key

`string`

##### Returns

`boolean` \| `Promise`\<`boolean`\>

#### put()

> **put**(`key`): `void` \| `Promise`\<`void`\>

##### Parameters

###### key

`string`

##### Returns

`void` \| `Promise`\<`void`\>
