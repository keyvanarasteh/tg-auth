[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RoleDef

# Interface: RoleDef

Defined in: [src/permissions.ts:50](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L50)

## Properties

### active?

> `optional` **active?**: `boolean`

Defined in: [src/permissions.ts:55](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L55)

inactive roles grant nothing (the SQL joins `is_active = TRUE`)

***

### level

> **level**: `number`

Defined in: [src/permissions.ts:53](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L53)

0–100; level 100 is super admin (see SUPER_ADMIN_LEVEL)

***

### name

> **name**: `string`

Defined in: [src/permissions.ts:51](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L51)

***

### permissions

> **permissions**: readonly `string`[]

Defined in: [src/permissions.ts:57](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L57)

slugs this role grants (the SQL only reads `role_permissions.is_granted = TRUE`)
