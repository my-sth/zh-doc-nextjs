---
title: "使用 Request Insights 诊断开发环境中的慢请求"
slug: "docs/app/guides/request-insights"
original: "https://nextjs.org/docs/app/guides/request-insights"
sourceHash: "95c5b2deec96b1f54b75cfea4c3ed71a8c2b0efbf3a4ac66fb7f6f3abaabc1b6"
---

:::warning[实验性功能]
Request Insights 仍处于实验阶段。
:::

Request Insights（请求洞察）展示 Next.js 应用在开发环境中处理请求时的时间消耗情况。它为每个已完成的 App Router 请求记录时间线，包括编译、模块加载、数据获取和渲染。

本指南将介绍典型的性能审查流程，你可以将其应用到自己的应用中。

## 示例 {#example}

假设对 `/reports` 的请求需要几秒钟才能完成。我们将在开发工具浮层中找到该请求，并检查它的时间线。

### 第 1 步：复现慢请求 {#step-1-reproduce-the-slow-request}

在 `next.config.ts` 中启用 Request Insights，然后启动开发服务器：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    requestInsights: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    requestInsights: true,
  },
}

module.exports = nextConfig
```

该选项同时启用开发工具浮层中的 **Request Insights** 面板和 `next experimental-request-insights` CLI。如果开发服务器已经运行，请重启后再继续。

打开 `http://localhost:3000/reports` 并复现请求变慢的问题。在重启之前，开发服务器会在内存中保留最多 500 个已完成请求，其中包括最新的 RSC 与 HTML 页面请求。

### 第 2 步：在浮层中找到请求 {#step-2-find-the-request-in-the-overlay}

在浏览器中打开 Next.js 开发工具，选择 **Request Insights**。面板列出已完成的请求及其路由、耗时、类型和状态。

选中耗费数秒的 `/reports` 请求。通过路由、耗时、类型及状态，将它与加载页面时发出的其他请求区分开来。

### 第 3 步：检查请求时间线 {#step-3-inspect-the-request-timeline}

选中请求后会打开它的概览、Trace 以及已记录的 fetch 请求。Trace 将每项操作放在请求时间线上，并展示该操作的持续时间。Span 可能重叠，也可能包含其他 Span，因此可以利用它们的位置与嵌套关系，将嵌套工作和单独的延迟区分开来。每个 fetch 也会展示其 URL、缓存状态及持续时间。

在此示例中，`ResolveMetadata.generateMetadata` 包含一个耗时 3.53 秒的 `/metadata` fetch 请求，占整个 3.65 秒请求中的 3.54 秒。编译与渲染仅耗费数毫秒，所以并非请求变慢的原因。下一步应检查 `generateMetadata` 及其等待的数据。

:::info[官网截图]
Request Insights 中突出显示了耗时 3.53 秒的 metadata fetch 请求。[在原文章节查看完整截图](https://nextjs.org/docs/app/guides/request-insights#step-3-inspect-the-request-timeline)。
:::

### 第 4 步：通过命令行检查请求 {#step-4-inspect-requests-from-the-command-line}

Request Insights 也提供 CLI，适用于终端工作流和自动化。列出某路由的请求：

```bash
next experimental-request-insights list --route /reports
```

若要按时间顺序检查并发情况，请包含相对开始和结束时间：

```bash
next experimental-request-insights list --sort start
```

然后使用完整 ID 或无歧义的前缀检查匹配的请求：

```bash
next experimental-request-insights get 4f83d912
```

向 `get` 添加 `--json`，即可获得包含 Span 属性的完整请求；向 `list` 添加该参数，则可获得机器可读摘要。如果自动发现服务器失败，可以通过 `--url http://localhost:3000` 指定正在运行的源站。

## 后续步骤 {#next-steps}

现在可以在开发工具浮层中检查慢请求，还可以将 CLI 用于终端工作流或自动化。

接下来，了解如何：

- 使用 [`next experimental-request-insights` CLI 选项](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-experimental-request-insights-options)。
- [调试 Next.js 应用](/zh-doc-nextjs/docs/app/guides/debugging/)。

**相关参考文档。**

- [next CLI](/zh-doc-nextjs/docs/app/api-reference/cli/next/)：了解如何使用 Next.js CLI 运行和构建应用。
