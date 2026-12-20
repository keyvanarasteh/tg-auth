[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / buildRoleMap

# Function: buildRoleMap()

> **buildRoleMap**(`rules`): `Map`\<`number`, `string`\>

Defined in: [src/roles.ts:30](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L30)

Builds id → role from ordered rules; first rule mentioning an id wins
(so admin lists should come before other roles).

## Parameters

### rules

[`RoleRule`](../interfaces/RoleRule.md)[]

## Returns

`Map`\<`number`, `string`\>
