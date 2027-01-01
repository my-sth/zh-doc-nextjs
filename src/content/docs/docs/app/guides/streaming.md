---
title: "流式渲染"
slug: "docs/app/guides/streaming"
original: "https://nextjs.org/docs/app/guides/streaming"
sourceHash: "5fa5d929f35ecb06873557385480ab643160a9000dc541771120312cfba20332"
---

## 什么是流式渲染？ {#what-is-streaming}

传统的服务端渲染中，服务器必须先生成完整的 HTML 文档，再开始发送响应。一次缓慢的数据库查询或 API 调用就可能阻塞整个页面。流式渲染改变了这一点：利用[分块传输编码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding)，将已经准备好的响应片段陆续发送给客户端。服务器仍在生成后续内容时，浏览器就能开始渲染 HTML。

当页面同时包含快速生成的静态内容（页头、导航、布局）与较慢的动态内容（个性化数据、分析数据、推荐内容）时，这一点尤为重要。静态部分可以预渲染并由 CDN 提供，立即显示；动态部分则在服务端准备就绪后陆续传输。

React 服务端渲染器按 `<Suspense>` 边界生成 HTML 片段。Next.js 将这一机制集成到 App Router，无需额外配置即可使用流式渲染。

## 示例 {#example}

配套的[流式渲染演示](https://streaming-demo.labs.vercel.dev/)（[源码](https://github.com/nextjs/streaming-demo)）可以直观展示本指南的各个概念：

- 使用 `loading.tsx` 实现页面级流式渲染（骨架屏立即出现，约 2 秒后内容陆续呈现）。
- 使用相互独立完成的同级 `<Suspense>` 边界实现细粒度流式渲染。
- 水合对比：一次阻塞式水合与借助 Suspense 边界拆分的水合。
- 在 Route Handler 中流式传输原始 HTML，同时提前发现 CSS 资源。
- 可配置的 `ReadableStream` API 端点，用于实验分块大小与浏览器缓冲行为。

## App Router 如何传送页面 {#how-the-app-router-delivers-a-page}

浏览器请求页面时，初次加载由两个流协同完成：

### HTML 流 {#the-html-stream}

React 服务端渲染器逐步生成 HTML 片段。页面的静态部分（布局、导航、Suspense 回退内容）最先渲染并立即发送。当某个 `<Suspense>` 边界内的内容准备就绪，例如异步 [Server Component](/zh-doc-nextjs/docs/app/glossary/#server-component) 完成时，React 会将完整 HTML 与内联 `<script>` 标签一并流式发送：一个脚本用新内容替换回退 DOM 节点，另一个携带[组件载荷](#the-component-payload)，以便 React 随后进行水合。浏览器立即执行替换，无需等待页面 JavaScript bundle 加载或水合完成。这就是用户实际看到的效果：页面各区域逐步呈现。

### 组件载荷 {#the-component-payload}

组件载荷（component payload）是组件树的序列化表示，React 利用它对页面进行[水合](/zh-doc-nextjs/docs/app/glossary/#hydration)并处理客户端更新。首次加载时，它嵌入 HTML 流中到达客户端（如上所述）。**客户端导航**时，只获取组件载荷（请求头为 `rsc: 1`），完全不传输 HTML。React 使用它就地更新组件树。

### 静态外壳 {#the-static-shell}

在任何异步工作完成之前就能渲染的内容称为**静态外壳**（static shell）：布局、导航，以及 `<Suspense>` 边界定义的回退 UI。它会立即发送，让用户在动态内容陆续到达时就能看到页面并与之交互。使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，静态外壳在构建阶段预渲染，并由边缘节点立即提供。

> 原文图示：[流式服务端渲染如何工作](https://nextjs.org/docs/app/guides/streaming#the-static-shell)（明暗主题版本）。

每个 `<Suspense>` 边界都是独立的流式传输点。不同边界中的组件独立完成并流式呈现，不会相互阻塞。

## 使用 `loading.js` 实现页面级流式渲染 {#page-level-streaming-with-loadingjs}

最简单的方式是添加 `loading.js` 文件。将它与 `page.js` 放在同一目录，Next.js 就会自动用 `<Suspense>` 边界包裹页面内容，并将你的加载组件用作回退内容。

> 原文图示：[loading.js 特殊文件](https://nextjs.org/docs/app/guides/streaming#page-level-streaming-with-loadingjs)。

```tsx filename="app/dashboard/loading.tsx" switcher
export default function Loading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-48 bg-gray-200 rounded mb-4" />
      <div className="h-4 w-full bg-gray-200 rounded mb-2" />
      <div className="h-4 w-full bg-gray-200 rounded mb-2" />
      <div className="h-4 w-2/3 bg-gray-200 rounded" />
    </div>
  )
}
```

```jsx filename="app/dashboard/loading.js" switcher
export default function Loading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-48 bg-gray-200 rounded mb-4" />
      <div className="h-4 w-full bg-gray-200 rounded mb-2" />
      <div className="h-4 w-full bg-gray-200 rounded mb-2" />
      <div className="h-4 w-2/3 bg-gray-200 rounded" />
    </div>
  )
}
```

在底层，`loading.js` 嵌套于 `layout.js` 内，并将 `page.js` 包裹在 `<Suspense>` 边界中：

> 原文图示：[loading.js 结构概览](https://nextjs.org/docs/app/guides/streaming#page-level-streaming-with-loadingjs)。

这意味着：

- 布局作为静态外壳的一部分立即渲染。
- 加载骨架屏作为 Suspense 的回退内容立即显示。
- 页面组件加载完成后，其 HTML 替换骨架屏。

当页面数据就绪前没有任何有意义的内容可显示时，`loading.js` 就很有用。如果页面必须等待数据才能渲染任何内容，全页骨架屏就是合理的回退方案。

更多细节请参阅 [`loading.js` API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)。

## 使用 `<Suspense>` 实现细粒度流式渲染 {#granular-streaming-with-suspense}

`<Suspense>` 让你精确控制页面哪些部分独立流式渲染。除了全页骨架屏，你还可以将回退内容下放到特定区域，使静态外壳包含更多真实内容。

### 选择回退内容 {#choosing-a-fallback}

添加 `<Suspense>` 边界就意味着接受 React 在内容尚未就绪时可能展示其回退内容。即使你认为不太可能需要回退，也应该选择你愿意向用户展示的内容。

对于可见内容，请提供明确的 `fallback`，并使用与最终布局匹配的加载提示或骨架屏。省略 `fallback` 或设置 `fallback={null}` 会在加载期间留下空白区域，并可能在内容出现时引发[布局偏移](#cls-cumulative-layout-shift)。

在有意不显示内容时使用 `fallback={null}`。例如分析统计、隐藏输入框或元数据标记等不可见工作。如果周围 UI 仍可使用，并且为装饰性指示器预留了所需空间，可选装饰指示器也适合空回退。

对于包裹文档主体的边界，空回退意味着接受初始加载状态为全页空白。仅在整个文档都必须等待请求时数据，例如[动态 viewport](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/#with-cache-components)，且能够接受这段延迟时才使用。对于可独立加载的内容，让周围的外壳保持可见，为加载区域单独设置回退即可。

### 调试布局偏移 {#debug-layout-shifts}

使用 [Chrome Performance 面板中的 Layout shifts 轨道](https://developer.chrome.com/docs/devtools/performance/reference#layout-shifts)查看什么内容发生了移动以及何时移动。如果需要在 React 树中找到回退组件，可[使用 `agent-browser` 列出 Suspense 边界](/zh-doc-nextjs/docs/app/guides/ai-agents/react-introspection/#list-suspense-boundaries)。

### 静态内容周围何时会显示回退 {#when-a-fallback-shows-around-static-content}

`<Suspense>` 边界内完全静态的内容通常属于首次绘制的一部分，不会渲染回退内容。但当页面有大量 HTML 时，React 可能先在原位置渲染回退，再把边界内容放到同一文档的后面，让浏览器在全部 HTML 到达之前就有内容可以绘制。预渲染页面也有相同的行为，因为它们的 HTML 由同一个渲染器生成。

只有浏览器在接收并解析内容之前完成绘制时，回退才会可见。这在慢速网络或性能较低的设备上更容易发生。此时访客会在剩余 HTML 传输期间看到你为边界设计的加载状态。React 随后会暂缓展示内容，以便将准备时间相近的边界[一起显示](https://react.dev/reference/react/Suspense#caveats)。它最多每 300ms 展示一次内容，因此回退至少会在屏幕上停留这么长时间。

仅直接访问页面时的 HTML 具有这种行为。客户端导航使用[组件载荷](#the-component-payload)进行渲染，所以边界中的静态内容会直接出现，不显示回退。

若要检查静态内容周围的边界，请在浏览器开发者工具中限制网络速度并重新加载页面。如果该边界的回退出现，就说明 React 将其内容安排在文档后面。关于必须出现在首次绘制中的内容应放在哪里，请参阅 [LCP](#lcp-largest-contentful-paint)。

### 使用同级边界实现并行流式渲染 {#parallel-streaming-with-sibling-boundaries}

当多个组件执行异步工作（获取数据、读取数据库）时，将每个组件分别包裹在自己的 `<Suspense>` 边界中。每个边界的异步工作完成后就独立流式呈现，无论以什么顺序完成，都不会相互阻塞：

```tsx filename="app/dashboard/page.tsx" switcher
import { Suspense } from 'react'
import { Revenue } from './revenue'
import { RecentOrders } from './recent-orders'
import { Recommendations } from './recommendations'

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid grid-cols-2 gap-4">
        <Suspense fallback={<p>Loading revenue...</p>}>
          <Revenue />
        </Suspense>
        <Suspense fallback={<p>Loading orders...</p>}>
          <RecentOrders />
        </Suspense>
      </div>
      <Suspense fallback={<p>Loading recommendations...</p>}>
        <Recommendations />
      </Suspense>
    </div>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { Suspense } from 'react'
import { Revenue } from './revenue'
import { RecentOrders } from './recent-orders'
import { Recommendations } from './recommendations'

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid grid-cols-2 gap-4">
        <Suspense fallback={<p>Loading revenue...</p>}>
          <Revenue />
        </Suspense>
        <Suspense fallback={<p>Loading orders...</p>}>
          <RecentOrders />
        </Suspense>
      </div>
      <Suspense fallback={<p>Loading recommendations...</p>}>
        <Recommendations />
      </Suspense>
    </div>
  )
}
```

在这个示例中，如果 `Revenue` 在 200ms 内完成，`RecentOrders` 在 1s 内完成，而 `Recommendations` 在 3s 内完成，用户就能在各区域的数据准备就绪后立即看到它们。

### 嵌套边界实现逐层展示细节 {#nested-boundaries-for-progressive-detail}

可以嵌套 `<Suspense>` 边界，形成分层加载体验。例如商品页面先立即传输页头，然后传输商品详情，最后传输评论：

```tsx filename="app/product/[id]/page.tsx" switcher
import { Suspense } from 'react'
import { ProductDetails } from './product-details'
import { Reviews } from './reviews'

export async function generateStaticParams() {
  const products = await getTopProducts()
  return products.map((product) => ({ id: product.id }))
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div>
      <h1>Product</h1>
      <Suspense fallback={<p>Loading product details...</p>}>
        <ProductDetails id={id} />
        <Suspense fallback={<p>Loading reviews...</p>}>
          <Reviews productId={id} />
        </Suspense>
      </Suspense>
    </div>
  )
}
```

```jsx filename="app/product/[id]/page.js" switcher
import { Suspense } from 'react'
import { ProductDetails } from './product-details'
import { Reviews } from './reviews'

export async function generateStaticParams() {
  const products = await getTopProducts()
  return products.map((product) => ({ id: product.id }))
}

export default async function ProductPage({ params }) {
  const { id } = await params

  return (
    <div>
      <h1>Product</h1>
      <Suspense fallback={<p>Loading product details...</p>}>
        <ProductDetails id={id} />
        <Suspense fallback={<p>Loading reviews...</p>}>
          <Reviews productId={id} />
        </Suspense>
      </Suspense>
    </div>
  )
}
```

外层边界显示“Loading product details...”直到 `ProductDetails` 完成。之后内层边界变为可见，显示“Loading reviews...”直到 `Reviews` 完成。这就实现了渐进式呈现。

### 将动态数据访问下放 {#push-dynamic-access-down}

要让尽可能多的内容立即流式呈现，关键是将动态数据访问推迟到实际需要它的组件中。这适用于 `params`、`searchParams`、`cookies()`、`headers()` 与数据请求。如果在布局或页面顶部对其中任何一项使用 `await`，该位置以下的所有组件都会变成动态内容，无法作为静态外壳的一部分预渲染。

应向下传递 Promise，让使用它的组件在 `<Suspense>` 边界内解析它：

```tsx filename="app/dashboard/layout.tsx" switcher
import { Suspense } from 'react'
import { Nav } from './nav'
import { UserMenu } from './user-menu'
import { cookies } from 'next/headers'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = cookies() // Start the work, but don't await

  return (
    <div>
      <Nav>
        <Suspense fallback={<p>Loading user...</p>}>
          <UserMenu cookiePromise={cookieStore} />
        </Suspense>
      </Nav>
      {children}
    </div>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher
import { Suspense } from 'react'
import { Nav } from './nav'
import { UserMenu } from './user-menu'
import { cookies } from 'next/headers'

export default function DashboardLayout({ children }) {
  const cookieStore = cookies() // Start the work, but don't await

  return (
    <div>
      <Nav>
        <Suspense fallback={<p>Loading user...</p>}>
          <UserMenu cookiePromise={cookieStore} />
        </Suspense>
      </Nav>
      {children}
    </div>
  )
}
```

在这个示例中，`<Nav>` 和 `{children}` 作为静态外壳的一部分渲染，因为布局中没有任何内容需要等待。仅 `<UserMenu>` 在解析 cookie 的 Promise 时挂起。如果在布局顶部执行 `await cookies()`，则整个布局及其子组件的预渲染都会被阻塞。

相同原则也适用于 `params` 和 `searchParams`。不要在页面层解构它们，而应将 Promise 传给需要该值的组件：

```tsx filename="app/shop/[category]/page.tsx" switcher
import { Suspense } from 'react'
import { Hero } from './hero'
import { ProductGrid } from './product-grid'

export async function generateStaticParams() {
  const categories = await getCategories()
  return categories.map((c) => ({ category: c.slug }))
}

export default function ShopPage({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  return (
    <div>
      <Hero />
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductGrid paramsPromise={params} />
      </Suspense>
    </div>
  )
}
```

```jsx filename="app/shop/[category]/page.js" switcher
import { Suspense } from 'react'
import { Hero } from './hero'
import { ProductGrid } from './product-grid'

export async function generateStaticParams() {
  const categories = await getCategories()
  return categories.map((c) => ({ category: c.slug }))
}

export default function ShopPage({ params }) {
  return (
    <div>
      <Hero />
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductGrid paramsPromise={params} />
      </Suspense>
    </div>
  )
}
```

`<Hero />` 作为静态外壳的一部分绘制。只有 `<ProductGrid>` 在需要类别时解析 `params`，且只在自己的边界内挂起。

还可以用 `.then()` 就地解包 Promise，让子组件接收普通值而不是 Promise：

```tsx filename="app/shop/[category]/page.tsx" switcher
<Suspense fallback={<p>Loading products...</p>}>
  {params.then(({ category }) => (
    <ProductGrid category={category} />
  ))}
</Suspense>
```

```jsx filename="app/shop/[category]/page.js" switcher
<Suspense fallback={<p>Loading products...</p>}>
  {params.then(({ category }) => (
    <ProductGrid category={category} />
  ))}
</Suspense>
```

这样既简化了 `ProductGrid`（接收 `string` 而不是 `Promise`），又将 `params` 的访问延迟到了 Suspense 边界内部。

### 何时使用 `loading.js` 或 `<Suspense>` {#when-to-use-loadingjs-vs-suspense}

| | `loading.js` | `<Suspense>` |
| --- | --- | --- |
| **范围** | 整个页面 | 任意组件 |
| **设置** | 添加一个文件即可 | 显式包裹组件 |
| **导航** | 预取为即时回退内容 | 默认不预取 |
| **适合场景** | 没有数据就无法渲染内容的页面 | 大多数页面，进行细粒度控制 |

优先使用靠近动态数据访问位置的显式 `<Suspense>` 边界。预渲染器遇到动态工作时，会沿组件树向上查找最近的 Suspense 边界。如果找不到，构建将因[阻塞路由错误](https://nextjs.org/docs/messages/blocking-prerender-dynamic)而失败。组件树高处的 `loading.js` 是有效边界，框架会找到它并停止查找，但整个页面就只能回退到全页骨架屏，而不是细粒度流式呈现。

### 流式传输过程中的错误处理 {#error-handling-mid-stream}

如果组件在流式传输开始后抛出错误，最近的 [`error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) 边界会捕获该错误，并在出错组件的位置渲染错误 UI。页面其余部分保持不变，只替换发生错误的区域。

由于 HTTP 状态码（`200 OK`）已经随第一块响应发送，因此无法再更改为 `4xx` 或 `5xx`。错误完全在流式传输的 HTML 内部处理。关于这一限制，请参阅 [HTTP 契约](#the-http-contract)。

## 向客户端流式传输数据 {#streaming-data-to-the-client}

可以在 [Server Component](/zh-doc-nextjs/docs/app/glossary/#server-component) 中启动请求，将尚未完成的 Promise 作为 prop 传给 [Client Component](/zh-doc-nextjs/docs/app/glossary/#client-component)。Promise 可以按需穿过任意多层组件。只有调用 React [`use`](https://react.dev/reference/react/use) API 读取值的组件需要被 `<Suspense>` 边界包裹：

```tsx filename="app/dashboard/page.tsx" switcher
import { Suspense } from 'react'
import { StatsChart } from './stats-chart'

type Stats = { revenue: number; orders: number }

async function getStats(): Promise<Stats> {
  const res = await fetch('https://api.example.com/stats')
  return res.json()
}

export default function Dashboard() {
  // Start the fetch during server render, don't await it
  const statsPromise = getStats()

  return (
    <Suspense fallback={<p>Loading chart...</p>}>
      <StatsChart dataPromise={statsPromise} />
    </Suspense>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { Suspense } from 'react'
import { StatsChart } from './stats-chart'

async function getStats() {
  const res = await fetch('https://api.example.com/stats')
  return res.json()
}

export default function Dashboard() {
  // Start the fetch during server render, don't await it
  const statsPromise = getStats()

  return (
    <Suspense fallback={<p>Loading chart...</p>}>
      <StatsChart dataPromise={statsPromise} />
    </Suspense>
  )
}
```

```tsx filename="app/dashboard/stats-chart.tsx" switcher
'use client'

import { use } from 'react'

type Stats = { revenue: number; orders: number }

export function StatsChart({ dataPromise }: { dataPromise: Promise<Stats> }) {
  const stats = use(dataPromise)

  return <div>{/* render chart with stats */}</div>
}
```

```jsx filename="app/dashboard/stats-chart.js" switcher
'use client'

import { use } from 'react'

export function StatsChart({ dataPromise }) {
  const stats = use(dataPromise)

  return <div>{/* render chart with stats */}</div>
}
```

回退内容随静态外壳立即发送。当 Promise 完成时，React 将完整 HTML 流式传输到页面中。

### 在组件树中共享 Promise {#sharing-a-promise-across-the-tree}

当多个组件需要相同的数据时，仅启动一次请求，然后通过 context provider 传递 Promise，使子树中的任意组件都可以通过 `use()` 解析它：

```tsx filename="app/layout.tsx"
import { getUser } from '@/lib/data'
// Stores the promise in React context for the subtree
import { UserProvider } from './user-provider'

export default function Layout({ children }: { children: React.ReactNode }) {
  const userPromise = getUser()

  return <UserProvider userPromise={userPromise}>{children}</UserProvider>
}
```

完整模式请参阅[在 Context Provider 中使用 React 的 `use`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#using-reacts-use-within-a-context-provider)。

## 在 Route Handlers 中流式传输 {#streaming-in-route-handlers}

上述模式依靠 React 和 Suspense 流式传输 UI。在 React 渲染之外，[Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 可以利用 Web Streams API 流式传输原始响应。这适用于 Server-Sent Events（SSE）、大型文件生成，或任何希望数据逐步到达的响应：

```ts filename="app/api/stream/route.ts" switcher
export async function GET() {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < 10; i++) {
        controller.enqueue(encoder.encode(`Chunk ${i + 1}\n`))
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
```

```js filename="app/api/stream/route.js" switcher
export async function GET() {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < 10; i++) {
        controller.enqueue(encoder.encode(`Chunk ${i + 1}\n`))
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
```

在浏览器中直接访问此路由，或使用 `curl`，即可看到数据块逐个到达：

```bash
curl http://localhost:3000/api/stream
```

也可以流式传输文件，而不必将完整文件加载到内存。使用 `FileHandle.readableWebStream()` 直接从文件获取 Web `ReadableStream`：

```ts filename="app/api/download/route.ts" switcher
import { open } from 'node:fs/promises'

export async function GET() {
  const file = await open('/path/to/large-file.csv')

  return new Response(file.readableWebStream(), {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="data.csv"',
    },
  })
}
```

```js filename="app/api/download/route.js" switcher
import { open } from 'node:fs/promises'

export async function GET() {
  const file = await open('/path/to/large-file.csv')

  return new Response(file.readableWebStream(), {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="data.csv"',
    },
  })
}
```

更多构建流式端点的细节请参阅 [Route Handler API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)。

关于从语言模型流式传输文本的示例，请参阅[如何调用 AI 模型](/zh-doc-nextjs/docs/app/guides/ai-models/)。

## 流式渲染与 Web Vitals {#streaming-and-web-vitals}

[Web Vitals](https://web.dev/articles/vitals) 是 Google 用于衡量用户体验的一组指标。流式渲染会直接影响其中若干指标。

### TTFB 和 FCP {#ttfb-and-fcp}

不使用流式渲染时，服务器要等待全部数据就绪才发送 HTML，因此 TTFB 等于最慢查询所需的时间。使用流式渲染时，静态外壳准备就绪即可发送。TTFB 缩短至布局和回退内容的渲染耗时。浏览器立即绘制静态外壳，从而使 FCP 与数据获取耗时解耦。

### LCP（最大内容绘制） {#lcp-largest-contentful-paint}

如果 LCP 元素（首屏主图、主标题、商品照片）位于 Suspense 边界内，那么在边界内容完成替换之前无法绘制它。该元素取决于服务器渲染它所需的工作，而不是初始服务器响应时间。展示它还会带来客户端开销：React 随边界 HTML 流式发送一个小型内联脚本，只有该脚本执行后内容才会出现。

数据获取不是边界延迟 LCP 元素的唯一原因。对于 HTML 很多的页面，回退也可能[出现在静态内容周围](#when-a-fallback-shows-around-static-content)。参阅 React 文档中[什么会激活 Suspense 边界](https://react.dev/reference/react/Suspense#what-activates-a-suspense-boundary)。

> **提示：** 一条经验法则是，只要存在 Suspense 边界，React 就可能使用它。网络缓慢或 CPU 繁忙时，并发渲染可能在你意料之外回退到该边界。添加边界就意味着接受这种可能，所以不要添加并不需要的边界。

为了让 LCP 保持较快：

- 将 LCP 元素放在 Suspense 边界**外部**或**上层**，使其作为静态外壳的一部分渲染。
- 对于已知的 LCP 图片，如果需要在浏览器发现对应 `<img>` 元素之前开始加载，请使用 `next/image` 的 [`preload`](/zh-doc-nextjs/docs/app/api-reference/components/image/#preload) prop。参阅[图片加载指南](/zh-doc-nextjs/docs/app/api-reference/components/image/#preload)，了解如何选择预加载、立即加载与获取优先级。预加载控制图片何时获取，而不是何时绘制。边界内部的图片仍然需要等待内容替换。
- 对于非图片 LCP 元素（文本、标题），将其渲染在 Suspense 边界外部。

### CLS（累积布局偏移） {#cls-cumulative-layout-shift}

Suspense 回退被已就绪的内容替换时，浏览器会重新计算页面布局。如果回退与最终内容大小不同，周围的布局就会发生偏移。要尽可能减少 CLS：

- 设计与最终内容**尺寸一致**的骨架屏回退。高度和宽度与最终卡片网格匹配的骨架屏能阻止布局偏移。
- 在 Suspense 边界周围使用固定高度或最小高度容器，在内容到达前预留空间。

### INP（交互到下一次绘制） {#inp-interaction-to-next-paint}

流式渲染支持[选择性水合](https://react.dev/reference/react-dom/client/hydrateRoot)：React 在组件流式到达时分别对其水合，并优先水合用户正在交互的内容。每个 `<Suspense>` 边界都是一个水合单元。如果没有边界，React 将在一次阻塞处理中水合整个页面。有了边界，水合就会拆分成较小的任务，并将执行权让给浏览器，保持主线程响应。[配套演示](https://streaming-demo.labs.vercel.dev/hydration-single)可以对比单次阻塞式水合与使用 Suspense 边界的[拆分水合](https://streaming-demo.labs.vercel.dev/hydration-split)。

### 提前发现资源 {#early-resource-discovery}

静态外壳的第一块 HTML 就包含 `<link>` 和 `<script>` 标签。服务器还在生成内容时，浏览器便可以立即发现并开始获取 CSS、JavaScript 和字体。资源获取发生在服务器处理请求的过程中，而不是等它处理完毕之后。

在上述[仪表盘示例](#parallel-streaming-with-sibling-boundaries)中，`<h1>` 在外壳中渲染（有益于 LCP）；每个数据区域分别在自己的 Suspense 边界后流式传输（由于水合被拆分，有益于 INP）；骨架屏回退预留空间（有益于 CLS）。

## HTTP 契约 {#the-http-contract}

一旦流式传输开始，HTTP 响应头（包括状态码）就已经发送给客户端。**流式传输开始后无法修改状态码或响应头。** 本节的所有行为都源于这一基本限制。

### 状态码 {#status-codes}

当 `<Suspense>` 回退被渲染或组件挂起时，服务器必须确定 `200 OK` 状态，才能开始发送 HTML 流。如果流式传输途中触发 [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)，Next.js 无法回头将状态更改为 `404`。它会改为向流式 HTML 中注入 `<meta name="robots" content="noindex">`，让搜索引擎不索引页面。同样，传输中途的 [`redirect()`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/) 会变成客户端重定向，而不是 HTTP 重定向响应头。

### 流式传输何时开始？ {#when-does-streaming-start}

当 Suspense 回退开始渲染（例如 `loading.tsx`），或组件在 `<Suspense>` 边界下挂起时，响应体开始流式传输。若要返回 `404`，请将 `notFound()` 放到边界之前：

```tsx filename="app/post/[slug]/page.tsx" switcher
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { PostContent } from './post-content'

export async function generateStaticParams() {
  const posts = await getPublishedPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const exists = await checkSlugExists(slug) // Fast existence check
  if (!exists) notFound() // Returns a 404 before streaming starts

  return (
    <Suspense fallback={<p>Loading post...</p>}>
      <PostContent slug={slug} />
    </Suspense>
  )
}
```

```jsx filename="app/post/[slug]/page.js" switcher
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { PostContent } from './post-content'

export async function generateStaticParams() {
  const posts = await getPublishedPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({ params }) {
  const { slug } = await params
  const exists = await checkSlugExists(slug) // Fast existence check
  if (!exists) notFound() // Returns a 404 before streaming starts

  return (
    <Suspense fallback={<p>Loading post...</p>}>
      <PostContent slug={slug} />
    </Suspense>
  )
}
```

> **提示：** 使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，Next.js 在运行请求时检查的过程中发送预渲染外壳，以及预加载 CSS、字体、图片的响应头。即使外壳没有可见 UI 或路由设置了 `instant = false`，也会开始发送 `200` 响应。稍后调用 `notFound()` 仍会渲染未找到页面的 UI，并添加 `noindex`。
>
> 若要在请求时返回 `404`，请在页面渲染前使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。Proxy 还可以在开始渲染前重定向、重写或直接返回响应。在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/) 中配置的重定向也在页面渲染前执行。

### 机器人与爬虫 {#bots-and-crawlers}

只能处理 HTML 的机器人和爬虫需要元数据出现在初始 HTML 的 `<head>` 中。Next.js 会根据 user agent 识别它们，在流式传输页面内容之前等待 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 完成。完整浏览器和可以处理 DOM 的爬虫则能接收与页面内容一起到达的[流式元数据](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#streaming-metadata)。

可以使用 [`htmlLimitedBots`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/) 配置选项自定义哪些机器人使用阻塞式元数据。更多细节请参阅 [`loading.js` 的 SEO 章节](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#seo)。

#### Cache Components {#cache-components}

使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，访客和支持 DOM 的爬虫立即收到预渲染外壳，动态内容在就绪后陆续到达。仅支持 HTML 的机器人跳过预渲染外壳，动态渲染页面，以便将元数据放在 `<head>` 中。元数据完成后，其余页面内容仍然可以流式传输。

如果预渲染外壳依赖仅在预渲染期间存在的输入，例如构建时数据或在请求时环境中不可访问的值，请留意这一差异。访客及支持 DOM 的爬虫无需重新执行这些代码就能收到外壳，但仅支持 HTML 的机器人会动态重新渲染它。因此，人类访客能够正常加载的页面，爬虫可能无法渲染。确保外壳依赖的全部数据在请求时也可访问。

## 哪些因素会影响流式传输？ {#what-can-affect-streaming}

服务器与客户端之间的任何一层如果缓冲响应，都可能削弱流式传输的收益。服务器可能已经逐步生成全部 HTML，但如果代理、CDN 甚至客户端本身收集了所有数据块才进行渲染，用户看到的就是一次延迟的完整响应，而非渐进式渲染。

### 反向代理 {#reverse-proxies}

Nginx 等反向代理默认缓冲响应。将 `X-Accel-Buffering` 响应头设置为 `no`，即可禁用缓冲：

```js filename="next.config.js"
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*{/}?',
        headers: [
          {
            key: 'X-Accel-Buffering',
            value: 'no',
          },
        ],
      },
    ]
  },
}
```

### CDN {#cdns}

内容分发网络可能缓冲整个响应后才转发给客户端。请查看 CDN 提供商关于流式传输支持的文档。有些需要特定配置或套餐才能透传分块响应。

### 无服务器平台 {#serverless-platforms}

并非所有 serverless 环境都支持流式传输。例如 AWS Lambda 必须显式启用[响应流式传输模式](https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html)（该模式不是默认设置）。Vercel 原生支持流式传输。

### 压缩 {#compression}

Gzip 和 Brotli 压缩可能在输出前缓冲内部数据块，因为压缩算法需要足够的数据才能高效压缩。这会增加第一块可见内容的延迟。如果发现流式传输延迟，请检查压缩层是否足够积极地将缓冲数据输出。

### 客户端 {#clients}

客户端也可能进行缓冲。[Safari/WebKit](https://bugs.webkit.org/show_bug.cgi?id=252413) 在接收到 1024 字节之前会缓冲流式响应，所以非常小的响应可能一次性绘制，而非逐步呈现。真实应用的布局、样式和脚本很容易超过这一阈值，因此它只影响极简演示或很小的 Route Handler 响应。

`curl` 等命令行工具也默认缓冲。虽然 `-N` 参数禁用了输出缓冲，但 `curl` 仍依靠换行符将行输出到终端。如果流发送的是不带换行的块，即使使用 `-N` 也可能看上去像停滞不动。

### 验证流式传输是否正常工作 {#verifying-that-streaming-works}

本节介绍如何确认 HTTP 响应确实经过你的基础设施分块到达。关于如何设计有意义的加载状态与有效放置 Suspense 边界，请参阅[使用 `<Suspense>` 实现细粒度流式渲染](#granular-streaming-with-suspense)和 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 指南。

**检查 Network 面板。** 在 Chrome DevTools 中选中文档请求，查看 Timing 分解。如果 Content Download（下载内容）阶段很长而 Time to First Byte（首字节时间）很早，就说明响应是流式到达的，而不是一次性到达。

**观察原始数据块。** 若要准确查看服务器何时发送了哪些内容，可以使用一个小脚本读取响应流。观察带时间信息的数据块时，它比 `curl` 更可靠，因为 `curl` 有自己的缓冲行为：

```js filename="stream-observer.mjs"
const res = await fetch(
  'https://streaming-demo.labs.vercel.dev/suspense-demo',
  {
    headers: { 'Accept-Encoding': 'identity' },
  }
)

const reader = res.body.getReader()
const decoder = new TextDecoder()
let i = 0
const start = Date.now()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  console.log(`\nchunk ${i++} (+${Date.now() - start}ms)\n`)
  console.log(decoder.decode(value))
}
```

执行 `node stream-observer.mjs`。对于有两个同级 Suspense 边界的页面（比如[配套演示的 Suspense 页面](https://streaming-demo.labs.vercel.dev/suspense-demo)），会看到类似输出：

```text filename="Terminal"
chunk 0 (+0ms)    # Static shell: <head>, CSS, nav, fallback skeletons,
                  # <template id="B:0"> and <template id="B:1"> placeholders,
                  # bootstrap scripts
chunk 1 (+170ms)  # Component payload (self.__next_f.push) for hydration
chunk 2 (+1000ms) # Weather widget: payload + <div hidden id="S:0"> (swaps B:0)
chunk 3 (+3000ms) # Analytics dashboard: payload + <div hidden id="S:1"> (swaps B:1)
```

`<template id="B:0">` 标记是 Suspense 回退占位符。边界完成时，React 流式发送一个包含完整 HTML 的 `<div hidden id="S:0">`，以及将它替换到页面中的脚本。时间戳显示每个边界独立完成。

> **提示：** `Accept-Encoding: identity` 请求头禁用压缩，让数据块不会被压缩层缓冲。

**对比机器人请求。** 在同一个脚本中添加机器人 user agent：`headers: { 'User-Agent': 'Twitterbot/1.0', 'Accept-Encoding': 'identity' }`。此时 `await fetch()` 本身会阻塞到完整渲染结束（本页面约 3 秒），因为服务器会等待完成整个文档后才发送响应。随后响应体一次性到达，不再有分散的 `+1000ms` / `+3000ms` 时间戳：

```text filename="Terminal"
chunk 0 (+0ms) # Entire document in a single burst, after fetch() already waited
```

这就是[机器人与爬虫](#bots-and-crawlers)的行为：服务器等待完整渲染，发送一次完整的 HTML 文档，而不是流式传输。

### 平台支持 {#platform-support}

| 部署方式 | 支持情况 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 支持 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 支持 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 不支持 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

详细配置说明请参阅[自托管指南](/zh-doc-nextjs/docs/app/guides/self-hosting/#streaming-and-suspense)。

## 总结 {#summary}

触发流式渲染的是**你的代码**：异步工作、非确定性输出或运行时数据。框架遇到这些情况时，沿组件树向上查找一个 `<Suspense>` 边界作为回退。所有位于这些边界上方的内容构成[静态外壳](#the-static-shell)，并立即发送。每个边界完成后，React 将结果流式传输到页面中。

两个关键决策是**缓存什么**和**在哪里放置 Suspense 边界**。使用 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存可以缓存的内容，以扩大静态外壳。将动态访问下放到需要其数据的组件，并用 `<Suspense>` 包裹这些组件。其余内容都成为外壳的一部分。

若想逐步在已有路由上应用这些模式，参阅[优化静态外壳](/zh-doc-nextjs/docs/app/guides/optimizing-the-static-shell/)。

## 延伸阅读 {#further-reading}

- [RSC Explorer](https://rscexplorer.dev/)：用于探索组件载荷格式，观察 React 如何从流式数据块重建组件树的交互工具。
- [web.dev 上的 Streams API](https://web.dev/articles/streams)：介绍 Route Handlers 中流式传输底层使用的 Web Streams API。
- [分块传输编码（MDN）](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding)：支持流式响应的 HTTP/1.1 机制。
- [browser.engineering](https://browser.engineering/)：深入了解浏览器处理网络响应、渲染与渐进式显示的机制。
- [防止水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)：在浏览器绘制之前，使用特定于客户端的值（语言区域、主题、持久化状态）更新服务端渲染的 HTML。


相关 API 参考与指南：

- [loading.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)：loading.js 文件的 API 参考。
- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)：了解如何获取数据，以及如何流式传输依赖这些数据的内容。
- [链接和导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/)：了解预取、预渲染和客户端导航等内置导航优化如何工作，以及如何优化动态路由和慢速网络下的导航。
- [自托管](/zh-doc-nextjs/docs/app/guides/self-hosting/)：了解如何在 Node.js 服务器、Docker 镜像或静态 HTML 文件（静态导出）上自托管 Next.js 应用。
- [渲染理念](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)：了解 Next.js 如何将静态与动态渲染视为组件层面的连续谱，以及这对部署的意义。
- [AI 模型](/zh-doc-nextjs/docs/app/guides/ai-models/)：使用 AI SDK 在 Next.js Route Handler 中构建流式 AI 端点，然后通过 AI Gateway 或其他供应商连接并测试模型。
