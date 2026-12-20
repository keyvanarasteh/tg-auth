[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / unassignedRoleMessage

# Function: unassignedRoleMessage()

> **unassignedRoleMessage**(`user`, `via`): `string`

Defined in: [src/roles.ts:143](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L143)

Message for a validly signed Telegram identity with no assigned role.
The id is authentic (signature-checked), so the caller can show it and the
admin needs it to grant access. Logging is the caller's job — packages
don't console.

## Parameters

### user

#### first_name?

`string`

#### id

`number`

#### username?

`unknown`

### via

`"mini-app"` \| `"login-widget"`

## Returns

`string`
