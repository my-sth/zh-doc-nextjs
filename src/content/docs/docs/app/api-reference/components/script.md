---
title: "Script 组件"
slug: "docs/app/api-reference/components/script"
original: "https://nextjs.org/docs/app/api-reference/components/script"
sourceHash: "6c736e0da7fffa3e0ba50c4113e334f341aea102229b952208c13218c8ba41ec"
---

此 API 参考帮助你理解如何使用 Script 组件支持的 [props](#props)。有关功能和用法，请参阅[脚本优化](/zh-doc-nextjs/docs/app/guides/scripts/)页面。

```tsx filename="app/dashboard/page.tsx" switcher
import Script from 'next/script'

export default function Dashboard() {
  return (
    <>
      <Script src="https://example.com/script.js" />
    </>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import Script from 'next/script'

export default function Dashboard() {
  return (
    <>
      <Script src="https://example.com/script.js" />
    </>
  )
}
```

## Props {#props}

以下是 Script 组件可用 props 的汇总：

| Prop | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| [`src`](#src) | `src="http://example.com/script"` | 字符串 | 必填，除非使用内联脚本 |
| [`strategy`](#strategy) | `strategy="lazyOnload"` | 字符串 | - |
| [`onLoad`](#onload) | `onLoad={onLoadFunc}` | 函数 | - |
| [`onReady`](#onready) | `onReady={onReadyFunc}` | 函数 | - |
| [`onError`](#onerror) | `onError={onErrorFunc}` | 函数 | - |

## 必填 Props {#required-props}

`<Script />` 组件需要以下属性。

### `src` {#src}

指定外部脚本 URL 的路径字符串。可以是绝对外部 URL，也可以是内部路径。除非使用内联脚本，否则必须提供 `src` 属性。

## 可选 Props {#optional-props}

除了必填属性之外，`<Script />` 组件还接受一系列额外属性。

### `strategy` {#strategy}

脚本的加载策略。可以使用以下四种不同策略：

- `beforeInteractive`：在任何 Next.js 代码之前、任何页面水合开始之前加载。
- `afterInteractive`：（**默认值**）尽早加载，但在页面已完成部分水合之后加载。
- `lazyOnload`：在浏览器空闲时加载。
- `worker`：（实验性）在 Web Worker 中加载。

### `beforeInteractive` {#beforeinteractive}

使用 `beforeInteractive` 策略加载的脚本会从服务器注入初始 HTML 中，在任何 Next.js 模块之前下载，并按放置顺序执行。

采用此策略的脚本会在任何第一方代码之前预加载和获取，但它们的执行**不会阻塞页面水合的进行**。

使用 `beforeInteractive` 策略的脚本必须位于[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)内，例如 `app/layout.tsx` 或 `app/[locale]/layout.tsx`，用于加载整个站点所需的脚本（也就是说，在服务器端加载应用中的任一页面时都会加载脚本）。

**该策略仅应当用于需要尽快获取的关键脚本。**

```tsx filename="app/layout.tsx" switcher
import Script from 'next/script'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://example.com/script.js"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import Script from 'next/script'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://example.com/script.js"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  )
}
```

> **了解一下：** 使用 `beforeInteractive` 的脚本始终会被注入 HTML 文档的 `head` 中，无论脚本在组件中的放置位置如何。

> **了解一下：** 这些脚本在每次文档加载时运行一次。客户端导航不会重新运行它们，包括只改变根路由参数（例如从 `/en` 到 `/fi`）的导航，因为根布局保持不变。

一些需要使用 `beforeInteractive` 尽快获取的脚本示例：

- 机器人检测脚本
- Cookie 同意管理器

### `afterInteractive` {#afterinteractive}

使用 `afterInteractive` 策略的脚本会在客户端注入 HTML，并在页面完成部分（或全部）水合之后加载。这是 Script 组件的**默认策略**，适用于需要尽早加载、但无需早于任何 Next.js 第一方代码加载的脚本。

`afterInteractive` 脚本可以放在任意页面或布局中，只有在浏览器打开该页面（或这组页面）时才会加载并执行。

```jsx filename="app/page.js"
import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="afterInteractive" />
    </>
  )
}
```

适合 `afterInteractive` 策略的脚本示例包括：

- 标签管理器
- 分析统计脚本

### `lazyOnload` {#lazyonload}

使用 `lazyOnload` 策略的脚本会在浏览器空闲期间从客户端注入 HTML 中，并在页面上的所有资源均已获取之后加载。此策略适用于无需提前加载的后台脚本或低优先级脚本。

`lazyOnload` 脚本可以放在任意页面或布局中，只有在浏览器打开该页面（或这组页面）时才会加载并执行。

```jsx filename="app/page.js"
import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="lazyOnload" />
    </>
  )
}
```

不需要立即加载、可通过 `lazyOnload` 获取的脚本示例包括：

- 聊天客服插件
- 社交媒体小组件

### `worker` {#worker}

> **警告：** `worker` 策略尚未稳定，目前也不适用于 App Router。请谨慎使用。

使用 `worker` 策略的脚本会被卸载到 Web Worker 中执行，从而释放主线程，确保只有关键的第一方资源在主线程上处理。虽然可以将此策略用于任意脚本，但它属于高级使用场景，无法保证支持所有第三方脚本。

要使用 `worker` 作为策略，必须在 `next.config.js` 中启用 `nextScriptWorkers` 标志：

```js filename="next.config.js"
module.exports = {
  experimental: {
    nextScriptWorkers: true,
  },
}
```

目前，`worker` 脚本**只能在 `pages/` 目录中使用**：

```tsx filename="pages/home.tsx" switcher
import Script from 'next/script'

export default function Home() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="worker" />
    </>
  )
}
```

```jsx filename="pages/home.js" switcher
import Script from 'next/script'

export default function Home() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="worker" />
    </>
  )
}
```

### `onLoad` {#onload}

> **警告：** `onLoad` 目前不适用于服务器组件，只能用于客户端组件。此外，`onLoad` 不能与 `beforeInteractive` 同时使用，应考虑改用 `onReady`。

有些第三方脚本需要用户在脚本加载完成后运行一次 JavaScript 代码，以实例化内容或调用函数。如果加载脚本时使用 `afterInteractive` 或 `lazyOnload` 作为加载策略，可以通过 `onLoad` 属性在加载完成后执行代码。

下面的示例仅在 lodash 库加载后执行其方法。

```tsx filename="app/page.tsx" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.20/lodash.min.js"
        onLoad={() => {
          console.log(_.sample([1, 2, 3, 4]))
        }}
      />
    </>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.20/lodash.min.js"
        onLoad={() => {
          console.log(_.sample([1, 2, 3, 4]))
        }}
      />
    </>
  )
}
```

### `onReady` {#onready}

> **警告：** `onReady` 目前不适用于服务器组件，只能在客户端组件中使用。

有些第三方脚本需要用户在脚本加载完成后，以及组件每次挂载时（例如路由导航之后）运行 JavaScript 代码。可以通过 `onReady` 属性，在脚本首次加载触发 load 事件后执行代码，并在此后组件每次重新挂载后再次执行。

下面的示例展示如何在组件每次挂载时重新实例化嵌入的 Google Maps JS：

```tsx filename="app/page.tsx" switcher
'use client'

import { useRef } from 'react'
import Script from 'next/script'

export default function Page() {
  const mapRef = useRef()

  return (
    <>
      <div ref={mapRef}></div>
      <Script
        id="google-maps"
        src="https://maps.googleapis.com/maps/api/js"
        onReady={() => {
          new google.maps.Map(mapRef.current, {
            center: { lat: -34.397, lng: 150.644 },
            zoom: 8,
          })
        }}
      />
    </>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import { useRef } from 'react'
import Script from 'next/script'

export default function Page() {
  const mapRef = useRef()

  return (
    <>
      <div ref={mapRef}></div>
      <Script
        id="google-maps"
        src="https://maps.googleapis.com/maps/api/js"
        onReady={() => {
          new google.maps.Map(mapRef.current, {
            center: { lat: -34.397, lng: 150.644 },
            zoom: 8,
          })
        }}
      />
    </>
  )
}
```

### `onError` {#onerror}

> **警告：** `onError` 目前不适用于服务器组件，只能在客户端组件中使用。`onError` 不能与 `beforeInteractive` 加载策略同时使用。

有时，捕获脚本加载失败是很有帮助的。可以使用 `onError` 属性处理这些错误：

```tsx filename="app/page.tsx" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        onError={(e: Error) => {
          console.error('Script failed to load', e)
        }}
      />
    </>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        onError={(e) => {
          console.error('Script failed to load', e)
        }}
      />
    </>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 修改 `beforeInteractive` 和 `afterInteractive`，以支持 `app`。 |
| `v12.2.4` | 新增 `onReady` prop。 |
| `v12.2.2` | 允许将使用 `beforeInteractive` 的 `next/script` 放在 `_document` 中。 |
| `v11.0.0` | 引入 `next/script`。 |
