---
title: "将 CDN 与 Next.js 配合使用"
slug: "docs/app/guides/cdn-caching"
original: "https://nextjs.org/docs/app/guides/cdn-caching"
sourceHash: "3bb51aed2bc7a2cdece6133ce9e47cac72b4732992d5384ac48daa011226576e"
---

Next.js 会设置标准的 `Cache-Control` 响应头，CDN 能够利用它在边缘节点缓存响应。本页介绍目前可用的方式、CDN 缓存的难点，以及消除对自定义请求头依赖的发展方向。

## 当前可用的方式 {#what-works-today}

### Cache-Control 响应头 {#cache-control-headers}

Next.js 根据每条路由的渲染策略设置 `Cache-Control` 响应头：

- **静态页面**（不重新验证）：`s-maxage=31536000`（一年）。
- **ISR 页面**（基于时间的重新验证）：`s-maxage={revalidate}, stale-while-revalidate={expire - revalidate}`。默认的 `expire` 为一年，因此响应头默认包含 `stale-while-revalidate`。你可以使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 自定义它。
- **动态页面**（无缓存）：`private, no-cache, no-store, max-age=0, must-revalidate`。

遵循 `s-maxage` 和 `stale-while-revalidate` 的 CDN 可以在边缘节点缓存静态页面及 ISR 页面。不过，仅有 CDN 层缓存并不支持按需重新验证（[`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) / [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)）：这些调用会使 Next.js 服务端缓存失效，但在 `s-maxage` TTL 到期前，CDN 仍会提供自己的缓存副本。要将按需重新验证传播到 CDN，请在调用重新验证的同时触发 CDN 清除缓存。常见做法是先调用 `revalidateTag()`/`revalidatePath()` 使 Next.js 服务端缓存失效，然后针对受影响的键（包括 HTML 和 RSC 的不同响应变体）调用 CDN 清除缓存的 API。

### 静态资源 {#static-assets}

从 `/_next/static/` 提供的静态资源（JavaScript、CSS、图片、字体），其文件名中包含内容哈希，并带有一年期的 `max-age` 和 `immutable` 指令：`public, max-age=31536000, immutable`。

你可以使用 [`assetPrefix`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/) 从不同域名或 CDN 源提供静态资源。

### 静态预取（启用 PPR 的路由） {#static-prefetches-ppr-enabled-routes}

当路由启用局部预渲染（Partial Prerendering，PPR），且设置了 `next-router-prefetch` 请求头（表示静态预取）时，响应是确定的：无论客户端的路由器状态如何，返回的都是相同的预渲染内容。这些请求不会解析 `next-router-state-tree` 请求头，因此它不会影响响应。

对于启用了 PPR 的路由，满足以下条件时，CDN 可以缓存静态预取响应：

1. 在缓存键中包含 `_rsc` 查询参数（用于区分预取变体和 HTML 响应）。
2. 遵循 Next.js 在响应中设置的 `Cache-Control` 响应头。

> **需要了解：** 对于未启用 PPR 的路由，预取请求期间会读取 `next-router-state-tree` 请求头，以确定包含哪些路由段；由于它传递当前路由器状态，会增加缓存响应的差异性（`vary`）。当启用 Cache Components 时，路由段级预取已使用基于路径名的路由（例如 `/page.segments/_tree.segment.rsc`），CDN 可以使用标准的基于路径名的缓存键对它们进行缓存。

## CDN 缓存的难点 {#where-cdn-caching-is-challenging}

App Router 响应可能因多种自定义请求头而不同。Next.js 会在响应上设置 `Vary` 响应头，向 CDN 表明这一点：

- `rsc`：请求是否应返回 React Server Components（RSC）载荷，而不是 HTML。
- `next-router-state-tree`：客户端当前的路由器状态，用于动态导航期间针对性更新路由段。
- `next-router-prefetch`：是否为预取请求。
- `next-router-segment-prefetch`：要预取的具体路由段。
- `next-url`：仅为使用[拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/)的路由添加，携带被拦截的 URL。

> **需要了解：** [`proxy.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)（以前的 Middleware）应在 CDN 缓存之前运行，使其仍是身份验证、重定向和重写的权威决策来源。如果部署将 `proxy.js` 放在 CDN 后面，请将缓存层配置为绕过依赖 `proxy.js` 决策的路由的缓存。

许多 CDN 在没有额外配置的情况下不支持 `Vary`。Next.js 使用 `_rsc` 查询参数解决这一问题：它是相关请求头值的哈希，用作缓存键，确保不同的响应变体使用不同的缓存键。这样，即使 CDN 忽略 `Vary`，也能得到正确的响应。

## 在 CDN 处理请求头 {#handling-headers-at-the-cdn}

### 可以安全忽略的请求头 {#what-you-can-safely-ignore}

在特定情况下，可以省略这些请求头，不会导致协议错误。服务端仍会返回可解析的响应，但响应可能更大，或针对特定导航的精确程度更低：

**`next-router-state-tree`**：如果在非预取的 RSC 请求中省略它，服务端将返回完整载荷，而不是有针对性的路由段更新。

**`next-router-segment-prefetch`**：如果在预取请求中省略它，服务端会退回到范围更广的预取载荷，而不是特定路由段的载荷。

**`next-url`**：用于[拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/)，使响应根据来源页面而变化。如果省略它，则不支持拦截路由，因为服务端不知道应该匹配哪条原始路径。省略 `next-url` 时，返回的是常规导航的响应：用户看到目标页面，而不是被拦截的目标页面。

### 必须保留的请求头和参数 {#what-you-must-preserve}

**`rsc` 请求头**必须从客户端转发至服务端。该请求头告知服务端返回 RSC 载荷而非 HTML。如果 CDN 去掉该请求头，服务端就会在客户端路由器期望 RSC 数据时返回 HTML，这会破坏客户端导航，导致浏览器导航。`Vary` 响应头和 `_rsc` 参数的存在正是为了防止 CDN 将缓存的 HTML 响应提供给 RSC 请求（或者反过来）。

**当存在 `next-router-prefetch` 时，保留预取请求头和 `_rsc` 查询参数。** 在预取流程中，`_rsc` 是用于区分缓存变体的必要参数，应视为必需。

**`_rsc` 查询参数**必须纳入缓存键。它用于区分响应变体（HTML 与 RSC、不同预取类型）。确保 CDN 不会从缓存键中剔除查询参数，因为一些 CDN 默认会这样做。默认情况下，当 RSC 请求没有正确的 `_rsc` 值时，服务端会通过 **307 重定向**跳转到具有正确哈希的 URL。可通过将 `experimental.validateRSCRequestHeaders` 设置为 `false` 禁用此行为。CDN 应遵循此重定向。在上游计算哈希的平台可以在转发前重写请求并填入正确的 `_rsc`，从而避免额外的往返。

> **需要了解：** 目前，即使在静态预取期间，`next-url` 也会包含在 `_rsc` 哈希中。这意味着在当前方案下，不能安全地忽略它而不产生潜在的缓存未命中。下面描述的基于路径名的方向解决了这个缺口。

## 发展方向：基于路径名的缓存键 {#direction-pathname-based-cache-keying}

Next.js 团队正致力于将所有影响缓存的输入移至 URL 路径名中，从而消除对自定义请求头使用 `Vary` 的需求，并移除 `_rsc` 查询参数。这将解决上述 CDN 缓存难点。

### 工作原理 {#how-it-works}

该方法扩展了 [`output: 'export'`](/zh-doc-nextjs/docs/app/guides/static-exports/) 和路由段预取目前已经使用的路由方案。路径名中的文件扩展名标识响应类型：

- **完整页面 RSC**：`/my/page.rsc` 返回整个页面的 RSC 载荷。
- **路由段 RSC**：`/my/page.segments/path/to/segment.segment.rsc` 返回特定路由段的 RSC 载荷。

在这一模型下：

- **路径名决定缓存键。** 路径名中的任何内容都会影响返回的响应变体。
- **可以安全地丢弃查询参数**，而不会影响返回的响应。
- 像往常一样遵循**标准 HTTP 缓存响应头**（`Cache-Control`、`max-age` 等）。
- CDN **无需支持 `Vary`**。

CDN 将通过使用路径名作为缓存键、忽略查询参数并遵循标准的 `Cache-Control` 响应头来缓存 Next.js 响应。不需要理解 `Vary`、检查自定义请求头或编写边缘逻辑。

### 拦截路由有何变化 {#what-changes-for-interception-routes}

在当前方案下，`next-url` 会参与 `_rsc` 哈希的计算，因此丢弃它会造成缓存未命中。在基于路径名的方案下，拦截产生的响应差异会编码在查询参数中（而不是路径名中）：

- 如果 CDN 保留查询参数，拦截能够正常工作。
- 如果 CDN 丢弃查询参数，则不支持拦截。它会平滑地降级到未被拦截的页面，客户端导航不会中断。

这样，拦截路由支持将成为 CDN 可选择提供的能力，而不是强制要求。

### 当前状态 {#current-status}

这一方向扩展了代码库中已经实际运行的模式（路由段预取路径、`output: 'export'` 模式）。它目前处于积极设计阶段。

## CDN 功能兼容性 {#cdn-feature-compatibility}

如需查看一张完整的表格，了解各个主流 CDN 提供的基础设施原语（边缘计算、键值存储、Blob 存储、PPR 恢复），参见[部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/#cdn-infrastructure-compatibility)。

## 接下来 {#next-steps}

相关指南和参考资料：

- [部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)
- [自行托管](/zh-doc-nextjs/docs/app/guides/self-hosting/)
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)
- [assetPrefix](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/)
