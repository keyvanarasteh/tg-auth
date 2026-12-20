[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / extractInitDataFromRequest

# Function: extractInitDataFromRequest()

> **extractInitDataFromRequest**(`request`): `string` \| `null`

Defined in: [src/init-data.ts:117](https://github.com/keyvanarasteh/tg-auth/blob/master/src/init-data.ts#L117)

Extracts initData from a request: the `X-Telegram-Init-Data` header first,
then the `Authorization: tma <initData>` scheme Telegram also sends.

## Parameters

### request

`Request`

## Returns

`string` \| `null`
