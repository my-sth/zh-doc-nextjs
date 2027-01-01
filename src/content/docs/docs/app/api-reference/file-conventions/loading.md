---
title: "loading.js"
slug: "docs/app/api-reference/file-conventions/loading"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/loading"
sourceHash: "be7458f3b00375a7224fbf400dd2ec91212def180d8b9c58db9b9ae8429e76da"
---

特殊文件 `loading.js` 帮助你使用 [React Suspense](https://react.dev/reference/react/Suspense) 创建有实际意义的加载 UI。通过这一文件约定，你可以在路由片段的内容从服务端流式传入时，从服务端显示一个[即时加载状态](#instant-loading-states)。新的内容完成后，会自动替换进来。

:::info[原文图示]
加载 UI。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/loading)。
:::

```tsx filename="app/feed/loading.tsx" switcher
export default function Loading() {
  // Or a custom loading skeleton component
  return <p>Loading...</p>
}
```

```jsx filename="app/feed/loading.js" switcher
export default function Loading() {
  // Or a custom loading skeleton component
  return <p>Loading...</p>
}
```

可以在 `loading.js` 文件里添加任何轻量的加载 UI。使用 [React Developer Tools](https://react.dev/learn/react-developer-tools) 手动切换 Suspense 边界可能会有所帮助。

默认情况下，该文件是[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，但也可以通过 `"use client"` 指令将它作为客户端组件使用。

## API 参考 {#reference}

### 参数 {#parameters}

加载 UI 组件不接收任何参数。

## 行为 {#behavior}

### 导航 {#navigation}

- Fallback UI 会被[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)，因此导航可以立即进行，除非预取还没有完成。
- 导航是可中断的，也就是说，切换到其他路由时不必等待当前路由内容完全加载。
- 新路由片段加载期间，共享布局仍然可以交互。

### 即时加载状态 {#instant-loading-states}

即时加载状态是一种在导航时立即展示的 fallback UI。你可以预渲染骨架屏和加载动画等加载指示器，也可以预渲染未来界面中一小部分但有意义的内容，例如封面照片、标题等。这能让用户明白应用正在响应，并提供更好的用户体验。

在文件夹内添加 `loading.js` 文件即可创建加载状态。

:::info[原文图示]
特殊文件 `loading.js`。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/loading#instant-loading-states)。
:::

```tsx filename="app/dashboard/loading.tsx" switcher
export default function Loading() {
  // You can add any UI inside Loading, including a Skeleton.
  return <LoadingSkeleton />
}
```

```jsx filename="app/dashboard/loading.js" switcher
export default function Loading() {
  // You can add any UI inside Loading, including a Skeleton.
  return <LoadingSkeleton />
}
```

在同一个文件夹内，`loading.js` 会嵌套在 `layout.js` 中。它会自动在一个 `<Suspense>` 边界内包裹 `page.js` 文件及其下方的所有子级。

:::info[原文图示]
`loading.js` 概览。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/loading#instant-loading-states)。
:::

在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`loading.js` 在一个 `<Suspense>` 边界中包裹 `not-found.js`、`page.js` 和嵌套的 `layout.js` 文件。它**不会**包裹同一片段中的 `layout.js`、`template.js` 或 `error.js`。

> **提示：** 如果布局访问未缓存的数据或运行时数据（例如调用 `cookies()`、`headers()` 或发起未缓存的 fetch 请求），则 `loading.js` 不会为这些操作展示 fallback。
>
> - **未启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)：** 导航一直阻塞到布局完成渲染为止。
> - **启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)：** 布局中未缓存数据或运行时数据的访问操作必须显式包裹在 `<Suspense>` 中，否则 Next.js 会给出构建时错误提示。静态外壳会先进行流式传输，未缓存内容随后填充进来。
>
> 为了确保即时导航，请将未缓存的数据获取操作从 `layout.js` 移到 `page.js` 中，或者将布局中访问运行时数据的操作包裹在自己的 `<Suspense>` 边界中。详情与示例参阅 [layout.js 注意事项](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#interaction-with-loadingjs)。

### SEO {#seo}

- 对于只能抓取静态 HTML、无法像完整浏览器那样执行 JavaScript 的爬虫（例如 Twitterbot），Next.js 会在开始流式传输 UI 之前等待 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 解析完成，并把元数据放在初始 HTML 的 `<head>` 中。
- 否则，可以使用[流式传输元数据](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#streaming-metadata)。Next.js 会自动检测 User-Agent，以决定采用阻塞式行为还是流式传输行为。
- 由于流式传输由服务端进行渲染，因此不会影响 SEO。你可以使用 Google 的[富媒体搜索结果测试](https://search.google.com/test/rich-results)工具检查页面在 Google 网页爬虫中呈现的样子，并查看序列化后的 HTML（[出处](https://web.dev/rendering-on-the-web/#seo-considerations)）。

### 状态码 {#status-codes}

流式传输页面响应以 `200` 状态码开始。

初始响应头设定其余响应内容的状态。随后，Next.js 可以使用 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)、[`notFound`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)、[`forbidden`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/) 或 [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) 来流式传输重定向和 HTTP 访问 fallback。

> **提示：** 启用 Cache Components 时，Next.js 会先发送预渲染好的外壳，以及用于预加载 CSS、字体和图片等资源的响应头。发送外壳会启动状态码为 `200` 的响应，即使外壳没有可见的 UI 也如此。

例如，当向客户端流式传输 404 页面时，Next.js 会在传输的 HTML 中包含一个 `<meta name="robots" content="noindex">` 标签。这样即使 HTTP 状态码为 200，也能阻止搜索引擎将该 URL 编入索引。参阅 Google 关于 [`robots` 元标签](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)的指导。

有关更多背景知识，请参阅[流式传输是否影响 SEO，以及流式传输的内容能否被编入索引？](https://vercel.com/kb/guide/does-streaming-affect-seo) 和 [Google 在整个索引过程中如何处理 JavaScript](https://vercel.com/blog/how-google-handles-javascript-throughout-the-indexing-process)。

有些爬虫可能会将这些响应标记为“软 404”。`noindex` 标签可以让它们不出现在搜索结果中。

出于合规或分析统计方面的要求，如果需要返回 `404`、`403` 或 `401` 状态码，请在开始流式传输之前运行相应的检查。

对于 `404`，你可以在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中检查 slug，然后将其重写到 not-found 路由，或者[返回 `404` 响应](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#producing-a-response)。尽量确保 Proxy 检查快速执行，避免在其中获取完整内容。

:::details[流式传输何时开始？]

启动流式传输时，会发送响应头，并固定该响应的状态码。

未启用 Cache Components 时，渲染 `loading.js` 或 `<Suspense>` 的 fallback 会启动流式传输。如果两者都尚未启动响应，Next.js 在对应的中断操作执行时仍然可以返回 `404`、`403` 或 `401` 状态码。

启用 Cache Components 后，在响应开始之前，如果中断在预渲染期间执行，就能够保留其中断状态码。页面中请求时执行的检查会在外壳发送之后运行，即使外壳为空且路由设置了 `instant = false` 也是如此，因此状态码会保持为 `200`。

:::

### 浏览器限制 {#browser-limits}

[某些浏览器](https://bugs.webkit.org/show_bug.cgi?id=252413)会缓冲流式响应。你可能要等到响应超过 1024 字节时才能看到流式输出。这通常只会影响“hello world”应用，对实际应用则没有影响。

## 平台支持 {#platform-support}

| 部署方式 | 是否支持 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自行托管 Next.js 时如何[配置流式传输](/zh-doc-nextjs/docs/app/guides/self-hosting/#streaming-and-suspense)。

## 示例 {#examples}

### 使用 Suspense 进行流式传输 {#streaming-with-suspense}

除了 `loading.js`，还可以手动为自己的 UI 组件创建 Suspense 边界。App Router 支持利用 [Suspense](https://react.dev/reference/react/Suspense) 进行流式传输。参阅[流式传输指南](/zh-doc-nextjs/docs/app/guides/streaming/)，深入了解流式传输的工作原理，包括细粒度的 Suspense 模式、Route Handler 流式传输以及基础设施注意事项。

`<Suspense>` 的工作方式是包裹执行异步操作（例如获取数据）的组件，在操作进行过程中展示 fallback UI（例如骨架屏或加载动画），再在操作完成之后将你的组件替换进来。

```tsx filename="app/dashboard/page.tsx" switcher
import { Suspense } from 'react'
import { PostFeed, Weather } from './Components'

export default function Posts() {
  return (
    <section>
      <Suspense fallback={<p>Loading feed...</p>}>
        <PostFeed />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}>
        <Weather />
      </Suspense>
    </section>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { Suspense } from 'react'
import { PostFeed, Weather } from './Components'

export default function Posts() {
  return (
    <section>
      <Suspense fallback={<p>Loading feed...</p>}>
        <PostFeed />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}>
        <Weather />
      </Suspense>
    </section>
  )
}
```

使用 Suspense，可以获得以下好处：

1. **流式服务端渲染（Streaming Server Rendering）**：逐步将 HTML 从服务端渲染到客户端。
2. **选择性水合（Selective Hydration）**：React 根据用户的交互来确定先让哪些组件变得可交互。

更多 Suspense 示例和使用场景，请参阅 [React 文档](https://react.dev/reference/react/Suspense)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `loading`。 |
