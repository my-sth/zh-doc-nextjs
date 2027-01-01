---
title: "useReportWebVitals"
slug: "docs/app/api-reference/functions/use-report-web-vitals"
original: "https://nextjs.org/docs/app/api-reference/functions/use-report-web-vitals"
sourceHash: "e16b6482319128ba36b3d9ba61d01ad5bc884dd6b9195b70c12e2fdd180014e5"
---

`useReportWebVitals` Hook 可用于上报 [Core Web Vitals](https://web.dev/vitals/)，并与分析服务结合使用。

新传入 `useReportWebVitals` 的函数会收到截至当时已有的指标。为防止重复上报数据，请确保回调函数的引用不变（如下方代码示例所示）。

```jsx filename="app/_components/web-vitals.js"
'use client'

import { useReportWebVitals } from 'next/web-vitals'

const logWebVitals = (metric) => {
  console.log(metric)
}

export function WebVitals() {
  useReportWebVitals(logWebVitals)

  return null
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

> 由于 `useReportWebVitals` Hook 必须在客户端组件中使用，请为 `WebVitals` 组件创建单独的文件，在所有 import 之前的文件顶部添加 `'use client'`。将该组件导入根布局，将客户端边界限制在此模块及其依赖内。

## useReportWebVitals {#usereportwebvitals}

传递给 Hook 回调的 `metric` 对象包含多个属性：

- `id`：指标在当前页面加载上下文中的唯一标识符。
- `name`：性能指标名称。可能的值包括 Web 应用特有的 [Web Vitals](#web-vitals) 指标名称（TTFB、FCP、LCP、INP、CLS）。
- `delta`：指标当前值与上一个值的差。通常以毫秒为单位，表示指标值随时间发生的变化。
- `entries`：与指标关联的 [Performance Entry](https://developer.mozilla.org/docs/Web/API/PerformanceEntry) 数组。这些条目提供与指标相关的性能事件的详细信息。
- `navigationType`：触发指标采集的导航类型。取值来自 [PerformanceNavigationTiming.type](https://developer.mozilla.org/docs/Web/API/PerformanceNavigationTiming/type)，可能包括 `"navigate"`、`"reload"`、`"prerender"`、`"back-forward"`（由 `"back_forward"` 规范化而来）、`"back-forward-cache"`（BFCache 恢复）、`"restore"`（页面被丢弃后恢复）和 `"soft-navigation"`。
- `navigationId`：测量该指标时所对应导航的 ID。
- `navigationURL`：测量该指标时所对应导航的 URL。这对于软导航尤其有用，因为上报指标时 URL 可能已再次变化。
- `navigationStartTime`：测量该指标时所对应导航的开始时间。
- `navigationInteractionId`：对于软导航而言，这是触发该导航的交互 ID。
- `rating`：对指标值的定性评级，用于评估性能。可能的值是 `"good"`、`"needs-improvement"` 和 `"poor"`。评级通常通过将指标值与预定义阈值比较得出，这些阈值用于判断性能是否可接受或欠佳。
- `value`：性能条目的实际值或持续时间，通常以毫秒为单位。该值对指标所追踪的性能方面进行量化。其来源取决于具体测量的指标，可能来自各种 [Performance API](https://developer.mozilla.org/docs/Web/API/Performance_API)。

## Web Vitals {#web-vitals}

[Web Vitals](https://web.dev/vitals/) 是一组旨在反映网页用户体验的实用指标。包含以下所有 Web Vitals：

- [首字节时间](https://developer.mozilla.org/docs/Glossary/Time_to_first_byte)（TTFB）
- [首次内容绘制](https://developer.mozilla.org/docs/Glossary/First_contentful_paint)（FCP）
- [最大内容绘制](https://web.dev/lcp/)（LCP）
- [累积布局偏移](https://web.dev/cls/)（CLS）
- [交互到下一次绘制](https://web.dev/inp/)（INP）

可以通过 `name` 属性处理上述所有指标的结果。

```tsx filename="app/components/web-vitals.tsx" switcher
'use client'

import { useReportWebVitals } from 'next/web-vitals'

type ReportWebVitalsCallback = Parameters<typeof useReportWebVitals>[0]

const handleWebVitals: ReportWebVitalsCallback = (metric) => {
  switch (metric.name) {
    case 'FCP': {
      // handle FCP results
    }
    case 'LCP': {
      // handle LCP results
    }
    // ...
  }
}

export function WebVitals() {
  useReportWebVitals(handleWebVitals)
}
```

```jsx filename="app/components/web-vitals.js" switcher
'use client'

import { useReportWebVitals } from 'next/web-vitals'

const handleWebVitals = (metric) => {
  switch (metric.name) {
    case 'FCP': {
      // handle FCP results
    }
    case 'LCP': {
      // handle LCP results
    }
    // ...
  }
}

export function WebVitals() {
  useReportWebVitals(handleWebVitals)
}
```

## 将结果发送到外部系统 {#sending-results-to-external-systems}

可以将结果发送到任意端点，以测量和跟踪站点真实用户的性能。例如：

```js
function postWebVitals(metric) {
  const body = JSON.stringify(metric)
  const url = 'https://example.com/analytics'

  // Use `navigator.sendBeacon()` if available, falling back to `fetch()`.
  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, body)
  } else {
    fetch(url, { body, method: 'POST', keepalive: true })
  }
}

useReportWebVitals(postWebVitals)
```

> **值得了解：** 如果使用 [Google Analytics](https://analytics.google.com/analytics/web/)，利用 `id` 值可以手动构建指标分布（用于计算百分位数等）。
>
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
> 进一步了解[如何将结果发送到 Google Analytics](https://github.com/GoogleChrome/web-vitals#send-the-results-to-google-analytics)。
