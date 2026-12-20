[**@tgstack/tg-auth**](../README.md)

***

[@tgstack/tg-auth](../README.md) / RoutePermissionRule

# Interface: RoutePermissionRule

Defined in: [src/permissions.ts:285](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L285)

## Properties

### method

> **method**: `string`

Defined in: [src/permissions.ts:286](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L286)

***

### pattern

> **pattern**: `RegExp`

Defined in: [src/permissions.ts:288](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L288)

full-match regex source, like the PHP `#^pattern$#`

***

### permissions

> **permissions**: readonly `string`[]

Defined in: [src/permissions.ts:289](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L289)

***

### requireAll

> **requireAll**: `boolean`

Defined in: [src/permissions.ts:291](https://github.com/keyvanarasteh/tg-auth/blob/master/src/permissions.ts#L291)

true = ALL of the permissions; false (default) = ANY
