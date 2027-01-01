---
title: "NextResponse"
slug: "docs/pages/api-reference/functions/next-response"
original: "https://nextjs.org/docs/pages/api-reference/functions/next-response"
sourceHash: "2680a200f586369647df242c17a8226b76f1e1cd3abcf25054c3c9f235e080d1"
---

NextResponse 对 [Web Response API](https://developer.mozilla.org/docs/Web/API/Response) 进行了扩展，提供额外的便捷方法。

## `cookies` {#cookies}

读取或修改响应的 [`Set-Cookie`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Set-Cookie) 标头。

### `set(name, value)` {#setname-value}

根据给定名称，在响应上设置指定值的 Cookie。

```ts
// Given incoming request /home
let response = NextResponse.next()
// Set a cookie to hide the banner
response.cookies.set('show-banner', 'false')
// Response will have a `Set-Cookie:show-banner=false;path=/home` header
return response
```

### `get(name)` {#getname}

根据给定的 Cookie 名称返回其值。如果未找到该 Cookie，则返回 `undefined`。如果找到多个 Cookie，则返回第一个。

```ts
// Given incoming request /home
let response = NextResponse.next()
// { name: 'show-banner', value: 'false', Path: '/home' }
response.cookies.get('show-banner')
```

### `getAll()` {#getall}

根据给定的 Cookie 名称返回其所有值。如果未提供名称，则返回响应上的所有 Cookie。

```ts
// Given incoming request /home
let response = NextResponse.next()
// [
//   { name: 'experiments', value: 'new-pricing-page', Path: '/home' },
//   { name: 'experiments', value: 'winter-launch', Path: '/home' },
// ]
response.cookies.getAll('experiments')
// Alternatively, get all cookies for the response
response.cookies.getAll()
```

### `has(name)` {#hasname}

根据给定的 Cookie 名称，如果该 Cookie 存在于响应中，则返回 `true`。

```ts
// Given incoming request /home
let response = NextResponse.next()
// Returns true if cookie exists, false if it does not
response.cookies.has('experiments')
```

### `delete(name)` {#deletename}

根据给定的 Cookie 名称，将该 Cookie 从响应中删除。

```ts
// Given incoming request /home
let response = NextResponse.next()
// Returns true for deleted, false if nothing is deleted
response.cookies.delete('experiments')
```

## `json()` {#json}

生成包含给定 JSON 响应体的响应。

```ts filename="app/api/route.ts" switcher
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
}
```

```js filename="app/api/route.js" switcher
import { NextResponse } from 'next/server'

export async function GET(request) {
  return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
}
```

## `redirect()` {#redirect}

生成重定向至某个 [URL](https://developer.mozilla.org/docs/Web/API/URL) 的响应。

```ts
import { NextResponse } from 'next/server'

return NextResponse.redirect(new URL('/new', request.url))
```

在 `NextResponse.redirect()` 方法中使用 [URL](https://developer.mozilla.org/docs/Web/API/URL) 之前，可以先创建并修改它。例如，可以使用 `request.nextUrl` 属性获取当前 URL，然后修改它以重定向到另一个 URL。

```ts
import { NextResponse } from 'next/server'

// Given an incoming request...
const loginUrl = new URL('/login', request.url)
// Add ?from=/incoming-url to the /login URL
loginUrl.searchParams.set('from', request.nextUrl.pathname)
// And redirect to the new URL
return NextResponse.redirect(loginUrl)
```

## `rewrite()` {#rewrite}

生成将给定 [URL](https://developer.mozilla.org/docs/Web/API/URL) 重写（代理）到目标、同时保留原始 URL 的响应。

```ts
import { NextResponse } from 'next/server'

// Incoming request: /about, browser shows /about
// Rewritten request: /proxy, browser shows /about
return NextResponse.rewrite(new URL('/proxy', request.url))
```

## `next()` {#next}

`next()` 方法适用于 Proxy，可让你提前返回并继续路由处理。

```ts
import { NextResponse } from 'next/server'

return NextResponse.next()
```

在生成响应时，也可使用 `NextResponse.next({ request: { headers } })` 向上游转发 `headers`：

```ts
import { NextResponse } from 'next/server'

// Given an incoming request...
const newHeaders = new Headers(request.headers)
// Add a new header
newHeaders.set('x-version', '123')
// Forward the modified request headers upstream
return NextResponse.next({
  request: {
    // New request headers
    headers: newHeaders,
  },
})
```

这会将 `newHeaders` 向上游转发到目标页面、路由或 Server Action，而不会向客户端暴露这些标头。这种方式虽然适用于向上游传递数据，但应谨慎使用，因为包含这些数据的标头可能会被转发到外部服务。

相比之下，`NextResponse.next({ headers })` 是从 Proxy 向客户端发送标头的简写形式。这**不是**好的实践，应当避免。其中一个原因是设置 `Content-Type` 等响应标头可能覆盖框架的预期值（例如 Server Actions 使用的 `Content-Type`），导致提交失败或流式响应中断。

```ts
import { type NextRequest, NextResponse } from 'next/server'

async function proxy(request: NextRequest) {
  const headers = await injectAuth(request.headers)
  // DO NOT forward headers like this
  return NextResponse.next({ headers })
}
```

一般而言，应避免复制所有传入请求标头，因为这可能向客户端或上游服务泄露敏感数据。

优先采取防御性方式，使用允许列表创建传入请求标头的子集。例如，可以丢弃自定义的 `x-*` 标头，仅转发已知安全的标头：

```ts
import { type NextRequest, NextResponse } from 'next/server'

function proxy(request: NextRequest) {
  const incoming = new Headers(request.headers)
  const forwarded = new Headers()

  for (const [name, value] of incoming) {
    const headerName = name.toLowerCase()
    // Keep only known-safe headers, discard custom x-* and other sensitive ones
    if (
      !headerName.startsWith('x-') &&
      headerName !== 'authorization' &&
      headerName !== 'cookie'
    ) {
      // Preserve original header name casing
      forwarded.set(name, value)
    }
  }

  return NextResponse.next({
    request: {
      headers: forwarded,
    },
  })
}
```
