---
title: "useOffline"
slug: "docs/app/api-reference/functions/use-offline"
original: "https://nextjs.org/docs/app/api-reference/functions/use-offline"
sourceHash: "1083b0e3ac604d1627a0d3723e9916cc209d523ccbddce13dd8ad39da71a6ffd"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`useOffline` Hook 返回一个布尔值，指示应用当前是否处于离线状态。可以利用它渲染感知网络连接状态的 UI，例如用户断网时显示横幅，或者使用能够感知离线状态的 Suspense 后备内容。

这个 Hook 是一整套功能的组成部分。启用 [`experimental.useOffline`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/) 配置项后，将开启离线连接检测以及对受阻的导航、预取和 Server Action 请求进行自动重试的功能，并提供此 Hook，使客户端组件能够读取状态。

未启用该配置项时，此 Hook 始终返回 `false`。

```js filename="next.config.js"
module.exports = {
  experimental: {
    useOffline: true,
  },
}
```

```tsx filename="app/offline-status.tsx" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineStatus() {
  const isOffline = useOffline()
  return <div>{isOffline ? 'Offline' : 'Online'}</div>
}
```

```jsx filename="app/offline-status.js" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineStatus() {
  const isOffline = useOffline()
  return <div>{isOffline ? 'Offline' : 'Online'}</div>
}
```

有关如何检测连接状态和重试请求的详细信息，参见[重试的工作原理](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/#how-retry-works)。

## 参数 {#parameters}

```tsx
const isOffline = useOffline()
```

`useOffline` 不接收任何参数。

## 返回值 {#returns}

`useOffline` 返回 `boolean`：

| 值 | 含义 |
| --- | --- |
| `true` | 应用已离线。网络请求失败，或者浏览器触发了 `offline` 事件。 |
| `false` | 应用在线，或者正在服务端渲染。这也是水合完成前的初始值。 |

## 示例 {#examples}

### 显示离线横幅 {#show-an-offline-banner}

每当用户断开网络连接时，持续显示横幅。

```tsx filename="app/components/offline-banner.tsx" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineBanner() {
  const isOffline = useOffline()

  if (!isOffline) {
    return null
  }

  return (
    <div role="status" className="offline-banner">
      You are offline. Some content may be unavailable.
    </div>
  )
}
```

```jsx filename="app/components/offline-banner.js" switcher
'use client'

import { useOffline } from 'next/offline'

export function OfflineBanner() {
  const isOffline = useOffline()

  if (!isOffline) {
    return null
  }

  return (
    <div role="status" className="offline-banner">
      You are offline. Some content may be unavailable.
    </div>
  )
}
```

在根布局中渲染它，使每条路由上都显示这个横幅：

```tsx filename="app/layout.tsx" switcher
import { OfflineBanner } from './components/offline-banner'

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

```jsx filename="app/layout.js" switcher
import { OfflineBanner } from './components/offline-banner'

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

### 感知离线状态的 Suspense 后备内容 {#offline-aware-suspense-fallback}

用户离线时导航到某条路由，已经预取的静态外壳会立即渲染，但 `<Suspense>` 边界内的动态内容因等待网络而阻塞。例如，在 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件中使用 `useOffline`，解释内容加载时间为何超出预期。

```tsx filename="app/destination/loading.tsx" switcher
'use client'

import { useOffline } from 'next/offline'

export default function Loading() {
  const isOffline = useOffline()

  return (
    <div>
      {isOffline ? 'Waiting for connection to load this page...' : 'Loading...'}
    </div>
  )
}
```

```jsx filename="app/destination/loading.js" switcher
'use client'

import { useOffline } from 'next/offline'

export default function Loading() {
  const isOffline = useOffline()

  return (
    <div>
      {isOffline ? 'Waiting for connection to load this page...' : 'Loading...'}
    </div>
  )
}
```

网络连接恢复后，Next.js 会重试受阻的请求，动态内容自动以流式方式传输并呈现。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.x.0` | 引入 `useOffline` Hook。 |

- [useOffline](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/)：了解如何启用实验性的 `useOffline` 配置项以检测连接状态和自动重试失败的请求。
- [PWA](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)：了解如何使用 Next.js 构建渐进式 Web 应用（PWA）。
