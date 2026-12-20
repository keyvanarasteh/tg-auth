[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / LinkCodeStore

# Interface: LinkCodeStore

Defined in: [src/link-codes.ts:11](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L11)

## Methods

### delete()

> **delete**(`key`): `Promise`\<`boolean`\>

Defined in: [src/link-codes.ts:14](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L14)

#### Parameters

##### key

`string`

#### Returns

`Promise`\<`boolean`\>

***

### get()

> **get**(`key`): `Promise`\<`string` \| `null`\>

Defined in: [src/link-codes.ts:12](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L12)

#### Parameters

##### key

`string`

#### Returns

`Promise`\<`string` \| `null`\>

***

### put()

> **put**(`key`, `value`, `opts?`): `Promise`\<`void`\>

Defined in: [src/link-codes.ts:13](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L13)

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
