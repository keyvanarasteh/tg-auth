[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / CheckResult

# Interface: CheckResult

Defined in: [src/permissions.ts:134](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L134)

## Properties

### ok

> **ok**: `boolean`

Defined in: [src/permissions.ts:136](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L136)

granted or not

***

### scope

> **scope**: `"global"` \| `"context"` \| `null`

Defined in: [src/permissions.ts:140](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L140)

the winning row's specificity

***

### via

> **via**: `"role"` \| `"super-admin"` \| `"direct"` \| `"none"`

Defined in: [src/permissions.ts:138](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L138)

how the decision was reached — mirrors the PHP resolution ladder
