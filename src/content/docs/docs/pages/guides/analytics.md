---
title: "如何设置性能分析"
slug: "docs/pages/guides/analytics"
original: "https://nextjs.org/docs/pages/guides/analytics"
sourceHash: "bd0ac086f25418f78d9f6b6f15de6f4de95b9b4455d5f28869a6866355314292"
---

Next.js 内置了测量和报告性能指标的支持。可以使用 [`useReportWebVitals`](/zh-doc-nextjs/docs/app/api-reference/functions/use-report-web-vitals/) Hook 自行管理报告，也可以选择使用 Vercel 提供的[托管服务](https://vercel.com/analytics?utm_source=next-site&utm_medium=docs&utm_campaign=next-website)，自动收集并可视化指标。

## 客户端监控插桩 {#client-instrumentation}

对于更高级的分析和监控需求，Next.js 提供 `instrumentation-client.js|ts` 文件，在应用的前端代码开始执行之前运行。它非常适合设置全局分析、错误跟踪或性能监控工具。

要使用它，请在应用根目录创建 `instrumentation-client.js` 或 `instrumentation-client.ts` 文件：

```js filename="instrumentation-client.js"
// Initialize analytics before the app starts
console.log('Analytics initialized')

// Set up global error tracking
window.addEventListener('error', (event) => {
  // Send to your error tracking service
  reportError(event.error)
})
```

## 自行实现 {#build-your-own}

```jsx filename="pages/_app.js"
import { useReportWebVitals } from 'next/web-vitals'

function MyApp({ Component, pageProps }) {
  useReportWebVitals((metric) => {
    console.log(metric)
  })

  return <Component {...pageProps} />
}
```

更多信息参阅 [API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/use-report-web-vitals/)。

## Web Vitals {#web-vitals}

[Web Vitals](https://web.dev/vitals/) 是一组旨在反映网页用户体验的实用指标。包含以下全部 Web Vitals 指标：

- [首字节到达时间](https://developer.mozilla.org/docs/Glossary/Time_to_first_byte)（TTFB）
- [首次内容绘制](https://developer.mozilla.org/docs/Glossary/First_contentful_paint)（FCP）
- [最大内容绘制](https://web.dev/lcp/)（LCP）
- [累积布局偏移](https://web.dev/cls/)（CLS）
- [交互到下一次绘制](https://web.dev/inp/)（INP）

可以使用 `name` 属性处理所有这些指标的结果。

```jsx filename="pages/_app.js"
import { useReportWebVitals } from 'next/web-vitals'

function MyApp({ Component, pageProps }) {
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

  return <Component {...pageProps} />
}
```

## 自定义指标 {#custom-metrics}

除上述核心指标之外，还有一些自定义指标来测量页面水合与渲染所需的时间：

- `Next.js-hydration`：页面从开始水合到完成水合的耗时（毫秒）
- `Next.js-route-change-to-render`：路由变更后到页面开始渲染的耗时（毫秒）
- `Next.js-render`：路由变更后到页面完成渲染的耗时（毫秒）

可以分别处理所有这些指标的结果：

```js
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

这些指标在所有支持 [User Timing API](https://caniuse.com/#feat=user-timing) 的浏览器中均可使用。

## 将结果发送到外部系统 {#sending-results-to-external-systems}

可以将结果发送至任意端点，测量和跟踪网站真实用户的性能。例如：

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

> **须知**：如果使用 [Google Analytics](https://analytics.google.com/analytics/web/)，可使用 `id` 值手动构建指标分布（计算百分位数等）。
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
> 进一步了解[将结果发送至 Google Analytics](https://github.com/GoogleChrome/web-vitals#send-the-results-to-google-analytics)。
