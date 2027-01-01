---
title: "useReportWebVitals"
slug: "docs/pages/api-reference/functions/use-report-web-vitals"
original: "https://nextjs.org/docs/pages/api-reference/functions/use-report-web-vitals"
sourceHash: "e90f487681513e9a12a54ca14dad826c540ef052f28190970ab536cd6804dd61"
---

`useReportWebVitals` Hook 可用于上报 [Core Web Vitals](https://web.dev/vitals/)，并与分析服务结合使用。

新传入 `useReportWebVitals` 的函数会收到截至当时已有的指标。为防止重复上报数据，请确保回调函数的引用不变（如下方代码示例所示）。

```jsx filename="pages/_app.js"
import { useReportWebVitals } from 'next/web-vitals'

const logWebVitals = (metric) => {
  console.log(metric)
}

function MyApp({ Component, pageProps }) {
  useReportWebVitals(logWebVitals)

  return <Component {...pageProps} />
}
```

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

```jsx filename="pages/_app.js"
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

function MyApp({ Component, pageProps }) {
  useReportWebVitals(handleWebVitals)

  return <Component {...pageProps} />
}
```



## 自定义指标 {#custom-metrics}

除了上面列出的核心指标，还包含一些测量页面水合及渲染耗时的自定义指标：

- `Next.js-hydration`：从页面开始水合到水合完成的耗时（毫秒）。
- `Next.js-route-change-to-render`：路由变化后页面开始渲染之前的耗时（毫秒）。
- `Next.js-render`：路由变化后页面完成渲染的耗时（毫秒）。

Next.js 将这些自定义指标上报给从 `pages/_app` 导出的 `reportWebVitals` 函数，将上述 [Web Vitals](#web-vitals) 上报给 `useReportWebVitals`。两个入口分别上报各自的指标集合，因此要接收两者，请在使用 Hook 的同时导出 `reportWebVitals`：

```jsx filename="pages/_app.js"
import { useReportWebVitals } from 'next/web-vitals'

const logWebVitals = (metric) => {
  console.log(metric)
}

export default function MyApp({ Component, pageProps }) {
  useReportWebVitals(logWebVitals)

  return <Component {...pageProps} />
}

export function reportWebVitals(metric) {
  switch (metric.name) {
    case 'Next.js-hydration':
      // handle hydration results
      break
    case 'Next.js-route-change-to-render':
      // handle route-change to render results
      break
    case 'Next.js-render':
      // handle render results
      break
    default:
      break
  }
}
```

这些指标适用于所有支持 [User Timing API](https://caniuse.com/#feat=user-timing) 的浏览器。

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
