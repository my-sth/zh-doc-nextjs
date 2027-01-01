---
title: "partialPrefetching"
slug: "docs/app/api-reference/config/next-config-js/partialPrefetching"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching"
sourceHash: "bcab5a06a38005a03cc3e729255a287a0dbe45b66944726360e848ac302aa180"
---

`partialPrefetching` 在应用层级启用部分预取（Partial Prefetching）。框架默认预取每个路由的静态部分；在单个链接上设置 `prefetch={true}`，即可采用[按链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，获取更多内容。

## 用法 {#usage}

```ts filename="next.config.ts" highlight={5} switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

```js filename="next.config.js" highlight={3} switcher
module.exports = {
  cacheComponents: true,
  partialPrefetching: true,
}
```

`partialPrefetching` 要求启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。如果未启用，`next dev` 和 `next build` 会在配置校验时抛出错误。

## 参考 {#reference}

| 值 | 说明 |
| --- | --- |
| `true` | 在整个应用中启用部分预取。 |
| `false` | 保留此前的预取行为，适用于部分预取可用之前就已采用 Cache Components 的应用。 |

不设置该选项的行为等同于 `false`，且在启用了 `cacheComponents` 时会记录警告。下一主版本将在所有应用中启用这两个功能，并移除相应选项。

## 预取如何解析 {#how-prefetches-resolve}

在部分预取出现之前，Next.js 按可见链接预取：当页面上指向 N 个路由的 N 个链接进入视口时，会产生约 N 次路由预取。

设置 `partialPrefetching: true` 后，Next.js 改为为每个路由预取一个可复用的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)（应用外壳）。App Shell 包含不依赖链接 URL 的渲染结果。与 URL 相关的内容，包括依赖 `params` 或 `searchParams` 的内容，默认在导航后解析。App Shell 会在客户端缓存，因此指向相同路由的链接可以复用一次预取。

这种模式类似于单页应用中按路由进行代码分割：每个路由一个产物，由所有指向它的链接共享。

> **提示：** 读取 `cookies()` 或 `headers()` 的路由会生成包含会话数据的 App Shell。框架会自动检测这一点，并按会话在客户端缓存该外壳。

链接可以通过 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 请求 App Shell 之外的更多内容。预取还会解析 URL 数据（如 `params`、`searchParams`、完整 URL）及其背后的缓存内容。参阅[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

> **提示：** 如果使用 `<Link prefetch={true}>` 指向未启用部分预取的路由，开发控制台错误会建议在整个应用中启用 `partialPrefetching`，或者在该路由片段设置 `prefetch = 'partial'`。[开发警告说明](https://nextjs.org/docs/messages/instant-link-prefetch-partial)详细介绍了每种修复方式。

## 按路由片段覆盖 {#per-segment-overrides}

导出显式 [`prefetch`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/) 值的路由片段，会覆盖该路由的应用级默认设置。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| 16.3.0 | 引入 `partialPrefetching`。要求启用 `cacheComponents`。 |

## 相关内容 {#related}

查看相关 API 参考和指南。

- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何启用 Next.js 中的 cacheComponents 标志。
- [prefetch 配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)：配置客户端导航期间如何预取路由片段。
- [Link 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)：通过内置 `next/link` 组件实现快速客户端导航。
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)：解析每个链接的 URL 数据、在 App Shell 中包含会话数据，或者将高成本工作延迟到后续导航阶段。
