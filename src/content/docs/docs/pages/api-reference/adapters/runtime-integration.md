---
title: "运行时集成"
slug: "docs/pages/api-reference/adapters/runtime-integration"
original: "https://nextjs.org/docs/pages/api-reference/adapters/runtime-integration"
sourceHash: "4390a3047b0409989283bd433f442bb51a9fb4b2ae579cb20302f0be5195e306"
---

部署适配器 API 是一个**构建时**接口。它告诉平台构建了什么，以及如何路由请求。**运行时**行为（请求处理、流式传输和缓存）则由 Next.js 服务器本身以及缓存接口 [`cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/) 和 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/) 负责。

适配器与缓存接口共同构成了完整的平台集成接口：

- **适配器**（构建时）：处理构建输出、配置路由、设置特定平台的基础设施。
- **缓存接口**（运行时）：`cacheHandler` 管理跨实例的 ISR/服务端缓存存储与重新验证；`cacheHandlers` 配置 `'use cache'` 指令的后端及标签协调机制。

## 处理器上下文 {#handler-context}

调用入口点时，适配器将一个 `ctx` 对象传给 Next.js 处理器。主要字段包括：

- **`ctx.waitUntil`**：接受一个 Promise 的函数。使用它可以在发送响应后保持无服务器函数存活，使缓存重新验证等后台工作得以完成。
- **`requestMeta.onCacheEntryV2`**（通过 `addRequestMeta` 设置）：生成或查找缓存条目时触发的回调。使用它观察所有缓存操作（不仅限于 PPR），并将缓存更新传播至平台的存储后端。该回调在处理请求的实例上触发。对于多实例部署，适配器应将更新传播至共享存储。有关协调模式，请参阅[重新验证的工作原理](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。
