---
title: "staleTimes"
slug: "docs/app/api-reference/config/next-config-js/staleTimes"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/staleTimes"
sourceHash: "7e868527e8773475ab939b20af0f3b178d8cfa8c7114bfd462d8df4626fe09c5"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`staleTimes` 是一种实验功能，可在[客户端缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache)中缓存页面片段。作为支持按作用域设置客户端陈旧时间的稳定替代方案，可将 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 与 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 和 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配合使用。

可以设置实验性 `staleTimes` 标志来启用该功能，并提供自定义重新验证时间：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
}

module.exports = nextConfig
```

`static` 和 `dynamic` 属性对应不同类型的[链接预取](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch)所使用的时长（单位为秒）。

- 当页面既不是静态生成的，也没有完全预取（例如使用 `prefetch={true}`）时，使用 `dynamic` 属性。
  - 默认值：0 秒（不缓存）。
- 对于静态生成的页面，或当 `Link` 上的 `prefetch` prop 设置为 `true`，或调用 [`router.prefetch`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) 时，使用 `static` 属性。
  - 默认值：5 分钟。

> **提示：**
>
> - [加载边界](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)被视为可在此配置定义的 `static` 时长内复用。
> - 这不会影响[局部渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，**即共享布局不会在每次导航时自动重新获取，只有发生变化的页面片段会重新获取。**
> - 这不会改变用于防止布局偏移和丢失浏览器滚动位置的[前进/后退缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache)行为。

### 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v15.0.0` | `dynamic` 的 `staleTimes` 默认值由 30 秒改为 0 秒。 |
| `v14.2.0` | 引入实验性 `staleTimes`。 |
