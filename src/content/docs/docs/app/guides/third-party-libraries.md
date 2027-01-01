---
title: "如何优化第三方库"
slug: "docs/app/guides/third-party-libraries"
original: "https://nextjs.org/docs/app/guides/third-party-libraries"
sourceHash: "7fb34e783f85d469a14d1b3961b258fedf68e23820fb36dee86a26583aeeb58a"
---

**`@next/third-parties`** 是一个提供一系列组件和工具的库，用于提升 Next.js 应用加载常见第三方库时的性能和开发体验。

`@next/third-parties` 提供的所有第三方集成都经过了性能和易用性优化。

## 入门 {#getting-started}

首先安装 `@next/third-parties` 库：

```bash package="pnpm"
pnpm add @next/third-parties@latest next@latest
```

```bash package="npm"
npm install @next/third-parties@latest next@latest
```

```bash package="yarn"
yarn add @next/third-parties@latest next@latest
```

```bash package="bun"
bun add @next/third-parties@latest next@latest
```

`@next/third-parties` 目前是一个正在积极开发的**实验性**库。在我们继续添加更多第三方集成的过程中，建议使用 **latest** 或 **canary** 标签安装它。

## Google 第三方服务 {#google-third-parties}

Google 提供的所有受支持的第三方库都可以从 `@next/third-parties/google` 导入。

### Google Tag Manager {#google-tag-manager}

`GoogleTagManager` 组件可用于在页面上实例化一个 [Google Tag Manager（谷歌跟踪代码管理器）](https://developers.google.com/tag-platform/tag-manager) 容器。默认情况下，它会在页面完成 hydration（激活）之后获取原始内联脚本。

要为所有路由加载 Google Tag Manager，请直接将该组件添加到根布局中，并传入 GTM 容器 ID：

```tsx filename="app/layout.tsx" switcher
import { GoogleTagManager } from '@next/third-parties/google'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <GoogleTagManager gtmId="GTM-XYZ" />
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { GoogleTagManager } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <GoogleTagManager gtmId="GTM-XYZ" />
      <body>{children}</body>
    </html>
  )
}
```

要只为单个路由加载 Google Tag Manager，请将该组件添加到页面文件中：

```jsx filename="app/page.js"
import { GoogleTagManager } from '@next/third-parties/google'

export default function Page() {
  return <GoogleTagManager gtmId="GTM-XYZ" />
}
```

#### 发送事件 {#sending-events}

`sendGTMEvent` 函数可以使用 `dataLayer` 对象发送事件，从而跟踪用户在页面上的交互。要使此函数正常工作，必须在父级布局、页面或组件中，或者直接在同一文件中包含 `<GoogleTagManager />` 组件。

```jsx filename="app/page.js"
'use client'

import { sendGTMEvent } from '@next/third-parties/google'

export function EventButton() {
  return (
    <div>
      <button
        onClick={() => sendGTMEvent({ event: 'buttonClicked', value: 'xyz' })}
      >
        Send Event
      </button>
    </div>
  )
}
```

参见 Tag Manager 的[开发者文档](https://developers.google.com/tag-platform/tag-manager/datalayer)，了解可传入此函数的各种变量与事件。

#### 服务端标记 {#server-side-tagging}

如果使用服务端跟踪代码管理器，并由自己的标记服务器提供 `gtm.js` 脚本，可以使用 `gtmScriptUrl` 选项指定脚本 URL。

#### 选项 {#options}

传递给 Google Tag Manager 的选项。完整的选项列表请参见 [Google Tag Manager 文档](https://developers.google.com/tag-platform/tag-manager/datalayer)。

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `gtmId` | 必需\* | GTM 容器 ID。通常以 `GTM-` 开头。 |
| `gtmScriptUrl` | 可选\* | GTM 脚本 URL。默认为 `https://www.googletagmanager.com/gtm.js`。 |
| `dataLayer` | 可选 | 实例化容器时使用的数据层对象。 |
| `dataLayerName` | 可选 | 数据层名称。默认为 `dataLayer`。 |
| `auth` | 可选 | 用于环境代码段的身份验证参数（`gtm_auth`）的值。 |
| `preview` | 可选 | 用于环境代码段的预览参数（`gtm_preview`）的值。 |

\*提供 `gtmScriptUrl` 时可以省略 `gtmId`，以支持[面向广告主的 Google tag gateway](https://developers.google.com/tag-platform/tag-manager/gateway/setup-guide?setup=manual)。

### Google Analytics {#google-analytics}

`GoogleAnalytics` 组件可通过 Google tag（`gtag.js`）将 [Google Analytics 4](https://developers.google.com/analytics/devguides/collection/ga4) 集成到页面中。默认情况下，它会在页面完成 hydration 后获取原始脚本。

> **建议：** 如果应用已集成 Google Tag Manager，可以直接通过它配置 Google Analytics，而不必将 Google Analytics 作为独立组件引入。有关 Tag Manager 和 `gtag.js` 的差异，请参见[文档](https://developers.google.com/analytics/devguides/collection/ga4/tag-options#what-is-gtm)。

要为所有路由加载 Google Analytics，请直接将组件添加到根布局中，并传入衡量 ID（measurement ID）：

```tsx filename="app/layout.tsx" switcher
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
      <GoogleAnalytics gaId="G-XYZ" />
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
      <GoogleAnalytics gaId="G-XYZ" />
    </html>
  )
}
```

要只为单个路由加载 Google Analytics，请将组件添加到页面文件中：

```jsx filename="app/page.js"
import { GoogleAnalytics } from '@next/third-parties/google'

export default function Page() {
  return <GoogleAnalytics gaId="G-XYZ" />
}
```

#### 发送事件 {#sending-events-1}

`sendGAEvent` 函数可使用 `dataLayer` 对象发送事件，从而衡量用户在页面上的交互。要使此函数正常工作，必须在父级布局、页面或组件中，或者直接在同一文件中包含 `<GoogleAnalytics />` 组件。

```jsx filename="app/page.js"
'use client'

import { sendGAEvent } from '@next/third-parties/google'

export function EventButton() {
  return (
    <div>
      <button
        onClick={() => sendGAEvent('event', 'buttonClicked', { value: 'xyz' })}
      >
        Send Event
      </button>
    </div>
  )
}
```

参见 Google Analytics 的[开发者文档](https://developers.google.com/analytics/devguides/collection/ga4/event-parameters)，进一步了解事件参数。

#### 跟踪页面浏览量 {#tracking-pageviews}

浏览器历史状态发生变化时，Google Analytics 会自动跟踪页面浏览事件。这意味着，Next.js 路由之间的客户端导航无需任何配置即可发送页面浏览数据。

为确保客户端导航得到正确衡量，请确认管理面板中已启用 [*“Enhanced Measurement”（增强型衡量）*](https://support.google.com/analytics/answer/9216061#enable_disable) 属性，并勾选了 *“Page changes based on browser history events”（基于浏览器历史事件的页面更改）* 复选框。

> **注意：** 如果决定手动发送页面浏览事件，请务必禁用默认的页面浏览衡量，以免产生重复数据。更多信息请参见 Google Analytics 的[开发者文档](https://developers.google.com/analytics/devguides/collection/ga4/views?client_type=gtag#manual_pageviews)。

#### 选项 {#options-1}

传递给 `<GoogleAnalytics>` 组件的选项。

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `gaId` | 必需 | 你的[衡量 ID](https://support.google.com/analytics/answer/12270356)。通常以 `G-` 开头。 |
| `dataLayerName` | 可选 | 数据层名称。默认为 `dataLayer`。 |
| `debugMode` | 可选 | 启用 Google Analytics [调试模式](https://support.google.com/analytics/answer/7201382)。 |
| `nonce` | 可选 | 一个 [nonce](/zh-doc-nextjs/docs/app/guides/content-security-policy/#nonces)。 |

### Google Maps Embed {#google-maps-embed}

`GoogleMapsEmbed` 组件可用于在页面中添加 [Google Maps Embed（嵌入式谷歌地图）](https://developers.google.com/maps/documentation/embed/embedding-map)。默认情况下，它使用 `loading` 属性对首屏以下的嵌入内容进行懒加载。

```jsx filename="app/page.js"
import { GoogleMapsEmbed } from '@next/third-parties/google'

export default function Page() {
  return (
    <GoogleMapsEmbed
      apiKey="XYZ"
      height={200}
      width="100%"
      mode="place"
      q="Brooklyn+Bridge,New+York,NY"
    />
  )
}
```

#### 选项 {#options-2}

传递给 Google Maps Embed 的选项。完整的选项列表请参见 [Google Maps Embed 文档](https://developers.google.com/maps/documentation/embed/embedding-map)。

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `apiKey` | 必需 | 你的 API 密钥。 |
| `mode` | 必需 | [地图模式](https://developers.google.com/maps/documentation/embed/embedding-map#choosing_map_modes)。 |
| `height` | 可选 | 嵌入内容的高度。默认为 `auto`。 |
| `width` | 可选 | 嵌入内容的宽度。默认为 `auto`。 |
| `style` | 可选 | 传递给 iframe 的样式。 |
| `allowfullscreen` | 可选 | 允许地图的某些部分全屏显示的属性。 |
| `loading` | 可选 | 默认为 lazy。如果确定嵌入内容位于首屏，可以考虑更改。 |
| `q` | 可选 | 定义地图标记的位置。*根据地图模式的不同，可能为必需项。* |
| `center` | 可选 | 定义地图视图的中心。 |
| `zoom` | 可选 | 设置地图的初始缩放级别。 |
| `maptype` | 可选 | 定义要加载的地图图块类型。 |
| `language` | 可选 | 定义 UI 元素以及地图图块标签显示所用的语言。 |
| `region` | 可选 | 根据地缘政治方面的敏感性，定义适合显示的边界和标签。 |

### YouTube Embed {#youtube-embed}

`YouTubeEmbed` 组件可用于加载并显示嵌入式 YouTube 视频。该组件底层使用 [`lite-youtube-embed`](https://github.com/paulirish/lite-youtube-embed)，从而实现更快的加载。

```jsx filename="app/page.js"
import { YouTubeEmbed } from '@next/third-parties/google'

export default function Page() {
  return <YouTubeEmbed videoid="ogfYd705cRs" height={400} params="controls=0" />
}
```

#### 选项 {#options-3}

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `videoid` | 必需 | YouTube 视频 ID。 |
| `width` | 可选 | 视频容器宽度。默认为 `auto`。 |
| `height` | 可选 | 视频容器高度。默认为 `auto`。 |
| `playlabel` | 可选 | 为无障碍访问提供的、视觉上隐藏的播放按钮标签。 |
| `params` | 可选 | [此处](https://developers.google.com/youtube/player_parameters#Parameters)定义的视频播放器参数。<br/>以查询参数字符串的形式传入。<br/>例如：`params="controls=0&start=10&end=30"`。 |
| `style` | 可选 | 用于为视频容器应用样式。 |
