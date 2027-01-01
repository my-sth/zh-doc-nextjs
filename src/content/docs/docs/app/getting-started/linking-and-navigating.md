---
title: "链接与导航"
slug: "docs/app/getting-started/linking-and-navigating"
original: "https://nextjs.org/docs/app/getting-started/linking-and-navigating"
sourceHash: "a30d9cbd459ad230ba9b60ce2a7d41df365233789cc9fd6ba183283d114367de"
---

在 Next.js 中，路由默认在服务端渲染。这通常意味着客户端必须等到服务端响应，才能显示新的路由。Next.js 内置[预取](#prefetching)、[流式传输](#streaming)和[客户端路由过渡](#client-side-transitions)，让导航保持快速、流畅。

本指南介绍 Next.js 中导航的工作原理，以及如何针对[动态路由](#dynamic-routes-without-loadingtsx)和[慢速网络](#slow-networks)优化导航体验。

## 导航如何工作 {#how-navigation-works}

要理解 Next.js 中的导航原理，先熟悉以下概念会很有帮助：

- [服务端渲染](#server-rendering)
- [预取](#prefetching)
- [流式传输](#streaming)
- [客户端路由过渡](#client-side-transitions)

### 服务端渲染 {#server-rendering}

在 Next.js 中，[布局与页面](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)默认是 [React 服务端组件](https://react.dev/reference/rsc/server-components)。首次导航和后续导航时，[服务端组件载荷](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#how-do-server-and-client-components-work-in-nextjs)都会先在服务端生成，再发送给客户端。

根据服务端渲染发生的*时机*，可以分为两类：

- **预渲染（Prerendering）**：发生在构建时或[重新验证（revalidation）](/zh-doc-nextjs/docs/app/getting-started/revalidating/)期间，结果会被缓存。
- **动态渲染（Dynamic Rendering）**：在收到客户端请求时，按请求进行渲染。

服务端渲染的代价是，在显示新路由之前，客户端必须等待服务端响应。Next.js 通过[预取](#prefetching)用户可能访问的路由，以及执行[客户端路由过渡](#client-side-transitions)，来缓解这一延迟。

> **提示：** 首次访问时还会生成 HTML。

### 预取 {#prefetching}

预取是指在用户导航至某个路由之前，提前在后台加载该路由。这让应用中的路由切换感觉近乎即时，因为用户点击链接时，渲染下一路由所需的数据已经在客户端可用。

当通过 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)链接的路由进入用户视口时，Next.js 会自动预取这些路由。

```tsx filename="app/layout.tsx" switcher
import Link from 'next/link'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <nav>
          {/* Prefetched when the link is hovered or enters the viewport */}
          <Link href="/blog">Blog</Link>
          {/* No prefetching */}
          <a href="/contact">Contact</a>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import Link from 'next/link'

export default function Layout({ children }) {
  return (
    <html>
      <body>
        <nav>
          {/* Prefetched when the link is hovered or enters the viewport */}
          <Link href="/blog">Blog</Link>
          {/* No prefetching */}
          <a href="/contact">Contact</a>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

具体预取多少路由内容，取决于路由是静态的还是动态的：

- **静态路由**：预取整个路由。
- **动态路由**：跳过预取；如果存在 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)，则部分预取该路由。

通过跳过或部分预取动态路由，Next.js 避免让服务端为用户可能永远不会访问的路由做无用功。然而，在导航之前等待服务端响应，会给用户造成应用没有响应的印象。

[查看官方图例：不使用流式传输时的服务端渲染](https://nextjs.org/docs/app/getting-started/linking-and-navigating#prefetching)。

> **提示：** 如需了解完整的预取行为，包括如何按链接控制预取，以及采用[局部预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)后行为如何变化，请参阅[预取指南](/zh-doc-nextjs/docs/app/guides/prefetching/)。若要在链接预取中包含依赖 URL 的内容，请参阅[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

为了改善动态路由的导航体验，可以使用[流式传输](#streaming)。

### 流式传输 {#streaming}

流式传输允许服务端在动态路由的各部分准备就绪后立即将其发送给客户端，而无须等待整个路由渲染完成。这意味着即使页面的某些部分仍在加载，用户也能更早看到内容。深入了解 Next.js 中的流式传输原理，请参阅[流式传输指南](/zh-doc-nextjs/docs/app/guides/streaming/)。

对于动态路由，这意味着它们可以被**部分预取**，即共享布局与加载骨架屏可以提前请求。

[查看官方图例：使用流式传输时服务端渲染的工作方式](https://nextjs.org/docs/app/getting-started/linking-and-navigating#streaming)。

要使用流式传输，在路由文件夹内创建 `loading.tsx`：

[查看官方图例：loading.js 特殊文件](https://nextjs.org/docs/app/getting-started/linking-and-navigating#streaming)。

```tsx filename="app/dashboard/loading.tsx" switcher
export default function Loading() {
  // Add fallback UI that will be shown while the route is loading.
  return <LoadingSkeleton />
}
```

```jsx filename="app/dashboard/loading.js" switcher
export default function Loading() {
  // Add fallback UI that will be shown while the route is loading.
  return <LoadingSkeleton />
}
```

在内部，Next.js 会自动使用 `<Suspense>` 边界包裹 `page.tsx` 的内容。路由加载期间会显示预取好的回退 UI，实际内容准备就绪后便会替换它。

> **提示：** 你还可以使用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 为嵌套组件创建加载 UI。

使用 `loading.tsx` 的好处：

- 用户能够立即导航，并获得视觉反馈。
- 共享布局保持可交互，导航可以被中断。
- 改善 Core Web Vitals：[TTFB](https://web.dev/articles/ttfb)、[FCP](https://web.dev/articles/fcp) 和 [TTI](https://web.dev/articles/tti)。

为进一步改善导航体验，Next.js 使用 `<Link>` 组件执行[客户端路由过渡](#client-side-transitions)。

### 客户端路由过渡 {#client-side-transitions}

传统上，导航到服务端渲染的页面会触发整个页面重新加载。这会清空状态、重置滚动位置，并阻断交互。

Next.js 使用 `<Link>` 组件执行客户端路由过渡以避免这种情况。它不重新加载整个页面，而是动态更新内容：

- 保留所有共享布局和 UI。
- 使用预取的加载状态或已准备好的新页面替换当前页面。

客户端路由过渡让服务端渲染的应用*感觉*像客户端渲染的应用。与[预取](#prefetching)和[流式传输](#streaming)结合后，即便是动态路由也能快速切换。

Next.js 还会在客户端路由过渡期间处理[滚动至页面顶部](/zh-doc-nextjs/docs/app/api-reference/components/link/#scroll)。如果导航后内容滚动到粘性定位或固定定位的页头后方，可以使用 CSS 的 [`scroll-padding-top`](/zh-doc-nextjs/docs/app/api-reference/components/link/#scroll-offset-with-sticky-headers) 解决。

## 哪些因素会使路由过渡变慢？ {#what-can-make-transitions-slow}

Next.js 的这些优化让导航快速且响应及时。但是，在某些条件下，路由过渡仍可能*感觉*缓慢。以下是一些常见原因及改善用户体验的方法。

### 没有 `loading.tsx` 的动态路由 {#dynamic-routes-without-loadingtsx}

导航到动态路由时，客户端必须等待服务端响应后才能显示结果。这会让用户觉得应用没有响应。

我们建议为动态路由添加 `loading.tsx`，从而启用部分预取、立即触发导航，并在路由渲染期间显示加载 UI。

```tsx filename="app/blog/[slug]/loading.tsx" switcher
export default function Loading() {
  return <LoadingSkeleton />
}
```

```jsx filename="app/blog/[slug]/loading.js" switcher
export default function Loading() {
  return <LoadingSkeleton />
}
```

> **提示：** 在开发模式下，可以通过 Next.js Devtools 识别路由是静态还是动态的。更多信息请参阅 [`devIndicators`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/)。

### 没有 `generateStaticParams` 的动态片段 {#dynamic-segments-without-generatestaticparams}

如果一个[动态片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)本来可以预渲染，却因为缺少 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 而未进行预渲染，该路由会回退到请求时的动态渲染。

通过添加 `generateStaticParams`，确保路由在构建时静态生成：

```tsx filename="app/blog/[slug]/page.tsx" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export default async function Page({ params }) {
  const { slug } = await params
  // ...
}
```

### 慢速网络 {#slow-networks}

在慢速或不稳定的网络中，用户可能在预取完成之前就点击链接。这会同时影响静态和动态路由。在这种情况下，`loading.js` 的回退 UI 可能不会立即出现，因为它还没有预取完成。

为了提高感知性能，可以使用 [`useLinkStatus` Hook](/zh-doc-nextjs/docs/app/api-reference/functions/use-link-status/)，在过渡进行期间提供即时反馈。

```tsx filename="app/ui/loading-indicator.tsx" switcher
'use client'

import { useLinkStatus } from 'next/link'

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}
```

```jsx filename="app/ui/loading-indicator.js" switcher
'use client'

import { useLinkStatus } from 'next/link'

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}
```

你可以通过添加初始动画延迟（如 100ms），并从不可见状态开始（如 `opacity: 0`），对这类提示做“防抖”。这样只有当导航耗时超过指定的延迟才会显示加载指示器。CSS 示例请参阅 [`useLinkStatus` 参考](/zh-doc-nextjs/docs/app/api-reference/functions/use-link-status/#gracefully-handling-fast-navigation)。

> **提示：** **实验性** [`useOffline`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/) Hook 可以在网络连接中断期间让已预取的路由保持可导航。参阅[离线支持指南](/zh-doc-nextjs/docs/app/guides/offline-support/)。

> **提示：** 也可以使用进度条等其他视觉反馈模式。查看[示例](https://github.com/vercel/react-transition-progress)。

### 禁用预取 {#disabling-prefetching}

可以通过将 `<Link>` 组件的 `prefetch` prop 设为 `false`，选择不进行预取。在渲染包含大量链接的列表（例如无限滚动表格）时，这有助于避免浪费资源。

```tsx
<Link prefetch={false} href="/blog">
  Blog
</Link>
```

但是，禁用预取也有代价：

- **静态路由**：只有用户点击链接时才会获取。
- **动态路由**：需要服务端先渲染，然后客户端才能导航至该路由。

若希望减少资源使用，但又不想完全关闭预取，可以仅在鼠标悬停时预取。这样预取就局限于用户*更可能*访问的路由，而非视口中的所有链接。

```tsx filename="app/ui/hover-prefetch-link.tsx" switcher
'use client'

import Link from 'next/link'
import { useState } from 'react'

function HoverPrefetchLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const [active, setActive] = useState(false)

  return (
    <Link
      href={href}
      prefetch={active ? null : false}
      onMouseEnter={() => setActive(true)}
    >
      {children}
    </Link>
  )
}
```

```jsx filename="app/ui/hover-prefetch-link.js" switcher
'use client'

import Link from 'next/link'
import { useState } from 'react'

function HoverPrefetchLink({ href, children }) {
  const [active, setActive] = useState(false)

  return (
    <Link
      href={href}
      prefetch={active ? null : false}
      onMouseEnter={() => setActive(true)}
    >
      {children}
    </Link>
  )
}
```

### Hydration 尚未完成 {#hydration-not-completed}

`<Link>` 是客户端组件，必须完成 hydration（激活）之后才能预取路由。在首次访问时，体积较大的 JavaScript 包可能延迟 hydration，导致预取无法立即开始。

React 通过选择性 hydration 缓解这一问题，你还可以进一步：

- 使用 [`@next/bundle-analyzer`](/zh-doc-nextjs/docs/app/guides/package-bundling/#nextbundle-analyzer-for-webpack) 插件识别体积较大的依赖，移除它们以减小包体积。
- 尽可能将逻辑从客户端移到服务端。参阅[服务端与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)文档获取指引。

## 示例 {#examples}

### 原生 History API {#native-history-api}

Next.js 允许使用原生的 [`window.history.pushState`](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState) 与 [`window.history.replaceState`](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) 方法，在不重新加载页面的情况下更新浏览器的历史记录栈。

Next.js 将 `pushState` 和 `replaceState` 调用集成到路由器中，因此，在 URL 变化时，使用 [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 或 [`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 渲染的组件也会更新。如果事件处理函数是组件唯一需要 URL 的地方，可以在处理函数中读取 `window.location`，而不是调用 `usePathname` 或 `useSearchParams`。这两个 Hook 都会影响[预渲染](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#prerendering)。

> **提示：** `pushState` 和 `replaceState` 同步更新 `window.location`，而 Next.js 会通过 [React Transition](https://react.dev/reference/react/startTransition) 调度 `usePathname` 和 `useSearchParams` 的更新。同一事件处理函数中的本地状态更新可能先于这些 Hook 反映新的 URL 显示在页面上。

#### `window.history.pushState` {#windowhistorypushstate}

使用它可以向浏览器历史记录栈添加一条新记录，用户可以返回之前的状态。例如，为商品列表排序：

```tsx fileName="app/ui/sort-products.tsx" switcher
'use client'

export default function SortProducts() {
  function updateSorting(sortOrder: string) {
    const params = new URLSearchParams(window.location.search)
    params.set('sort', sortOrder)
    window.history.pushState(null, '', `?${params.toString()}`)
  }

  return (
    <>
      <button onClick={() => updateSorting('asc')}>Sort Ascending</button>
      <button onClick={() => updateSorting('desc')}>Sort Descending</button>
    </>
  )
}
```

```jsx fileName="app/ui/sort-products.js" switcher
'use client'

export default function SortProducts() {
  function updateSorting(sortOrder) {
    const params = new URLSearchParams(window.location.search)
    params.set('sort', sortOrder)
    window.history.pushState(null, '', `?${params.toString()}`)
  }

  return (
    <>
      <button onClick={() => updateSorting('asc')}>Sort Ascending</button>
      <button onClick={() => updateSorting('desc')}>Sort Descending</button>
    </>
  )
}
```

#### `window.history.replaceState` {#windowhistoryreplacestate}

使用它可以替换浏览器历史记录栈的当前记录，用户无法返回之前的状态。例如，切换应用的语言区域：

```tsx fileName="app/ui/locale-switcher.tsx" switcher
'use client'

export function LocaleSwitcher() {
  function switchLocale(locale: string) {
    // e.g. '/en/about' or '/fr/contact'
    const newPath = `/${locale}${window.location.pathname}`
    window.history.replaceState(null, '', newPath)
  }

  return (
    <>
      <button onClick={() => switchLocale('en')}>English</button>
      <button onClick={() => switchLocale('fr')}>French</button>
    </>
  )
}
```

```jsx fileName="app/ui/locale-switcher.js" switcher
'use client'

export function LocaleSwitcher() {
  function switchLocale(locale) {
    // e.g. '/en/about' or '/fr/contact'
    const newPath = `/${locale}${window.location.pathname}`
    window.history.replaceState(null, '', newPath)
  }

  return (
    <>
      <button onClick={() => switchLocale('en')}>English</button>
      <button onClick={() => switchLocale('fr')}>French</button>
    </>
  )
}
```

**相关文档**

- [Link](/zh-doc-nextjs/docs/app/api-reference/components/link/)
- [loading](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)
- [预取](/zh-doc-nextjs/docs/app/guides/prefetching/)
