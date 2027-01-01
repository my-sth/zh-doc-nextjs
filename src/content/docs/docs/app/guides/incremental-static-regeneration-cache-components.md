---
title: "结合 Cache Components 使用增量静态再生成"
slug: "docs/app/guides/incremental-static-regeneration-cache-components"
original: "https://nextjs.org/docs/app/guides/incremental-static-regeneration-cache-components"
sourceHash: "71f38b2e689ce136b10bfdbd727b134e1d4c0b5363f38edec81846b496cb4b3b"
---

结合 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 与[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)实现[增量静态再生成（ISR）](/zh-doc-nextjs/docs/app/glossary/#incremental-static-regeneration-isr)，使每个路由的首次访问都能立即获得响应，即使对应 URL 不包含在构建结果中。

构建期间，部分预渲染（Partial Prerendering）将每次渲染分成两部分：

- **App Shell（应用外壳）**：页面中不依赖 URL 数据的通用、可复用部分。
- 其余可静态渲染的内容：针对你在 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 中列出的 URL，生成对应参数专用的预渲染结果。

如果访问的 URL 参数包含在 `generateStaticParams` 中，Next.js 就会从缓存提供完整预渲染的页面。如果参数未被列出，Next.js 会立即提供 App Shell，再使用此时已知的参数在后台升级它。随后访问同一 URL 时，将直接从缓存得到升级后的结果，完全跳过 App Shell。

如果曾在 Pages Router 使用 [ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/) 或 [`fallback: true`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)，那么这就是 Cache Components 中对应的功能。

在 `next.config` 中同时启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 与 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)。每个路由可以导出 [`prefetch = 'partial'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)，改变指向该路由的链接的预取方式，但不会升级 App Shell。

Cache Components 会预渲染一个可包含后备 UI 的静态外壳。对于 `generateStaticParams` 未返回的路径，Next.js 可以按需渲染，并将完成的结果存入 ISR 缓存。

部分预取决定了是否在特定 URL 的渲染完成之前提供后备界面：

- **启用部分预取**：可以在 `<Suspense>` 内部等待 `params`。Next.js 可以立即为未列出的路径提供后备界面，渲染特定 URL 的内容，并把完成的结果存入 ISR 缓存。
- **未启用部分预取**：未列出的路径的第一次请求必须等待特定 URL 的渲染完成。在任何 `<Suspense>` 边界之外等待 `params`（包括由 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 创建的边界），这样 Next.js 才会为该 URL 创建 ISR 条目。

> **提示**：未启用部分预取时，如果在 `<Suspense>` 内等待 `params`，Next.js 会持续提供共享的后备界面，而不是创建 URL 专用的 ISR 条目。路由获取的数据仍可以独立缓存。

```ts filename="next.config.ts" highlight={4-5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

## 示例 {#example}

我们将使用 [Recipe API](https://next-recipe-api.vercel.dev/) 构建商品目录，其中包含分类布局和商品详情页面。以下是本示例使用的资源：

- [演示](https://partial-fallbacks.labs.vercel.dev/)
- [代码](https://github.com/nextjs/partial-fallbacks)

### 准备路由 {#prepare-your-routes}

使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 定义要预渲染的参数值。渲染这些路由时，参数值在构建阶段已知。预渲染过程会构建静态外壳，直到遇到[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或未缓存的数据。更多细节参见[预渲染](/zh-doc-nextjs/docs/app/getting-started/caching/#prerendering)。

分类布局预渲染两个分类：

```tsx filename="app/[category]/layout.tsx" highlight={5-8}
import Link from 'next/link'
import { Suspense } from 'react'
import { getCategory, getTopCategories } from '../lib/data'

export async function generateStaticParams() {
  const categories = await getTopCategories()
  return categories.map((c) => ({ category: c.slug }))
}

async function CategoryHeader({
  params,
}: Pick<LayoutProps<'/[category]'>, 'params'>) {
  const { category } = await params
  const data = await getCategory(category)

  return (
    <div>
      <Link href="/">&larr; All categories</Link>
      <h1>{data?.name ?? 'Category'}</h1>
      {data?.description && <p>{data.description}</p>}
    </div>
  )
}

export default function CategoryLayout(props: LayoutProps<'/[category]'>) {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryHeader params={props.params} />
      </Suspense>
      {props.children}
    </div>
  )
}
```

注意，`CategoryLayout` 自身并没有执行 `await props.params`，而是将 `params` Promise 传给 `<Suspense>` 内的 `CategoryHeader`。`await` 发生在边界内部，因此对于未知分类，Next.js 仍可生成 App Shell。即使分类由 `generateStaticParams` 覆盖，也要将读取参数的操作保留在边界内部。静态已知的参数仍归属于某个 URL，因此在 Suspense 边界上方等待它，会将此布局的 App Shell 绑定到该 URL。关于如何以这种方式组织路由，参见[即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

商品页面会为每个分类预渲染一个商品。`generateStaticParams` 接收父级的 `category` 参数：

```tsx filename="app/[category]/[product]/page.tsx" highlight={5-12}
import { Suspense } from 'react'
import Link from 'next/link'
import { getProduct, getPopularProducts } from '../../lib/data'

export async function generateStaticParams({
  params,
}: {
  params: { category: string }
}) {
  const products = await getPopularProducts(params.category)
  return products.map((p) => ({ product: p.slug }))
}

async function ProductDetails(props: PageProps<'/[category]/[product]'>) {
  const { category, product } = await props.params
  const data = await getProduct(category, product)

  if (!data) {
    return <p>Product not found.</p>
  }

  return (
    <>
      <Link href={`/${category}`} prefetch={true}>
        &larr; Back to products
      </Link>
      <h2>{data.name}</h2>
      <p>${data.price}</p>
      <p>{data.description}</p>
    </>
  )
}

export default function ProductPage(props: PageProps<'/[category]/[product]'>) {
  return (
    <div>
      <Suspense fallback={<div>Loading product...</div>}>
        <ProductDetails {...props} />
      </Suspense>
    </div>
  )
}
```

> **提示**：也可以用 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件代替 JSX 中的 `<Suspense>`。`loading.tsx` 会在路由段边缘放置边界，而内联 `<Suspense>` 允许你将它放在组件树中的任何位置。

数据辅助函数在模块级别使用 `'use cache'`，因此所有导出的函数都被缓存。这使它们的结果能够包含在静态外壳中：

```ts filename="app/lib/data.ts" highlight={1}
'use cache'

const API = 'https://next-recipe-api.vercel.dev'

export async function getCategory(slug: string) {
  const res = await fetch(`${API}/categories/${slug}`)
  if (!res.ok) return null
  return res.json()
}

export async function getProduct(category: string, slug: string) {
  const res = await fetch(`${API}/products/${category}/${slug}`)
  if (!res.ok) return null
  return res.json()
}

export async function getTopCategories() {
  const res = await fetch(`${API}/categories`)
  const categories = await res.json()
  return categories.slice(0, 2)
}

export async function getPopularProducts(category: string) {
  const res = await fetch(`${API}/products?category=${category}`)
  const products = await res.json()
  return products.slice(0, 1)
}
```

如果组件访问 `cookies()` 或 `headers()` 等请求时 API，请将它放在 `<Suspense>` 中。预渲染期间，Next.js 会将最近的后备界面包含在静态外壳中。若还希望组件不被 <code v-pre>&lt;Link prefetch={true}&gt;</code> 预取，请在访问请求时 API 之前等待 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)。参见[保持预取的静态性](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#keep-the-prefetch-static)。

### 构建时 {#at-build-time}

执行 `next build` 时，Next.js 为每个已知分类（`tops`、`shorts`）预渲染布局，另外还执行一次 `await params` 挂起的渲染，生成 `[category]` 的 App Shell。

它还会为每个分类下的已知商品（`tops` 下的 `tee`、`shorts` 下的 `joggers`）预渲染页面，另外执行一次 `await params` 挂起的渲染，生成 `[product]` 的 App Shell。

这些结果组合为：

- `/tops/tee`、`/shorts/joggers`：完整静态页面，两个参数均已知。
- `/tops/[product]`、`/shorts/[product]`：分类标题已渲染，商品显示后备界面。
- `/[category]/[product]`：两者均显示后备界面。

外壳中未知的参数总是位于路由顺序的末尾。URL 不可能在中间有未知段，所以不存在 `/[category]/tee` 的外壳。访问未列出的分类时，无论商品是什么，都将得到 `/[category]/[product]`。

### 运行时 {#at-runtime}

访客导航到 `/tops/tee`。两个参数均已预渲染，访客会得到完整的静态页面。

第一次访问 `/tops/overshirt`。商品 `overshirt` 未知，但分类 `tops` 已预渲染。Next.js 会提供 `/tops/[product]` 的 App Shell，其中分类标题已渲染。商品内容随后以流式方式传输。

第一次访问 `/shoes/basketball-shoes`。两个参数均未预渲染。Next.js 会提供通用的 `/[category]/[product]` App Shell。分类和商品内容均随后以流式方式传输。

首次访问后，Next.js 使用此时已知的参数在后台渲染这些路由。下一位访问相同 URL 的访客将得到升级后的结果。

当指向未列出 URL 的 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 进入视口时，Next.js 会在点击之前即启动后台升级，就像首次访问时一样，因此导航会直接抵达升级后的结果。

指向这些页面的链接需要使用 `prefetch={true}`。默认的 `<Link>` 仅预取 App Shell，同一条路由的多个链接共享该外壳。

> **提示**：自 Next.js 16.3 起，未列出参数的 App Shell 会被直接提供。较早版本会等待完整的服务端渲染完成，再发送响应。

### 等待完整静态输出 {#wait-for-complete-static-output}

对于未列出的参数，[`ensureStatic = 'navigation'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#navigation) 会使第一次请求等待完整的静态页面。如果没有这一要求，Next.js 可以先返回预渲染的后备界面，同时在后台生成页面。Next.js 会保存完成的页面，供后续请求使用。

### 升级产生什么结果 {#what-the-upgrade-produces}

首次访问后，Next.js 会在后台使用已知参数渲染页面，并尝试尽可能向组件树深处推进静态边界：

- 如果所有的数据访问都被缓存，并且所有参数都已解析，升级会生成一个**完整的静态页面**。
- 如果所有参数已解析，但渲染仍会遇到由 `<Suspense>` 边界包裹的未缓存数据或请求时 API（`cookies()`、`headers()`），升级会生成一个**包含这些后备界面的缓存页面**。未缓存或特定请求的部分会在请求时以流式方式传输。

## 选择预渲染哪些内容 {#choosing-what-to-prerender}

并非每个路由都需要预渲染。每预渲染一个页面都会增加构建工作，并产生必须存储和部署的输出。许多路由可能直到下次部署都没有被访问，因而这些工作没有必要。

应使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 预渲染最适合提前准备的路由，例如热门页面或可预测的内容。不常访问的路由会按需生成，并在首次访问后升级，这样便不会为那些可能永远不被请求的页面消耗构建时间和存储。

## 从 Pages Router 迁移 {#coming-from-the-pages-router}

如果你正在从 Pages Router 迁移：

- `getStaticPaths` 中的 `fallback: true` 对应启用部分预取的 Cache Components。访客立即得到 `<Suspense>` 后备界面，Next.js 存储完成的路由供后续访问使用。
- [`fallback: 'blocking'`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-blocking) 对应未启用部分预取的 Cache Components。在 `<Suspense>` 外等待 `params`，使首次请求等待完整路由，Next.js 随后存储该结果供后续访问使用。
- 不再需要 `router.isFallback`。预渲染步骤会生成静态外壳，可以通过 `'use cache'` 进一步扩展它。
- 含有 `revalidate` 的 `getStaticProps` 对应 `'use cache'` 与 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)。
- `getStaticPaths` 对应 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)。

## 下一步 {#next-steps}

- [使用 Cache Components 缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)，了解完整的缓存模型。
- [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)，控制预渲染哪些参数组合。
- [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)，在 App Shell 中提供骨架屏 UI。
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)，了解如何随着数据就绪逐步渲染 UI。
- [自托管](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)，在保留现有 ISR [`cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/) 的同时设置 `'use cache'` 的 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)。

## 相关文档

- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)
- [generateStaticParams](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)
- [loading](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
