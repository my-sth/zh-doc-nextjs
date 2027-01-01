---
title: "路由段配置"
slug: "docs/app/api-reference/file-conventions/route-segment-config"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config"
sourceHash: "c94d68b493138a4594504592db1f6f9c90af2ca1274531a114090e2615b8dc3c"
---

路由段配置选项允许你通过直接导出以下变量，配置[页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)、[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)的行为：

| 选项 | 类型 | 默认值 |
| --- | --- | --- |
| [`dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/) | `boolean` | `true` |
| [`runtime`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/) | `'nodejs' \| 'edge' (deprecated)` | `'nodejs'` |
| [`preferredRegion`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/preferredRegion/) | `'auto' \| 'global' \| 'home' \| string \| string[] (deprecated)` | `'auto'` |
| [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/) | `number` | 由部署平台设置 |

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，页面和布局还支持以下选项：

| 选项 | 类型 | 默认值 |
| --- | --- | --- |
| [`ensureStatic`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/) | `'auto'` \| `'shell'` \| `'prefetch'` \| `'navigation'` \| `false` | `'auto'` |

## 版本历史 {#version-history}

| 版本 | |
| --- | --- |
| `v16.0.0` | 启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，移除了 `dynamic`、`dynamicParams`、`revalidate` 和 `fetchCache`。参见[缓存与重新验证（旧模型）](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#route-segment-config)。 |
| `v16.0.0` | 移除了 `export const experimental_ppr = true`。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#remove-experimental_ppr-route-segment-config-from-app-router-pages-and-layouts)。 |
| `v15.0.0-RC` | `export const runtime = "experimental-edge"` 已弃用。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#transform-app-router-route-segment-config-runtime-value-from-experimental-edge-to-edge)。 |

- [dynamicParams](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/)：dynamicParams 路由段配置选项的 API 参考。
- [ensureStatic](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)：通过 ensureStatic 路由段配置要求选定的路由输出保持静态，而不是按请求渲染。
- [instant](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)：配置路由段的即时导航校验。
- [maxDuration](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/)：maxDuration 路由段配置选项的 API 参考。
- [preferredRegion（已弃用）](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/preferredRegion/)：preferredRegion 路由段配置选项的 API 参考。
- [prefetch 配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)：配置客户端导航期间如何预取路由段。
- [runtime](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/)：runtime 路由段配置选项的 API 参考。
