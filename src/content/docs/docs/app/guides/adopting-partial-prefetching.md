---
title: "采用局部预取"
slug: "docs/app/guides/adopting-partial-prefetching"
original: "https://nextjs.org/docs/app/guides/adopting-partial-prefetching"
sourceHash: "190709900d13a672d3dec7dcb4b376d5ee8616459ac1c879ccddf92edfa8aa8f"
---

[局部预取（Partial Prefetching）](/zh-doc-nextjs/docs/app/glossary/#partial-prefetching)改变了 `<Link>` 为缓存组件路由下载的内容。启用局部预取后，`<Link>` 会预取路由的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)（应用外壳），即静态内容以及不依赖 URL 的缓存内容。Next.js 为每个路由构建一个 App Shell，并在指向该路由的每个链接之间复用它，而不是像以前一样分别预取每个链接。

如果需要预取 App Shell 之外的内容，可以通过 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 启用[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。此时预取可以解析依赖 `params`、`searchParams` 或完整 URL 的、特定于 URL 的缓存内容。

在此过程中，Next.js 会在开发环境中呈现[即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)洞察，指明需要修改的链接或路由。

> **补充说明**：只有启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，局部预取才生效。

## 使用迁移 Skill（推荐） {#use-the-adoption-skill-recommended}

[`next-partial-prefetching-adoption`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-partial-prefetching-adoption) Skill 可以指导编码 Agent 完成迁移。它会检查 `<Link prefetch={true}>` 的使用，在生产测试环境可用时使用 [`instant()` 测试](#verify-prefetched-ui-with-tests)记录应保留的预取 UI，之后启用开关并检查各路由是否存在本指南所述的洞察。

安装 Skill：

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-partial-prefetching-adoption
```

然后向 Agent 提供此提示词：

```prompt
Adopt Partial Prefetching in this project using the next-partial-prefetching-adoption skill.
```

## 或手动迁移 {#or-adopt-by-hand}

要手动迁移现有应用：

1. [检查现有完整预取](#migrate-existing-full-prefetches)，确定各目标页面中哪些部分应继续预取。可使用 [`instant()` 测试](#verify-prefetched-ui-with-tests)添加回归测试覆盖。
2. [启用 `partialPrefetching`](#enable-partial-prefetching)。对于大型迁移，可以在全局开关仍关闭时[逐步采用](#adopting-incrementally)。[预取期间的动态数据](https://nextjs.org/docs/messages/instant-link-prefetch-partial)洞察会识别仍使用旧式完整预取的各个目标页面。
3. [将 URL 数据移至 Suspense 边界内部](#move-url-data-behind-suspense)，解决 [Suspense 外部的 URL 数据](https://nextjs.org/docs/messages/instant-shell-url-data)洞察。
4. 可以选择在导航后流式加载还不够理想的路由上[预取 URL 数据](#prefetching-url-data)。

两种洞察仅在开发环境中可用，绝不会阻止构建。它们出现在开发浮层中，并提供链接至相应修复文档的修复卡片。如果路由尚未准备好迁移，可以在其 page 或 layout 中导出 [`instant = false`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)，使其退出即时导航校验，之后再回来处理。

## 启用局部预取 {#enable-partial-prefetching}

> **补充说明**：在现有应用中启用局部预取之前，应先检查 [`<Link prefetch={true}>`](#migrate-existing-full-prefetches) 提供的 UI。这些链接使用旧式完整预取，启用局部预取会改变它们的行为。

在 `next.config.ts` 中启用 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：

```ts filename="next.config.ts" highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

启用开关后，使用默认行为、`prefetch="auto"` 或 `prefetch={true}` 的链接会预取目标页面的 App Shell。设置 `prefetch={true}` 的链接还可以解析特定于 URL 的缓存内容，但不再包含旧式完整预取中的未缓存动态内容。新项目不需要检查即可启用开关，因为没有旧式完整预取需要迁移。

> **补充说明**：启用 `cacheComponents` 而未指定 `partialPrefetching` 时，Next.js 会输出警告，要求将其设为 `true` 或 `false`。仅在遵循本指南迁移期间保留之前的预取行为时设为 `false`。下一主要版本会全面启用这两个功能，并移除这些选项。

## `<Link>` 的行为变化 {#what-changes-for-link}

| `<Link>` 属性 | 之前（缓存组件默认行为） | 局部预取启用后 |
| --- | --- | --- |
| `<Link href="/x">` | 预取缓存的页面渲染结果。 | 预取 `/x` 的共享 App Shell。 |
| `<Link href="/x" prefetch>` | 预取缓存的页面渲染结果**以及**所有动态内容。 | 预取 App Shell，若 `/x` 读取特定 URL 的缓存内容，通过[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)预取该内容。 |
| `<Link href="/x" prefetch={false}>` | 对此链接禁用预取。 | 不变，仍然禁用。 |

App Shell 在指向给定路由的所有链接间共享，不受动态 params 影响，因此渲染多个指向同一目标的 `<Link>` 并不会让工作量成倍增加。

## 迁移现有完整预取 {#migrate-existing-full-prefetches}

在采用局部预取之前，实际 `prefetch` 值为 `true` 的 `<Link>` 会预取完整目标页面，包括未缓存动态内容。这包括 `prefetch={true}`、无值的 `prefetch` 属性，以及解析为 `true` 的封装组件或条件属性。默认值、`prefetch="auto"` 和 `prefetch={false}` 不使用旧式完整预取。

旧式完整预取可能包含超过导航所需的 UI。大多数情况下，目标页面顶部的主要内容应在导航前可用，而次要或频繁变化的内容可以随后流式传输。

> **补充说明**：`cookies()` 和 `headers()` 不会将预取与 URL 绑定。它们因会话而异，而非因链接而异，因此 App Shell 仍承载会话内容。只有 `params` 和 `searchParams` 是[ URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data)，它们因链接而异，不能包含在共享 App Shell 中。

### 通过测试验证预取 UI {#verify-prefetched-ui-with-tests}

要以编程方式验证迁移，可以用 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 测试捕获在现有完整预取中应保持可用的 UI。测试准确的源链接，因为指向相同目标的不同链接可能使用不同的预取设置：

```ts filename="e2e/product-navigation.test.ts" highlight={7-16}
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('preserves the prefetched product summary', async ({ page }) => {
  await page.goto('/products')

  await instant(page, async () => {
    const link = page.getByRole('link', { name: 'Baseball Cap' })
    await expect(link).toBeVisible()
    await link.click()
    await page.waitForURL((url) => url.pathname === '/products/baseball-cap')

    await expect(
      page.getByRole('heading', { name: 'Baseball Cap' })
    ).toBeVisible()
    await expect(page.getByTestId('product-summary')).toBeVisible()
  })
})
```

在禁用 `partialPrefetching` 的生产构建上运行这一基准测试，因为自动预取不会在 `next dev` 中运行。迁移目标页面后再次运行相同测试。如果失败，说明所选 UI 不再被预取。缓存应保持可用的可复用数据或子树，并将通过的测试作为回归覆盖保留。

### 静态或已缓存内容 {#static-or-cached-content}

输出已经包含在 App Shell 中。移除现在已多余的 `prefetch={true}`：

```tsx filename="app/nav.tsx"
// Before
<Link href="/about" prefetch={true}>About</Link>
// After
<Link href="/about">About</Link>
```

### 未缓存内容 {#uncached-content}

使用 `use cache` 缓存它，使其包含在 App Shell 中，再从链接移除 `prefetch={true}`：

```tsx filename="app/products/page.tsx" switcher
// Before
export default async function Page() {
  const res = await fetch('https://api.example.com/products')
  return <ProductList products={await res.json()} />
}
```

```jsx filename="app/products/page.js" switcher
// Before
export default async function Page() {
  const res = await fetch('https://api.example.com/products')
  return <ProductList products={await res.json()} />
}
```

```tsx filename="app/products/page.tsx" switcher
// After - cached, so the App Shell carries it
async function getProducts() {
  'use cache'
  const res = await fetch('https://api.example.com/products')
  return res.json()
}

export default async function Page() {
  return <ProductList products={await getProducts()} />
}
```

```jsx filename="app/products/page.js" switcher
// After - cached, so the App Shell carries it
async function getProducts() {
  'use cache'
  const res = await fetch('https://api.example.com/products')
  return res.json()
}

export default async function Page() {
  return <ProductList products={await getProducts()} />
}
```

> **补充说明**：App Shell 承载 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间至少为 5 分钟的缓存内容，上述 `default` 配置档及除 `seconds` 之外的所有预设均符合此条件。生命周期更短的内容会在导航后流式进入。参见[预渲染行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)。

### 会话内容 {#session-content}

依赖 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 或 [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 的内容因会话而异，而非因链接而异，[会话数据在 App Shell 中解析](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#include-session-data-in-the-shell)，因此缓存的会话内容仍会被包含。应在缓存函数外读取会话值并传入，然后从链接中移除 `prefetch={true}`：

```tsx filename="app/dashboard/page.tsx" switcher
// Before
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function TeamTopics() {
  const team = (await cookies()).get('team')?.value
  const topics = await db.topics.forTeam(team)
  return <TopicList topics={topics} />
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <TeamTopics />
    </Suspense>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
// Before
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function TeamTopics() {
  const team = (await cookies()).get('team')?.value
  const topics = await db.topics.forTeam(team)
  return <TopicList topics={topics} />
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <TeamTopics />
    </Suspense>
  )
}
```

```tsx filename="app/dashboard/page.tsx" switcher
// After - the lookup is cached behind the session value
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function getTopics(team: string | undefined) {
  'use cache'
  return db.topics.forTeam(team)
}

async function TeamTopics() {
  const team = (await cookies()).get('team')?.value
  return <TopicList topics={await getTopics(team)} />
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <TeamTopics />
    </Suspense>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
// After - the lookup is cached behind the session value
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function getTopics(team) {
  'use cache'
  return db.topics.forTeam(team)
}

async function TeamTopics() {
  const team = (await cookies()).get('team')?.value
  return <TopicList topics={await getTopics(team)} />
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <TeamTopics />
    </Suspense>
  )
}
```

### URL 数据 {#url-data}

[URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data)（`params`、`searchParams`）因链接而异，因此依赖它的内容无法包含在共享 App Shell 中，而是在导航之后从 `<Suspense>` 边界内部流式进入。链接保留 `prefetch={true}`；[预取 URL 数据](#prefetching-url-data)介绍如何在点击之前预取该内容。

### 实时内容 {#real-time-content}

实时内容的预取结果在点击时就已经过时，因此无需保留。移除 `prefetch={true}`，让内容从 `<Suspense>` 边界内部流式进入。

| 目标页面 | 建议 |
| --- | --- |
| [完全静态，或内容已缓存](#static-or-cached-content) | 移除现在多余的 `prefetch={true}`。 |
| [之前提供的、希望在点击前保留的未缓存内容](#uncached-content) | 使用 `use cache` 缓存，再移除 `prefetch={true}`。 |
| [之前提供的依赖 `cookies()` 或 `headers()` 的内容](#session-content) | 缓存依赖会话值的查询，然后移除 `prefetch={true}`。 |
| [读取 URL 数据，或包含依赖它的缓存内容](#url-data) | 保留 `prefetch={true}`，在点击前解析内容。 |
| [提供必须对每次请求保持最新的实时内容](#real-time-content) | 移除 `prefetch={true}`，让内容流式进入。 |

## 逐步采用 {#adopting-incrementally}

迁移不必一次性完成。[`prefetch = 'partial'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/) 会改变指向单个路由的链接预取方式，因此全局开关关闭时，可以独立迁移并部署每个目标页面。

目标页面尚未启用局部预取时，`prefetch={true}` 会执行旧式完整预取。在开发环境下通过此类链接导航，会呈现[预取期间的动态数据](https://nextjs.org/docs/messages/instant-link-prefetch-partial)洞察，指明目标页面及其修复方案：

:::info[原文修复卡片]
- [启用局部预取](https://nextjs.org/docs/messages/instant-link-prefetch-partial#opt-into-partial-prefetching)：`// page.tsx or layout.tsx`，`export const prefetch = 'partial'`。
- [使用默认预取](https://nextjs.org/docs/messages/instant-link-prefetch-partial#use-the-default-prefetch)：`<Link href="/dashboard">Dashboard</Link>`。
:::

每张卡片均可点击，并打开包含模式、代码示例与权衡的页面。

1. 从一个目标页面开始。保留需要预取的 UI，并采用[上述模式](#migrate-existing-full-prefetches)更新 `prefetch={true}` 链接。然后向该页面或布局添加 `export const prefetch = 'partial'`，即可消除所有指向这个路由的链接的洞察。

   ```tsx filename="app/dashboard/page.tsx" switcher
   // Before
   export default function Page() {
     return <Dashboard />
   }
   ```

   ```jsx filename="app/dashboard/page.js" switcher
   // Before
   export default function Page() {
     return <Dashboard />
   }
   ```

   ```tsx filename="app/dashboard/page.tsx" switcher
   // After - adopted without the global flag
   export const prefetch = 'partial'

   export default function Page() {
     return <Dashboard />
   }
   ```

   ```jsx filename="app/dashboard/page.js" switcher
   // After - adopted without the global flag
   export const prefetch = 'partial'

   export default function Page() {
     return <Dashboard />
   }
   ```

> **补充说明**：如果 page 或 layout 已调用 [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)，请改用其他名称导入，例如 `import { prefetch as prefetchStage } from 'next/cache'`，以免与导出的 `prefetch` 冲突。

2. 部署变更。指向已迁移目标页面的链接加载 App Shell，洞察仍会在尚未迁移的目标页面出现。
3. 重复，直至范围内每个目标页面都已迁移，然后[启用全局开关](#enable-partial-prefetching)。

> **补充说明**：启用全局开关也会开始[升级未列出的 params 对应的 App Shell](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)，逐路由导出不具备这一行为。对于包含 `generateStaticParams` 的路由，首次访问该函数未返回的每个 URL 时会触发后台渲染，并写入 ISR 缓存。

逐路由的 `prefetch = 'partial'` 导出现在已经多余。使用 [`remove-partial-prefetch`](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#remove-partial-prefetch) codemod 一次性移除它们，该工具会删除每个 `page` 和 `layout` 中的 `export const prefetch = 'partial'`：

```bash filename="Terminal"
npx @next/codemod@canary remove-partial-prefetch ./app
```

> **补充说明**：对于使用 `src/` 的项目，传入 `./src/app`。路径错误时会报告 `0 ok` 而不是失败，因此请检查文件数量。

该 codemod 只移除 `'partial'` 值，保留 `prefetch = 'force-disabled'` 等其他值。

## 将 URL 数据移到 Suspense 边界内部 {#move-url-data-behind-suspense}

启用开关后，Next.js 会在开发期间导航时校验每个 App Shell。App Shell 在指向一个路由的所有链接之间共享，因此不能包含属于单个 URL 的数据。在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界外读取 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) 或 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) 会将外壳绑定至链接的 URL，并呈现 [Suspense 外部的 URL 数据](https://nextjs.org/docs/messages/instant-shell-url-data)洞察，指明路由和修复方案：

:::info[原文修复卡片]
- [包裹在 Suspense 中或移入 Suspense](https://nextjs.org/docs/messages/instant-shell-url-data#wrap-in-or-move-into-suspense)：`<Suspense fallback={…}><Details params={params} /></Suspense>`。
- [允许路由阻塞](https://nextjs.org/docs/messages/instant-shell-url-data#allow-blocking-route)：`// page.tsx or layout.tsx`，`export const instant = false`。
:::

此洞察从不阻止构建，所以启用开关之后随时可以完成这轮修复。使用 `next dev` 加载每个路由进行检查。

修复方法是将路由中与 URL 无关的部分保留在边界之外，并将对 `params` 或 `searchParams` 的读取移至包裹在 `<Suspense>` 内的子组件：

```tsx filename="app/products/[slug]/page.tsx" switcher
// Before - awaiting params at the top ties the App Shell to one URL
export default async function Page({ params }: PageProps<'/products/[slug]'>) {
  const { slug } = await params
  const product = await getProduct(slug)
  return (
    <ProductLayout>
      <Details product={product} />
    </ProductLayout>
  )
}
```

```jsx filename="app/products/[slug]/page.js" switcher
// Before - awaiting params at the top ties the App Shell to one URL
export default async function Page({ params }) {
  const { slug } = await params
  const product = await getProduct(slug)
  return (
    <ProductLayout>
      <Details product={product} />
    </ProductLayout>
  )
}
```

```tsx filename="app/products/[slug]/page.tsx" switcher
// After - pass the promise down without awaiting it
import { Suspense } from 'react'
import { ProductDetails } from './product-details'

export default function Page({ params }: PageProps<'/products/[slug]'>) {
  return (
    <ProductLayout>
      <Suspense fallback={<DetailsSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </ProductLayout>
  )
}
```

```jsx filename="app/products/[slug]/page.js" switcher
// After - pass the promise down without awaiting it
import { Suspense } from 'react'
import { ProductDetails } from './product-details'

export default function Page({ params }) {
  return (
    <ProductLayout>
      <Suspense fallback={<DetailsSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </ProductLayout>
  )
}
```

子组件在边界内部等待 Promise：

```tsx filename="app/products/[slug]/product-details.tsx" switcher
export async function ProductDetails({
  params,
}: Pick<PageProps<'/products/[slug]'>, 'params'>) {
  const { slug } = await params
  const product = await getProduct(slug)
  return <Details product={product} />
}
```

```jsx filename="app/products/[slug]/product-details.js" switcher
export async function ProductDetails({ params }) {
  const { slug } = await params
  const product = await getProduct(slug)
  return <Details product={product} />
}
```

边界之外的所有内容都保留在共享 App Shell 中，只有 URL 特定区域在每次导航时渲染。再次加载或导航至该路由，确认洞察消失，并且页面仍然能呈现有意义的 UI。

> **补充说明**：在 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 中读取 `params` 或 `searchParams` 时，呈现的是 [`generateMetadata()` 中的 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-metadata-runtime)洞察。

## 预取 URL 数据 {#prefetching-url-data}

依赖 [URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data)（`params`、`searchParams`）的内容无法包含在共享 App Shell 中，因此在导航之后流式传输。[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/) 会为设置 `prefetch={true}` 的链接提前在点击前解析它，代价是每个可预取链接都触发一次服务端调用。想让内容在预取时可解析，请使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存读取数据所依赖的内容。以读取 `searchParams` 的搜索页面为例：

```tsx filename="app/search/page.tsx" switcher
// Before - the results stream in after navigation
import { Suspense } from 'react'

async function getResults(query: string) {
  const res = await fetch(`https://api.example.com/search?q=${query}`)
  return res.json()
}

async function Results({
  searchParams,
}: Pick<PageProps<'/search'>, 'searchParams'>) {
  const { q } = await searchParams
  return <ResultList results={await getResults(q)} />
}

export default function Page({ searchParams }: PageProps<'/search'>) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}
```

```jsx filename="app/search/page.js" switcher
// Before - the results stream in after navigation
import { Suspense } from 'react'

async function getResults(query) {
  const res = await fetch(`https://api.example.com/search?q=${query}`)
  return res.json()
}

async function Results({ searchParams }) {
  const { q } = await searchParams
  return <ResultList results={await getResults(q)} />
}

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}
```

```tsx filename="app/search/page.tsx" switcher
// After - the results are cached and prefetched behind the resolved searchParams
import { Suspense } from 'react'

async function getResults(query: string) {
  'use cache'
  const res = await fetch(`https://api.example.com/search?q=${query}`)
  return res.json()
}

async function Results({
  searchParams,
}: Pick<PageProps<'/search'>, 'searchParams'>) {
  const { q } = await searchParams
  return <ResultList results={await getResults(q)} />
}

export default function Page({ searchParams }: PageProps<'/search'>) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}
```

```jsx filename="app/search/page.js" switcher
// After - the results are cached and prefetched behind the resolved searchParams
import { Suspense } from 'react'

async function getResults(query) {
  'use cache'
  const res = await fetch(`https://api.example.com/search?q=${query}`)
  return res.json()
}

async function Results({ searchParams }) {
  const { q } = await searchParams
  return <ResultList results={await getResults(q)} />
}

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}
```

[优化预取指南](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)介绍何时值得付出这项成本，以及运行时读取数据背后的缓存模式。

## 接下来 {#next-steps}

进一步了解预取与即时导航：

- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)
- [partialPrefetching 配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)
- [prefetch 路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)
