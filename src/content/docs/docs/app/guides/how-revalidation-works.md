---
title: "Next.js 中重新验证的工作原理"
slug: "docs/app/guides/how-revalidation-works"
original: "https://nextjs.org/docs/app/guides/how-revalidation-works"
sourceHash: "2804d52758106772e5f58b811eb0550d9ed848d3ccc9b303ac6178c89f92bba4"
---

[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)页面介绍了如何使用 `use cache`、`cacheTag` 和 `cacheLife`。本页讲解**重新验证的内部工作原理**，面向需要了解系统以实现[自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)或调试重新验证行为的平台工程师和高级用户。

## 重新验证模型 {#the-revalidation-model}

Next.js 中的大多数路由都可以按需重新验证，包括 App Router 路由以及生成 ISR/预渲染缓存条目的 Pages Router 路由。进行自动静态优化的 Pages Router 路由（纯静态输出）不会按需重新验证。无须重新部署就能更新缓存内容，是 Next.js [渲染模型](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)的核心能力。

重新验证分为两种：

- **基于时间的重新验证**采用 stale-while-revalidate（先返回陈旧内容，同时重新验证）模式。立即返回缓存内容；当内容的存续时间超出 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 或 `revalidate` 指定的时长时，触发后台重新生成。在新内容准备好之前，继续提供陈旧内容。
- **按需重新验证**通过调用 [`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 或 [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)，显式使缓存内容失效。下次请求该内容时会触发重新渲染。

> **补充说明：** Pages Router 的按需 ISR API（例如 `res.revalidate()` 和 `x-prerender-revalidate` 流程）仍受支持，并使用服务端缓存处理器（单数形式的 `cacheHandler`）。复数形式的 `cacheHandlers` 选项用于 `'use cache'` 指令。

## 哪些内容会被重新验证 {#what-gets-revalidated}

重新验证路由时，Next.js 会根据同一棵 React 组件树，重新生成 HTML 响应**和** RSC payload（React Server Components 的载荷）。两份产物会一起存储在同一个缓存条目中。

这种一致性很重要，因为 RSC payload 用于客户端导航。浏览器导航与客户端导航应包含相同的内容。

### 如果两者失去同步会怎样 {#what-happens-if-they-get-out-of-sync}

如果平台缓存返回的 HTML 来自一次渲染，而 RSC payload 来自另一次渲染，用户在客户端导航期间可能看到陈旧或不匹配的内容。主要缓解措施是以相同的 TTL 和失效策略一起缓存 HTML 与 RSC 响应，并遵循 Next.js 设置的 [`Vary` 响应头](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。详见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。

另一个独立但相关的问题是**跨部署版本偏差**：滚动部署期间，用部署版本 A 构建的客户端可能收到运行部署版本 B 的服务端响应。[`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/) 可以缓解这个问题：当客户端检测到服务端部署 ID 不同时，会触发整页导航，以获取一致的内容。

## 标签系统架构 {#tag-system-architecture}

Next.js 使用基于标签的系统追踪哪些缓存内容需要失效。标签有两种类型：

### 显式标签 {#explicit-tags}

显式标签由开发者在 `use cache` 函数中使用 [`cacheTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 设置，或在 `fetch` 调用中通过 `next: { tags: [...] }` 设置。当调用 [`revalidateTag('my-tag', 'max')`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 时，所有带有该标签的缓存条目都会失效。

### 软标签 {#soft-tags}

软标签由 Next.js 基于路由路径自动生成，带有 `_N_T_` 前缀。例如，路由 `/blog/hello` 会生成 `_N_T_/layout`、`_N_T_/blog/layout`、`_N_T_/blog/hello/layout` 和 `_N_T_/blog/hello` 等软标签。路径中的每个区段都会获得一个布局标签，此外还有叶子路由本身的标签。

软标签使 [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 可以通过同一个基于标签的系统工作。当调用 `revalidatePath('/blog/hello')` 时，会使与该路径叶子路由标签及其祖先布局软标签关联的缓存条目失效（例如 `_N_T_/layout`、`_N_T_/blog/layout`、`_N_T_/blog/hello/layout` 和 `_N_T_/blog/hello`）。

在[缓存处理器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/) 中，软标签作为 `softTags` 参数传给 `get()` 方法。处理器应检查是否有软标签在缓存条目的时间戳之后失效。`getExpiration()` 方法返回所提供全部标签中最近一次重新验证的时间戳，如果没有任何标签重新验证过，则返回 `0`。它也可以返回 `Infinity`，表示应该改为将软标签传给 `get()`，并在其中检查是否过期。如果返回的时间戳比缓存条目自身的时间戳更新，处理器应该认为该条目已陈旧。完整语义参见[缓存处理器 API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/#getexpiration)。

## 多实例场景的注意事项 {#multi-instance-considerations}

在负载均衡器后运行多个 Next.js 实例时，默认情况下重新验证事件只在本地生效。在实例 A 上调用 `revalidateTag()`，只会使该实例上的缓存失效。其他实例会继续提供陈旧内容，直到得知这次失效事件。

缓存处理器 API 为分布式协调提供了两个钩子：

- 调用 `revalidateTag()` 时会调用 **`updateTags()`**。处理器应将失效事件写入共享存储（例如 Redis 或数据库），让其他实例能够发现此事件。
- **`refreshTags()`** 会被定期调用，而且必定在开始处理新请求之前调用。处理器应检查共享存储中近期的失效事件，并相应更新本地标签状态。

实现细节及 Redis 示例见[自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)。

## 平台实现模式 {#implementation-patterns-for-platforms}

### 单实例 {#single-instance}

默认文件系统缓存会自动处理一致性。缓存写入在本地文件系统中是原子的，标签状态保存在内存中。无须额外配置。

### 使用共享缓存的多实例 {#multi-instance-with-shared-cache}

如果没有协调机制，各实例各自提供内容，只使用其本地缓存处理重新验证。不同用户可能因请求被不同实例处理而看到不同的内容；按需重新验证也只会在收到调用的实例上生效。

为缩短这一不一致的时间窗口，并确保重新验证能够传播到各个实例：

1. 将标签失效时间戳存入共享服务（Redis、DynamoDB 或简单的 HTTP API）。
2. 实现 `updateTags()`，写入共享服务。
3. 实现 `refreshTags()`，读取共享服务。处理器必须捕获 `refreshTags()` 内发生的错误：如果它抛出异常，异常会向上传播并导致请求失败。捕获错误可以使请求继续使用最后已知的本地标签状态，在连接恢复前提供可能已陈旧的内容。
4. 将缓存条目（HTML + RSC payload）存入共享存储。原子写入可以进一步缩短不匹配的时间，但并不是保证正确性所必需的条件。

### CDN 集成 {#cdn-integration}

如果 CDN 缓存 Next.js 响应，应遵循 Next.js 设置的 `Vary` 响应头与 `Cache-Control` 指令。不要分别缓存 HTML 和 RSC payload 响应，并采用不同的 TTL。详见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。

## 优雅降级 {#graceful-degradation}

重新验证系统优先保证可用性，而不是严格一致性。即使无法完全满足基础设施保障条件，也总会向用户提供内容：

- **缓存写入失败**：写入是异步的，因此响应仍会返回给用户。缓存条目会丢失，下一次请求触发重新渲染。
- **缓存读取失败**：处理器应捕获内部错误并返回 `undefined`（表示缓存未命中）。随后路由会在服务端重新渲染。抛出的错误不会被视为缓存未命中，而会传播为渲染错误，因此始终返回 `undefined` 来表示未命中。
- **HTML/RSC 缓存不一致**：如果 CDN 使用不同 TTL 或不同失效时机缓存 HTML 与 RSC 响应，用户在客户端导航中可能看到不匹配的内容。应将两者一起缓存并遵循 `Vary` 响应头，以避免这种情况。
- **跨部署版本偏差**：滚动部署期间，请配置 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/)，使构建 ID 的变化触发整页导航，获取一致的内容。

缓存故障会造成性能降级（陈旧内容、额外渲染），而不是应用崩溃。

## 相关指南与参考

- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [增量静态再生成](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)
- [自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)
