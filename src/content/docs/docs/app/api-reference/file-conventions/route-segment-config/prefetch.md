---
title: "prefetch"
slug: "docs/app/api-reference/file-conventions/route-segment-config/prefetch"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/prefetch"
sourceHash: "2d2926af22dfb533788444a7d7fe5567c399af5889a9469aebe15962778776c5"
---

`prefetch` 路由段配置控制客户端导航期间如何预取路由段。默认情况下，框架根据应用的 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 设置来管理预取策略。要针对某个路由段进行覆盖，请将此导出项设置为以下某个值。

> **提示**：
>
> - 只有启用了 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，`prefetch` 导出项才有效。
> - 路由段是客户端组件时不能使用 `prefetch`。
> - 有实际意义的设置值为 `'partial'` 和 `'force-disabled'`。`'auto'` 是默认值，等同于省略导出项；请不要显式编写 `prefetch = 'auto'`。
> - 如果 `page` 或 `layout` 同时调用 [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 函数，需要以其他名称导入该函数，例如 `import { prefetch as prefetchStage } from 'next/cache'`。

```tsx filename="layout.tsx | page.tsx" switcher
export const prefetch = 'partial'

export default function Page() {
  return <div>...</div>
}
```

```jsx filename="layout.js | page.js" switcher
export const prefetch = 'partial'

export default function Page() {
  return <div>...</div>
}
```

## 选项 {#options}

### `'partial'` {#partial}

无需启用全局 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 标志，即可让路由段启用[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。指向设置了 `prefetch = 'partial'` 的路由段的 `<Link>` 会加载对应路由的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)，而不是采用旧版的完整预取方式。请将其设置在目标路由段，而非链接上。

对于通过 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 启用更大范围预取的链接，Next.js 使用逐链接预取。服务端会渲染新的响应，解析 URL 数据（`params`、`searchParams` 和完整 URL）。对于所有内容均可静态渲染的页面，Next.js 会从静态缓存提供预取结果。如果页面访问非静态数据，则会在运行时执行预取。

当无法一次性为整个应用启用 `partialPrefetching` 时，可以用它逐步采用部分预取。待范围内每个路由均设置了 `prefetch = 'partial'`，便可启用全局标志并移除各路由的导出项。在 ISR 缓存中[升级未列出的参数对应的 App Shell](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/) 需要全局标志，因此启用后会发生后台渲染和缓存写入。

> **提示**：Next.js 对某个路由段执行逐链接预取时，所有下游路由段都包含在同一次请求中。在路由树中更深处配置了 `'force-disabled'` 的路由段，仍然会作为响应的一部分被预取。

```tsx filename="page.tsx"
export const prefetch = 'partial'
```

### `'force-disabled'` {#force-disabled}

永远不预取此路由段。客户端不会在导航之前请求路由段数据。适用于预取会造成浪费的路由段，例如访问频率很低且需要身份验证的页面。

> **提示**：`'force-disabled'` 不会阻止 Next.js 预取路由的元数据。不过，本路由段及所有更深层路由段的实际数据都会从预取中省略。

## 与 `<Link prefetch>` prop 的关系 {#relationship-with-the-link-prefetch-prop}

预取始于表达意图的 `<Link>`（是否应预取该目标，以及多积极地预取），终于设置成本上限的路由段（对于任何指向此处的链接，允许提前完成多少工作）。

目标路由无法知道哪些链接会指向它，因此路由段配置会限制任意 `<Link prefetch={true}>` 所预取的内容：

- [`'partial'`](#partial)：默认链接加载 App Shell；`<Link prefetch={true}>` 还会解析 URL 数据（`params`、`searchParams` 和完整 URL）以及其后已缓存的内容。
- [`'force-disabled'`](#force-disabled)：完全跳过路由段数据。

`<Link prefetch={false}>` 会在链接层级跳过预取，无论目标路由如何配置。

> **提示**：对于所有内容均可静态渲染的页面，Next.js 从静态缓存（或 CDN）提供预取结果。如果页面访问 Cookie 或请求头等非静态数据，则会在运行时通过新的服务端渲染进行预取，这会使每次页面浏览都产生服务端 CPU 开销。

## TypeScript {#typescript}

```tsx
type Prefetch = 'auto' | 'partial' | 'force-disabled'

export const prefetch: Prefetch = 'partial'
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | `prefetch` 导出项成为稳定功能，替代 `unstable_prefetch`（仅 Cache Components）。 |

## 后续步骤 {#next-steps}

了解如何在实践中使用即时导航。

- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：了解如何组织应用以预取和预渲染更多内容，提供即时页面加载和客户端导航。
- [instant](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)：配置路由段的即时导航校验。
