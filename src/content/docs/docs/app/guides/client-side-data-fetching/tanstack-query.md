---
title: "使用 TanStack Query 获取客户端数据"
slug: "docs/app/guides/client-side-data-fetching/tanstack-query"
original: "https://nextjs.org/docs/app/guides/client-side-data-fetching/tanstack-query"
sourceHash: "cae11060adb19ef151326b02fa3e857fbaef8f89703eb189bbfd61c63fb3c377"
---

使用 [TanStack Query](https://tanstack.com/query) 在 Client Components 中获取数据、从 Server Components 提供初始数据，并协调浏览器中的 mutation 与缓存的服务端数据。有关如何选择模式，参见[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)。

## 设置 Provider {#set-up-the-provider}

使用 `QueryClientProvider` 包装使用 TanStack Query 的路由。每次服务端渲染都创建一个新的 Query Client，并在浏览器中复用一个 Query Client：

```tsx filename="app/products/providers.tsx"
'use client'

import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  // Keep server requests isolated and preserve the browser cache across renders.
  if (typeof window === 'undefined') return new QueryClient()
  browserQueryClient ??= new QueryClient()
  return browserQueryClient
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  )
}
```

从最近的共享布局渲染 Provider：

```tsx filename="app/products/layout.tsx"
import { Providers } from './providers'

export default function Layout({ children }: LayoutProps<'/products'>) {
  return <Providers>{children}</Providers>
}
```

参见[演示源码中的完整 Provider 设置](https://github.com/nextjs/next-spa-patterns/tree/main/app/react-query)，或者阅读 [TanStack Query 高级 SSR 指南](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)了解 Provider 选项。

## 在客户端获取数据 {#fetch-data-on-the-client}

当初始视图可以等待水合后的浏览器请求时，TanStack Query 可以完全在浏览器中获取数据。根据希望加载 UI 出现的位置选择[内联或 Suspense 加载状态](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#choose-a-client-fetching-pattern)。在这些示例中，`query` 最初为空，并在水合后由客户端 state 更新。

如果组件应该渲染自己的加载和错误状态，则使用 `useQuery`。`enabled` 选项将请求推迟到交互提供输入之后：

```tsx filename="app/product-autocomplete.tsx"
'use client'

import { useQuery } from '@tanstack/react-query'

type Product = { id: string; name: string }

async function searchProducts(query: string): Promise<Product[]> {
  const response = await fetch(
    `/api/products?query=${encodeURIComponent(query)}`
  )
  if (!response.ok) throw new Error('Failed to fetch products')
  return response.json()
}

export function ProductAutocomplete({ query }: { query: string }) {
  const {
    data = [],
    error,
    isPending,
  } = useQuery({
    queryKey: ['product-search', query],
    queryFn: () => searchProducts(query),
    enabled: query.length > 0,
  })

  if (!query) return null
  if (error) return <p>Failed to load products.</p>
  if (isPending) return <p>Loading products...</p>

  return (
    <ul>
      {data.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  )
}
```

了解更多：[TanStack Query 查询](https://tanstack.com/query/latest/docs/framework/react/guides/queries)。

## 使用 Suspense 获取客户端数据 {#use-suspense-for-client-data}

需要由最近的 Suspense 边界定义加载 UI 时，请使用 `useSuspenseQuery`。将可交互的外壳保留在边界外，以便在加载结果时它仍然可用：

```tsx filename="app/product-autocomplete.tsx"
'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { Suspense } from 'react'

type Product = { id: string; name: string }

async function searchProducts(query: string): Promise<Product[]> {
  const response = await fetch(
    `/api/products?query=${encodeURIComponent(query)}`
  )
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
  const { data } = useSuspenseQuery({
    queryKey: ['product-search', query],
    queryFn: () => searchProducts(query),
  })

  return (
    <ul>
      {data.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  )
}
```

如果初始请求失败，`useSuspenseQuery` 会将错误传播到最近的[错误边界](/zh-doc-nextjs/docs/app/getting-started/error-handling/#nested-error-boundaries)。

查询有了数据后，随后针对同一查询的重新获取会继续渲染缓存的数据，而不是再次显示 Suspense fallback。使用 `isFetching` 提供后台刷新反馈。

如果初始视图需要数据，请如下面所示，从 Server Component 提供数据。

> **需要了解：** 同一个组件中的多个 `useSuspenseQuery` 调用会按顺序执行。将独立查询放入兄弟组件中，或者使用 [`useSuspenseQueries`](https://tanstack.com/query/latest/docs/framework/react/reference/useSuspenseQueries)。了解更多关于[请求瀑布流](https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls)的信息。

## 从 Server Component 提供初始数据 {#provide-initial-data-from-a-server-component}

当初始渲染需要数据，并且 TanStack Query 应继续在浏览器中管理它时，采用[服务端提供数据的模式](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#choose-a-client-fetching-pattern)。Server Component 可以在客户端接管之前提供初始查询数据。

TanStack Query 5.40.0 或更新版本可以对待处理查询执行脱水（dehydrate）。启动 `prefetchQuery`，但不等待它，然后将脱水后的 state 传给 `<HydrationBoundary>`。在服务端覆盖 `queryFn`，因为 Route Handler 的相对 URL 仅能在浏览器中解析：

```tsx filename="app/products/[id]/page.tsx" switcher
import { Suspense } from 'react'
import {
  defaultShouldDehydrateQuery,
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { getProduct } from './data'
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
  const queryClient = new QueryClient()

  // Not awaited, so rendering is not blocked.
  void queryClient.prefetchQuery({
    ...productCache.options(id),
    queryFn: () => getProduct(id),
  })

  return (
    <HydrationBoundary
      state={dehydrate(queryClient, {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === 'pending',
      })}
    >
      <ProductView id={id} />
    </HydrationBoundary>
  )
}
```

```jsx filename="app/products/[id]/page.js" switcher
import { Suspense } from 'react'
import {
  defaultShouldDehydrateQuery,
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { getProduct } from './data'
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
  const queryClient = new QueryClient()

  // Not awaited, so rendering is not blocked.
  void queryClient.prefetchQuery({
    ...productCache.options(id),
    queryFn: () => getProduct(id),
  })

  return (
    <HydrationBoundary
      state={dehydrate(queryClient, {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === 'pending',
      })}
    >
      <ProductView id={id} />
    </HydrationBoundary>
  )
}
```

服务端和 Client Component 必须使用相同的查询键。将键和查询选项放在一起，使两处调用共享同一个标识：

```ts filename="app/products/[id]/product-cache.ts" switcher
import { queryOptions } from '@tanstack/react-query'

export type Product = { id: string; name: string }

export const productCache = {
  key: (id: string) => ['product', id] as const,
  options: (id: string) =>
    queryOptions({
      queryKey: productCache.key(id),
      queryFn: async (): Promise<Product> => {
        const res = await fetch(`/api/products/${id}`)
        if (!res.ok) throw new Error('Failed to fetch product')
        return res.json()
      },
      staleTime: 30_000,
    }),
}
```

```js filename="app/products/[id]/product-cache.js" switcher
import { queryOptions } from '@tanstack/react-query'

export const productCache = {
  key: (id) => ['product', id],
  options: (id) =>
    queryOptions({
      queryKey: productCache.key(id),
      queryFn: async () => {
        const res = await fetch(`/api/products/${id}`)
        if (!res.ok) throw new Error('Failed to fetch product')
        return res.json()
      },
      staleTime: 30_000,
    }),
}
```

查询函数获取一个 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，因此能够在客户端运行。`staleTime` 使水合后的数据在 30 秒内保持新鲜，避免客户端立即重新获取。根据数据可能发生变化的速度选择时长。

较大的功能模块可以将查询选项放在一个单独的面向客户端的模块中，只要所有调用方都从同一份缓存契约导入键即可。了解更多关于 [TanStack Query 默认设置](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)的信息。

与 SWR 一样，`params.then()` 在 `<Suspense>` 内解析 `id`，`ProductData` 则在边界下方执行预取。

Client Component 使用 `useSuspenseQuery` 读取相同的查询键（或使用 `useQuery` 内联渲染 `isPending` 和 `error` 状态）：

```tsx filename="app/products/[id]/product-view.tsx" switcher
'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { productCache } from './product-cache'

export function ProductView({ id }: { id: string }) {
  const { data } = useSuspenseQuery(productCache.options(id))

  return <h1>{data.name}</h1>
}
```

```jsx filename="app/products/[id]/product-view.js" switcher
'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { productCache } from './product-cache'

export function ProductView({ id }) {
  const { data } = useSuspenseQuery(productCache.options(id))

  return <h1>{data.name}</h1>
}
```

了解更多：[TanStack Query 高级 SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)。

## 使用 Cache Components 缓存服务端提供的数据 {#cache-server-provided-data-with-cache-components}

使用此模式之前，在 `next.config.ts` 中启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。随后就可以缓存提供给 TanStack Query 的服务端数据。添加 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)，选择 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配置方案，并应用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)，让 mutation 能使数据失效：

```ts filename="app/products/[id]/data.ts" switcher
import { cacheLife, cacheTag } from 'next/cache'
import type { Product } from './product-cache'

export async function getProduct(id: string): Promise<Product> {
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

本示例使用 `cacheLife('max')`，因为写入会使商品标签失效。在缓存配置方案中，`stale` 控制 Next.js 客户端缓存可以复用预取载荷的时长，`revalidate` 和 `expire` 则控制服务端缓存。如果服务端的值应随时间刷新，请选择较短的配置方案。

TanStack Query 拥有一个独立的浏览器缓存，因此它的 `staleTime` 不必与 `cacheLife` 匹配。

启用 Cache Components 后，Next.js 也会预渲染 Client Components。将初始渲染期间需要的查询放在 [Suspense](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#streaming) 后面。TanStack Query 在创建活跃的查询 state 时可能读取当前时间，而该边界让 Next.js 可以推迟此工作，而不会引发[当前时间预渲染错误](https://nextjs.org/docs/messages/blocking-prerender-current-time-client)。

当同一个 mutation 更新浏览器缓存并使缓存的服务端数据失效时，可以在一份共享契约中定义两种标识：

```diff filename="app/products/[id]/product-cache.ts" switcher
 export const productCache = {
   key: (id: string) => ['product', id] as const,
+  tag: (id: string) => `product:${id}`,
   // ...
 }
```

```diff filename="app/products/[id]/product-cache.js" switcher
 export const productCache = {
   key: (id) => ['product', id],
+  tag: (id) => `product:${id}`,
   // ...
 }
```

服务端函数随后便可调用 `cacheTag(productCache.tag(id))`。保持这份契约不包含仅限服务端或仅限客户端的导入，以便两个缓存层复用它。

> **需要了解：** TanStack Query 的 `dehydrate()` 在 Cache Components 预渲染期间会读取当前时间。对于缓存的初始数据，请使用[可预渲染的水合辅助函数](#build-a-prerenderable-hydration-state)。

## 在 mutation 后协调服务端与客户端缓存 {#coordinate-server-and-client-caches-after-mutations}

水合提供初始的客户端缓存值。在水合之后，TanStack Query 拥有浏览器中的数据副本，并管理它的重新验证。对于会被复用的数据，请将查询键和服务端标签保留在同一份缓存契约中：

```ts filename="app/activity/activity-cache.ts" switcher
export const activityCache = {
  key: ['activity', 'unread'] as const,
  tag: (userId: string) => `activity:${userId}`,
}
```

```js filename="app/activity/activity-cache.js" switcher
export const activityCache = {
  key: ['activity', 'unread'],
  tag: (userId) => `activity:${userId}`,
}
```

执行 mutation 时，使用 `useMutation` 的 [`onMutate`](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) 回调立即更新缓存，并在写入失败时通过 `onError` 恢复之前的值。本示例在 Action 成功之后保留乐观值，因为最终值已知：

```tsx filename="app/activity/mark-read-button.tsx" switcher
'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markActivityReadAction } from './actions'
import { activityCache } from './activity-cache'

export function MarkReadButton() {
  const queryClient = useQueryClient()
  const queryKey = activityCache.key

  const markRead = useMutation({
    mutationFn: markActivityReadAction,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData(queryKey)
      queryClient.setQueryData(queryKey, { count: 0 })
      return { previous }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous)
    },
  })

  return <button onClick={() => markRead.mutate()}>Mark read</button>
}
```

```jsx filename="app/activity/mark-read-button.js" switcher
'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markActivityReadAction } from './actions'
import { activityCache } from './activity-cache'

export function MarkReadButton() {
  const queryClient = useQueryClient()
  const queryKey = activityCache.key

  const markRead = useMutation({
    mutationFn: markActivityReadAction,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData(queryKey)
      queryClient.setQueryData(queryKey, { count: 0 })
      return { previous }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous)
    },
  })

  return <button onClick={() => markRead.mutate()}>Mark read</button>
}
```

Server Action 写入数据库，并使用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 使带标签的服务端数据过期。使用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 给缓存的服务端查询打标签，以使标签匹配：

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

乐观的查询值更新当前屏幕。`updateTag` 确保下一次缓存服务端读取返回最新的活动数据。


> **需要了解：** 当一个 Server Action 更改了某个缓存读取结果，且必须立即反映写入时，请调用 `updateTag`。未缓存的读取没有需要更新的服务端标签。有关其他失效行为，参见[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#coordinate-mutations)。

## 构建可预渲染的水合 state {#build-a-prerenderable-hydration-state}

上面的 TanStack Query 模式使用 `dehydrate()` 创建水合 state。在使用 Cache Components 时，`dehydrate()` 会在预渲染期间读取当前时间（`Date.now()`），并造成[当前时间预渲染错误](https://nextjs.org/docs/messages/blocking-prerender-current-time)。

作为替代方案，仅缓存该时间戳，并手动构建脱水后的 state。使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 包装时间读取，并使用与数据读取相同的标签。当 mutation 使这些标签失效时，数据和它的时间戳一起推进，因而 `<HydrationBoundary>` 会在下一次导航时覆盖客户端查询：

```tsx filename="app/lib/hydrate.ts" switcher
import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import {
  defaultShouldDehydrateQuery,
  QueryClient,
  type DehydratedState,
  type QueryKey,
} from '@tanstack/react-query'

type HydratedQuery = {
  queryKey: QueryKey
  data: unknown
}

type HydrationOptions = {
  tags: string[]
}

async function getHydrationUpdatedAt(tags: string[]) {
  'use cache'
  cacheTag(...tags)
  cacheLife('max')
  return Date.now()
}

export async function dehydrate(
  queries: HydratedQuery[],
  options: HydrationOptions
): Promise<DehydratedState> {
  const updatedAt = await getHydrationUpdatedAt(options.tags)

  const queryClient = new QueryClient()

  for (const query of queries) {
    queryClient.setQueryData(query.queryKey, query.data, { updatedAt })
  }

  return {
    mutations: [],
    queries: queryClient
      .getQueryCache()
      .getAll()
      .filter((query) => defaultShouldDehydrateQuery(query))
      .map((query) => ({
        dehydratedAt: updatedAt,
        queryHash: query.queryHash,
        queryKey: query.queryKey,
        state: query.state,
        ...(query.meta ? { meta: query.meta } : {}),
      })),
  }
}
```

```js filename="app/lib/hydrate.js" switcher
import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import { defaultShouldDehydrateQuery, QueryClient } from '@tanstack/react-query'

async function getHydrationUpdatedAt(tags) {
  'use cache'
  cacheTag(...tags)
  cacheLife('max')
  return Date.now()
}

export async function dehydrate(queries, options) {
  const updatedAt = await getHydrationUpdatedAt(options.tags)

  const queryClient = new QueryClient()

  for (const query of queries) {
    queryClient.setQueryData(query.queryKey, query.data, { updatedAt })
  }

  return {
    mutations: [],
    queries: queryClient
      .getQueryCache()
      .getAll()
      .filter((query) => defaultShouldDehydrateQuery(query))
      .map((query) => ({
        dehydratedAt: updatedAt,
        queryHash: query.queryHash,
        queryKey: query.queryKey,
        state: query.state,
        ...(query.meta ? { meta: query.meta } : {}),
      })),
  }
}
```

在拥有数据的路由段中等待辅助函数，将数据与底层 `getProduct` 读取操作使用的相同标签传入。将结果交给 `ProductData` 内的 `<HydrationBoundary>`：

```tsx filename="app/products/[id]/page.tsx" switcher
import { HydrationBoundary } from '@tanstack/react-query'
import { dehydrate } from '@/app/lib/hydrate'
import { getProduct } from './data'
import { productCache } from './product-cache'
import { ProductView } from './product-view'

async function ProductData({ id }: { id: string }) {
  const product = await getProduct(id)
  const state = await dehydrate(
    [{ queryKey: productCache.key(id), data: product }],
    { tags: [productCache.tag(id)] }
  )

  return (
    <HydrationBoundary state={state}>
      <ProductView id={id} />
    </HydrationBoundary>
  )
}
```

```jsx filename="app/products/[id]/page.js" switcher
import { HydrationBoundary } from '@tanstack/react-query'
import { dehydrate } from '@/app/lib/hydrate'
import { getProduct } from './data'
import { productCache } from './product-cache'
import { ProductView } from './product-view'

async function ProductData({ id }) {
  const product = await getProduct(id)
  const state = await dehydrate(
    [{ queryKey: productCache.key(id), data: product }],
    { tags: [productCache.tag(id)] }
  )

  return (
    <HydrationBoundary state={state}>
      <ProductView id={id} />
    </HydrationBoundary>
  )
}
```

> **需要了解：** 每当水合的数据发生变化时，时间戳都必须推进。该辅助函数适用于标签驱动的服务端数据，因为两者使用相同的标签。对于时间驱动的服务端数据，应从同一个缓存快照派生数据和水合时间戳，而不是维护相互无关的时间窗口。

参见[在线 `next-spa-patterns` 演示](https://next-spa-patterns.labs.vercel.dev/react-query)及其[源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/react-query)。进一步了解 [TanStack Query 乐观更新](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)和 [TanStack Query 文档](https://tanstack.com/query/latest/docs/framework/react/overview)。

## 接下来 {#next-steps}

相关指南和参考资料：

- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)
- [单页应用](/zh-doc-nextjs/docs/app/guides/single-page-applications/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)
- [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)
