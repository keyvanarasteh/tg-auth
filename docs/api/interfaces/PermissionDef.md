[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / PermissionDef

# Interface: PermissionDef

Defined in: [src/permissions.ts:36](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L36)

## Properties

### capabilities

> **capabilities**: `Partial`\<`Record`\<[`Capability`](../type-aliases/Capability.md), `boolean`\>\>

Defined in: [src/permissions.ts:43](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L43)

***

### dangerous?

> `optional` **dangerous?**: `boolean`

Defined in: [src/permissions.ts:45](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L45)

audit-only marker; the checker treats dangerous permissions no differently

***

### description?

> `optional` **description?**: `string`

Defined in: [src/permissions.ts:42](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L42)

***

### name?

> `optional` **name?**: `string`

Defined in: [src/permissions.ts:41](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L41)

***

### requires2fa?

> `optional` **requires2fa?**: `boolean`

Defined in: [src/permissions.ts:47](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L47)

the gate requires a fresh 2FA step before this permission (surfaced via `requires2FA`)

***

### slug

> **slug**: `string`

Defined in: [src/permissions.ts:38](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L38)

slug, e.g. `courses.edit` — zone is its prefix by convention

***

### zone

> **zone**: `string`

Defined in: [src/permissions.ts:40](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L40)

zone slug, e.g. `courses`
