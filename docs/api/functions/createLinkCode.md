[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / createLinkCode

# Function: createLinkCode()

> **createLinkCode**(`store`, `opts`): `Promise`\<`string`\>

Defined in: [src/link-codes.ts:32](https://github.com/keyvanarasteh/tg-auth/blob/master/src/link-codes.ts#L32)

Mints a single-use code bound to the Telegram user id. Returns the raw code
(shown once to the app; only its SHA-256 is stored).

## Parameters

### store

[`LinkCodeStore`](../interfaces/LinkCodeStore.md)

### opts

[`CreateLinkCodeOptions`](../interfaces/CreateLinkCodeOptions.md)

## Returns

`Promise`\<`string`\>
