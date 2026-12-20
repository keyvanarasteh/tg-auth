[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RoleAssignment

# Interface: RoleAssignment

Defined in: [src/roles.ts:68](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L68)

## Properties

### contextId?

> `optional` **contextId?**: `number`

Defined in: [src/roles.ts:72](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L72)

***

### contextType?

> `optional` **contextType?**: `string`

Defined in: [src/roles.ts:71](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L71)

"global" or undefined applies everywhere; otherwise type + id must match.

***

### expiresAtSec?

> `optional` **expiresAtSec?**: `number` \| `null`

Defined in: [src/roles.ts:74](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L74)

Unix seconds; undefined/never expires.

***

### role

> **role**: `string`

Defined in: [src/roles.ts:69](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L69)
