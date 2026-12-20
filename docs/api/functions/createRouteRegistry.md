[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / createRouteRegistry

# Function: createRouteRegistry()

> **createRouteRegistry**(): `object`

Defined in: [src/permissions.ts:295](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L295)

The `RoutePermissions` static registry: routes → required permissions.

## Returns

### getRequirements()

> **getRequirements**(`method`, `uri`): \{ `permissions`: readonly `string`[]; `requireAll`: `boolean`; \} \| `null`

The requirement for a route, or null when the route is public.

#### Parameters

##### method

`string`

##### uri

`string`

#### Returns

\{ `permissions`: readonly `string`[]; `requireAll`: `boolean`; \} \| `null`

### group()

> **group**(`permission`, `defs`): `void`

Register many routes under one permission (`RoutePermissions.group`).

#### Parameters

##### permission

`string`

##### defs

readonly `object`[]

#### Returns

`void`

### isPublic()

> **isPublic**(`method`, `uri`): `boolean`

#### Parameters

##### method

`string`

##### uri

`string`

#### Returns

`boolean`

### register()

> **register**(`method`, `pattern`, `permissions`, `requireAll?`): `void`

#### Parameters

##### method

`string`

##### pattern

`RegExp`

##### permissions

`string` \| readonly `string`[]

##### requireAll?

`boolean` = `false`

#### Returns

`void`
