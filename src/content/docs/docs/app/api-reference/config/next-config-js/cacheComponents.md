---
title: "cacheComponents"
slug: "docs/app/api-reference/config/next-config-js/cacheComponents"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents"
sourceHash: "b46dff46ec6feac9863ae271bed23d600c370295a8b4950e11b9811237e156f8"
---

Cache Components 通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令启用组件和函数级缓存。默认情况下，数据获取是动态的，可以在页面、组件或函数级别选择要缓存的内容。Next.js 预渲染静态 HTML 外壳并立即提供服务，动态内容准备就绪后会通过流式传输呈现，从而可以在同一路由中混合静态和动态内容。

## 用法 {#usage}

要启用 `cacheComponents` 标志，请在 `next.config.ts` 文件中将其设置为 `true`，并同时配置 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

请显式设置 `partialPrefetching`。不设置会记录警告，因为 Cache Components 首个发布版本并不包含部分预取。仅当[迁移在部分预取推出前就已采用 Cache Components 的应用](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)时，才将其设置为 `false`。下一主版本将在所有场景启用这两个功能，并移除相关选项。

> **值得了解：** Cache Components 需要 Node.js 运行时，不支持 [`runtime` 路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/)。请移除所有 `runtime` 导出，包括 `runtime = 'nodejs'` 和已弃用的 `runtime = 'edge'`。无法保证其他服务端 JavaScript 运行时能够正常使用。参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#runtime--edge)。

启用 `cacheComponents` 后，可以使用以下缓存函数和配置：

- [`use cache` 指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)
- 与 `use cache` 配合使用的 [`cacheLife` 函数](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/)
- [`cacheTag` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)

> **值得了解：** 如果此前使用 `experimental.useCache` 或 `experimental.dynamicIO`，请按照[第 16 版升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/#experimentaldynamicio-and-experimentalusecache)迁移。有关迁移路由段配置和其他缓存模式，参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)。

此外，`cacheComponents` 将**[部分预渲染（Partial Prerendering，PPR）](/zh-doc-nextjs/docs/app/glossary/#partial-prerendering-ppr)** 作为 App Router 中的默认行为。这意味着 `experimental.ppr` 配置标志和 `experimental_ppr` 路由段配置不再必要，且已移除。

阅读[预渲染](/zh-doc-nextjs/docs/app/getting-started/caching/#prerendering)，了解静态外壳与流式传输如何配合。

> **值得了解：** 如果在 Next.js 15 中使用过实验性 PPR，请在迁移时参阅第 16 版升级指南的[部分预渲染（PPR）](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/#partial-prerendering-ppr)一节。

## 使用 Activity 进行导航 {#navigation-with-activity}

启用 `cacheComponents` 后，Next.js 使用 React 的 [`<Activity>`](https://react.dev/reference/react/Activity) 组件在客户端导航期间保留组件状态。

导航离开时，Next.js 不会卸载上一个路由，而是将 Activity 模式设置为 [`"hidden"`](https://react.dev/reference/react/Activity#activity)。这意味着：

- 在路由之间导航时保留组件状态。
- 当返回时，之前的路由重新出现，且保持原有状态。
- 路由隐藏时清理 Effect，重新可见时再创建。

该行为在用户于路由间来回导航时维护 UI 状态（例如表单输入或展开的区域），从而改善导航体验。

> **值得了解：** Next.js 使用启发式策略保留最近访问的少量路由为 `"hidden"` 状态，而将较旧的路由从 DOM 中移除，以防过度增长。

当组件保持挂载而不是卸载时，一些 UI 模式的行为会有所不同。参见[保留 UI 状态指南](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/)，了解如何处理下拉菜单、对话框和测试等常见场景。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| 16.0.0 | `cacheComponents` 进入稳定阶段，从 `experimental.cacheComponents` 移到顶层 `cacheComponents` 选项。该标志以单一统一配置控制 `ppr`、`useCache` 和 `dynamicIO` 标志。 |

- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)：了解如何预渲染动态路由的子集，为其余路由提供 App Shell，并在首次访问后升级这些外壳。
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 `use cache` 指令缓存 Next.js 应用中的数据。
- [use cache: remote](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)：了解如何使用 `use cache: remote` 指令，通过远程缓存处理器实现持久化共享缓存。
