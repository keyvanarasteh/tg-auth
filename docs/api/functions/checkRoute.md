[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / checkRoute

# Function: checkRoute()

> **checkRoute**(`directory`, `registry`, `method`, `uri`, `identity`, `context?`, `opts?`): [`RouteCheckOk`](../interfaces/RouteCheckOk.md) \| [`RouteCheckDenied`](../interfaces/RouteCheckDenied.md)

Defined in: [src/permissions.ts:338](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L338)

The `require*` middleware as a result gate (tg-auth convention — no thrown control flow):
`identity` null → 401; missing permission → 403 with the required slugs; 2FA surfaced first,
exactly like the PHP stack checked `require2FA()` before the permission.

## Parameters

### directory

[`PermissionDirectory`](../interfaces/PermissionDirectory.md)

### registry

#### getRequirements

(`method`, `uri`) => \{ `permissions`: readonly `string`[]; `requireAll`: `boolean`; \} \| `null`

The requirement for a route, or null when the route is public.

#### group

(`permission`, `defs`) => `void`

Register many routes under one permission (`RoutePermissions.group`).

#### isPublic

(`method`, `uri`) => `boolean`

#### register

(`method`, `pattern`, `permissions`, `requireAll`) => `void`

### method

`string`

### uri

`string`

### identity

[`PermissionSubject`](../interfaces/PermissionSubject.md) \| `null`

### context?

[`PermissionContext`](../interfaces/PermissionContext.md) \| `null`

### opts?

[`RbacOptions`](../interfaces/RbacOptions.md) = `{}`

## Returns

[`RouteCheckOk`](../interfaces/RouteCheckOk.md) \| [`RouteCheckDenied`](../interfaces/RouteCheckDenied.md)
