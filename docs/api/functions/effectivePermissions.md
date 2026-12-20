[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / effectivePermissions

# Function: effectivePermissions()

> **effectivePermissions**(`directory`, `subject`, `context?`, `opts?`): `string`[]

Defined in: [src/permissions.ts:251](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L251)

Every permission the user effectively holds in a context (direct grants + role grants,
direct denies removed). The `getEffectivePermissions` equivalent.

## Parameters

### directory

[`PermissionDirectory`](../interfaces/PermissionDirectory.md)

### subject

[`PermissionSubject`](../interfaces/PermissionSubject.md)

### context?

[`PermissionContext`](../interfaces/PermissionContext.md) \| `null`

### opts?

[`RbacOptions`](../interfaces/RbacOptions.md) = `{}`

## Returns

`string`[]
