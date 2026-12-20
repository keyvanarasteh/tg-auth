[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / Role

# Type Alias: Role

> **Role** = `string`

Defined in: [src/roles.ts:10](https://github.com/keyvanarasteh/tg-auth/blob/master/src/roles.ts#L10)

Roles for Telegram identities.

Combines the yashar pro-panel pattern (ordered env → role rules, first
match wins) with the TG-MiniApp RBAC concept (hierarchy levels, context
scoping, expiry on assignments). Pure data + functions — storage stays
app-side (feed `roleForTelegramId` a Map from anywhere).
