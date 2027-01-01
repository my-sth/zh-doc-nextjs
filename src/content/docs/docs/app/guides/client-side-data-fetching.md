---
title: "客户端数据获取"
slug: "docs/app/guides/client-side-data-fetching"
original: "https://nextjs.org/docs/app/guides/client-side-data-fetching"
sourceHash: "ceaef2cbe371fec7f4e46173d322a28c80ca2960d9e7cd07b7e58589826c7cb4"
---

许多应用即使不使用客户端数据获取库，也可以提供响应迅速的交互。如果 Client Component 只需要读取一次服务端数据，可以[向它传递 Promise，并通过 React 的 `use()` 读取结果](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#streaming-data-with-the-use-api)。

这避免了为永远不会在客户端重新验证的数据添加一个库。有关使用 Server Functions、transitions、乐观 UI 和待处理状态反馈的模式，请参见[构建交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)。

当 Client Components 需要共享浏览器缓存时，可以使用 [SWR](https://swr.vercel.app)、[TanStack Query](https://tanstack.com/query) 或 [Apollo Client](https://www.apollographql.com/docs/react) 等客户端数据获取库。这些库可以提供获得焦点时重新验证、定时轮询、请求去重或跨组件的乐观更新。

## 选择客户端获取数据的模式 {#choose-a-client-fetching-pattern}

首先决定初始视图是否需要来自服务端的数据，还是可以等待水合后的浏览器请求。客户端数据获取库支持三种常见模式：

| 模式 | SWR | TanStack Query | 数据何时可用 |
| --- | --- | --- | --- |
| 内联加载状态 | `useSWR` | `useQuery` | 水合后发起浏览器请求 |
| Suspense 加载状态 | 设置 `suspense: true` 的 `useSWR` | `useSuspenseQuery` | 水合后发起浏览器请求 |
| 由服务端提供 | `<SWRConfig fallback>` | `<HydrationBoundary>` | 初始渲染时或从服务端流式传输 |

当每个组件都应渲染自己的加载 UI 时，使用内联加载状态。使用 [Suspense](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#streaming) 在边界处定义加载 UI，并协调界面的哪些部分应一同显示或逐渐显示。对于仅客户端获取数据的场景，请选择与你希望实现的加载体验相匹配的模式。Suspense 协调渲染，数据获取库及组件结构则决定何时开始请求。

对于自动补全等浏览器驱动的交互，可使用任一仅客户端模式。初始结果会等待水合与浏览器请求；对于交互发生前不需要的数据，这通常是合适的取舍。

当服务端知道初始渲染需要什么数据时，从 [Server Component](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) 提供初始数据。该值可包含在初始渲染中，或者通过 Suspense 进行流式传输。数据获取库在 React Server Component 载荷中接收它，并可继续在浏览器中管理它。

## 使用 Cache Components 缓存服务端数据（可选） {#cache-server-data-with-cache-components-optional}

提供初始数据与在服务端缓存它，是两个相互独立的选择。当服务端读取结果或渲染的视图应被复用时，添加 Cache Components。当两者均启用时，三个缓存层可以存储相关数据：

| 层级 | 存储内容 | 新鲜度控制 |
| --- | --- | --- |
| Next.js 服务端缓存 | 缓存的数据及 Server Component 输出 | [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 的 `revalidate` 和 `expire` |
| Next.js 客户端缓存 | 已访问及已预取路由的 React Server Component 载荷 | [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 的 `stale` |
| 客户端数据获取库 | 存储在 SWR 键或 TanStack 查询键下的浏览器数据 | 库的重新验证选项和 mutation |

Next.js 的[预取](/zh-doc-nextjs/docs/app/guides/prefetching/)可在导航之前将路由的 React Server Component 载荷放入客户端缓存中。

各个缓存层拥有独立的新鲜度策略，不需要采用相同的时长。跨层的缓存标识及 mutation 导致的失效必须保持协调。

## 协调 mutation {#coordinate-mutations}

Server Components、数据获取库和 mutation 分别管理数据流中的不同部分：

- **Server Components** 提供初始数据，作用域限定于拥有该数据的路由段。
- **数据获取库** 将浏览器数据存储在共享的缓存标识下。
- **Mutation** 可以立即更新浏览器缓存，并使缓存的服务端数据失效，以便下一次渲染读取新鲜数据。

如果写入失败，乐观更新应恢复先前的浏览器数据。如果服务端读取未被缓存，就没有需要失效的服务端标签。

执行 mutation 后，使任何提供初始数据的缓存服务端读取失效：

| 方法 | 适用场景 | 下一次服务端读取 |
| --- | --- | --- |
| [`updateTag(tag)`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) | Server Action 必须让更新立即可见 | 等待新鲜数据 |
| [`revalidateTag(tag, 'max')`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) | 更新是被动的，或者允许返回过期数据 | 返回过期数据，同时重新验证 |
| [`revalidateTag(tag, { expire: 0 })`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) | Webhook 或外部系统需要立即过期 | 等待新鲜数据 |

## 使用 SWR 或 TanStack Query 应用这些模式 {#apply-these-patterns-with-swr-or-tanstack-query}

- [使用 SWR 获取客户端数据](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/swr/)
- [使用 TanStack Query 获取客户端数据](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/tanstack-query/)

可在实时 [`next-spa-patterns` 演示](https://next-spa-patterns.labs.vercel.dev)及其[源代码](https://github.com/vercel/next-spa-patterns)中查看这两种模式。

## 接下来 {#next-steps}

相关指南和参考资料：

- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)
- [单页应用](/zh-doc-nextjs/docs/app/guides/single-page-applications/)
- [交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
