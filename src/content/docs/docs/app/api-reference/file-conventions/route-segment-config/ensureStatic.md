---
title: "ensureStatic"
slug: "docs/app/api-reference/file-conventions/route-segment-config/ensureStatic"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic"
sourceHash: "187bb6611bc0381d4db26c02a627616a3ddcfb56a7bdd0fa77062790b20b3127"
---

`ensureStatic` 路由段配置要求选定的路由输出保持静态，而不是针对每次请求进行渲染。从[页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)或[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)导出它，便可对 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)、每个链接的预取或完整的服务端渲染路由实施此要求。

使用它可以确保后续改动不会在必须保持静态的导航阶段中引入请求时服务端渲染。有关每个级别的完整示例，参见[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

> **提示**：
>
> - 只有启用了 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，`ensureStatic` 导出项才能正常工作，否则构建失败。
> - 从客户端组件导出 `ensureStatic` 会抛出错误。

```tsx filename="app/blog/layout.tsx" highlight={1} switcher
export const ensureStatic = 'navigation'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
```

```jsx filename="app/blog/layout.js" highlight={1} switcher
export const ensureStatic = 'navigation'

export default function Layout({ children }) {
  return <>{children}</>
}
```

## 参考 {#reference}

该导出项接受 `'auto'`、`'shell'`、`'prefetch'`、`'navigation'` 或 `false`。默认值为 `'auto'`，等同于省略该导出项。

`ensureStatic` 控制哪些服务端渲染的输出必须是静态的。启用部分预取时，该输出可以是 App Shell、可选的逐链接预取结果，或导航期间渲染的完整路由。这些输出被称为[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)。每个更严格的级别也包含此前的阶段。

| 值 | 必须保持静态的输出 |
| --- | --- |
| `'auto'`（默认） | 无额外静态要求 |
| `'shell'` | App Shell |
| `'prefetch'` | App Shell 和逐链接预取 |
| `'navigation'` | 完整的服务端渲染路由 |

`false` 不选择静态级别。它保留正常的渲染行为，并阻止其他路由段对当前路由应用 `'shell'`、`'prefetch'` 或 `'navigation'`。参见 [`false`](#false)。

### `'shell'` {#shell}

要求默认 `<Link>` 加载的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell) 必须是静态的。未启用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)时，不存在 App Shell，因此此值无效，Next.js 会记录一条警告。

Shell 可以包含静态或已缓存的内容以及 `<Suspense>` 的 fallback。位于 `<Suspense>` 后的请求特定内容，可以在后续通过 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 进行逐链接预取时渲染，或在导航时渲染。

对于单个子树，[`await prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 可以提供类似行为，延迟该调用之后的代码，直到逐链接预取或导航时执行。设置 `'shell'` 会对整个路由强制实施这一阶段边界，无需在每个请求特定的子树中添加 `await prefetch()`。有关逐子树控制的方式，参见[将工作推迟到后续阶段](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#defer-work-to-a-later-stage)。

> **提示**：`'shell'` 不要求逐链接预取保持静态。如果路由在 [`await navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 之前读取 `cookies()`、`headers()` 或 URL 数据，每个可见的 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 仍可能触发服务端渲染。如果逐链接预取也必须来自静态输出，请使用 [`'prefetch'`](#prefetch)。

### `'prefetch'` {#prefetch}

要求 App Shell 和逐链接预取均为静态。未启用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)时，此值不会增加额外要求，链接保持正常的完整预取行为。完整预取可以包含请求特定数据，不保证是静态的。

[`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 的逐链接预取可以在用户点击链接之前加载静态或已缓存的 [URL 特定内容](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#resolve-url-data-at-prefetch-time)。位于 `<Suspense>` 后的请求特定内容会在导航完成路由时渲染。

[静态 HTML Shell](/zh-doc-nextjs/docs/app/glossary/#static-shell) 也可以包含这种静态或已缓存的逐链接内容。与逐链接预取不同，它不能包含请求特定数据，因为 HTML Shell 是预渲染的。

对于单个子树，[`await navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 可以提供类似行为，将调用之后的代码延迟到导航时执行。设置 `'prefetch'` 会对整个路由强制实施此阶段边界，无需在每个请求特定的子树中添加 `await navigation()`。有关以此方式组织单个路由，参见[保持预取静态](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#keep-the-prefetch-static)。

### `'navigation'` {#navigation}

要求完整的服务端渲染路由在预渲染期间产生，以便首次加载和客户端导航都使用静态输出。此值只需启用 Cache Components 即可使用，不要求部分预取。

指向该路由的 [`<Link prefetch="navigation">`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 也只加载静态输出，即使所访问的参数未经过预渲染。若 `ensureStatic = 'shell'` 或 `'prefetch'`，同一个链接会先加载静态输出，然后在服务端为该用户渲染读取请求数据（例如 `cookies()`）的内容。

要要求整个应用使用静态服务端输出，请在根布局上设置 `'navigation'`。有关级别在整个路由中的应用方式，参见[跨布局与页面组合级别](#combining-levels-across-layouts-and-pages)。

#### 校验 {#validation}

使用 `'shell'` 和 `'prefetch'` 时，`<Suspense>` 内部的请求特定工作可以移到后续导航阶段。这两个值不会增加构建校验。启用[即时导航校验](https://nextjs.org/docs/messages/instant-navigation-validation)时，可能会报告 `<Suspense>` 外部的请求特定工作，因为这些工作会阻塞导航。

`'navigation'` 是最后的服务端渲染阶段，不再有后续阶段。Next.js 在 `next dev` 和 `next build` 期间都会校验完整静态输出的要求。在开发环境中，错误包含带源码映射的堆栈跟踪，并随编辑更新。构建输出更简略，因此可能需要运行 [`next build --debug-prerender`](/zh-doc-nextjs/docs/app/guides/building/#debug-prerender-errors) 获取详细堆栈和代码片段。有关开发工作流，参见[确保即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

设置 `ensureStatic = 'navigation'` 时，以下服务端内容将无法通过校验，即使被 `<Suspense>` 包裹，或路由段设置了 [`instant = false`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/#disabling-instant)：

- [未缓存的数据](https://nextjs.org/docs/messages/static-route-dynamic)，包括未使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 的 `fetch` 或数据库调用，以及 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)。
- [运行时数据](https://nextjs.org/docs/messages/static-route-runtime)，例如 `cookies()`、`headers()` 和服务端的 `searchParams`。
- `use cache` 作用域的 [`expire`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#expire) 小于五分钟、[`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 小于 30 秒，或 [`revalidate`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#revalidate) 为 `0`。允许 `stale` 在 30 秒与五分钟之间。
- 传给客户端组件、用于请求相关服务端数据的 Promise，无论组件是否读取它。

这些约束也适用于 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 和 [`generateViewport`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)。

使用 `use cache` 缓存的数据可以预渲染。[`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 和 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 也被允许，因为静态预渲染会越过它们的阶段边界继续进行。

#### 动态路由参数 {#dynamic-route-parameters}

使用 `'navigation'` 时，动态路由必须导出 [`generateStaticParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)，并返回至少一组完整参数。每个结果都必须包含路由中的所有动态参数，即使某个参数没有被使用，或仅在客户端组件中读取。

`generateStaticParams()` 返回的值在预渲染期间可用。当请求使用构建时未预渲染的值时，Next.js 会等待静态结果生成后再提供它。

使用 `'shell'` 或 `'prefetch'` 时，未预渲染的值会改为提供路由的 fallback Shell，用 `<Suspense>` fallback 替换其内容，同时 Next.js 在后台生成页面。参见[使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/#at-runtime)。

如果缺少 `generateStaticParams()` 或它返回的参数组不完整，构建会失败。参见 [`generateStaticParams` 错误指南](https://nextjs.org/docs/messages/generate-static-params#with-ensurestatic)。

#### 客户端组件 {#client-components}

客户端组件可以在浏览器中加载请求特定内容。在 `<Suspense>` 内部，允许使用 `use(browser())` 和 [`use(io())`](/zh-doc-nextjs/docs/app/api-reference/functions/io/)。预渲染结果会包含延迟内容的 fallback。参见[仅在浏览器中渲染组件](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)。

[`useParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-params/) 和 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 等客户端 Hook 也被允许。动态路由仍然要求 `generateStaticParams()`。从服务端组件传递请求相关的 Promise 仍需要执行服务端工作，因此会产生错误。

### `false` {#false}

启用部分预取时，`false` 保留路由的正常渲染行为。如果其他路由段设置了 `'shell'`、`'prefetch'` 或 `'navigation'`，则构建失败。使用它来表明该路由段不应进行静态优化。

## `ensureStatic` 与 `instant` 的区别 {#how-ensurestatic-differs-from-instant}

`ensureStatic` 要求选定的服务端渲染输出避免请求时工作。当 App Shell、逐链接预取或完整路由必须保持静态时，请使用它。

[`instant`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/) 校验导航是否能够立即更新 UI。已缓存或预渲染的 UI 可以满足此要求，同时请求特定内容在 `<Suspense>` 后继续流式传输。

设置 `instant = false` 会关闭路由的即时导航校验。`'shell'` 与 `'prefetch'` 仍然使客户端请求相应的静态输出，但两者都不增加单独的构建校验。即使页面 UI 只在用户点击链接后渲染，静态预取仍可以包含父布局、元数据以及客户端组件预加载提示。`'navigation'` 使用独立的完整静态输出校验，`instant = false` 不会放宽它。

## 跨布局与页面组合级别 {#combining-levels-across-layouts-and-pages}

在根布局设置的级别适用于应用中的每个路由。在其他布局设置的级别适用于渲染该布局的每个路由，包括其嵌套布局、页面和[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)。在一个路由内部，该级别覆盖所有路由段，包括设置它的布局之上的布局。

不设置导出项，或将其设置为 `'auto'`，与任何级别兼容，并保留其他路由段的设置。后代可以设置更严格的静态级别，但不能设置更宽松的级别：

```tsx filename="app/blog/layout.tsx"
export const ensureStatic = 'prefetch'
```

```tsx filename="app/blog/[slug]/page.tsx"
export const ensureStatic = 'navigation' // allowed, stricter than 'prefetch'
```

子路由段使用更宽松的级别会导致构建失败：

```text filename="Terminal"
A child segment cannot override a parent segment with a less-constrained `ensureStatic`.
```

在父子路由段之间混合使用 `false` 与 `'shell'`、`'prefetch'` 或 `'navigation'` 会产生以下错误：

```text filename="Terminal"
A child segment cannot override a parent segment with an incompatible `ensureStatic`.
```

同时渲染的并行路由必须设置相同的值，不设置导出项，或使用 `'auto'`。冲突的值会产生以下错误：

```text filename="Terminal"
Parallel slots cannot have incompatible `ensureStatic`.
```

## TypeScript {#typescript}

```tsx filename="app/blog/layout.tsx"
type EnsureStatic = 'auto' | 'shell' | 'prefetch' | 'navigation' | false

export const ensureStatic: EnsureStatic = 'navigation'
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 引入 `ensureStatic`。 |

## 后续步骤 {#next-steps}

选择静态级别，或将选定的子树推迟到后续导航阶段。

- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)：随着应用变化，确保选定的路由输出保持静态。
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)：解析逐链接 URL 数据，将会话数据纳入 App Shell，或将开销较大的工作推迟到后续导航阶段。
- [prefetch](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)：通过 prefetch 函数将运行时工作推迟到逐链接预取或导航时。
- [navigation](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)：通过 navigation 函数将运行时工作推迟到用户导航时。
