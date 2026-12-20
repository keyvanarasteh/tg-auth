[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RbacOptions

# Interface: RbacOptions

Defined in: [src/permissions.ts:97](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L97)

## Properties

### contextTypes?

> `optional` **contextTypes?**: readonly `string`[]

Defined in: [src/permissions.ts:100](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L100)

context types accepted in checks (the PHP allowlist; `global` is always allowed)

***

### nowSec?

> `optional` **nowSec?**: `number`

Defined in: [src/permissions.ts:98](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L98)

***

### superAdminIds?

> `optional` **superAdminIds?**: readonly (`string` \| `number`)[]

Defined in: [src/permissions.ts:102](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L102)

ids that bypass everything (the deployment's hard-coded admins)

***

### superAdminLevel?

> `optional` **superAdminLevel?**: `number`

Defined in: [src/permissions.ts:104](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L104)

the level that bypasses every check; default 100
