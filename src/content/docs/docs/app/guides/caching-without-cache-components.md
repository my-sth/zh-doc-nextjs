---
title: "缓存与重新验证（旧模型）"
slug: "docs/app/guides/caching-without-cache-components"
original: "https://nextjs.org/docs/app/guides/caching-without-cache-components"
sourceHash: "0fbf6ac3672a1c9f195945abbf294c5f64e04a3706319b149bc901d9bd447062"
---

> 本指南假定你**未使用** [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)。该功能在版本 16 中通过 [`cacheComponents` 标志](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)引入。

## 缓存 `fetch` 请求 {#caching-fetch-requests}

默认情况下，[ `fetch` ](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 请求不会被缓存。可以将 `cache` 选项设置为 `'force-cache'`，以缓存单个请求。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  const data = await fetch('https://...', { cache: 'force-cache' })
}
```

```jsx filename="app/page.jsx" switcher
export default async function Page() {
  const data = await fetch('https://...', { cache: 'force-cache' })
}
```

更多信息参见 [`fetch` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/)。

### 非 `fetch` 函数的 `unstable_cache` {#unstable_cache-for-non-fetch-functions}

`unstable_cache` 可以缓存数据库查询的结果以及其他不使用 `fetch` 的异步函数的结果。用 `unstable_cache` 包装该函数：

```ts filename="app/lib/data.ts" switcher
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getCachedUser = unstable_cache(
  async (id: string) => {
    return db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then((res) => res[0])
  },
  ['user'], // cache key prefix
  {
    tags: ['user'],
    revalidate: 3600,
  }
)
```

```js filename="app/lib/data.js" switcher
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getCachedUser = unstable_cache(
  async (id) => {
    return db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then((res) => res[0])
  },
  ['user'], // cache key prefix
  {
    tags: ['user'],
    revalidate: 3600,
  }
)
```

第三个参数接受：

- `tags`：用于通过 `revalidateTag` 执行按需重新验证的标签数组。
- `revalidate`：缓存重新验证前经过的秒数。

更多信息参见 [`unstable_cache` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/)。

### 路由段配置 {#route-segment-config}

可以通过从 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)、[Layout](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/) 或 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 导出配置选项，在路由级别配置缓存行为。

#### `dynamic` {#dynamic}

将布局或页面的动态行为改为完全静态或完全动态。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const dynamic = 'auto'
// 'auto' | 'force-dynamic' | 'error' | 'force-static'
```

```jsx filename="layout.js | page.js | route.js" switcher
export const dynamic = 'auto'
// 'auto' | 'force-dynamic' | 'error' | 'force-static'
```

- **`'auto'`**（默认值）：默认选项，在不阻止任何组件选择动态行为的情况下尽可能多地缓存。
- **`'force-dynamic'`**：强制[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)，使路由在请求时为每位用户渲染。此选项等价于：
  - 将布局或页面中每个 `fetch()` 请求的选项设置为 `{ cache: 'no-store', next: { revalidate: 0 } }`。
  - 将路由段配置设置为 `export const fetchCache = 'force-no-store'`。
- **`'error'`**：强制预渲染并缓存布局或页面的数据；如果任何组件使用请求时 API 或未缓存的数据，则报错。此选项等价于：
  - `pages` 目录中的 `getStaticProps()`。
  - 将布局或页面中每个 `fetch()` 请求的选项设置为 `{ cache: 'force-cache' }`。
  - 将路由段配置设置为 `fetchCache = 'only-cache'`。
- **`'force-static'`**：强制 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 和 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 返回空值，从而强制预渲染并缓存布局或页面的数据。在使用 `force-static` 渲染的页面或布局中，仍可使用 [`revalidate`](#route-segment-config-revalidate)、[`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

#### `fetchCache` {#fetchcache}

::::details[这是一个高级选项，仅在确实需要覆盖默认行为时使用。]

如果一个未设置 `cache` 选项的 `fetch` 请求在使用任何请求时 API **之前**就可以到达，则在 `next build` 期间获取一次，因为路由会预渲染至该处。在请求时 API **之后**发现的请求则会在每次请求时运行。

`fetchCache` 允许覆盖布局或页面中所有 `fetch` 请求的默认 `cache` 选项。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const fetchCache = 'auto'
// 'auto' | 'default-cache' | 'only-cache'
// 'force-cache' | 'force-no-store' | 'default-no-store' | 'only-no-store'
```

```jsx filename="layout.js | page.js | route.js" switcher
export const fetchCache = 'auto'
// 'auto' | 'default-cache' | 'only-cache'
// 'force-cache' | 'force-no-store' | 'default-no-store' | 'only-no-store'
```

- **`'auto'`**（默认值）：使用请求自身提供的 `cache` 选项缓存请求时 API 之前的 `fetch` 请求，不缓存请求时 API 之后的 `fetch` 请求。
- **`'default-cache'`**：允许向 `fetch` 传递任意 `cache` 选项，但如果未提供该选项，则将 `cache` 设置为 `'force-cache'`。这意味着即使是请求时 API 之后的 `fetch` 请求也被视为静态的。
- **`'only-cache'`**：确保所有 `fetch` 请求均选择使用缓存；未提供选项时将默认值改为 `cache: 'force-cache'`，如果任何 `fetch` 请求使用 `cache: 'no-store'`，则报错。
- **`'force-cache'`**：将所有 `fetch` 请求的 `cache` 选项设置为 `'force-cache'`，确保它们均选择使用缓存。
- **`'default-no-store'`**：允许向 `fetch` 传递任意 `cache` 选项，但如果未提供该选项，则将 `cache` 设置为 `'no-store'`。这意味着即使是请求时 API 之前的 `fetch` 请求也被视为动态的。
- **`'only-no-store'`**：确保所有 `fetch` 请求均退出缓存；未提供选项时将默认值改为 `cache: 'no-store'`，如果任何 `fetch` 请求使用 `cache: 'force-cache'`，则报错。
- **`'force-no-store'`**：将所有 `fetch` 请求的 `cache` 选项设置为 `'no-store'`，确保它们均退出缓存。即使请求提供了 `'force-cache'` 选项，也会强制所有 `fetch` 请求在每次请求时重新获取。

##### 跨路由段的行为 {#cross-route-segment-behavior}

- 单个路由的各个布局和页面所设置的选项必须相互兼容。
  - 如果同时设置 `'only-cache'` 和 `'force-cache'`，则以 `'force-cache'` 为准。如果同时设置 `'only-no-store'` 和 `'force-no-store'`，则以 `'force-no-store'` 为准。force 选项会改变整个路由的行为，因此一个路由段使用 `'force-*'` 就能避免 `'only-*'` 引起的任何错误。
  - `'only-*'` 和 `'force-*'` 选项的目的是保证整个路由要么完全静态，要么完全动态。这意味着：
    - 不允许在单个路由中组合 `'only-cache'` 和 `'only-no-store'`。
    - 不允许在单个路由中组合 `'force-cache'` 和 `'force-no-store'`。
  - 如果子级提供 `'auto'` 或 `'*-cache'`，父级便不能提供 `'default-no-store'`，否则可能使同一 fetch 的行为发生变化。
- 通常建议让共享的父布局保持 `'auto'`，在子路由段有所差异的位置自定义选项。

::::

## 基于时间的重新验证 {#time-based-revalidation}

使用 `fetch` 的 `next.revalidate` 选项，在指定秒数后重新验证数据：

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  const data = await fetch('https://...', { next: { revalidate: 3600 } })
}
```

```jsx filename="app/page.jsx" switcher
export default async function Page() {
  const data = await fetch('https://...', { next: { revalidate: 3600 } })
}
```

对于非 `fetch` 函数，`unstable_cache` 的配置也接受 `revalidate` 选项（参见[上面的示例](#unstable_cache-for-non-fetch-functions)）。

### 路由段配置 `revalidate` {#route-segment-config-revalidate}

设置布局或页面的默认重新验证时间。此选项不会覆盖各个 `fetch` 请求设置的 `revalidate` 值。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const revalidate = false
// false | 0 | number
```

```jsx filename="layout.js | page.js | route.js" switcher
export const revalidate = false
// false | 0 | number
```

- **`false`**（默认值）：默认的启发式策略会缓存将 `cache` 选项设置为 `'force-cache'`，或在使用请求时 API 之前发现的任何 `fetch` 请求。语义上等同于 `revalidate: Infinity`，实际上意味着资源应无限期缓存。各个 `fetch` 请求仍能使用 `cache: 'no-store'` 或 `revalidate: 0` 避免被缓存，并使路由以动态方式渲染。也可将 `revalidate` 设置为低于路由默认值的正数，从而提高路由的重新验证频率。
- **`0`**：确保布局或页面始终动态渲染，即使未发现请求时 API 或未缓存的数据获取。此选项会将未设置 `cache` 选项的 `fetch` 请求的默认值改为 `'no-store'`，但保持选择使用 `'force-cache'` 或正数 `revalidate` 的请求不变。
- **`number`**（单位为秒）：将布局或页面的默认重新验证频率设置为每 `n` 秒。

> **需要了解：**
>
> - revalidate 值必须可以静态分析。例如，`revalidate = 600` 有效，而 `revalidate = 60 * 10` 无效。
> - 使用已弃用的 `runtime = 'edge'` 时，不能使用 revalidate 值。
> - 在开发环境中，页面**始终**按需渲染，绝不会被缓存。这样可以立即看到变化，无需等待重新验证周期结束。

#### 重新验证频率 {#revalidation-frequency}

- 单个路由中各个布局与页面的最低 `revalidate` 值决定**整个**路由的重新验证频率。这确保子页面至少与父布局同样频繁地重新验证。
- 单个 `fetch` 请求可以设置低于路由默认 `revalidate` 的值，从而提高整个路由的重新验证频率。这使你能够根据某些条件动态地为特定路由选择更频繁的重新验证。

## 按需重新验证 {#on-demand-revalidation}

要在事件发生后重新验证缓存数据，请在 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 或 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 中使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 或 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)。
### 为缓存数据添加标签 {#tagging-cached-data}

通过 `next.tags` 为 `fetch` 请求添加标签，以支持按需失效：

```tsx filename="app/lib/data.ts" switcher
export async function getUserById(id: string) {
  const data = await fetch(`https://...`, {
    next: { tags: ['user'] },
  })
}
```

```jsx filename="app/lib/data.js" switcher
export async function getUserById(id) {
  const data = await fetch(`https://...`, {
    next: { tags: ['user'] },
  })
}
```

对于非 `fetch` 函数，`unstable_cache` 也接受 `tags` 选项（参见[上面的示例](#unstable_cache-for-non-fetch-functions)）。

### `revalidateTag` {#revalidatetag}

使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 按标签使缓存数据失效：

```tsx filename="app/lib/actions.ts" switcher
import { revalidateTag } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidateTag('user', 'max')
}
```

```jsx filename="app/lib/actions.js" switcher
import { revalidateTag } from 'next/cache'

export async function updateUser(id) {
  // Mutate data
  revalidateTag('user', 'max')
}
```

### `revalidatePath` {#revalidatepath}

使用 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 使某个特定路由路径的所有缓存数据失效：

```tsx filename="app/lib/actions.ts" switcher
import { revalidatePath } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidatePath('/profile')
}
```

```jsx filename="app/lib/actions.js" switcher
import { revalidatePath } from 'next/cache'

export async function updateUser(id) {
  // Mutate data
  revalidatePath('/profile')
}
```

## 请求去重 {#deduplicating-requests}

如果你不使用 `fetch`（它会[自动记忆化](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/#memoization)），而是直接使用 ORM 或数据库，可以用 [React 的 `cache`](https://react.dev/reference/react/cache) 函数包装数据访问，以在单次渲染过程中对请求去重：

```tsx filename="app/lib/data.ts" switcher
import { cache } from 'react'
import { db, posts, eq } from '@/lib/db'

export const getPost = cache(async (id: string) => {
  const post = await db.query.posts.findFirst({
    where: eq(posts.id, parseInt(id)),
  })
})
```

```jsx filename="app/lib/data.js" switcher
import { cache } from 'react'
import { db, posts, eq } from '@/lib/db'

export const getPost = cache(async (id) => {
  const post = await db.query.posts.findFirst({
    where: eq(posts.id, parseInt(id)),
  })
})
```

## 预加载数据 {#preloading-data}

可以创建一个工具函数，并在阻塞性请求之前主动调用它来预加载数据。这样就能提前启动数据获取，使数据在组件渲染时已经可用。

将 [`server-only` 包](https://www.npmjs.com/package/server-only)和 React 的 [`cache`](https://react.dev/reference/react/cache) 结合起来，创建可复用的预加载工具：

```ts filename="utils/get-item.ts" switcher
import { cache } from 'react'
import 'server-only'

export const getItem = cache(async (id: string) => {
  // ...
})

export const preload = (id: string) => {
  void getItem(id)
}
```

```js filename="utils/get-item.js" switcher
import { cache } from 'react'
import 'server-only'

export const getItem = cache(async (id) => {
  // ...
})

export const preload = (id) => {
  void getItem(id)
}
```

然后在任何阻塞性工作之前调用 `preload()`，让数据立即开始加载：

```tsx filename="app/item/[id]/page.tsx" switcher
import { getItem, preload, checkIsAvailable } from '@/lib/data'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  // Start loading item data
  preload(id)
  // Perform another asynchronous task
  const isAvailable = await checkIsAvailable()

  return isAvailable ? <Item id={id} /> : null
}

async function Item({ id }: { id: string }) {
  const result = await getItem(id)
  // ...
}
```

```jsx filename="app/item/[id]/page.js" switcher
import { getItem, preload, checkIsAvailable } from '@/lib/data'

export default async function Page({ params }) {
  const { id } = await params
  // Start loading item data
  preload(id)
  // Perform another asynchronous task
  const isAvailable = await checkIsAvailable()

  return isAvailable ? <Item id={id} /> : null
}

async function Item({ id }) {
  const result = await getItem(id)
  // ...
}
```

## 静态生成动态路由 {#statically-generating-dynamic-routes}

要使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 预渲染动态路由并随时间重新验证它们，请参见[增量静态再生成](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)指南。
