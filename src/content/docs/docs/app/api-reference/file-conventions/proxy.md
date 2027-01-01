---
title: "proxy.js"
slug: "docs/app/api-reference/file-conventions/proxy"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy"
sourceHash: "04fc0d48fc88c557400cb5586916ba57ade8e3338448a06004f5f000b722d45d"
---

> **注意：** `middleware` 文件约定已弃用，并更名为 `proxy`。详情参见[迁移到 Proxy](#migration-to-proxy)。

`proxy.js|ts` 文件用于编写 [Proxy](/zh-doc-nextjs/docs/app/getting-started/proxy/)，在请求完成之前运行服务器端代码。然后，可以根据传入的请求，通过重写、重定向、修改请求头或响应头，以及直接响应等方式修改响应。

Proxy 在路由渲染之前执行。它特别适用于实现自定义的服务器端逻辑，例如身份验证、日志记录或处理重定向。

> **了解一下：**
>
> Proxy 设计为与渲染代码分开调用，在经过优化的情况下可部署到 CDN，快速处理重定向和重写，因此不应试图依赖共享模块或全局变量。
>
> 有关不支持的指令和缓存行为，请参见 [Proxy 的限制](/zh-doc-nextjs/docs/app/getting-started/proxy/#limitations)。
>
> 要从 Proxy 向应用传递信息，可使用[请求头或响应头](#setting-headers)、[Cookie](#using-cookies)、[重写](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/#rewrite)、[重定向](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/#redirect) 或 URL。

在项目根目录，或者在适用时，在 `src` 内部创建 `proxy.ts`（或 `.js`）文件，使其位于与 `pages` 或 `app` 同级的位置。

如果自定义了 [`pageExtensions`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/pageExtensions/)，例如设为 `.page.ts` 或 `.page.js`，则应相应地将文件命名为 `proxy.page.ts` 或 `proxy.page.js`。

```tsx filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This function can be marked `async` if using `await` inside
export function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL('/home', request.url))
}

export const config = {
  matcher: '/about/:path*',
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

// This function can be marked `async` if using `await` inside
export function proxy(request) {
  return NextResponse.redirect(new URL('/home', request.url))
}

export const config = {
  matcher: '/about/:path*',
}
```

## 导出项 {#exports}

### Proxy 函数 {#proxy-function}

此文件必须导出一个函数，可以是默认导出，也可以是名为 `proxy` 的具名导出。请注意，不支持在同一个文件中定义多个 Proxy。

```js filename="proxy.js"
// Example of default export
export default function proxy(request) {
  // Proxy logic
}
```

### 配置对象（可选） {#config-object-optional}

可选择与 Proxy 函数一起导出配置对象。该对象包含 [matcher](#matcher)，用于指定 Proxy 适用的路径。

### Matcher {#matcher}

`matcher` 选项允许针对特定路径运行 Proxy。

没有 `matcher` 时，Proxy 会在**每个请求**上运行，包括静态文件（`_next/static`）、图像优化（`_next/image`）及 `public/` 文件夹内的资源。建议考虑使用[否定匹配模式](#negative-matching)排除这些路径，否则身份验证逻辑或重定向可能会意外阻止 CSS、JS 或图像加载。

可以通过以下几种方式指定路径：

- 单一路径：直接使用字符串定义路径，例如 `'/about'`。
- 多个路径：用数组列出多个路径，例如 `matcher: ['/about', '/contact']`，使 Proxy 同时适用于 `/about` 和 `/contact`。

```js filename="proxy.js"
export const config = {
  matcher: ['/about/:path*', '/dashboard/:path*'],
}
```

此外，`matcher` 选项支持使用正则表达式指定复杂路径。例如，可以使用正则表达式 matcher 排除某些路径：

```js filename="proxy.js"
export const config = {
  matcher: [
    // Exclude API routes, static files, image optimizations, and .png files
    '/((?!api|_next/static|_next/image|.*\\.png$).*)',
  ],
}
```

这可以精确控制包含或排除哪些路径。

`matcher` 选项接受对象数组，每个对象具有以下键：

- `source`：用于匹配请求路径的路径或模式。可以是直接匹配路径的字符串，也可以是用于更复杂匹配的模式。
- `locale`（可选）：布尔值，设为 `false` 时在路径匹配中忽略基于语言区域的路由。
- `has`（可选）：根据特定请求元素是否存在来指定条件，例如请求头、查询参数或 Cookie。
- `missing`（可选）：关注特定请求元素不存在的情况，例如缺少请求头或 Cookie。

```js filename="proxy.js"
export const config = {
  matcher: [
    {
      source: '/api/:path*',
      locale: false,
      has: [
        { type: 'header', key: 'Authorization', value: 'Bearer Token' },
        { type: 'query', key: 'userId', value: '123' },
      ],
      missing: [{ type: 'cookie', key: 'session', value: 'active' }],
    },
  ],
}
```

`source` 路径模式：

1. 必须以 `/` 开头。
2. 可以包含命名参数：`/about/:path` 匹配 `/about/a` 和 `/about/b`，但不匹配 `/about/a/c`。
3. 命名参数（以 `:` 开头）可带修饰符：`/about/:path*` 匹配 `/about/a/b/c`，因为 `*` 表示*零个或多个*，`?` 表示*零个或一个*，`+` 表示*一个或多个*。
4. 可以使用括号内的正则表达式：`/about/(.*)` 等同于 `/about/:path*`。
5. 锚定于路径开头：`/about` 匹配 `/about` 和 `/about/team`，但不匹配 `/blog/about`。

详情请参阅 [path-to-regexp](https://github.com/pillarjs/path-to-regexp#path-to-regexp-1) 文档。

> **了解一下：**
>
> - `matcher` 的值必须为常量，以便在构建时进行静态分析。变量等动态值会被忽略。
> - 为保持向后兼容，Next.js 始终将 `/public` 视为 `/public/index`。因此，`/public/:path` 形式的 matcher 可以匹配它。

## 参数 {#params}

Next.js 调用 Proxy 函数时按顺序传入两个参数：[`request`](#request) 和 [`event`](#event)。只声明你实际使用的参数即可。

### `request` {#request}

第一个参数为 `NextRequest` 实例，表示传入的 HTTP 请求。

```tsx filename="proxy.ts" switcher
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // Proxy logic goes here
}
```

```js filename="proxy.js" switcher
export function proxy(request) {
  // Proxy logic goes here
}
```

### `event` {#event}

第二个参数为 `NextFetchEvent` 实例。它暴露一个方法 `waitUntil(promise)`，使 Proxy 调用持续存续，直到 Promise 敲定，从而使日志记录或分析统计等后台工作能够在响应发出后完成。完整示例参见 [`waitUntil` 与 `NextFetchEvent`](#waituntil-and-nextfetchevent)。

```tsx filename="proxy.ts" switcher
import type { NextFetchEvent, NextRequest } from 'next/server'

export function proxy(request: NextRequest, event: NextFetchEvent) {
  event.waitUntil(
    fetch('https://example.com/log', {
      method: 'POST',
      body: JSON.stringify({ pathname: request.nextUrl.pathname }),
    })
  )
}
```

```js filename="proxy.js" switcher
export function proxy(request, event) {
  event.waitUntil(
    fetch('https://example.com/log', {
      method: 'POST',
      body: JSON.stringify({ pathname: request.nextUrl.pathname }),
    })
  )
}
```

### `NextProxy` 类型 {#nextproxy-type}

如果偏好简写方式，可以使用 `NextProxy` 类型。它会自动推断 `request`（`NextRequest`）和 `event`（`NextFetchEvent`）的参数类型：

```tsx filename="proxy.ts"
import type { NextProxy } from 'next/server'

export const proxy: NextProxy = (request, event) => {
  event.waitUntil(Promise.resolve())
  return Response.json({ pathname: request.nextUrl.pathname })
}
```

> **了解一下：**
>
> - `NextRequest` 是表示 Next.js Proxy 中传入 HTTP 请求的类型，而 [`NextResponse`](#nextresponse) 是用于操作并返回 HTTP 响应的类。

## NextResponse {#nextresponse}

`NextResponse` API 允许：

- 将传入的请求通过 `redirect` 重定向到其他 URL。
- 通过 `rewrite` 重写响应，显示给定的 URL。
- 为 API Routes、`getServerSideProps` 和 `rewrite` 目标设置请求头。
- 设置响应 Cookie。
- 设置响应头。

要从 Proxy 生成响应，可以：

1. 通过 `rewrite` 重写到一个生成响应的路由（[Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 或 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)）。
2. 直接返回 `NextResponse`。参见[生成响应](#producing-a-response)。

> **了解一下：** 对于重定向，也可以使用 `Response.redirect` 代替 `NextResponse.redirect`。

## 执行顺序 {#execution-order}

Proxy 将在项目中的**每条路由**上被调用。因此，使用 [matcher](#matcher) 精确定位或排除特定路由至关重要。以下是执行顺序：

1. `next.config.js` 中的 `headers`。
2. `next.config.js` 中的 `redirects`。
3. Proxy（`rewrites`、`redirects` 等）。
4. `next.config.js` 中的 `beforeFiles`（`rewrites`）。
5. 文件系统路由（`public/`、`_next/static/`、`pages/`、`app/` 等）。
6. `next.config.js` 中的 `afterFiles`（`rewrites`）。
7. 动态路由（`/blog/[slug]`）。
8. `next.config.js` 中的 `fallback`（`rewrites`）。

> **了解一下：** [Server Functions](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/) 在此链路中并非独立的路由。它们作为 POST 请求，由使用它们的路由处理，因此排除某条路径的 Proxy matcher 也会跳过该路径上的 Server Function 调用。
>
> 修改 matcher，或在重构时将 Server Function 移到不同路由，可能在未察觉的情况下移除 Proxy 覆盖范围。应始终在每个 Server Function 内部验证身份和权限，而不能仅依赖 Proxy。推荐模式参见[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/#authentication-and-authorization)。

## 运行时 {#runtime}

Proxy 默认使用 Node.js 运行时。[`runtime`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/) 配置选项在 Proxy 文件中不可用。在 Proxy 中设置 `runtime` 配置选项会抛出错误。

## 高级 Proxy 标志 {#advanced-proxy-flags}

Next.js `v13.1` 引入了两个用于 Proxy 的额外标志：[`skipProxyUrlNormalize`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/skipProxyUrlNormalize/)（原名 `skipMiddlewareUrlNormalize`）和 [`skipTrailingSlashRedirect`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/skipTrailingSlashRedirect/)，用于处理高级使用场景。

`skipTrailingSlashRedirect` 禁用 Next.js 用于添加或移除尾部斜杠的重定向。这允许在 Proxy 中执行自定义处理，为某些路径保留尾部斜杠，而其他路径不保留，使渐进式迁移更加容易。

```js filename="next.config.js"
module.exports = {
  skipTrailingSlashRedirect: true,
}
```

```js filename="proxy.js"
const legacyPrefixes = ['/docs', '/blog']

export default async function proxy(req) {
  const { pathname } = req.nextUrl

  if (legacyPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next()
  }

  // apply trailing slash handling
  if (
    !pathname.endsWith('/') &&
    !pathname.match(/((?!\.well-known(?:\/.*)?)(?:[^/]+\/)*[^/]+\.\w+)/)
  ) {
    return NextResponse.redirect(
      new URL(`${req.nextUrl.pathname}/`, req.nextUrl)
    )
  }
}
```

`skipProxyUrlNormalize` 允许禁用 Next.js 中的 URL 规范化，使直接访问与客户端导航的处理方式相同。在某些高级场景中，该选项通过使用原始 URL 提供完全的控制能力。

```js filename="next.config.js"
module.exports = {
  skipProxyUrlNormalize: true,
}
```

```js filename="proxy.js"
export default async function proxy(req) {
  const { pathname } = req.nextUrl

  // GET /_next/data/build-id/hello.json

  console.log(pathname)
  // with the flag this now /_next/data/build-id/hello.json
  // without the flag this would be normalized to /hello
}
```

## 示例 {#examples}

### 条件语句 {#conditional-statements}

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/about')) {
    return NextResponse.rewrite(new URL('/about-2', request.url))
  }

  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.rewrite(new URL('/dashboard/user', request.url))
  }
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  if (request.nextUrl.pathname.startsWith('/about')) {
    return NextResponse.rewrite(new URL('/about-2', request.url))
  }

  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.rewrite(new URL('/dashboard/user', request.url))
  }
}
```

### 使用 Cookie {#using-cookies}

Cookie 是普通的 HTTP 头。在 `Request` 上，它们存储在 `Cookie` 请求头中。在 `Response` 上，它们位于 `Set-Cookie` 响应头中。Next.js 通过 `NextRequest` 和 `NextResponse` 上的 `cookies` 扩展，提供了访问及操作 Cookie 的便捷方式。

1. 对于传入的请求，`cookies` 提供以下方法：`get`、`getAll`、`set` 和 `delete` Cookie。可以使用 `has` 检查 Cookie 是否存在，也可以用 `clear` 删除所有 Cookie。
2. 对于传出的响应，`cookies` 提供以下方法：`get`、`getAll`、`set` 和 `delete`。

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // Assume a "Cookie:nextjs=fast" header to be present on the incoming request
  // Getting cookies from the request using the `RequestCookies` API
  let cookie = request.cookies.get('nextjs')
  console.log(cookie) // => { name: 'nextjs', value: 'fast', Path: '/' }
  const allCookies = request.cookies.getAll()
  console.log(allCookies) // => [{ name: 'nextjs', value: 'fast' }]

  request.cookies.has('nextjs') // => true
  request.cookies.delete('nextjs')
  request.cookies.has('nextjs') // => false

  // Setting cookies on the response using the `ResponseCookies` API
  const response = NextResponse.next()
  response.cookies.set('vercel', 'fast')
  response.cookies.set({
    name: 'vercel',
    value: 'fast',
    path: '/',
  })
  cookie = response.cookies.get('vercel')
  console.log(cookie) // => { name: 'vercel', value: 'fast', Path: '/' }
  // The outgoing response will have a `Set-Cookie:vercel=fast;path=/` header.

  return response
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  // Assume a "Cookie:nextjs=fast" header to be present on the incoming request
  // Getting cookies from the request using the `RequestCookies` API
  let cookie = request.cookies.get('nextjs')
  console.log(cookie) // => { name: 'nextjs', value: 'fast', Path: '/' }
  const allCookies = request.cookies.getAll()
  console.log(allCookies) // => [{ name: 'nextjs', value: 'fast' }]

  request.cookies.has('nextjs') // => true
  request.cookies.delete('nextjs')
  request.cookies.has('nextjs') // => false

  // Setting cookies on the response using the `ResponseCookies` API
  const response = NextResponse.next()
  response.cookies.set('vercel', 'fast')
  response.cookies.set({
    name: 'vercel',
    value: 'fast',
    path: '/',
  })
  cookie = response.cookies.get('vercel')
  console.log(cookie) // => { name: 'vercel', value: 'fast', Path: '/' }
  // The outgoing response will have a `Set-Cookie:vercel=fast;path=/` header.

  return response
}
```

### 设置 HTTP 头 {#setting-headers}

可以通过 `NextResponse` API 设置请求头和响应头（从 Next.js v13.0.0 开始支持设置*请求*头）。

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // Clone the request headers and set a new header `x-hello-from-proxy1`
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-hello-from-proxy1', 'hello')

  // You can also set request headers in NextResponse.next
  const response = NextResponse.next({
    request: {
      // New request headers
      headers: requestHeaders,
    },
  })

  // Set a new response header `x-hello-from-proxy2`
  response.headers.set('x-hello-from-proxy2', 'hello')
  return response
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  // Clone the request headers and set a new header `x-hello-from-proxy1`
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-hello-from-proxy1', 'hello')

  // You can also set request headers in NextResponse.next
  const response = NextResponse.next({
    request: {
      // New request headers
      headers: requestHeaders,
    },
  })

  // Set a new response header `x-hello-from-proxy2`
  response.headers.set('x-hello-from-proxy2', 'hello')
  return response
}
```

请注意，以上代码片段使用的是：

- `NextResponse.next({ request: { headers: requestHeaders } })`，使上游能够访问 `requestHeaders`。
- 而**不是** `NextResponse.next({ headers: requestHeaders })`，后者会使客户端能够访问 `requestHeaders`。

进一步了解 [Proxy 中的 NextResponse HTTP 头](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/#next)。

> **了解一下：** 避免设置过大的 HTTP 头，否则根据后端 Web 服务器的配置，可能触发 [431 Request Header Fields Too Large](https://developer.mozilla.org/docs/Web/HTTP/Status/431) 错误。

#### RSC 请求与重写 {#rsc-requests-and-rewrites}

在处理 RSC 请求期间，Next.js 会从 Proxy 中的 `request` 实例移除内部 Flight HTTP 头。例如，`rsc`、`next-router-state-tree` 和 `next-router-prefetch` 等头不会通过 `request.headers` 暴露。这是为了防止意外对 RSC 请求和 HTML 请求采用不同的处理逻辑，因为两者需要保持一致。

使用 `NextResponse.rewrite()` 时，Next.js 会自动向上游传递所需的 RSC 重写 HTTP 头。

如果使用 `fetch()` 而非 `NextResponse.rewrite()` 实现自定义重写逻辑，除非手动转发这些头，否则可能出现 RSC HTTP 头缺失的情况。

对于自定义 `fetch` 重写配置，也可以在 `next.config.js` 中启用 [`skipProxyUrlNormalize`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/skipProxyUrlNormalize/)，使重写逻辑能够从所提供的请求对象接收所需的 URL 形式及 RSC HTTP 头：

```js filename="next.config.js"
module.exports = {
  skipProxyUrlNormalize: true,
}
```

### CORS {#cors}

可以在 Proxy 中设置 CORS HTTP 头以允许跨域请求，包括[简单请求](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#simple_requests)及[预检请求](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#preflighted_requests)。

```tsx filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const allowedOrigins = ['https://acme.com', 'https://my-app.org']

const corsOptions = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export function proxy(request: NextRequest) {
  // Check the origin from the request
  const origin = request.headers.get('origin') ?? ''
  const isAllowedOrigin = allowedOrigins.includes(origin)

  // Handle preflighted requests
  const isPreflight = request.method === 'OPTIONS'

  if (isPreflight) {
    const preflightHeaders = {
      ...(isAllowedOrigin && { 'Access-Control-Allow-Origin': origin }),
      ...corsOptions,
    }
    return NextResponse.json({}, { headers: preflightHeaders })
  }

  // Handle simple requests
  const response = NextResponse.next()

  if (isAllowedOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin)
  }

  Object.entries(corsOptions).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

export const config = {
  matcher: '/api/:path*',
}
```

```jsx filename="proxy.js" switcher
import { NextResponse } from 'next/server'

const allowedOrigins = ['https://acme.com', 'https://my-app.org']

const corsOptions = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export function proxy(request) {
  // Check the origin from the request
  const origin = request.headers.get('origin') ?? ''
  const isAllowedOrigin = allowedOrigins.includes(origin)

  // Handle preflighted requests
  const isPreflight = request.method === 'OPTIONS'

  if (isPreflight) {
    const preflightHeaders = {
      ...(isAllowedOrigin && { 'Access-Control-Allow-Origin': origin }),
      ...corsOptions,
    }
    return NextResponse.json({}, { headers: preflightHeaders })
  }

  // Handle simple requests
  const response = NextResponse.next()

  if (isAllowedOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin)
  }

  Object.entries(corsOptions).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

export const config = {
  matcher: '/api/:path*',
}
```

> **了解一下：** 可在 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#cors) 中为单条路由配置 CORS HTTP 头。

### 生成响应 {#producing-a-response}

可以通过返回 `Response` 或 `NextResponse` 实例直接从 Proxy 响应。（从 [Next.js v13.1.0](https://nextjs.org/blog/next-13-1#nextjs-advanced-middleware) 开始可用。）

```ts filename="proxy.ts" switcher
import type { NextRequest } from 'next/server'
import { isAuthenticated } from '@lib/auth'

// Limit the proxy to paths starting with `/api/`
export const config = {
  matcher: '/api/:function*',
}

export function proxy(request: NextRequest) {
  // Call our authentication function to check the request
  if (!isAuthenticated(request)) {
    // Respond with JSON indicating an error message
    return Response.json(
      { success: false, message: 'authentication failed' },
      { status: 401 }
    )
  }
}
```

```js filename="proxy.js" switcher
import { isAuthenticated } from '@lib/auth'

// Limit the proxy to paths starting with `/api/`
export const config = {
  matcher: '/api/:function*',
}

export function proxy(request) {
  // Call our authentication function to check the request
  if (!isAuthenticated(request)) {
    // Respond with JSON indicating an error message
    return Response.json(
      { success: false, message: 'authentication failed' },
      { status: 401 }
    )
  }
}
```

### 否定匹配 {#negative-matching}

`matcher` 配置允许完整的正则表达式语法，因此支持否定前瞻、字符匹配等匹配方式。下面展示如何通过否定前瞻匹配除特定路径之外的所有路径：

```js filename="proxy.js"
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
```

还可使用 `missing` 或 `has` 数组，或者两者的组合，针对特定请求绕过 Proxy：

```js filename="proxy.js"
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    {
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },

    {
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
      has: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },

    {
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
      has: [{ type: 'header', key: 'x-present' }],
      missing: [{ type: 'header', key: 'x-missing', value: 'prefetch' }],
    },
  ],
}
```

> **了解一下：**
>
> 即使在否定 matcher 模式中排除了 `_next/data`，Proxy 仍会在 `_next/data` 路由上调用。这是刻意设计的行为，旨在防止意外的安全问题，例如保护了页面却忘记保护对应的数据路由。

```js filename="proxy.js"
export const config = {
  matcher:
    '/((?!api|_next/data|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
}

// Proxy will still run for /_next/data/* routes despite being excluded
```

### `waitUntil` 与 `NextFetchEvent` {#waituntil-and-nextfetchevent}

`NextFetchEvent` 对象扩展了原生 [`FetchEvent`](https://developer.mozilla.org/docs/Web/API/FetchEvent) 对象，并包含 [`waitUntil()`](https://developer.mozilla.org/docs/Web/API/ExtendableEvent/waitUntil) 方法。

`waitUntil()` 方法接受一个 Promise 作为参数，延长 Proxy 的生命周期，直到该 Promise 敲定。这对于执行后台工作非常有用。

```ts filename="proxy.ts"
import { NextResponse } from 'next/server'
import type { NextFetchEvent, NextRequest } from 'next/server'

export function proxy(req: NextRequest, event: NextFetchEvent) {
  event.waitUntil(
    fetch('https://my-analytics-platform.com', {
      method: 'POST',
      body: JSON.stringify({ pathname: req.nextUrl.pathname }),
    })
  )

  return NextResponse.next()
}
```

> **了解一下：** `waitUntil` 以尽力而为的方式执行。工作不会重试，并且会在 Proxy 达到时间限制或服务器停止时终止。对于必须完成的工作，请参见[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)。

### 单元测试（实验性） {#unit-testing-experimental}

从 Next.js 15.1 开始，`next/experimental/testing/server` 包包含帮助对 Proxy 文件进行单元测试的工具。对 Proxy 进行单元测试，有助于在代码进入生产环境前确保它只在所需路径上运行，并且自定义路由逻辑按预期工作。

可以使用 `unstable_doesMiddlewareMatch` 函数断言 Proxy 是否会针对给定的 URL、HTTP 头和 Cookie 运行。

```js
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'

expect(
  unstable_doesMiddlewareMatch({
    config,
    nextConfig,
    url: '/test',
  })
).toEqual(false)
```

也可以测试整个 Proxy 函数。

```js
import { isRewrite, getRewrittenUrl } from 'next/experimental/testing/server'

const request = new NextRequest('https://nextjs.org/docs')
const response = await proxy(request)
expect(isRewrite(response)).toEqual(true)
expect(getRewrittenUrl(response)).toEqual('https://other-domain.com/docs')
// getRedirectUrl could also be used if the response were a redirect
```

## 平台支持 {#platform-support}

| 部署选项 | 是否支持 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自行托管 Next.js 时如何[配置 Proxy](/zh-doc-nextjs/docs/app/guides/self-hosting/#proxy)。

## 迁移到 Proxy {#migration-to-proxy}

### 为什么要做出更改 {#why-the-change}

`middleware` 更名的原因是，“middleware”这个术语容易与 Express.js 的中间件混淆，导致对其用途的误解。此外，Middleware 功能十分强大，可能会鼓励开发者使用它；然而，建议仅在别无选择时才使用此功能。

Next.js 正在努力提供更优秀、更易于使用的 API，让开发者不借助 Middleware 就能实现目标。这就是 `middleware` 更名的原因。

### 为什么叫 “Proxy” {#why-proxy}

Proxy 这个名称明确了 Middleware 能够实现的功能。“proxy”这一术语意味着应用前方的网络边界，与该功能的实际行为相符。它可以在应用主运行时之外运行，并在请求到达应用前处理请求。这些特性与“proxy”这一术语更契合，也让功能用途更加清晰。

### 如何迁移 {#how-to-migrate}

我们建议用户除非没有其他选择，否则避免依赖 Middleware。我们的目标是提供更易于使用的 API，使用户不借助 Middleware 就能实现目标。

“middleware”这一术语经常让用户与 Express.js 的中间件混淆，可能导致误用。为明确我们的发展方向，我们将文件约定更名为“proxy”。这突出表明我们正在逐步摆脱 Middleware，将其过多的功能分解开来，并让 Proxy 的用途更加清晰。

Next.js 提供了从 `middleware.ts` 迁移到 `proxy.ts` 的 codemod。可以运行以下命令执行迁移：

```bash
npx @next/codemod@canary middleware-to-proxy .
```

该 codemod 会将文件和函数名由 `middleware` 重命名为 `proxy`。

```diff
// middleware.ts -> proxy.ts

- export function middleware() {
+ export function proxy() {
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | Middleware 已弃用并更名为 Proxy。Proxy 默认使用 Node.js 运行时。 |
| `v15.5.0` | Middleware 可以使用 Node.js 运行时（稳定）。 |
| `v15.2.0` | Middleware 可以使用 Node.js 运行时（实验性）。 |
| `v13.1.0` | 新增高级 Middleware 标志。 |
| `v13.0.0` | Middleware 可以修改请求头、响应头和发送响应。 |
| `v12.2.0` | Middleware 已稳定，请参见[升级指南](https://nextjs.org/docs/messages/middleware-upgrade-guide)。 |
| `v12.0.9` | Edge Runtime 强制使用绝对 URL（[PR](https://github.com/vercel/next.js/pull/33410)）。 |
| `v12.0.0` | 新增 Middleware（Beta）。 |

## 进一步了解 Proxy {#learn-more-about-proxy}

- [NextRequest](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/)：NextRequest 的 API 参考。
- [NextResponse](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/)：NextResponse 的 API 参考。
