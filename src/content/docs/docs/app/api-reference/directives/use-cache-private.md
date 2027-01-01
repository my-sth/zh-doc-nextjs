---
title: "use cache: private"
slug: "docs/app/api-reference/directives/use-cache-private"
original: "https://nextjs.org/docs/app/api-reference/directives/use-cache-private"
sourceHash: "aa75a7fe133edf58514560ab8a723c25367d9cea3e86a7bc11b4538879e0653e"
---

`'use cache: private'` 指令允许函数在缓存作用域内访问 `cookies()`、`headers()` 和 `searchParams` 等运行时请求 API。在生产环境中，同一次请求里的匹配调用可以复用相同的结果，但 Next.js 不会将其存入可跨请求复用的服务端缓存。在开发环境中，Next.js 会将其存储在内存中，以请求的 Cookie 和请求头为键，并在后台生成新结果的同时，向下一次匹配的请求提供已有结果。

客户端路由器可以在使用 `cacheLife` 配置的 [`stale` 时间](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#client-cache-behavior)内，将渲染输出保存在浏览器内存中。此客户端缓存不会在页面重新加载后保留。

在以下情况下，可以考虑使用 `'use cache: private'`：

- 希望缓存一个已访问运行时数据的函数，但不便通过重构将[运行时数据访问移到外部，再将数据作为参数传入](/zh-doc-nextjs/docs/app/getting-started/caching/#working-with-runtime-apis)。
- 需要避免将特定于请求的数据纳入在生产环境中跨请求持久保留的服务端缓存。

私有缓存函数（Private Cache Functions）在请求时运行，不参与[静态外壳](/zh-doc-nextjs/docs/app/getting-started/caching/#prerendering)的生成。若要在组件需要结果之前启动私有缓存函数，请参阅[预加载数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#preloading-data)。

`'use cache: private'` **不支持**配置自定义缓存处理器。

有关不同缓存指令之间的比较，请参阅[`use cache: remote` 与 `use cache` 和 `use cache: private` 的区别](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#how-use-cache-remote-differs-from-use-cache-and-use-cache-private)。

## 用法 {#usage}

要使用 `'use cache: private'`，请在 `next.config.ts` 文件中启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 标志：

```tsx filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```jsx filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

然后，在函数中添加 `'use cache: private'`，并设置 `cacheLife` 配置。

### 基本示例 {#basic-example}

在此示例中，我们演示了如何在 `'use cache: private'` 作用域内访问 Cookie：

```tsx filename="app/product/[id]/page.tsx" switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'

export async function generateStaticParams() {
  return [{ id: '1' }]
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div>
      <ProductDetails id={id} />
      <Suspense fallback={<div>Loading recommendations...</div>}>
        <Recommendations productId={id} />
      </Suspense>
    </div>
  )
}

async function Recommendations({ productId }: { productId: string }) {
  const recommendations = await getRecommendations(productId)

  return (
    <div>
      {recommendations.map((rec) => (
        <ProductCard key={rec.id} product={rec} />
      ))}
    </div>
  )
}

async function getRecommendations(productId: string) {
  'use cache: private'
  cacheTag(`recommendations-${productId}`)
  cacheLife({ stale: 60 })

  // Access cookies within private cache functions
  const sessionId = (await cookies()).get('session-id')?.value || 'guest'

  return getPersonalizedRecommendations(productId, sessionId)
}
```

```jsx filename="app/product/[id]/page.js" switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'

export async function generateStaticParams() {
  return [{ id: '1' }]
}

export default async function ProductPage({ params }) {
  const { id } = await params

  return (
    <div>
      <ProductDetails id={id} />
      <Suspense fallback={<div>Loading recommendations...</div>}>
        <Recommendations productId={id} />
      </Suspense>
    </div>
  )
}

async function Recommendations({ productId }) {
  const recommendations = await getRecommendations(productId)

  return (
    <div>
      {recommendations.map((rec) => (
        <ProductCard key={rec.id} product={rec} />
      ))}
    </div>
  )
}

async function getRecommendations(productId) {
  'use cache: private'
  cacheTag(`recommendations-${productId}`)
  cacheLife({ stale: 60 })

  // Access cookies within private cache functions
  const sessionId = (await cookies()).get('session-id')?.value || 'guest'

  return getPersonalizedRecommendations(productId, sessionId)
}
```

> **提示：** 要使逐链接预取生效，`stale` 时间必须至少为 30 秒；要让内容包含在路由的[应用外壳（App Shell）](/zh-doc-nextjs/docs/app/glossary/#app-shell)中，则必须至少为 5 分钟。有关详情，请参阅 [`cacheLife` 的预渲染行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)。

### 配置客户端 stale 时间 {#configuring-the-client-stale-time}

私有缓存函数的 `stale` 时间参与确定路由的[客户端缓存（Client Cache）](/zh-doc-nextjs/docs/app/glossary/#client-cache)的有效期。如果某个函数只需要在请求作用域内去重，请使用 `cacheLife({ stale: Infinity })`，避免它缩短路由的 stale 时间。

Next.js 采用路由各缓存条目中最短的 stale 时间，因此其他缓存或路由设置仍可设置有限的值。将 `stale` 设置为 `Infinity` 不会使私有结果在生产环境下跨请求存储在服务端。当客户端路由器需要在明确的时间间隔后重新验证个性化输出时，请使用有限的值。

## 私有缓存中允许使用的请求 API {#request-apis-allowed-in-private-caches}

以下特定于请求的 API 可以在 `'use cache: private'` 函数内部使用：

| API | `use cache` 中是否允许 | `'use cache: private'` 中是否允许 |
| --- | --- | --- |
| `cookies()` | 否 | 是 |
| `headers()` | 否 | 是 |
| `searchParams` | 否 | 是 |
| `connection()` | 否 | 否 |

> **注意：** [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) API 在 `use cache` 和 `'use cache: private'` 中均被禁止使用，因为它提供的是无法安全缓存的连接特定信息。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `"use cache: private"` 随缓存组件功能启用。 |

## 相关 {#related}

查看相关 API 参考。

- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用“use cache”指令缓存 Next.js 应用中的数据。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)：了解如何使用 cacheLife 函数为缓存函数或组件设置缓存过期时间。
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)：了解如何使用 cacheTag 函数管理 Next.js 应用中的缓存失效。
