---
title: "保持页面静态"
slug: "docs/app/guides/keeping-pages-static"
original: "https://nextjs.org/docs/app/guides/keeping-pages-static"
sourceHash: "db7b7102908ec2873ed2904cbbdd522e263b8b87d19e55c73b253e4b5cd1ecfa"
---

在引入 [Cache Components（缓存组件）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 之前，`dynamic = 'force-static'`、`dynamic = 'force-dynamic'` 和 `dynamic = 'error'` 等[路由段配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic) 会为整条路由选择一种渲染模式。Cache Components 让同一条路由能够结合预渲染 UI、缓存内容以及在请求时渲染的请求特定内容。

对于需要个性化的路由，这种灵活性很有用。当一条路由的部分或全部内容必须避免请求时的服务端渲染，以便让性能和计算成本更可预测时，请使用 [`ensureStatic`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)。

## 决定哪些内容应保持静态 {#decide-what-should-stay-static}

静态输出不依赖于特定请求的数据。Next.js 可以在请求到来之前生成它，并在不同请求之间复用。

启用[部分预取（Partial Prefetching）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)后，路由输出会分三个[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)逐步可用：

1. 默认的 `<Link>` 加载[应用外壳（App Shell）](/zh-doc-nextjs/docs/app/glossary/#app-shell)。
2. `<Link prefetch={true}>` 还可以加载与该链接 URL 对应的内容。
3. 点击链接后，导航过程渲染剩余的所有内容。

每个 `ensureStatic` 级别都会将静态要求延伸到其中一个阶段。在下图中，灰色表示静态输出，蓝色表示可以在请求时渲染的内容。

:::info[原文图例]
图中依次展示 Shell、Prefetch、Navigation 三个阶段，以及每种 ensureStatic 取值如何将静态要求延伸至对应阶段。
[查看官网原图](https://nextjs.org/docs/app/guides/keeping-pages-static#decide-what-should-stay-static)
:::

根据哪些请求必须只使用静态输出来选择级别：

- `'shell'`：默认 `<Link>` 加载的应用外壳。
- `'prefetch'`：应用外壳以及 `<Link prefetch={true}>` 的[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，其中可以包含该链接的 [URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data)，例如 `params`。
- `'navigation'`：整条路由，包括用户导航后返回的响应。

## 示例 {#example}

以下示例为一家网上商店的三个部分添加静态要求：共享购物车、商品详情页和公开购买指南。

```txt
app/
├── store/
│   ├── layout.tsx         # Shared layout with the cart
│   ├── page.tsx           # Product catalog
│   └── products/
│       └── [slug]/
│           └── page.tsx   # Product details and cart status
├── guides/
│   └── [id]/
│       └── page.tsx       # Editorial buying guides
└── ui/
    ├── cart.tsx
    └── product.tsx
lib/
└── guides.ts
```

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 和[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：

```ts filename="next.config.ts" highlight={4,5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

### 第 1 步：加载静态应用外壳 {#step-1-load-a-static-app-shell}

商店的共享布局显示访客购物车中的商品数量。`CartButton` 在服务端读取 Cookie 获取数量：

```tsx filename="app/ui/cart.tsx"
import { cookies } from 'next/headers'

export async function CartButton() {
  const value = Number((await cookies()).get('cart-count')?.value ?? 0)
  return <button>Cart ({value})</button>
}
```

布局将 `CartButton` 放在 `<Suspense>` 内部，在渲染当前数量期间提供一个静态的后备内容：

```tsx filename="app/store/layout.tsx"
import Link from 'next/link'
import { Suspense } from 'react'
import { CartButton } from '@/app/ui/cart'

export default function StoreLayout({ children }: LayoutProps<'/store'>) {
  return (
    <>
      <nav>
        <Link href="/store">Products</Link>
        <Link href="/guides">Buying guides</Link>
        <Suspense fallback={<button>Cart (0)</button>}>
          <CartButton />
        </Suspense>
      </nav>
      <main>{children}</main>
    </>
  )
}
```

导航和购物车后备内容由所有访客共享。在用户点击前，加载指向商店的链接不应在服务端渲染个性化的购物车数量。添加 `ensureStatic = 'shell'`，让默认的 `<Link>` 只请求静态应用外壳：

```tsx filename="app/store/layout.tsx" highlight={5}
import Link from 'next/link'
import { Suspense } from 'react'
import { CartButton } from '@/app/ui/cart'

export const ensureStatic = 'shell'

export default function StoreLayout({ children }: LayoutProps<'/store'>) {
  // ...
}
```

现在，默认的商店 `<Link>` 会从静态输出中加载导航和 `Cart (0)` 后备内容。直到后续的逐链接预取或导航提出请求，服务端才会渲染当前购物车数量。这避免了用户可能根本不会点击的链接产生请求时的服务端计算。

> **提示**：如果只有 `CartButton` 需要从应用外壳中延迟，可以在该子树内调用 [`await prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)。这里的要求适用于整个商店外壳，包括未来的修改，因此布局使用 `ensureStatic = 'shell'`。

### 第 2 步：预取静态商品详情 {#step-2-prefetch-static-product-details}

每个商品详情页结合了可跨访客复用的详情和依赖于当前访客的购物车操作。`ProductDetails` 通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存查询，而 `ProductCartStatus` 读取 Cookie，检查商品是否已经在购物车中：

```tsx filename="app/ui/product.tsx"
import { cookies } from 'next/headers'
import { db } from '@/lib/db'

type Params = Promise<{ slug: string }>

export async function ProductDetails({ params }: { params: Params }) {
  const { slug } = await params
  const product = await getProduct(slug)
  return <h1>{product.name}</h1>
}

export async function ProductCartStatus({ params }: { params: Params }) {
  const { slug } = await params
  const cart = (await cookies()).get('cart')?.value?.split(',') ?? []
  return (
    <button>{cart.includes(slug) ? 'Remove from cart' : 'Add to cart'}</button>
  )
}

async function getProduct(slug: string) {
  'use cache'
  return db.product.findUniqueOrThrow({ where: { slug } })
}
```

商品路由利用 [`generateStaticParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 预渲染商品目录中的商品 URL。不同的 `<Suspense>` 边界使商品详情可以与静态购物车后备内容一起呈现：

```tsx filename="app/store/products/[slug]/page.tsx"
import { Suspense } from 'react'
import { ProductCartStatus, ProductDetails } from '@/app/ui/product'

export function generateStaticParams() {
  return [{ slug: 'coffee-grinder' }]
}

export default function ProductPage({
  params,
}: PageProps<'/store/products/[slug]'>) {
  return (
    <>
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductDetails params={params} />
      </Suspense>
      <Suspense fallback={<button>Add to cart</button>}>
        <ProductCartStatus params={params} />
      </Suspense>
    </>
  )
}
```

默认商品链接加载包含商品后备内容的应用外壳。由于商品详情已经预渲染，商品目录可以通过设置 `prefetch={true}` 在点击前就包含这些详情：

```tsx filename="app/store/page.tsx"
<Link href="/store/products/coffee-grinder" prefetch={true}>
  Coffee grinder
</Link>
```

每个可见的 `prefetch={true}` 链接都可能渲染 `ProductCartStatus`，为该商品提供个性化购物车操作。因此，包含 20 个可见商品的网格可能在用户点击任何商品之前就触发 20 次请求时服务端渲染。

添加 `ensureStatic = 'prefetch'`，使每次商品预取都仅使用静态输出：

```tsx filename="app/store/products/[slug]/page.tsx" highlight={4}
import { Suspense } from 'react'
import { ProductCartStatus, ProductDetails } from '@/app/ui/product'

export const ensureStatic = 'prefetch'

export default function ProductPage({
  params,
}: PageProps<'/store/products/[slug]'>) {
  // ...
}
```

现在每次商品预取都包含缓存的商品详情和静态的 **Add to cart**（加入购物车）后备内容，不会触发请求时的服务端渲染。当前购物车状态在用户点击链接之后才会渲染。

`ensureStatic` 的取值覆盖整条路由，包括导出它的路由段上方的布局。对于商品路由，`'prefetch'` 也会使商店布局在逐链接预取阶段保持静态。

> **提示**：如果只有 `ProductCartStatus` 需要从逐链接预取中延迟，可以在读取 Cookie 之前调用 [`await navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)。这里要求每次商品预取都避免请求时服务端渲染，因此页面使用 `ensureStatic = 'prefetch'`。

### 第 3 步：预渲染购买指南 {#step-3-prerender-the-buying-guides}

商店还提供公开的购买指南。每篇指南从数据库读取内容，并根据 Cookie 应用主题：

```tsx filename="app/guides/[id]/page.tsx"
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { getGuide } from '@/lib/guides'

export default function GuidePage({ params }: PageProps<'/guides/[id]'>) {
  return (
    <Suspense fallback={<p>Loading guide...</p>}>
      <Guide params={params} />
    </Suspense>
  )
}

async function Guide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guide = await getGuide(id)
  const theme = (await cookies()).get('theme')?.value
  return <article data-theme={theme}>{guide.content}</article>
}
```

现有的 `getGuide()` 辅助函数执行数据库查询：

```ts filename="lib/guides.ts"
import { db } from '@/lib/db'

export async function getGuide(id: string) {
  return db.guide.findUniqueOrThrow({ where: { id } })
}
```

目前，`next build` 会为商店路由和购买指南生成部分预渲染结果：

```text filename="Terminal"
Route (app)
├   /guides/[id]
│ └ ◐ /guides/[id]
├ ◐ /store
└   /store/products/[slug]
  ├ ◐ /store/products/[slug]
  └ ◐ /store/products/coffee-grinder

◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

商店和商品路由中，请求特定的购物车 UI 会在之后渲染，因此部分输出符合预期。购买指南是公开的编辑内容页面，理应返回完整的静态输出，而不进行请求时的服务端渲染。添加 `ensureStatic = 'navigation'`：

```diff filename="app/guides/[id]/page.tsx"
  import { Suspense } from 'react'
  import { cookies } from 'next/headers'

+ export const ensureStatic = 'navigation'

  export default function GuidePage({ params }) {
    // ...
  }
```

再次执行 `next build` 时，Next.js 首先报告动态路由没有提供任何用于预渲染的参数值：

```bash filename="Terminal"
Error: Page "/guides/[id]": `ensureStatic = "navigation"` requires an exported `generateStaticParams()` function.
Learn more: https://nextjs.org/docs/messages/generate-static-params#with-ensurestatic
    at ignore-listed frames
> Build error occurred
Error: Failed to collect page data for /guides/[id]
```

导出 `generateStaticParams()`，返回至少一个购买指南 ID。Next.js 会在构建期间预渲染返回的 ID，也可以在其他允许的 ID 首次被请求时生成页面，并保存结果供后续请求使用。使用 `'navigation'` 时，首次请求会等待完整的静态页面，而不是流式返回后备内容。参见[使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/#at-runtime)。

添加一个返回待预渲染指南 ID 的辅助函数：

```ts filename="lib/guides.ts"
export async function getGuideIds() {
  const guides = await db.guide.findMany({ select: { id: true } })
  return guides.map(({ id }) => id)
}
```

```tsx filename="app/guides/[id]/page.tsx" highlight={3,7-10}
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { getGuide, getGuideIds } from '@/lib/guides'

export const ensureStatic = 'navigation'

export async function generateStaticParams() {
  const ids = await getGuideIds()
  return ids.map((id) => ({ id }))
}

export default function GuidePage({ params }: PageProps<'/guides/[id]'>) {
  return (
    <Suspense fallback={<p>Loading guide...</p>}>
      <Guide params={params} />
    </Suspense>
  )
}

async function Guide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guide = await getGuide(id)
  const theme = (await cookies()).get('theme')?.value
  return <article data-theme={theme}>{guide.content}</article>
}
```

`generateStaticParams()` 提供了参数值，但指南仍包含未缓存的工作以及与特定请求相关的工作。下一次构建会报告路由无法完全静态化：

```bash filename="Terminal"
Error: Route "/guides/[id]": Next.js encountered uncached or runtime data on a route that must be fully static.

This route is configured to be fully static, but uncached or runtime data prevents it from being fully prerendered.

Ways to fix this:
  - [cache] For uncached data (`fetch`, database calls): cache the access with `"use cache"` (does not apply to `connection()`)
  - [remove] Remove the data access
  - [client] Read the data on the client

Learn more: https://nextjs.org/docs/messages/static-route-dynamic
    at Suspense (<anonymous>)
    at body (<anonymous>)
    at html (<anonymous>)
```

构建能够指出受影响的路由，但堆栈帧不包含数据访问的源代码位置。为了在修复时获得带有源映射的代码片段，启动 `next dev` 并打开 `/guides/coffee`。如果只能运行构建，请使用 [`next build --debug-prerender`](/zh-doc-nextjs/docs/app/guides/building/#debug-prerender-errors)。

开发错误浮层首先指向未缓存的数据库查询：

```ts filename="lib/guides.ts" highlight={1}
return db.guide.findUniqueOrThrow({ where: { id } })
```

它给出了三种处理未缓存数据的方法：

- [缓存数据](https://nextjs.org/docs/messages/static-route-dynamic#cache-the-data)：在异步数据函数中使用 `"use cache"`，缓存数据库查询结果。
- [移除数据访问](https://nextjs.org/docs/messages/static-route-dynamic#remove-the-data-access)：移除 `await connection()`，直接返回内容。
- [在客户端读取数据](https://nextjs.org/docs/messages/static-route-dynamic#read-the-data-on-the-client)：使用 `'use client'` 和 `useSWR('/api')`，将获取的数据传给内容组件。

购买指南内容可以跨访客共享，因此选择 **Cache（缓存）** 修复方案能够维持页面的静态要求。将 [`'use cache'` 指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 添加到 `getGuide()`，让 Next.js 复用查询结果：

```ts filename="lib/guides.ts" highlight={9}
import { db } from '@/lib/db'

export async function getGuideIds() {
  const guides = await db.guide.findMany({ select: { id: true } })
  return guides.map(({ id }) => id)
}

export async function getGuide(id: string) {
  'use cache'
  return db.guide.findUniqueOrThrow({ where: { id } })
}
```

缓存查询之后，浮层指向剩余的请求特定值：

```tsx filename="app/guides/[id]/page.tsx" highlight={1}
const theme = (await cookies()).get('theme')?.value
```

现在浮层列出针对运行时数据的修复方案：

- [移除数据访问](https://nextjs.org/docs/messages/static-route-runtime#remove-the-data-access)：移除 `const store = await cookies()`，直接返回内容。
- [在客户端读取数据](https://nextjs.org/docs/messages/static-route-runtime#read-the-data-on-the-client)：使用 `'use client'`、`use(browser('Read cookie'))` 和 `document.cookie.match(/cart=/)`。

购买指南不需要访客特定的主题，因此移除 Cookie 访问：

```diff filename="app/guides/[id]/page.tsx"
  import { Suspense } from 'react'
- import { cookies } from 'next/headers'
  import { getGuide, getGuideIds } from '@/lib/guides'

  // ...

  async function Guide({ params }) {
    const { id } = await params
    const guide = await getGuide(id)
-   const theme = (await cookies()).get('theme')?.value
-   return <article data-theme={theme}>{guide.content}</article>
+   return <article>{guide.content}</article>
  }
```

当数据库查询已经缓存、请求特定的主题已经移除时，`next build` 会为列出的指南生成完整静态页面：

```text filename="Terminal"
Route (app)
├   /guides/[id]
│ ├ ◐ /guides/[id]
│ └ ○ /guides/coffee
├ ◐ /store
└   /store/products/[slug]
  ├ ◐ /store/products/[slug]
  └ ◐ /store/products/coffee-grinder

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

现在指定的指南已完全预渲染。对于未列出的指南 ID，首次请求会等待 Next.js 生成并存储完整的静态页面。购买指南不再进行请求时的服务端渲染，而未来违反这一要求的修改会被 `ensureStatic` 报告。

现在商店从静态应用外壳加载共享导航，在逐链接预取中包含缓存的商品详情而不触发服务端渲染，并为购买指南返回完整的静态输出。个性化购物车数据仍然会在需要时渲染。

## 后续步骤 {#next-steps}

- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#defer-work-to-a-later-stage)，控制单个子树何时渲染。
- [确保即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)，验证客户端导航至商店时是否立即显示 UI。
- [迁移至 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)，替换已有应用中诸如 `dynamic = 'force-static'` 的路由级配置。

## API 参考 {#api-reference}

要求整条路由保持静态输出，或延迟某个子树中的工作。

- [ensureStatic](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)
- [prefetch](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)
- [navigation](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)
