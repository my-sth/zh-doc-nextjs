---
title: "webVitalsAttribution"
slug: "docs/app/api-reference/config/next-config-js/webVitalsAttribution"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/webVitalsAttribution"
sourceHash: "a552bd79f0af15dfd67ff7f185dc33a8da425f896beeaf945c5498afd83a2a56"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

调试 Web Vitals 相关问题时，如果能准确定位问题来源，通常会很有帮助。
例如，对于累积布局偏移（CLS），可能需要知道发生最大单次布局偏移时第一个发生偏移的元素。
又比如，对于最大内容绘制（LCP），可能希望识别页面中对应 LCP 的元素。
如果 LCP 元素是一张图片，知道图片资源的 URL 就有助于定位需要优化的资源。

准确定位对 Web Vitals 分数贡献最大的来源，即[归因（attribution）](https://github.com/GoogleChrome/web-vitals/blob/4ca38ae64b8d1e899028c692f94d4c56acfc996c/README.md#attribution)，可以让我们获得更深入的信息，例如 [PerformanceEventTiming](https://developer.mozilla.org/docs/Web/API/PerformanceEventTiming)、[PerformanceNavigationTiming](https://developer.mozilla.org/docs/Web/API/PerformanceNavigationTiming) 和 [PerformanceResourceTiming](https://developer.mozilla.org/docs/Web/API/PerformanceResourceTiming) 条目。

Next.js 默认禁用归因功能，但可以通过在 `next.config.js` 中指定以下配置，**按指标**启用：

```js filename="next.config.js"
module.exports = {
  experimental: {
    webVitalsAttribution: ['CLS', 'LCP'],
  },
}
```

有效的归因值是 [`NextWebVitalsMetric`](https://github.com/vercel/next.js/blob/442378d21dd56d6e769863eb8c2cb521a463a2e0/packages/next/shared/lib/utils.ts#L43) 类型中指定的所有 `web-vitals` 指标。
