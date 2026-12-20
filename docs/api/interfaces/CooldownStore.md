[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / CooldownStore

# Interface: CooldownStore

Defined in: [src/alert-cooldown.ts:9](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L9)

Alert cooldown gate — the port of core-api `config.php` `alertOncePerWindow` to a
KeyValueStore shape. The PHP original gates with a lock file: a burst of parallel
workers each wants to fire the same alert ("DB Connection Failed"), and only the
first within the cooldown window may send. Here the stamp is a KV entry; whoever
sets it first sends, the rest of the burst stays quiet. Store errors let the alert
through — better noisy than silent (the PHP `can't gate → alert` branch).

## Methods

### get()

> **get**(`key`): `Promise`\<`string` \| `null`\>

Defined in: [src/alert-cooldown.ts:10](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L10)

#### Parameters

##### key

`string`

#### Returns

`Promise`\<`string` \| `null`\>

***

### put()

> **put**(`key`, `value`, `opts?`): `Promise`\<`void`\>

Defined in: [src/alert-cooldown.ts:11](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L11)

#### Parameters

##### key

`string`

##### value

`string`

##### opts?

###### ttlSeconds?

`number`

#### Returns

`Promise`\<`void`\>
