---
title: "路由处理函数"
slug: "docs/app/getting-started/route-handlers"
original: "https://nextjs.org/docs/app/getting-started/route-handlers"
sourceHash: "a2a559ef6c2d72c48d6a3e5369d94d8e4b865d984177d72d4b566654d8a46a12"
---

## 路由处理函数 {#route-handlers}

路由处理函数（Route Handlers）允许使用 Web [Request](https://developer.mozilla.org/docs/Web/API/Request) 和 [Response](https://developer.mozilla.org/docs/Web/API/Response) API，为指定路由创建自定义请求处理程序。

:::info[原文图例]
Route.js 特殊文件。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/route-handlers#route-handlers)。
:::

> **补充说明**：路由处理函数只能在 `app` 目录中使用。它相当于 `pages` 目录中的 [API Routes](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)，因此**不需要**同时使用 API Routes 和路由处理函数。

### 文件约定 {#convention}

在 `app` 目录内的 [`route.js|ts` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中定义路由处理函数：

```ts filename="app/api/route.ts" switcher
export async function GET(request: Request) {}
```

```js filename="app/api/route.js" switcher
export async function GET(request) {}
```

与 `page.js` 和 `layout.js` 类似，路由处理函数可以嵌套在 `app` 目录中的任意位置。不过，`route.js` **不能**与 `page.js` 位于同一个路由段层级。

### 支持的 HTTP 方法 {#supported-http-methods}

支持以下 [HTTP 方法](https://developer.mozilla.org/docs/Web/HTTP/Methods)：`GET`、`POST`、`PUT`、`PATCH`、`DELETE`、`HEAD` 和 `OPTIONS`。如果调用了不支持的方法，Next.js 会返回 `405 Method Not Allowed` 响应。

### 扩展的 NextRequest 和 NextResponse API {#extended-nextrequest-and-nextresponse-apis}

除了支持原生 [Request](https://developer.mozilla.org/docs/Web/API/Request) 和 [Response](https://developer.mozilla.org/docs/Web/API/Response) API 以外，Next.js 还通过 [`NextRequest`](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/) 和 [`NextResponse`](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/) 对其进行扩展，为高级使用场景提供便捷的辅助功能。

### 缓存 {#caching}

路由处理函数默认不缓存。不过，可以选择为 `GET` 方法启用缓存。其他受支持的 HTTP 方法**不会**缓存。要缓存 `GET` 方法，在路由处理函数文件内使用[路由配置选项](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)，例如 `export const dynamic = 'force-static'`。

> **补充说明**：启用[缓存组件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)时，不支持导出 `dynamic`。参见[使用缓存组件缓存 GET 处理程序](#with-cache-components)，了解受支持的方式。

```ts filename="app/items/route.ts" switcher
export const dynamic = 'force-static'

export async function GET() {
  const res = await fetch('https://data.mongodb-api.com/...', {
    headers: {
      'Content-Type': 'application/json',
      'API-Key': process.env.DATA_API_KEY,
    },
  })
  const data = await res.json()

  return Response.json({ data })
}
```

```js filename="app/items/route.js" switcher
export const dynamic = 'force-static'

export async function GET() {
  const res = await fetch('https://data.mongodb-api.com/...', {
    headers: {
      'Content-Type': 'application/json',
      'API-Key': process.env.DATA_API_KEY,
    },
  })
  const data = await res.json()

  return Response.json({ data })
}
```

> **补充说明**：其他受支持的 HTTP 方法**不会**缓存，即使它们与已缓存的 `GET` 方法位于同一文件中。

#### 使用缓存组件 {#with-cache-components}

启用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)后，`GET` 路由处理函数遵循与应用普通 UI 路由相同的模型：默认在请求时运行；不访问未缓存数据或运行时数据时可以预渲染；可以使用 `use cache` 将未缓存数据纳入静态响应。

**静态示例**：不访问未缓存数据或运行时数据，因此会在构建时预渲染。

```tsx filename="app/api/project-info/route.ts"
export async function GET() {
  return Response.json({
    projectName: 'Next.js',
  })
}
```

**动态示例**：读取随机值。在构建时调用 `Math.random()` 会停止预渲染，推迟到请求时渲染。

```tsx filename="app/api/random-number/route.ts"
export async function GET() {
  return Response.json({
    randomNumber: Math.random(),
  })
}
```

**运行时数据示例**：访问请求特定的数据。调用 `headers()` 等运行时 API 后，预渲染会终止：

```tsx filename="app/api/user-agent/route.ts"
import { headers } from 'next/headers'

export async function GET() {
  const headersList = await headers()
  const userAgent = headersList.get('user-agent')

  return Response.json({ userAgent })
}
```

> **补充说明**：如果 `GET` 处理程序发起网络请求、数据库查询、异步文件系统操作，访问请求对象属性（如 `req.url`、`request.headers`、`request.cookies`、`request.body`），调用 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)、[`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 等运行时 API，或访问[随机值和时间戳](/zh-doc-nextjs/docs/app/getting-started/caching/#random-values-and-timestamps)，预渲染就会停止。

**缓存示例**：访问未缓存数据（数据库查询），但通过 `use cache` 对它进行缓存，使其能够纳入预渲染响应：

```tsx filename="app/api/products/route.ts"
import { cacheLife } from 'next/cache'

export async function GET() {
  const products = await getProducts()
  return Response.json(products)
}

async function getProducts() {
  'use cache'
  cacheLife('hours')

  return await db.query('SELECT * FROM products')
}
```

> **补充说明**：不能直接在路由处理函数的函数体中使用 `use cache`；应将它提取到辅助函数。新请求到达时，缓存响应依据 `cacheLife` 重新验证。

### 特殊路由处理函数 {#special-route-handlers}

[`sitemap.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)、[`opengraph-image.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)、[`icon.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/) 等特殊路由处理函数以及其他[元数据文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)，默认保持静态，除非使用请求时 API 或动态配置选项。

### 路由解析 {#route-resolution}

可以将 `route` 看作最低层的路由基本单元。

- 它们**不像** `page` 那样参与布局或客户端导航。链接到它们时应使用普通 `<a>` 元素，而不是 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#linking-to-route-handlers-and-downloads)。
- `route.js` 文件与 `page.js` 文件**不能**位于同一路由。

| Page | Route | 结果 |
| --- | --- | --- |
| `app/page.js` | `app/route.js` | ✗ 冲突 |
| `app/page.js` | `app/api/route.js` | ✓ 有效 |
| `app/[user]/page.js` | `app/api/route.js` | ✓ 有效 |

每个 `route.js` 或 `page.js` 文件接管该路由的所有 HTTP 方法。

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}

// Conflict
// `app/route.ts`
export async function POST(request: Request) {}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}

// Conflict
// `app/route.js`
export async function POST(request) {}
```

进一步了解路由处理函数如何[补充前端应用](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/)，或查阅路由处理函数的 [API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)。

### 路由上下文辅助类型 {#route-context-helper}

在 TypeScript 中，可以使用全局可用的 [`RouteContext`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#route-context-helper) 辅助类型，为路由处理函数的 `context` 参数指定类型：

```ts filename="app/users/[id]/route.ts" switcher
import type { NextRequest } from 'next/server'

export async function GET(_req: NextRequest, ctx: RouteContext<'/users/[id]'>) {
  const { id } = await ctx.params
  return Response.json({ id })
}
```

> **补充说明**
>
> - 类型会在执行 `next dev`、`next build` 或 `next typegen` 时生成。

## API 参考 {#api-reference}

进一步了解路由处理函数：

- [route.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [面向前端的后端（BFF）](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/)
- [调用 AI 模型](/zh-doc-nextjs/docs/app/guides/ai-models/)
