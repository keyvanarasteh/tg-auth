[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / oncePerWindow

# Function: oncePerWindow()

> **oncePerWindow**(`store`, `key`, `cooldownSeconds`, `opts?`): `Promise`\<`boolean`\>

Defined in: [src/alert-cooldown.ts:25](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L25)

Takes the cooldown slot. True = you may alert now (and the slot is yours for `cooldownSeconds`);
false = an alert for this key went out inside the window, stay quiet.

KV has no compare-and-swap, so two isolates arriving in the same instant can both win —
the same documented trade-off as the bot-core KV limiter: fine for alerts, not for locks.

## Parameters

### store

[`CooldownStore`](../interfaces/CooldownStore.md)

### key

`string`

### cooldownSeconds

`number`

### opts?

[`CooldownOptions`](../interfaces/CooldownOptions.md) = `{}`

## Returns

`Promise`\<`boolean`\>
