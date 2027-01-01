---
title: "自动静态优化"
slug: "docs/pages/building-your-application/rendering/automatic-static-optimization"
original: "https://nextjs.org/docs/pages/building-your-application/rendering/automatic-static-optimization"
sourceHash: "15c44ea2da8a2bb161d3b5a1da5c882d620d36315d664080c5de46b525387866"
---

如果页面没有阻塞的数据需求，Next.js 就会自动判断它是静态的（可以预渲染）。这一判断依据页面中不存在 `getServerSideProps` 和 `getInitialProps`。

这个特性使得 Next.js 能够产出同时包含**服务端渲染页面与静态生成页面**的混合应用。

> **值得了解**：静态生成的页面仍然具备响应能力。Next.js 会在客户端对应用进行水合，使其具备完整的交互能力。

该特性的一项主要优势是，优化后的页面无需进行服务端计算，并且可以从多个 CDN 节点立即流式传输至最终用户。这带给用户**极快**的加载体验。

## 工作原理 {#how-it-works}

如果页面中存在 `getServerSideProps` 或 `getInitialProps`，Next.js 就会切换为按需、逐请求地渲染页面（即[服务端渲染](/zh-doc-nextjs/docs/pages/building-your-application/rendering/server-side-rendering/)）。

如果不是上述情况，Next.js 就会将页面预渲染为静态 HTML，自动进行**静态优化**。

预渲染期间，路由器的 `query` 对象是空的，因为在这一阶段没有可提供的查询信息。水合之后，Next.js 会触发应用更新，通过 `query` 对象提供路由参数。

以下情况会在水合后更新 query 并触发另一次渲染：

- 页面为[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)。
- 页面的 URL 中包含查询参数。
- 在 `next.config.js` 中配置了[重写](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/rewrites/)，因为它们可能包含需要解析并放入 `query` 中的参数。

要判断 query 是否已完整更新、可以使用，可以利用 [`next/router`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object) 上的 `isReady` 字段。

> **值得了解**：通过[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)向使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 的页面添加的参数始终可以在 `query` 对象中获取。

`next build` 会为经过静态优化的页面生成 `.html` 文件。例如，页面 `pages/about.js` 的结果如下：

```bash filename="Terminal"
.next/server/pages/about.html
```

如果向该页面添加 `getServerSideProps`，生成的文件则是 JavaScript，如下所示：

```bash filename="Terminal"
.next/server/pages/about.js
```

## 注意事项 {#caveats}

- 如果存在带有 `getInitialProps` 的[自定义 `App`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)，那么不使用[静态生成](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)的页面将禁用该优化。
- 如果存在带有 `getInitialProps` 的[自定义 `Document`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-document/)，在假定页面使用服务端渲染之前，务必检查 `ctx.req` 是否已定义。对预渲染的页面，`ctx.req` 为 `undefined`。
- 在路由器的 `isReady` 字段为 `true` 之前，避免在渲染树中使用 [`next/router`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object) 上的 `asPath` 值。经过静态优化的页面仅在客户端知道 `asPath`，服务器并不知道，因此将它作为 prop 使用可能导致不匹配错误。[`active-class-name` 示例](https://github.com/vercel/next.js/tree/canary/examples/active-class-name)演示了将 `asPath` 作为 prop 使用的一种方式。
