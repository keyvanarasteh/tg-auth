[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / MemoryCooldownStore

# Class: MemoryCooldownStore

Defined in: [src/alert-cooldown.ts:39](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L39)

In-memory gate for tests and single-isolate dev.

## Implements

- [`CooldownStore`](../interfaces/CooldownStore.md)

## Constructors

### Constructor

> **new MemoryCooldownStore**(): `MemoryCooldownStore`

#### Returns

`MemoryCooldownStore`

## Properties

### data

> `readonly` **data**: `Map`\<`string`, `string`\>

Defined in: [src/alert-cooldown.ts:40](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L40)

## Methods

### get()

> **get**(`key`): `Promise`\<`string` \| `null`\>

Defined in: [src/alert-cooldown.ts:41](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L41)

#### Parameters

##### key

`string`

#### Returns

`Promise`\<`string` \| `null`\>

#### Implementation of

[`CooldownStore`](../interfaces/CooldownStore.md).[`get`](../interfaces/CooldownStore.md#get)

***

### put()

> **put**(`key`, `value`): `Promise`\<`void`\>

Defined in: [src/alert-cooldown.ts:44](https://github.com/keyvanarasteh/tg-auth/blob/master/src/alert-cooldown.ts#L44)

#### Parameters

##### key

`string`

##### value

`string`

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`CooldownStore`](../interfaces/CooldownStore.md).[`put`](../interfaces/CooldownStore.md#put)
