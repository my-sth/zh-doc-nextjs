---
title: "NextRequest"
slug: "docs/app/api-reference/functions/next-request"
original: "https://nextjs.org/docs/app/api-reference/functions/next-request"
sourceHash: "b3a55d92cc95ed5ac3b742631ffdd71a61b9f7afa7ef41aeb2ed916bc281a18a"
---

NextRequest 对 [Web Request API](https://developer.mozilla.org/docs/Web/API/Request) 进行了扩展，提供额外的便捷方法。

## `cookies` {#cookies}

读取或修改请求的 [`Set-Cookie`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Set-Cookie) 标头。

### `set(name, value)` {#setname-value}

根据给定名称，在请求上设置指定值的 Cookie。

```ts
// Given incoming request /home
// Set a cookie to hide the banner
// request will have a `Set-Cookie:show-banner=false;path=/home` header
request.cookies.set('show-banner', 'false')
```

### `get(name)` {#getname}

根据给定的 Cookie 名称返回其值。如果未找到该 Cookie，则返回 `undefined`。如果找到多个 Cookie，则返回第一个。

```ts
// Given incoming request /home
// { name: 'show-banner', value: 'false', Path: '/home' }
request.cookies.get('show-banner')
```

### `getAll()` {#getall}

根据给定的 Cookie 名称返回其所有值。如果未提供名称，则返回请求上的所有 Cookie。

```ts
// Given incoming request /home
// [
//   { name: 'experiments', value: 'new-pricing-page', Path: '/home' },
//   { name: 'experiments', value: 'winter-launch', Path: '/home' },
// ]
request.cookies.getAll('experiments')
// Alternatively, get all cookies for the request
request.cookies.getAll()
```

### `delete(name)` {#deletename}

根据给定的 Cookie 名称，将该 Cookie 从请求中删除。

```ts
// Returns true for deleted, false is nothing is deleted
request.cookies.delete('experiments')
```

### `has(name)` {#hasname}

根据给定的 Cookie 名称，如果该 Cookie 存在于请求中，则返回 `true`。

```ts
// Returns true if cookie exists, false if it does not
request.cookies.has('experiments')
```

### `clear()` {#clear}

移除请求中的所有 Cookie。

```ts
request.cookies.clear()
```

## `nextUrl` {#nexturl}

扩展原生 [`URL`](https://developer.mozilla.org/docs/Web/API/URL) API，提供额外的便捷方法，包括 Next.js 专属属性。

```ts
// Given a request to /home, pathname is /home
request.nextUrl.pathname
// Given a request to /home?name=lee, searchParams is { 'name': 'lee' }
request.nextUrl.searchParams
```

支持以下选项：

| 属性 | 类型 | 描述 |
| --- | --- | --- |
| `basePath` | `string` | URL 的[基础路径](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)。 |
| `buildId` | `string` \| `undefined` | Next.js 应用的构建标识符，可以[自定义](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/generateBuildId/)。 |
| `pathname` | `string` | URL 的路径名。 |
| `searchParams` | `Object` | URL 的查询参数。 |

> **说明：** Pages Router 中的国际化属性不可用于 App Router。了解更多[在 App Router 中实现国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0` | 移除 `ip` 和 `geo`。 |
