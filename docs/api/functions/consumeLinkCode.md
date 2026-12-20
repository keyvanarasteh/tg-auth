[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / consumeLinkCode

# Function: consumeLinkCode()

> **consumeLinkCode**(`store`, `code`): `Promise`\<`number` \| `null`\>

Defined in: [src/link-codes.ts:50](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L50)

Redeems a code for the bound Telegram user id. Single-use: the stored entry
is deleted before the id is returned, so a retry (even after a crash mid-
handler) cannot redeem twice. Null on unknown/expired codes.

## Parameters

### store

[`LinkCodeStore`](../interfaces/LinkCodeStore.md)

### code

`string`

## Returns

`Promise`\<`number` \| `null`\>
