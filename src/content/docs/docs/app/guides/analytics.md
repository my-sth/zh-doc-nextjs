---
title: "在 Next.js 应用中添加分析"
slug: "docs/app/guides/analytics"
original: "https://nextjs.org/docs/app/guides/analytics"
sourceHash: "e96ca6eac594b9abbf0e2b440d50c56df02ae4f8b29f6fb87bb22a49290dc36e"
---

Next.js 内置了衡量及上报性能指标的支持。既可以使用 [`useReportWebVitals`](/zh-doc-nextjs/docs/app/api-reference/functions/use-report-web-vitals/) Hook 自行管理上报，也可以使用 Vercel 提供的[托管服务](https://vercel.com/analytics?utm_source=next-site&utm_medium=docs&utm_campaign=next-website)，自动收集并可视化指标。

## 客户端监测 {#client-instrumentation}

为了满足更高级的分析和监控需求，Next.js 提供了在应用前端代码开始执行之前运行的 `instrumentation-client.js|ts` 文件。它特别适合设置全局分析、错误追踪或性能监控工具。

要使用这一功能，在应用根目录下创建 `instrumentation-client.js` 或 `instrumentation-client.ts` 文件：

```js filename="instrumentation-client.js"
// Initialize analytics before the app starts
console.log('Analytics initialized')

// Set up global error tracking
window.addEventListener('error', (event) => {
  // Send to your error tracking service
  reportError(event.error)
})
```

## 自行构建 {#build-your-own}

```jsx filename="app/_components/web-vitals.js"
'use client'

import { useReportWebVitals } from 'next/web-vitals'

export function WebVitals() {
  useReportWebVitals((metric) => {
    console.log(metric)
  })
}
```

```jsx filename="app/layout.js"
import { WebVitals } from './_components/web-vitals'

export default function Layout({ children }) {
  return (
    <html>
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  )
}
```

> 由于 `useReportWebVitals` Hook 必须在客户端组件中使用，因此为 `WebVitals` 组件创建独立文件，在所有 import 之前、文件最顶部添加 `'use client'`。将该组件导入根布局，使客户端边界仅限于此模块及其导入项。

更多信息请参见 [API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/use-report-web-vitals/)。

## Web Vitals {#web-vitals}

[Web Vitals](https://web.dev/vitals/) 是一组用于衡量网页用户体验的有用指标。包括以下全部 Web Vitals：

- [首字节时间（Time to First Byte）](https://developer.mozilla.org/docs/Glossary/Time_to_first_byte)（TTFB）
- [首次内容绘制（First Contentful Paint）](https://developer.mozilla.org/docs/Glossary/First_contentful_paint)（FCP）
- [最大内容绘制（Largest Contentful Paint）](https://web.dev/lcp/)（LCP）
- [累积布局偏移（Cumulative Layout Shift）](https://web.dev/cls/)（CLS）
- [交互至下一次绘制（Interaction to Next Paint）](https://web.dev/inp/)（INP）

可以利用 `name` 属性处理以上所有指标的结果。

```tsx filename="app/_components/web-vitals.tsx" switcher
'use client'

import { useReportWebVitals } from 'next/web-vitals'

export function WebVitals() {
  useReportWebVitals((metric) => {
    switch (metric.name) {
      case 'FCP': {
        // handle FCP results
      }
      case 'LCP': {
        // handle LCP results
      }
      // ...
    }
  })
}
```

```jsx filename="app/_components/web-vitals.js" switcher
'use client'

import { useReportWebVitals } from 'next/web-vitals'

export function WebVitals() {
  useReportWebVitals((metric) => {
    switch (metric.name) {
      case 'FCP': {
        // handle FCP results
      }
      case 'LCP': {
        // handle LCP results
      }
      // ...
    }
  })
}
```

## 将结果发送给外部系统 {#sending-results-to-external-systems}

可以将结果发送给任意端点，衡量并追踪站点真实用户的性能。例如：

```js
useReportWebVitals((metric) => {
  const body = JSON.stringify(metric)
  const url = 'https://example.com/analytics'

  // Use `navigator.sendBeacon()` if available, falling back to `fetch()`.
  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, body)
  } else {
    fetch(url, { body, method: 'POST', keepalive: true })
  }
})
```

> **补充说明**：如果使用 [Google Analytics](https://analytics.google.com/analytics/web/)，可以利用 `id` 值手动构建指标数据分布（计算百分位数等）。

> ```js
> useReportWebVitals((metric) => {
>   // Use `window.gtag` if you initialized Google Analytics as this example:
>   // https://github.com/vercel/next.js/blob/canary/examples/with-google-analytics
>   window.gtag('event', metric.name, {
>     value: Math.round(
>       metric.name === 'CLS' ? metric.value * 1000 : metric.value
>     ), // values must be integers
>     event_label: metric.id, // id unique to current page load
>     non_interaction: true, // avoids affecting bounce rate.
>   })
> })
> ```
>
> 进一步了解[将结果发送到 Google Analytics](https://github.com/GoogleChrome/web-vitals#send-the-results-to-google-analytics)。
