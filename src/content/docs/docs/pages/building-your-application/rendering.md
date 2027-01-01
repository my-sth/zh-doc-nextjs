---
title: "渲染"
slug: "docs/pages/building-your-application/rendering"
original: "https://nextjs.org/docs/pages/building-your-application/rendering"
sourceHash: "71d0542062ad400a899e316f31e1ef595d13c4c6be298b11455396ea07e1128d"
---

默认情况下，Next.js **预渲染**每个页面。这意味着 Next.js 会提前为每个页面生成 HTML，而不是将所有工作交给客户端 JavaScript。预渲染能够带来更好的性能和 SEO。

每份生成的 HTML 都关联着该页面所必需的最少 JavaScript 代码。当浏览器加载页面时，JavaScript 代码运行并使页面完全可交互（在 React 中，这个过程称为[水合（hydration）](https://react.dev/reference/react-dom/client/hydrateRoot)）。

### 预渲染 {#prerendering}

Next.js 有两种预渲染方式：**静态生成**和**服务端渲染**。区别在于**何时**为页面生成 HTML。

- 静态生成：在**构建时**生成 HTML，并在每次请求时复用。
- 服务端渲染：在**每次请求时**生成 HTML。

重要的是，Next.js 允许你为每个页面选择使用哪种预渲染方式。通过对大多数页面使用静态生成、对其他页面使用服务端渲染，你可以构建一个「混合」Next.js 应用。

出于性能考虑，我们建议优先使用静态生成，而不是服务端渲染。静态生成的页面无需额外配置即可由 CDN 缓存，从而提升性能。当然，在某些情况下服务端渲染可能是唯一的选择。

你也可以将客户端数据获取与静态生成或服务端渲染结合使用。也就是说，页面的某些部分可以完全由客户端 JavaScript 渲染。更多信息请参阅[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/client-side/)。

- [服务端渲染（SSR）](/zh-doc-nextjs/docs/pages/building-your-application/rendering/server-side-rendering/)：在每次请求时使用服务端渲染来渲染页面。
- [静态站点生成（SSG）](/zh-doc-nextjs/docs/pages/building-your-application/rendering/static-site-generation/)：使用静态站点生成（SSG）在构建时预渲染页面。
- [自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)：Next.js 会自动尽可能将应用优化为静态 HTML。在此了解其工作原理。
- [客户端渲染（CSR）](/zh-doc-nextjs/docs/pages/building-your-application/rendering/client-side-rendering/)：了解如何在 Pages Router 中实现客户端渲染。
