[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / checkPermission

# Function: checkPermission()

> **checkPermission**(`directory`, `subject`, `slug`, `context?`, `opts?`): [`CheckResult`](../interfaces/CheckResult.md)

Defined in: [src/permissions.ts:148](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L148)

The full check with its reason. Resolution: explicit DENY wins over everything; direct user
permission > role permission; the most specific context wins (`course:42` beats `global`);
the highest role level breaks ties between roles.

## Parameters

### directory

[`PermissionDirectory`](../interfaces/PermissionDirectory.md)

### subject

[`PermissionSubject`](../interfaces/PermissionSubject.md)

### slug

`string`

### context?

[`PermissionContext`](../interfaces/PermissionContext.md) \| `null`

### opts?

[`RbacOptions`](../interfaces/RbacOptions.md) = `{}`

## Returns

[`CheckResult`](../interfaces/CheckResult.md)
