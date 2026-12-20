[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RouteCheckDenied

# Interface: RouteCheckDenied

Defined in: [src/permissions.ts:323](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L323)

## Properties

### message

> **message**: `string`

Defined in: [src/permissions.ts:327](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L327)

401 = no identity on the request, 403 = identity without the permission

***

### ok

> **ok**: `false`

Defined in: [src/permissions.ts:324](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L324)

***

### required?

> `optional` **required?**: readonly `string`[]

Defined in: [src/permissions.ts:328](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L328)

***

### requires2fa?

> `optional` **requires2fa?**: `boolean`

Defined in: [src/permissions.ts:330](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L330)

the route wants a fresh 2FA step first

***

### status

> **status**: `401` \| `403`

Defined in: [src/permissions.ts:325](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L325)
