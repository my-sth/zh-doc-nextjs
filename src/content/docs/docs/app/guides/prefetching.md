---
title: "预取"
slug: "docs/app/guides/prefetching"
original: "https://nextjs.org/docs/app/guides/prefetching"
sourceHash: "713cd46249112cf70e3d424ba2ddaf0a0c00dc1c7a55b0f491422aa2a7cf9b69"
---

预取（Prefetching）让路由之间的导航感觉几乎是即时的。默认情况下，Next.js 根据应用代码中的链接预取路由。

本指南解释预取的工作原理、Next.js 会为你预取哪些内容，以及如何控制它：

- [预取是如何工作的？](#how-does-prefetching-work)
- [Next.js 自动预取的内容](#what-nextjs-prefetches-automatically)
- [控制预取](#controlling-prefetching)
- [故障排查](#troubleshooting)

:::info[正在使用部分预取？]
启用 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 后，`<Link>` 默认预取每个路由的[应用外壳](/zh-doc-nextjs/docs/app/glossary/#app-shell)，而不是整个页面。请参阅下文的[部分预取](#partial-prefetching)及[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，了解采用路径。
:::

## 预取是如何工作的？ {#how-does-prefetching-work}

在路由之间导航时，浏览器会请求页面所需的资源，例如 HTML 和 JavaScript 文件。预取就是在导航到新路由之前，*提前*获取这些资源的过程。

Next.js 会根据路由自动将应用拆分为更小的 JavaScript 代码块。与传统 SPA 在开始时加载全部代码不同，它只加载当前路由需要的代码。这缩短了初始加载时间，而应用的其他部分则在后台加载。当你点击链接时，新路由的资源已经加载到浏览器缓存中。

导航到新页面时，不会发生整个页面重新加载，也不会出现浏览器的加载指示器。Next.js 会执行[客户端过渡](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，使页面导航感觉即时。

## Next.js 自动预取的内容 {#what-nextjs-prefetches-automatically}

Next.js 在生产环境中自动预取。每个 `<Link>` 进入视口时，Next.js 会预取它对应的路由，并调度这些工作，以免充满链接的页面淹没网络。每个路由预取多少内容取决于其为静态还是动态路由，并在启用[部分预取](#partial-prefetching)时发生变化。

### 静态路由与动态路由的预取 {#prefetching-static-vs-dynamic-routes}

未启用 Cache Components 时，静态路由会完整预取；动态路由则会跳过预取，除非它含有 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 边界。

| | **静态页面** | **动态页面** |
| --- | --- | --- |
| **是否预取** | 是，完整路由 | 否，除非有 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) |
| [**客户端缓存 TTL**](/zh-doc-nextjs/docs/app/glossary/#client-cache) | 5 分钟（默认） | 关闭，除非[启用](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/) |
| **点击时是否需要服务端往返** | 否 | 是，在[外壳](/zh-doc-nextjs/docs/app/getting-started/caching/)之后进行流式传输 |

:::info[提示]
初始导航期间，浏览器会获取 HTML、JavaScript 和 React Server Components（RSC）Payload。后续导航时，浏览器会获取服务端组件的 RSC Payload 和客户端组件的 JS bundle。
:::

### 自动预取 {#automatic-prefetch}

```tsx filename="app/ui/nav-link.tsx" switcher
import Link from 'next/link'

export default function NavLink() {
  return <Link href="/about">About</Link>
}
```

```jsx filename="app/ui/nav-link.js" switcher
import Link from 'next/link'

export default function NavLink() {
  return <Link href="/about">About</Link>
}
```

| **场景** | **预取的数据** | **客户端缓存 TTL** |
| --- | --- | --- |
| 没有 `loading.js` | 整个页面 | 5 分钟（[`staleTimes.static`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/)） |
| 有 `loading.js` | 从布局至第一个 loading 边界 | 默认关闭（[`staleTimes.dynamic`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/)） |

自动预取仅在生产环境下运行。可以通过 `prefetch={false}` 禁用，或使用[禁用预取](#disabled-prefetch)中的封装组件。

### 预取调度 {#prefetch-scheduling}

Next.js 维护一个小型任务队列，按下列顺序预取：

1. 位于视口内的链接
2. 表现出用户意图的链接（悬停或触摸）
3. 新链接替换旧链接
4. 滚动出屏幕的链接被丢弃

调度器优先考虑更可能的导航，同时尽量减少未使用的下载。

:::info[提示]
启用**实验性** [`useOffline`](/zh-doc-nextjs/docs/app/guides/offline-support/) 配置后，应用从断网中恢复时，会通过这个队列继续尚未完成的预取。
:::

### 客户端缓存 {#client-cache}

Next.js 将预取的 React Server Component Payload 存在内存中，以路由段为键。在同级路由之间导航（例如 `/dashboard/settings` → `/dashboard/analytics`）时，Next.js 重用父级布局，只获取发生变化的叶子页面。

### 部分预取 {#partial-prefetching}

通过 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 配置启用[部分预取](/zh-doc-nextjs/docs/app/glossary/#partial-prefetching)（需要 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)）后，预取会从前面的全有或全无模式切换到每个路由一个[应用外壳](/zh-doc-nextjs/docs/app/glossary/#app-shell)的模式：

- **每个路由一个外壳，供多个链接共享。** `<Link>` 预取路由的应用外壳，其中包含静态输出与会话输出。指向同一路由的任意数量链接都会复用这一个外壳，在第一个链接进入视口时仅获取一次。因此，与完整预取各个路由相比，包含大量链接的页面会发出更少的预取请求。
- **剩余内容流式传入。** 未缓存的数据在导航后，通过外壳的 `<Suspense>` 边界流式传入。链接还可以通过 [`prefetch={true}`](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，在预取时解析其 URL 数据（`searchParams`、`params`）。
- **立即失效会清除预取结果。** 来自 Server Actions 的数据失效操作（`updateTag`、`revalidatePath` 或立即过期的 `revalidateTag`）会清除已预取的路由。有关重新验证 API 之间的区别，请参阅[客户端缓存行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#client-cache-behavior)。

有关行为变化和建议的采用路径，请参阅[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。如需在导航前使用 `prefetch={true}` 解析已缓存的特定 URL 内容，请参阅[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

## 控制预取 {#controlling-prefetching}

Next.js 会按默认设置预取，当它们不符合资源预算或导航模式时，你可以针对每个链接进行调整。

### 手动预取 {#manual-prefetch}

要手动预取，从 `next/navigation` 导入 `useRouter` Hook，然后调用 `router.prefetch()`，提前加载视口之外的路由，或响应分析数据、悬停、滚动等行为。

使用[部分预取](#partial-prefetching)时，`router.prefetch(href)` 请求的应用外壳与默认 `<Link>` 相同。传入 `{ kind: 'full' }` 还会请求链接专属阶段，与 `<Link prefetch={true}>` 一致。链接专属阶段可包含 [`await prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 以下的可缓存内容。传入 `{ kind: 'navigation' }` 还会请求 [`await navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 以下的内容，与 [`<Link prefetch="navigation">`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 一致。

```tsx
'use client'

import { useRouter } from 'next/navigation'
import { CustomLink } from '@components/link'

export function PricingCard() {
  const router = useRouter()

  return (
    <div onMouseEnter={() => router.prefetch('/pricing', { kind: 'full' })}>
      {/* other UI elements */}
      <CustomLink href="/pricing">View Pricing</CustomLink>
    </div>
  )
}
```

要在组件加载时预取 URL，请参阅[扩展或替换 Link](#extending-or-ejecting-link)。

### 悬停触发预取 {#hover-triggered-prefetch}

:::warning[谨慎使用]
扩展 `Link` 意味着你需要自行维护预取、缓存失效和无障碍访问等问题。仅在默认行为无法满足需求时使用。
:::

默认情况下，`<Link>` 在进入视口时执行预取。要仅预取用户可能访问的链接，可以将预取延迟到用户悬停在链接上时：

```tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'

export function HoverPrefetchLink({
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

当用户表现出访问意图时，`prefetch={null}` 恢复默认预取行为。

使用[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)时，改用 `prefetch={active ? true : 'auto'}`。在用户表现出意图之前，`'auto'` 保持共享应用外壳处于预取状态；之后，`true` 在导航前解析已缓存的特定 URL 内容。在用户表现出意图前使用 `false` 则禁用应用外壳预取。

如果路由通过 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 延迟内容，可用 `'navigation'` 代替 `true`，在用户表现出意图后也加载这部分内容。当该内容读取 Cookie 等请求数据时，每次这样的预取都是针对一个用户和一个链接执行的服务端渲染。

### 扩展或替换 Link {#extending-or-ejecting-link}

你可以扩展 `<Link>` 组件，自定义预取策略。例如，使用 [ForesightJS](https://foresightjs.com/docs/integrations/nextjs) 库，通过预测用户光标方向来预取链接。

或者使用 [`useRouter`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) 重新实现部分原生 `<Link>` 行为。不过，这意味着你需要自己维护预取和缓存失效。

```tsx
'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

function ManualPrefetchLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    const poll = () => {
      if (!cancelled) router.prefetch(href, { onInvalidate: poll })
    }
    poll()
    return () => {
      cancelled = true
    }
  }, [href, router])

  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault()
        router.push(href)
      }}
    >
      {children}
    </a>
  )
}
```

Next.js 在怀疑缓存数据过期时会调用 [`onInvalidate`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/#userouter)，以便刷新预取结果。

:::info[提示]
`a` 标签会触发完整页面导航。使用 `onClick` 阻止默认行为，再调用 `router.push` 在客户端导航。
:::

### 禁用预取 {#disabled-prefetch}

你可以完全禁用特定路由的预取，以更细粒度地控制资源消耗。

```tsx
'use client'

import Link, { LinkProps } from 'next/link'

function NoPrefetchLink({
  prefetch,
  ...rest
}: LinkProps & { children: React.ReactNode }) {
  return <Link {...rest} prefetch={false} />
}
```

例如，你可能希望应用统一使用 `<Link>`，但不需要在页脚链接进入视口时预取。

## 故障排查 {#troubleshooting}

### 预取期间触发意外的副作用 {#triggering-unwanted-side-effects-during-prefetching}

如果布局或页面不是[纯组件](https://react.dev/learn/keeping-components-pure#purity-components-as-formulas)，存在副作用（例如分析统计），Next.js 可能在预取路由时就执行这些副作用，而不是在用户访问页面时执行。

为避免这种情况，请将副作用移至 `useEffect` Hook，或由客户端组件触发的 Server Action 中。

**修改前**：

```tsx filename="app/dashboard/layout.tsx" switcher
import { trackPageView } from '@/lib/analytics'

export default function Layout({ children }: { children: React.ReactNode }) {
  // This runs during prefetch
  trackPageView()

  return <div>{children}</div>
}
```

```jsx filename="app/dashboard/layout.js" switcher
import { trackPageView } from '@/lib/analytics'

export default function Layout({ children }) {
  // This runs during prefetch
  trackPageView()

  return <div>{children}</div>
}
```

**修改后**：

```tsx filename="app/ui/analytics-tracker.tsx" switcher
'use client'

import { useEffect } from 'react'
import { trackPageView } from '@/lib/analytics'

export function AnalyticsTracker() {
  useEffect(() => {
    trackPageView()
  }, [])

  return null
}
```

```jsx filename="app/ui/analytics-tracker.js" switcher
'use client'

import { useEffect } from 'react'
import { trackPageView } from '@/lib/analytics'

export function AnalyticsTracker() {
  useEffect(() => {
    trackPageView()
  }, [])

  return null
}
```

```tsx filename="app/dashboard/layout.tsx" switcher
import { AnalyticsTracker } from '@/app/ui/analytics-tracker'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <AnalyticsTracker />
      {children}
    </div>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher
import { AnalyticsTracker } from '@/app/ui/analytics-tracker'

export default function Layout({ children }) {
  return (
    <div>
      <AnalyticsTracker />
      {children}
    </div>
  )
}
```

### 阻止预取路由处理器 {#preventing-prefetches-of-route-handlers}

`<Link>` 将其 `href` 视为页面。如果它指向[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，预取会请求该 URL 并运行处理器，即使用户从未点击链接。对于具有副作用的处理器（例如让用户退出登录的 `GET` 处理器），这会提前触发副作用。

使用普通 `<a>` 元素链接到路由处理器、文件下载及其他非页面 URL，并使用 `POST` 请求执行退出登录等操作。参阅[链接到路由处理器与下载](/zh-doc-nextjs/docs/app/api-reference/components/link/#linking-to-route-handlers-and-downloads)。

### 避免过多预取 {#preventing-too-many-prefetches}

使用 `<Link>` 组件时，Next.js 会自动预取视口内的链接。

渲染大量链接（例如无限滚动的表格）时，你可能希望阻止这种行为，以避免不必要的资源消耗。

你可以将 `<Link>` 组件的 `prefetch` 属性设置为 `false`，以禁用预取。

```tsx filename="app/ui/no-prefetch-link.tsx" switcher
<Link prefetch={false} href={`/blog/${post.id}`}>
  {post.title}
</Link>
```

但这意味着静态路由仅在点击时获取，而动态路由则会在导航前等待服务端渲染。

要减少资源消耗而不完全禁用预取，可以将预取延迟到用户悬停在链接上时。这样只会针对用户可能访问的链接进行预取。

```tsx filename="app/ui/hover-prefetch-link.tsx" switcher
'use client'

import Link from 'next/link'
import { useState } from 'react'

export function HoverPrefetchLink({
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

export function HoverPrefetchLink({ href, children }) {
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
