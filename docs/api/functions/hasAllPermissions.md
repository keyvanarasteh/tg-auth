[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / hasAllPermissions

# Function: hasAllPermissions()

> **hasAllPermissions**(`directory`, `subject`, `slugs`, `context?`, `opts?`): `boolean`

Defined in: [src/permissions.ts:209](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L209)

AND-combinator: every slug must match.

## Parameters

### directory

[`PermissionDirectory`](../interfaces/PermissionDirectory.md)

### subject

[`PermissionSubject`](../interfaces/PermissionSubject.md)

### slugs

readonly `string`[]

### context?

[`PermissionContext`](../interfaces/PermissionContext.md) \| `null`

### opts?

[`RbacOptions`](../interfaces/RbacOptions.md) = `{}`

## Returns

`boolean`
