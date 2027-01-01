---
title: "使用 SWR 获取客户端数据"
slug: "docs/app/guides/client-side-data-fetching/swr"
original: "https://nextjs.org/docs/app/guides/client-side-data-fetching/swr"
sourceHash: "ecf44d8832c14707d0db26d5a6b703b4006a165ba58e68dcbbc70a5256e8b4f6"
---

使用 [SWR](https://swr.vercel.app) 在 Client Components 中获取数据、从 Server Components 提供初始数据，并协调浏览器中的 mutation 与缓存的服务端数据。有关如何选择模式，参见[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)。

## 在客户端获取数据 {#fetch-data-on-the-client}

当初始视图可以等待水合后的浏览器请求时，SWR 可以完全在浏览器中获取数据。根据希望加载 UI 出现的位置来选择[内联或 Suspense 加载状态](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#choose-a-client-fetching-pattern)。在这些示例中，`query` 最初为空，并在水合后由客户端 state 更新。

如果组件应该渲染自身的加载及错误状态，则使用 `useSWR`。条件键会将请求推迟到交互提供输入之后：

```tsx filename="app/product-autocomplete.tsx"
'use client'

import useSWR from 'swr'

type Product = { id: string; name: string }

async function fetcher(url: string): Promise<Product[]> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch products')
  return response.json()
}

export function ProductAutocomplete({ query }: { query: string }) {
  const {
    data = [],
    error,
    isLoading,
  } = useSWR(
    query ? `/api/products?query=${encodeURIComponent(query)}` : null,
    fetcher
  )

  if (!query) return null
  if (error) return <p>Failed to load products.</p>
  if (isLoading) return <p>Loading products...</p>

  return (
    <ul>
      {data.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  )
}
```

## 使用 Suspense 获取客户端数据 {#use-suspense-for-client-data}

如果应由最近的 Suspense 边界定义加载 UI，请使用 `suspense: true`。将可交互的外壳保留在边界外，以便在加载结果时它仍然可用：

```tsx filename="app/product-autocomplete.tsx"
'use client'

import { Suspense } from 'react'
import useSWR from 'swr'

type Product = { id: string; name: string }

async function fetcher(url: string): Promise<Product[]> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch products')
  return response.json()
}

export function ProductAutocomplete({ query }: { query: string }) {
  if (!query) return null

  return (
    <Suspense fallback={<p>Loading products...</p>}>
      <ProductResults query={query} />
    </Suspense>
  )
}

function ProductResults({ query }: { query: string }) {
  const { data } = useSWR(
    `/api/products?query=${encodeURIComponent(query)}`,
    fetcher,
    { suspense: true }
  )

  return (
    <ul>
      {data.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  )
}
```

对于无条件的键，Suspense 解析后 SWR 会定义 `data`。使用最近的[错误边界](/zh-doc-nextjs/docs/app/getting-started/error-handling/#nested-error-boundaries)处理请求错误。

请求正在执行且尚无已加载的数据可供显示时，`isLoading` 值为 `true`。只要有请求正在执行（包括后台重新验证），`isValidating` 值便为 `true`。

在 SWR 键中使用稳定的请求输入。在渲染期间创建的值（例如 `Date.now()` 或 `new Date()`）在重新挂载后会产生新的缓存条目。对于滚动时间范围，请按照预期的刷新间隔更新键。

使用 `suspense: true` 时，Suspense 处理初始无数据状态。此后针对同一个键的重新验证仍会渲染当前数据，而不是再次显示 Suspense fallback。使用 `isValidating` 提供后台刷新反馈。了解更多关于 [SWR 加载状态](https://swr.vercel.app/docs/advanced/understanding#combining-with-isloading-and-isvalidating-for-better-ux)的信息。

了解更多：[SWR 数据获取](https://swr.vercel.app/docs/data-fetching)。

> **需要了解：** 当独立的 Suspense 读取在兄弟组件中渲染时，可以并行启动。一个组件内的多次 Suspense 读取则会按顺序执行。了解更多关于[网络瀑布流](/zh-doc-nextjs/docs/app/guides/migrating/from-create-react-app/#network-waterfalls)和 [SWR Suspense](https://swr.vercel.app/docs/suspense) 的信息。

## 从 Server Component 提供初始数据 {#provide-initial-data-from-a-server-component}

当初始渲染需要这些数据，并且 SWR 应继续在浏览器中管理它们时，采用[服务端提供数据的模式](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#choose-a-client-fetching-pattern)。使用 SWR 2.3.0 和 React 19 时，Server Component 可在客户端接管之前提供 fallback 数据。

将 `<SWRConfig>` 的作用域限定在拥有数据的路由段中。Provider 使 `fallback` 靠近使用它的组件，并避免向共享布局添加功能模块的数据：

```tsx filename="app/products/[id]/page.tsx" switcher
import { Suspense } from 'react'
import { SWRConfig } from 'swr'
import { getProduct } from './data' // some server-side function
import { productCache } from './product-cache'
import { ProductView } from './product-view'

export default function Page({ params }: PageProps<'/products/[id]'>) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {params.then(({ id }) => (
        <ProductData id={id} />
      ))}
    </Suspense>
  )
}

function ProductData({ id }: { id: string }) {
  return (
    <SWRConfig
      value={{
        fallback: {
          // Not awaited: only components that read this key suspend
          [productCache.key(id)]: getProduct(id),
        },
      }}
    >
      <ProductView id={id} />
    </SWRConfig>
  )
}
```

```jsx filename="app/products/[id]/page.js" switcher
import { Suspense } from 'react'
import { SWRConfig } from 'swr'
import { getProduct } from './data' // some server-side function
import { productCache } from './product-cache'
import { ProductView } from './product-view'

export default function Page({ params }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {params.then(({ id }) => (
        <ProductData id={id} />
      ))}
    </Suspense>
  )
}

function ProductData({ id }) {
  return (
    <SWRConfig
      value={{
        fallback: {
          // Not awaited: only components that read this key suspend
          [productCache.key(id)]: getProduct(id),
        },
      }}
    >
      <ProductView id={id} />
    </SWRConfig>
  )
}
```

fallback 与 Client Component 必须使用相同的 SWR 键。只定义一次键，让两处调用共享同一标识：

```ts filename="app/products/[id]/product-cache.ts" switcher
export const productCache = {
  key: (id: string) => `/api/products/${id}`,
}
```

```js filename="app/products/[id]/product-cache.js" switcher
export const productCache = {
  key: (id) => `/api/products/${id}`,
}
```

在页面示例中，由 `params.then()` 返回的 Promise 使 fallback 在路由参数解析之前保持可见。随后，`ProductData` 为 SWR 的 `fallback` 创建一个独立的、未等待完成的 `getProduct(id)` Promise。React 通过 React Server Component 载荷传递该 Promise，而读取匹配键的组件会挂起，直到数据解析完成。

Client Component 使用相同键，通过 `useSWR` 读取数据：

```tsx filename="app/products/[id]/product-view.tsx" switcher
'use client'

import useSWR from 'swr'
import { productCache } from './product-cache'

type Product = { id: string; name: string }

async function fetcher(url: string): Promise<Product> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch product')
  return response.json()
}

export function ProductView({ id }: { id: string }) {
  const { data } = useSWR(productCache.key(id), fetcher, { suspense: true })

  return <h1>{data.name}</h1>
}
```

```jsx filename="app/products/[id]/product-view.js" switcher
'use client'

import useSWR from 'swr'
import { productCache } from './product-cache'

async function fetcher(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch product')
  return response.json()
}

export function ProductView({ id }) {
  const { data } = useSWR(productCache.key(id), fetcher, { suspense: true })

  return <h1>{data.name}</h1>
}
```

> **需要了解：** `fallback` 键与 `useSWR` 键必须完全匹配。如果它们不一致，SWR 会忽略 fallback 值，并在客户端获取数据。

`fallback` 提供 Hook 的初始值。默认情况下，SWR 将 fallback 数据视为过期数据，并在水合后开始浏览器重新验证。

SWR 不为 fallback 数据提供基于时间的新鲜度窗口。设置 `revalidateIfStale: false` 后，当 Hook 挂载时已有缓存数据就跳过重新验证。与 TanStack Query 的 `staleTime` 不同，此设置适用于每次挂载。

获得焦点、重新连接、轮询和 `mutate` 仍可对该键进行重新验证。要定期刷新，请设置 [`refreshInterval`](https://swr.vercel.app/docs/revalidation#revalidate-on-interval)。

SWR 键指向一个具有 `GET` 方法的 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)。Route Handler 可以调用与提供 fallback 相同的 `getProduct` 函数，而浏览器则使用 URL 进行重新验证和轮询。

了解更多：[SWR 参数和键](https://swr.vercel.app/docs/arguments)、[SWR 与 Next.js App Router](https://swr.vercel.app/docs/with-nextjs)。

## 使用 Cache Components 缓存服务端提供的数据 {#cache-server-provided-data-with-cache-components}

使用此模式之前，在 `next.config.ts` 中启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。随后就可以缓存用作 SWR fallback 的服务端数据。添加 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)，选择一个 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配置方案，并应用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)，以便 mutation 可使缓存失效：

```ts filename="app/products/[id]/data.ts" switcher
import { cacheLife, cacheTag } from 'next/cache'

export async function getProduct(id: string) {
  'use cache'
  cacheLife('max')
  cacheTag(`product:${id}`)

  const product = await db.product.findUnique({ where: { id } })
  if (!product) throw new Error('Product not found')
  return product
}
```

```js filename="app/products/[id]/data.js" switcher
import { cacheLife, cacheTag } from 'next/cache'

export async function getProduct(id) {
  'use cache'
  cacheLife('max')
  cacheTag(`product:${id}`)

  const product = await db.product.findUnique({ where: { id } })
  if (!product) throw new Error('Product not found')
  return product
}
```

本示例使用 `cacheLife('max')`，因为写入操作会使商品标签失效。在缓存配置方案中，`stale` 控制 Next.js 客户端缓存能够复用预取载荷的时长，而 `revalidate` 和 `expire` 控制服务端缓存。如果服务端的值应随时间刷新，请选择较短的配置方案。

SWR 拥有一个独立的浏览器缓存，因此它的重新验证选项不必与 `cacheLife` 匹配。

当同一个 mutation 更新浏览器缓存并使缓存的服务端数据失效时，可以在一份共享契约中定义两种标识：

```diff filename="app/products/[id]/product-cache.ts" switcher
 export const productCache = {
   key: (id: string) => `/api/products/${id}`,
+  tag: (id: string) => `product:${id}`,
 }
```

```diff filename="app/products/[id]/product-cache.js" switcher
 export const productCache = {
   key: (id) => `/api/products/${id}`,
+  tag: (id) => `product:${id}`,
 }
```

服务端函数随后可调用 `cacheTag(productCache.tag(id))`。保持这份契约不包含仅限服务端或仅限客户端的导入，以便两个缓存层都能复用它。

## 在 mutation 后协调服务端与客户端缓存 {#coordinate-server-and-client-caches-after-mutations}

fallback 提供初始值。水合后，SWR 管理浏览器缓存及重新验证。对于会被复用的数据，请将 SWR 键和服务端标签放在同一份缓存契约中：

```ts filename="app/activity/activity-cache.ts" switcher
export const activityCache = {
  key: '/api/activity/unread',
  tag: (userId: string) => `activity:${userId}`,
}
```

```js filename="app/activity/activity-cache.js" switcher
export const activityCache = {
  key: '/api/activity/unread',
  tag: (userId) => `activity:${userId}`,
}
```

在 fallback、Client Component 读取以及 mutation 时使用同一个键。使用 SWR 时，将写入操作传递给 [`mutate`](https://swr.vercel.app/docs/mutation)，并提供 `optimisticData`。SWR 会立即显示乐观值，如果写入失败则回滚。本示例在 Action 成功后保留乐观值，因为最终值已知：

```tsx filename="app/activity/mark-read-button.tsx" switcher
'use client'

import { useSWRConfig } from 'swr'
import { markActivityReadAction } from './actions'
import { activityCache } from './activity-cache'

export function MarkReadButton() {
  const { mutate } = useSWRConfig()

  function markRead() {
    return mutate(
      activityCache.key,
      async () => {
        await markActivityReadAction()
        return { count: 0 }
      },
      {
        optimisticData: { count: 0 },
        revalidate: false,
        rollbackOnError: true,
        throwOnError: false,
      }
    )
  }

  return <button onClick={markRead}>Mark read</button>
}
```

```jsx filename="app/activity/mark-read-button.js" switcher
'use client'

import { useSWRConfig } from 'swr'
import { markActivityReadAction } from './actions'
import { activityCache } from './activity-cache'

export function MarkReadButton() {
  const { mutate } = useSWRConfig()

  function markRead() {
    return mutate(
      activityCache.key,
      async () => {
        await markActivityReadAction()
        return { count: 0 }
      },
      {
        optimisticData: { count: 0 },
        revalidate: false,
        rollbackOnError: true,
        throwOnError: false,
      }
    )
  }

  return <button onClick={markRead}>Mark read</button>
}
```

Server Action 写入数据库，并使用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 使带标签的服务端数据过期。使用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 为缓存的服务端查询添加标签，以使标签匹配：

```ts filename="app/activity/actions.ts" switcher
'use server'

import { updateTag } from 'next/cache'
import {
  getCurrentUserId,
  markActivityRead as markActivityReadInDatabase,
} from './data'
import { activityCache } from './activity-cache'

export async function markActivityReadAction() {
  const userId = await getCurrentUserId()
  await markActivityReadInDatabase(userId)
  updateTag(activityCache.tag(userId))
}
```

```js filename="app/activity/actions.js" switcher
'use server'

import { updateTag } from 'next/cache'
import {
  getCurrentUserId,
  markActivityRead as markActivityReadInDatabase,
} from './data'
import { activityCache } from './activity-cache'

export async function markActivityReadAction() {
  const userId = await getCurrentUserId()
  await markActivityReadInDatabase(userId)
  updateTag(activityCache.tag(userId))
}
```

SWR 的乐观值更新当前屏幕。`updateTag` 确保下一次缓存服务端读取返回最新的活动数据。

> **需要了解：** 当 Server Action 修改了某个缓存读取结果，且必须立即反映这次写入时，请调用 `updateTag`。未缓存的读取没有需要更新的服务端标签。有关其他失效行为，参见[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#coordinate-mutations)。


参见[在线 `next-spa-patterns` 演示](https://next-spa-patterns.labs.vercel.dev/swr)及其[源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/swr)。进一步了解 [SWR mutation 和乐观更新](https://swr.vercel.app/docs/mutation)和 [SWR 文档](https://swr.vercel.app/docs/getting-started)。

## 接下来 {#next-steps}

相关指南和参考资料：

- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)
- [单页应用](/zh-doc-nextjs/docs/app/guides/single-page-applications/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)
- [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)
