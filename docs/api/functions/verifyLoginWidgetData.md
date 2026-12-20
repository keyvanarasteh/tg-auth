[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / verifyLoginWidgetData

# Function: verifyLoginWidgetData()

> **verifyLoginWidgetData**(`data`, `botToken`, `options?`): `Promise`\<`boolean`\>

Defined in: [src/login-widget.ts:37](https://github.com/keyvanarasteh/tg-auth/blob/master/src/login-widget.ts#L37)

Verifies a Login Widget payload (the flat object the widget injects /
your callback receives). Returns false on any mismatch; throws nothing.

## Parameters

### data

`Record`\<`string`, `unknown`\>

### botToken

`string`

### options?

[`VerifyLoginWidgetOptions`](../interfaces/VerifyLoginWidgetOptions.md) = `{}`

## Returns

`Promise`\<`boolean`\>
