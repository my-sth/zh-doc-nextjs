---
title: "instrumentation-client.js"
slug: "docs/app/api-reference/file-conventions/instrumentation-client"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation-client"
sourceHash: "23cfad44265fc8d5deba6eee3878d7644c6318cb56e1a17901f7bb09134009ed"
---

`instrumentation-client.js|ts` 文件允许你添加在应用变得可交互之前运行的监控代码、分析代码和其他副作用。这可以用于配置性能跟踪、错误监控、polyfill 或任何其他客户端可观测性工具。

要使用此文件，请将它放在应用的**根目录**中，或者放在 `src` 文件夹内。

## 用法 {#usage}

与[服务端检测代码（instrumentation）](/zh-doc-nextjs/docs/app/guides/instrumentation/)不同，这里不需要导出任何特定函数。你可以直接在文件中编写监控代码：

```ts filename="instrumentation-client.ts" switcher
// Set up performance monitoring
performance.mark('app-init')

// Initialize analytics
console.log('Analytics initialized')

// Set up error tracking
window.addEventListener('error', (event) => {
  // Send to your error tracking service
  reportError(event.error)
})
```

```js filename="instrumentation-client.js" switcher
// Set up performance monitoring
performance.mark('app-init')

// Initialize analytics
console.log('Analytics initialized')

// Set up error tracking
window.addEventListener('error', (event) => {
  // Send to your error tracking service
  reportError(event.error)
})
```

**错误处理：** 使用 try-catch 代码块包裹检测代码，以确保监控的健壮性。这可以避免单个跟踪过程的故障影响其他检测功能。

## 路由器导航跟踪 {#router-navigation-tracking}

可以导出 `onRouterTransitionStart`，以观察 App Router 导航何时开始：

```ts filename="instrumentation-client.ts"
export function onRouterTransitionStart(
  url: string,
  navigationType: 'push' | 'replace' | 'traverse'
) {
  console.log(url, navigationType)
}
```

额外的路由过渡信息属于实验性功能。启用后即可接收第三个 `event` 参数：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    instrumentationClientRouterTransitionEvents: true,
  },
}

export default nextConfig
```

该事件包含在导航发起时已知的过渡元数据及来源上下文：

```ts filename="instrumentation-client.ts" switcher
import type { RouterTransitionStartEvent, RouterTransitionType } from 'next'

export function onRouterTransitionStart(
  url: string,
  navigationType: RouterTransitionType,
  { id, timestamp, fromRoutes, prefetchIntent }: RouterTransitionStartEvent
) {
  console.log(id, timestamp, url, navigationType, fromRoutes, prefetchIntent)
}
```

```js filename="instrumentation-client.js" switcher
export function onRouterTransitionStart(url, navigationType, event) {
  console.log(
    event.id,
    event.timestamp,
    url,
    navigationType,
    event.fromRoutes,
    event.prefetchIntent
  )
}
```

`onRouterTransitionStart` 接收：

- `url: string`：即将导航到的 URL。
- `navigationType: 'push' | 'replace' | 'traverse'`：导航的类型。
- `event.id`：一个不透明的 ID，由该次过渡中的事件共享。
- `event.timestamp`：框架捕获的 Unix 时间戳，单位为毫秒。
- `event.fromRoutes`：导航之前可见的路由模式。主要的 `children` 路由排在首位，之后是按确定顺序排列的并行插槽。
- `event.prefetchIntent`：对于链接导航，表示所点击的链接是否请求了完整预取（`full`）、使用自动预取（`auto`）或未请求预取（`none`）。对于没有关联链接的导航（通过程序调用 `router.push()`/`router.replace()`，或浏览器后退/前进），此值为 `null`，因为此时没有适用的链接预取意图。

路由条目采用文件系统风格的模式，所以从 `/blog/hello` 导航离开时，可能报告为 `/blog/[slug]`。

Hook 错误相互隔离，不会影响导航或其他 Hook。

## 性能注意事项 {#performance-considerations}

请保持检测代码轻量。

在开发环境中，Next.js 会监控初始化耗时，如果超过 16ms，便会记录警告，因为这可能影响页面的流畅加载。

## 执行时机 {#execution-timing}

`instrumentation-client.js` 文件在应用生命周期的特定时点执行：

1. HTML 文档加载完成**之后**。
2. React 水合开始**之前**。
3. 用户能够交互**之前**。

这一时机使其非常适合设置需要捕获应用早期生命周期事件的错误跟踪、分析和性能监控。

只有同步的顶层代码才保证在水合之前执行完毕。在这里发起的异步工作（`Promise`、`import()` 或顶层 `await`）不会被等待，可能在水合开始之后才完成，因此应将其视为发起后无需等待的操作（fire-and-forget）。如果某项功能必须在组件运行之前就绪，请使用 [Polyfill](#polyfills) 一节中介绍的某种同步模式。

## 另请参阅 {#see-also}

`next.config.js` 插件（例如 `withSentry` 等包装器）可以通过 [`instrumentationClientInject`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/instrumentationClientInject/) 选项注册自己的客户端检测模块。注入的模块按数组顺序在此文件之前运行，也可以导出同一个路由过渡开始 Hook。应用代码应继续直接使用此文件约定。

## 示例 {#examples}

### 错误跟踪 {#error-tracking}

在 React 启动之前初始化错误跟踪，并添加导航面包屑（breadcrumbs），提供更充分的调试上下文。

```ts filename="instrumentation-client.ts" switcher
import Monitor from './lib/monitoring'

Monitor.initialize()

export function onRouterTransitionStart(url: string) {
  Monitor.pushEvent({
    message: `Navigation to ${url}`,
    category: 'navigation',
  })
}
```

```js filename="instrumentation-client.js" switcher
import Monitor from './lib/monitoring'

Monitor.initialize()

export function onRouterTransitionStart(url) {
  Monitor.pushEvent({
    message: `Navigation to ${url}`,
    category: 'navigation',
  })
}
```

### 分析跟踪 {#analytics-tracking}

初始化分析工具，使用详细的元数据跟踪导航事件，以分析用户行为。

```ts filename="instrumentation-client.ts" switcher
import { analytics } from './lib/analytics'

analytics.init()

export function onRouterTransitionStart(url: string, navigationType: string) {
  analytics.track('page_navigation', {
    url,
    type: navigationType,
    timestamp: Date.now(),
  })
}
```

```js filename="instrumentation-client.js" switcher
import { analytics } from './lib/analytics'

analytics.init()

export function onRouterTransitionStart(url, navigationType) {
  analytics.track('page_navigation', {
    url,
    type: navigationType,
    timestamp: Date.now(),
  })
}
```

### 性能监控 {#performance-monitoring}

使用 Performance Observer API 和性能标记跟踪可交互时间（Time to Interactive）和导航性能。

```ts filename="instrumentation-client.ts" switcher
const startTime = performance.now()

const observer = new PerformanceObserver(
  (list: PerformanceObserverEntryList) => {
    for (const entry of list.getEntries()) {
      if (entry instanceof PerformanceNavigationTiming) {
        console.log('Time to Interactive:', entry.loadEventEnd - startTime)
      }
    }
  }
)

observer.observe({ entryTypes: ['navigation'] })

export function onRouterTransitionStart(url: string) {
  performance.mark(`nav-start-${url}`)
}
```

```js filename="instrumentation-client.js" switcher
const startTime = performance.now()

const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry instanceof PerformanceNavigationTiming) {
      console.log('Time to Interactive:', entry.loadEventEnd - startTime)
    }
  }
})

observer.observe({ entryTypes: ['navigation'] })

export function onRouterTransitionStart(url) {
  performance.mark(`nav-start-${url}`)
}
```

### Polyfill {#polyfills}

如[执行时机](#execution-timing)一节所述，这里的代码只有在同步且处于顶层时才会在水合之前运行，所以有条件的 `import()` 或顶层 `await` 可能在水合已经开始之后才完成。

要保证 polyfill 在组件运行之前应用，请静态导入它，并在特性检测之后同步应用它。由于这是静态导入，polyfill 会被发送给每一位访问者：

```ts filename="instrumentation-client.ts"
import ResizeObserverPolyfill from './lib/polyfills/resize-observer'

if (!window.ResizeObserver) {
  window.ResizeObserver = ResizeObserverPolyfill
}
```

避免在这里通过有条件的 `import()` 来加载 polyfill。该导入是发起后无需等待的操作，所以 polyfill 可能在水合已经开始后才应用，这对于你的组件而言可能已经太晚：

```ts filename="instrumentation-client.ts"
// Avoid: the dynamic import is fire-and-forget, so `ResizeObserver`
// may still be undefined when your components run.
if (!window.ResizeObserver) {
  import('./lib/polyfills/resize-observer').then((mod) => {
    window.ResizeObserver = mod.default
  })
}
```

对于按需加载的任何内容，优先在实际使用该特性的代码中应用 polyfill。有关这种策略及其他策略，请参阅[自定义 Polyfill](/zh-doc-nextjs/docs/architecture/supported-browsers/#custom-polyfills)。

Next.js 已经为需要它们的浏览器注入一组[广泛使用的 polyfill](/zh-doc-nextjs/docs/architecture/supported-browsers/#polyfills)（例如 `fetch`、`URL` 和 `Object.assign`）作为基线，因此只需要为不在这一基线内的特性添加 polyfill。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | 引入实验性的路由过渡开始事件 |
| `v15.3` | 引入 `instrumentation-client` |
