[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / contextFromPath

# Function: contextFromPath()

> **contextFromPath**(`path`, `rules?`): [`PermissionContext`](../interfaces/PermissionContext.md) \| `null`

Defined in: [src/permissions.ts:277](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L277)

`/api/courses/42` → `{ type: 'course', id: 42 }` — the first matching segment wins.

## Parameters

### path

`string`

### rules?

readonly [`PathContextRule`](../interfaces/PathContextRule.md)[] = `DEFAULT_PATH_RULES`

## Returns

[`PermissionContext`](../interfaces/PermissionContext.md) \| `null`
