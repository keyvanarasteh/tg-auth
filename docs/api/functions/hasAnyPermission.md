[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / hasAnyPermission

# Function: hasAnyPermission()

> **hasAnyPermission**(`directory`, `subject`, `slugs`, `context?`, `opts?`): `boolean`

Defined in: [src/permissions.ts:198](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L198)

OR-combinator: any one match grants.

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
