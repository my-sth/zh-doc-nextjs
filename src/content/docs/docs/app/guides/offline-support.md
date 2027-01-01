---
title: "处理网络连接中断"
slug: "docs/app/guides/offline-support"
original: "https://nextjs.org/docs/app/guides/offline-support"
sourceHash: "4e02b06634daa9245e2afa0065333ebdbc9bf5a98f5cfc7c2987b925985d06d5"
---

:::warning[实验性功能]
此功能目前处于实验阶段。
:::

软导航、数据获取或数据变更过程中的网络故障会在客户端抛出错误。如果不显式处理，UI 要么会崩溃，要么需要你构建一个提示用户重试的备用 UI。

启用 [`experimental.useOffline`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/) 后，当网络断开时，失败的导航、RSC 数据获取、预取或 Server Action 不再抛出错误。Next.js 会让它们保持等待，并在连接恢复后重试。

在请求等待期间，UI 保持在加载状态（Suspense fallback 或 Server Action 的等待中的 Transition），看起来就像服务器响应缓慢一样。使用 [`useOffline`](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/) Hook，可以在应用处于离线状态时向用户提供反馈。

你直接在客户端组件中通过 `fetch()` 发出的请求，或者通过 React Query 或 SWR 等客户端数据请求库发出的请求，仍然由相应库自己的重试策略管理。关于框架的检测和轮询行为，请参阅[重试的工作方式](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/#how-retry-works)。

## 示例 {#example}

我们将构建一个实时指标页面，每次请求都获取最新数据，并创建一个调用 Server Action 的 ping 表单。

- 源码：[github.com/nextjs/use-offline](https://github.com/nextjs/use-offline)
- 在线演示：[use-offline.labs.vercel.dev](https://use-offline.labs.vercel.dev)

配套演示包含此仪表盘的两个版本：`/without-feedback` 使用通用的加载 fallback，`/with-feedback` 使用能够感知连接状态的 fallback。本指南接下来的章节将逐步介绍如何构建这两个版本。

## 启用离线检测并观察默认行为 {#enable-offline-detection-and-see-the-default-behavior}

启用 `experimental.useOffline`。本指南还启用了 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 和[部分预取（Partial Prefetching）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)。Cache Components 允许你将 Suspense 边界放在尽可能靠近未缓存数据的位置，并在其周围渲染 [App Shell（应用外壳）](/zh-doc-nextjs/docs/app/glossary/#app-shell)。部分预取使 App Shell 成为 `<Link>` 预取的单位，因此在离线时发生导航，它也已经准备好进行渲染。

如果不使用 Cache Components，路由层级的 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 同样可以在路由段层级提供离线行为。请参阅下方[不使用 Cache Components](#without-cache-components)。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    useOffline: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    useOffline: true,
  },
}
```

你还需要一个源页面，使用 `<Link>` 链接到仪表盘。Next.js 会预取任何进入视口的 `<Link>` 所对应的 App Shell，而正是这一预取使外壳在离线时仍然可用。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <nav>
      <Link href="/dashboard">Dashboard</Link>
    </nav>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <nav>
      <Link href="/dashboard">Dashboard</Link>
    </nav>
  )
}
```

然后构建仪表盘本身：一个静态外壳，以及位于 `<Suspense>` 边界中的未缓存数据区域。`getLiveMetrics` 是一个未缓存的函数，向某个端点发出 fetch 请求，每次调用都会访问网络。

```tsx filename="app/dashboard/page.tsx" switcher
import { Suspense } from 'react'
import { getLiveMetrics } from '../lib/data'

export default function Dashboard() {
  return (
    <section>
      <h1>Live metrics</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <MetricsTable />
      </Suspense>
    </section>
  )
}

async function MetricsTable() {
  const { services } = await getLiveMetrics()
  // render services
}
```

```jsx filename="app/dashboard/page.js" switcher
import { Suspense } from 'react'
import { getLiveMetrics } from '../lib/data'

export default function Dashboard() {
  return (
    <section>
      <h1>Live metrics</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <MetricsTable />
      </Suspense>
    </section>
  )
}

async function MetricsTable() {
  const { services } = await getLiveMetrics()
  // render services
}
```

加载首页。由于 `<Link>` 处于视口中，仪表盘的静态外壳会被预取。切换到离线状态（见下方[测试](#testing)），然后点击链接前往 `/dashboard`。

标题和容器都由静态外壳渲染出来。由于未缓存的 `getLiveMetrics()` 调用无法完成，`Loading...` fallback 会一直留在屏幕上。用户看到的加载动画与服务器响应缓慢时看到的一样。

重新切换到 **Online（在线）** 状态。指标表格会自动流式显示。Next.js 自行重试了请求，不需要任何客户端代码。

:::info[注意]
此功能仅适用于进入已预取路由的软导航，以及从当前页面发出的 Server Action 调用。离线时完整重新加载页面仍会失败，因为浏览器需要网络来获取 HTML；完整的离线加载需要 Service Worker（参阅[渐进式 Web 应用](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)指南）。
:::

接下来，将通用的 fallback UI 替换为能够读取连接状态的 UI。

## 在 Suspense fallback 中报告连接状态 {#report-connectivity-inside-the-suspense-fallback}

当浏览器触发 `offline` 事件，**或者**导航、预取或 Server Action 的 fetch 请求失败时，`useOffline` 返回 `true`。后台连接检测成功后，它会重新变为 `false`。与 `navigator.onLine` 相比，这种方式更加可靠，因为后者只反映操作系统网络接口的状态，即使设备连接了 Wi-Fi 却无法访问互联网，它仍会报告 `true`。

创建一个客户端组件，根据这个 Hook 的返回值选择要展示的消息。

```tsx filename="app/dashboard/connectivity-fallback.tsx" switcher
'use client'

import { useOffline } from 'next/offline'

export function ConnectivityFallback() {
  const isOffline = useOffline()

  return (
    <p>
      {isOffline
        ? 'Waiting for connection to load this section...'
        : 'Loading...'}
    </p>
  )
}
```

```jsx filename="app/dashboard/connectivity-fallback.js" switcher
'use client'

import { useOffline } from 'next/offline'

export function ConnectivityFallback() {
  const isOffline = useOffline()

  return (
    <p>
      {isOffline
        ? 'Waiting for connection to load this section...'
        : 'Loading...'}
    </p>
  )
}
```

:::info[注意]
`useOffline` 在服务端渲染及初次 hydration 期间返回 `false`。第一个准确值是应用挂载后浏览器报告的状态。
:::

将该组件作为 Suspense fallback 传入。

```tsx filename="app/dashboard/page.tsx" highlight={3,9} switcher
import { Suspense } from 'react'
import { getLiveMetrics } from '../lib/data'
import { ConnectivityFallback } from './connectivity-fallback'

export default function Dashboard() {
  return (
    <section>
      <h1>Live metrics</h1>
      <Suspense fallback={<ConnectivityFallback />}>
        <MetricsTable />
      </Suspense>
    </section>
  )
}
```

```jsx filename="app/dashboard/page.js" highlight={3,9} switcher
import { Suspense } from 'react'
import { getLiveMetrics } from '../lib/data'
import { ConnectivityFallback } from './connectivity-fallback'

export default function Dashboard() {
  return (
    <section>
      <h1>Live metrics</h1>
      <Suspense fallback={<ConnectivityFallback />}>
        <MetricsTable />
      </Suspense>
    </section>
  )
}
```

离线时导航到仪表盘，fallback 现在会显示“Waiting for connection to load this section...” （等待网络连接以加载此区域）。恢复连接后，指标数据会流式显示，fallback 也随之消失。

此 fallback 仅在这个页面上显示，而且只会在对应的 Suspense 边界处于等待状态时显示。在此应用中，我们在根布局中加入一个提示横幅，从而在任何地方都可以看到连接状态。

```tsx filename="app/offline-banner.tsx" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineBanner() {
  const isOffline = useOffline()

  if (!isOffline) {
    return null
  }

  return (
    <div role="status">
      Offline. Pending requests will retry once you are back online.
    </div>
  )
}
```

```jsx filename="app/offline-banner.js" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineBanner() {
  const isOffline = useOffline()

  if (!isOffline) {
    return null
  }

  return (
    <div role="status">
      Offline. Pending requests will retry once you are back online.
    </div>
  )
}
```

将它添加到根布局中。

```tsx filename="app/layout.tsx" highlight={1,7} switcher
import { OfflineBanner } from './offline-banner'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>
        <OfflineBanner />
        {children}
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" highlight={1,7} switcher
import { OfflineBanner } from './offline-banner'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <OfflineBanner />
        {children}
      </body>
    </html>
  )
}
```

离线时，横幅会在每条路由上显示，连接恢复后则隐藏。

对于大部分应用，等待中的加载状态已经足够。在根布局中添加横幅，可在整个应用中传达连接状态。若要在内容加载的具体位置传达此状态，可以使用 `useOffline` 让路由的 Suspense fallback 自身感知离线状态。

同一种模式也适用于带参数的路由。例如，`/chats/[id]` 这样的路由，在你离线导航到 `/chats/42` 时，会渲染共享的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)；连接恢复后，位于 `<Suspense>` 边界后的动态消息就会加载。

如果此路由还在点击前预取对应链接的 URL 数据，那么 `/chats/42` 将直接利用预取的数据渲染消息，即使离线也无需等待连接恢复。更多内容请参见[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

## 网络恢复后重试 Server Actions {#retry-server-actions-after-the-network-returns}

如果未启用此配置，离线时调用 Server Action 会抛出 fetch 错误，被 await 的 Promise 会被拒绝。表单必须捕获拒绝，并决定如何处理：展示错误、重试，或者将它放入队列。

启用 `experimental.useOffline` 后，该失败不会传达到你的代码中。调用会保持等待，直到连接恢复，再次发送请求，被 await 的 Promise 随后以服务端响应兑现。组件中不需要 try/catch、重试循环或重新连接处理函数。

不过，按钮依然会像卡住了一样。将 `useTransition` 与 `useOffline` 结合起来，为按钮提供感知离线状态的文字。

```ts filename="app/ping/actions.ts" switcher
'use server'

export async function ping(): Promise<string> {
  return new Date().toISOString()
}
```

```js filename="app/ping/actions.js" switcher
'use server'

export async function ping() {
  return new Date().toISOString()
}
```

```tsx filename="app/ping/ping-form.tsx" switcher
'use client'

import { useState, useTransition } from 'react'
import { useOffline } from 'next/offline'
import { ping } from './actions'

export function PingForm() {
  const [pongs, setPongs] = useState<string[]>([])
  const [pending, startTransition] = useTransition()
  const isOffline = useOffline()

  function handleSubmit() {
    startTransition(async () => {
      const pong = await ping()
      setPongs((prev) => [pong, ...prev])
    })
  }

  const label = pending
    ? isOffline
      ? 'Pinging (offline, will retry)...'
      : 'Pinging...'
    : 'Ping'

  return (
    <form action={handleSubmit}>
      <button type="submit" disabled={pending}>
        {label}
      </button>
      <ul>
        {pongs.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </form>
  )
}
```

```jsx filename="app/ping/ping-form.js" switcher
'use client'

import { useState, useTransition } from 'react'
import { useOffline } from 'next/offline'
import { ping } from './actions'

export function PingForm() {
  const [pongs, setPongs] = useState([])
  const [pending, startTransition] = useTransition()
  const isOffline = useOffline()

  function handleSubmit() {
    startTransition(async () => {
      const pong = await ping()
      setPongs((prev) => [pong, ...prev])
    })
  }

  const label = pending
    ? isOffline
      ? 'Pinging (offline, will retry)...'
      : 'Pinging...'
    : 'Ping'

  return (
    <form action={handleSubmit}>
      <button type="submit" disabled={pending}>
        {label}
      </button>
      <ul>
        {pongs.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </form>
  )
}
```

离线时点击 **Ping** 会禁用按钮，并将其文字改为“Pinging (offline, will retry)...”（正在 Ping，当前离线，将重试）。恢复网络连接后，被 await 的 `ping()` 调用将兑现，时间戳被添加到列表中，按钮文字又恢复为“Ping”。无需再次点击，也不需要客户端的重试代码。

:::info[注意]
离线时，在 Server Action 处于等待状态期间点击链接，可能看起来毫无反应。链接导航同样需要网络，会排在与该 Action 相同的连接信号后面等待。连接恢复后，两者都会继续完成。
:::

## 测试 {#testing}

使用 `next build && next start` 测试此功能。开发模式不能作为离线行为的可靠参考。

在 Chrome 中，使用 [DevTools > Network > **Offline**](https://developer.chrome.com/docs/devtools/network/reference#offline)；在 Firefox 中，使用 [Network Monitor 的网络限速菜单](https://firefox-source-docs.mozilla.org/devtools-user/network_monitor/throttling/index.html)。若要测试真实场景，可以切换笔记本电脑或手机的飞行模式、断开 Wi-Fi 或拔掉网线。

## 不使用 Cache Components {#without-cache-components}

路由层级的 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 也能实现相同的效果。它为 Next.js 提供一个能够作为路由外壳预取的边界，因此离线时可以渲染外壳，网络恢复后页面继续加载。关于 `loading.tsx` 预取的工作方式，请参见[预取](/zh-doc-nextjs/docs/app/guides/prefetching/)。`useOffline` Hook、横幅与 Server Action 重试的行为均保持不变。

## 后续步骤 {#next-steps}

- [`useOffline` Hook 参考](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/)
- [`experimental.useOffline` 配置参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/)
- [`loading.tsx` 文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
- [渐进式 Web 应用指南](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)，了解基于 Service Worker 的离线缓存。

## 进一步了解 {#learn-more}

本指南使用的 Hook 和配置项。

- [useOffline](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/) — useOffline Hook 的 API 参考。
- [useOffline](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/) — 了解如何启用实验性 `useOffline` 配置项，检测连接状态并自动重试失败的请求。
- [PWA](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/) — 了解如何使用 Next.js 构建渐进式 Web 应用（PWA）。
