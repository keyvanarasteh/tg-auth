[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / UserPermission

# Interface: UserPermission

Defined in: [src/permissions.ts:69](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L69)

A direct user grant — or deny (`granted: false`), which overrides everything below it.

## Properties

### context?

> `optional` **context?**: [`PermissionContext`](PermissionContext.md) \| `null`

Defined in: [src/permissions.ts:73](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L73)

specific context when set; null/undefined = global

***

### expiresAtSec?

> `optional` **expiresAtSec?**: `number` \| `null`

Defined in: [src/permissions.ts:75](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L75)

unix seconds; expired rows are ignored, like `expires_at > NOW()`

***

### granted

> **granted**: `boolean`

Defined in: [src/permissions.ts:71](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L71)

***

### slug

> **slug**: `string`

Defined in: [src/permissions.ts:70](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L70)
