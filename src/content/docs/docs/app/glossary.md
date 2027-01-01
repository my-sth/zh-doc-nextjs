---
title: "Next.js 术语表"
slug: "docs/app/glossary"
original: "https://nextjs.org/docs/app/glossary"
sourceHash: "29abdd948586a95a8d3e62822b6899875601570951966f0af54842f5dff00dec"
---

本术语表定义了 Next.js 文档中使用的常见术语，包括与路由、渲染和缓存相关的术语。

**A**

## App Router（应用路由） {#app-router}

Next.js 在版本 13 中引入的路由器，建立在 React Server Components 之上。它采用基于文件系统的路由，并支持布局、嵌套路由、加载状态、错误处理等。详见 [App Router 文档](/zh-doc-nextjs/docs/app/)。

## App Shell（应用外壳） {#app-shell}

按路由生成的预渲染产物，包含页面中不依赖 URL 数据的部分。当缓存内容的 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间至少为 5 分钟时，外壳会包含这些内容，因为外壳的复用时间超过了生命周期更短的内容保持新鲜的时间。读取 `cookies()` 或 `headers()` 的路由会生成还包含会话数据的外壳，并在客户端按会话缓存。它被用作客户端导航时的默认预取载荷、[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)尚未就绪时的加载状态，以及[使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/) 的后备内容。

**B**

## Build time（构建时） {#build-time}

应用正在编译的阶段。在构建时，Next.js 将代码转换为面向生产环境的优化文件、生成静态页面，并为部署准备资源。参见 [`next build` CLI 参考](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-build-options)。

**C**

## Cache Components（缓存组件） {#cache-components}

使用 [`"use cache"` 指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)实现组件与函数级缓存的功能。Cache Components 允许在同一路由中混合静态、缓存和动态内容：预渲染一个可立即提供的静态 HTML 外壳，动态内容就绪后再流式传输。可使用 [`cacheLife()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配置缓存有效期、[`cacheTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 标记缓存数据，以及 [`updateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 按需使缓存失效。详见 [Cache Components 指南](/zh-doc-nextjs/docs/app/getting-started/caching/)。

## Catch-all Segments（捕获所有路径段） {#catch-all-segments}

使用 `[...folder]/page.js` 语法匹配 URL 多个部分的动态路由段。这些路由段捕获剩余的所有 URL 段，可用于实现文档网站或文件浏览器等功能。详见[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)。

## Client Bundles（客户端包） {#client-bundles}

发送到浏览器的 JavaScript 包。Next.js 根据[模块图](#module-graph)自动拆分这些包，以减少初始载荷的大小，并且仅加载各页面所需的代码。

## Client Component（客户端组件） {#client-component}

在浏览器中运行的 React 组件。在 Next.js 中，客户端组件也可以在初始页面生成期间在服务器上渲染。它们可以使用状态、Effect、事件处理器及浏览器 API，并通过文件顶部的 [`"use client"` 指令](#use-client-directive)标记。详见[服务端组件与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。

## Client-side navigation（客户端导航） {#client-side-navigation}

一种无需完整刷新页面即可动态更新页面内容的导航技术。Next.js 使用 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)进行客户端导航，使共享布局保持可交互并保留浏览器状态。详见[链接与导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)。

## Client Cache（客户端缓存） {#client-cache}

浏览器中的内存缓存，存储已访问和已预取路由的 [RSC 载荷](#rsc-payload)。在[客户端导航](#client-side-navigation)期间，Next.js 无需向服务器发送请求即可立即提供缓存的[布局](#layout)和[加载状态](#loading-ui)。页面默认不缓存，但会在浏览器前进或后退导航时复用。

页面刷新时会清除客户端缓存。可以使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)、[`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)、[`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)、[`router.refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)、[`cookies.set`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 或 [`cookies.delete`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 以编程方式使缓存失效。

可以通过 [`staleTimes`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/) 全局配置客户端缓存有效期，也可以通过 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#client-cache-behavior) 的 `stale` 属性按路由配置（推荐）。

## Code Splitting（代码分割） {#code-splitting}

按路由将应用拆分为更小的 JavaScript chunk 的过程。无需预先加载所有代码，仅加载当前路由所需的代码，从而缩短初始加载时间。Next.js 自动按路由进行代码分割。详见[包打包指南](/zh-doc-nextjs/docs/app/guides/package-bundling/)。

**D**

## Dynamic rendering（动态渲染） {#dynamic-rendering}

组件在请求时而不是[构建时](#build-time)渲染。组件使用[请求时 API](#request-time-apis) 即成为动态组件。

## Dynamic route segments（动态路由段） {#dynamic-route-segments}

在请求时根据数据生成的[路由段](#route-segment)。通过使用方括号包裹文件夹名称（例如 `[slug]`）创建，使你可以根据博客文章或商品页面等动态数据创建路由。详见[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。

**E**

## Environment Variables（环境变量） {#environment-variables}

可在构建时或请求时访问的配置值。在 Next.js 中，以 `NEXT_PUBLIC_` 为前缀的变量会暴露给浏览器，其他变量仅在服务端可用。详见[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。

## Error Boundary（错误边界） {#error-boundary}

捕获子组件树中的 JavaScript 错误并显示后备 UI 的 React 组件。在 Next.js 中，创建 [`error.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/)可以自动将路由段包裹在错误边界中。详见[错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/)。

**F**

## Font Optimization（字体优化） {#font-optimization}

使用 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/) 自动优化字体。Next.js 自托管字体、消除布局偏移，并应用性能最佳实践。支持 Google Fonts 和本地字体文件。详见[字体](/zh-doc-nextjs/docs/app/getting-started/fonts/)。

## File-system caching（文件系统缓存） {#file-system-caching}

Turbopack 的一项功能，在不同运行之间将编译器产物存储到磁盘，减少多次 `next dev` 或 `next build` 命令的工作量，显著缩短编译时间。详见 [Turbopack 文件系统缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)。

**H**

## Hydration（水合） {#hydration}

React 将事件处理器附加到 DOM，使服务端渲染的静态 HTML 变得可交互的过程。水合期间，React 将服务端渲染的标记与客户端 JavaScript 进行协调。详见[服务端组件与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#how-do-server-and-client-components-work-in-nextjs)。

**I**

## Import Aliases（导入别名） {#import-aliases}

自定义路径映射，为常用目录提供简短引用。导入别名降低了相对导入的复杂性，使代码更易读、易维护。详见[绝对导入和模块路径别名](/zh-doc-nextjs/docs/app/getting-started/installation/#set-up-absolute-imports-and-module-path-aliases)。

## Incremental Static Regeneration（增量静态再生成，ISR） {#incremental-static-regeneration-isr}

无需重新构建整个站点即可更新静态内容的一项技术。ISR 允许按页面使用静态生成，并在访问流量到来时于后台重新验证页面。详见 [ISR 指南](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)，或使用 Cache Components 时的[搭配 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

> **须知**：在 Next.js 中，ISR 也称为[重新验证](#revalidation)。

## Intercepting Routes（拦截路由） {#intercepting-routes}

一种允许在当前布局中加载应用另一部分路由的路由模式。适用于在用户不切换上下文的情况下显示内容（如模态框），同时保持 URL 可分享。详见[拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/)。

## Image Optimization（图片优化） {#image-optimization}

使用 [`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)自动优化图片。Next.js 按需优化图片，以 WebP 等现代格式提供图片，并自动处理懒加载和响应式尺寸。详见[图片](/zh-doc-nextjs/docs/app/getting-started/images/)。

**L**

## Layout（布局） {#layout}

多个页面共享的 UI。布局保留状态、保持可交互，并且不会在导航时重新渲染。通过从 [`layout.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)导出 React 组件定义。详见[布局与页面](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)。

## Loading UI（加载界面） {#loading-ui}

在[路由段](#route-segment)加载期间显示的后备 UI。通过向文件夹加入 [`loading.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)创建，该文件自动将页面包裹在 [Suspense 边界](#suspense-boundary)中。详见[加载界面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)。

**M**

## Module Graph（模块图） {#module-graph}

应用中文件依赖关系的图。每个文件（模块）是一个节点，导入和导出关系形成边。Next.js 分析此图，确定最佳打包及代码分割策略。详见[服务端组件与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#reducing-js-bundle-size)。

## Metadata（元数据） {#metadata}

供浏览器和搜索引擎使用的页面信息，例如标题、描述及 Open Graph 图片。在 Next.js 中，通过布局或页面文件中的 [`metadata` 导出](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)或 [`generateMetadata` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)定义元数据。详见[元数据和 OG 图片](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)。

## Memoization（记忆化） {#memoization}

缓存函数的返回值，使同一次渲染（请求）期间多次调用同一函数时只执行一次。在 Next.js 中，具有相同 URL 和选项的 `fetch` `GET` 请求会自动在服务端组件、布局、页面以及 `generateMetadata`/`generateStaticParams` 之间进行记忆化（但不包括[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，因为它们不属于 React 组件树）。

对于非 `fetch` 操作，请使用 React [`cache`](https://react.dev/reference/react/cache) 函数。详见 [`fetch` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/)。

## Middleware（中间件） {#middleware}

参见 [Proxy](#proxy)。

**N**

## Navigation stages（导航阶段） {#navigation-stages}

客户端导航期间服务端渲染工作变得可用的各个时间点。采用[部分预取](#partial-prefetching)时，这些阶段是[应用外壳](#app-shell)、逐链接预取和导航。详见 [`ensureStatic`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)、[`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 和 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) API 参考。

## Not Found（未找到） {#not-found}

路由不存在或调用 [`notFound()` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)时显示的特殊组件。通过向 app 目录添加 [`not-found.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/)创建。详见[错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/#not-found)。

**P**

## Private Folders（私有文件夹） {#private-folders}

以下划线为前缀（例如 `_components`）、不参与路由系统的文件夹，用于组织代码和共享工具函数而不创建可访问路由。详见[私有文件夹](/zh-doc-nextjs/docs/app/getting-started/project-structure/#private-folders)。

## Page（页面） {#page}

某个路由独有的 UI。通过从 `app` 目录中的 [`page.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)导出 React 组件定义。详见[布局与页面](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)。

## Parallel Routes（并行路由） {#parallel-routes}

允许在同一个布局中同时或按条件渲染多个页面的模式。使用 `@folder` 约定的命名插槽创建，适用于仪表盘、模态框和复杂布局。详见[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)。

## Partial Prefetching（部分预取） {#partial-prefetching}

针对 [Cache Components](#cache-components) 路由的预取策略，其中 `<Link>` 默认预取每个路由的[应用外壳](#app-shell)，而不是完整页面。在 `next.config.ts` 中使用 [`partialPrefetching: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 启用。详见[采用部分预取指南](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。

## Partial Prerendering（部分预渲染，PPR） {#partial-prerendering-ppr}

将预渲染和动态渲染结合在同一路由中的渲染优化。静态外壳立即提供，而动态内容就绪后流式传输，兼具两种渲染策略的优点。详见 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)。

## Prefetching（预取） {#prefetching}

在用户导航至某个路由前于后台加载它。Next.js 会在使用 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)链接的路由进入视口时自动预取，使导航感觉即时完成。详见[预取指南](/zh-doc-nextjs/docs/app/guides/prefetching/)。

## Prerendering（预渲染） {#prerendering}

组件在[构建时](#build-time)或[重新验证](#revalidation)期间于后台渲染。结果是 HTML 和 [RSC 载荷](#rsc-payload)，可以缓存并由 CDN 提供。不使用[请求时 API](#request-time-apis) 的组件默认采用预渲染。

## Proxy（代理） {#proxy}

在请求完成前在服务器上运行代码的文件（[`proxy.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)），用于实现日志记录、重定向及重写等服务端逻辑。以前称为 Middleware。详见 [Proxy 指南](/zh-doc-nextjs/docs/app/getting-started/proxy/)。

**R**

## Redirect（重定向） {#redirect}

将用户从一个 URL 导向另一个 URL。在 Next.js 中，可在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/) 中配置重定向、从 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 返回重定向，或使用 [`redirect()` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)以编程方式触发。详见[重定向](/zh-doc-nextjs/docs/app/guides/redirecting/)。

## Request-time APIs（请求时 API） {#request-time-apis}

访问特定请求数据的函数，使组件采用[动态渲染](#dynamic-rendering)。包括：

- [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)：访问请求 Cookie
- [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)：访问请求头
- [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)：访问 URL 查询参数
- [`draftMode()`](/zh-doc-nextjs/docs/app/api-reference/functions/draft-mode/)：启用或检查草稿模式

## Runtime rendering（运行时渲染） {#runtime-rendering}

参见[动态渲染](#dynamic-rendering)。

## Revalidation（重新验证） {#revalidation}

更新缓存数据的过程。可以基于时间（使用 [`cacheLife()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置缓存有效期）或按需进行（使用 [`cacheTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 标记数据，再使用 [`updateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 使缓存失效）。详见[缓存与重新验证](/zh-doc-nextjs/docs/app/getting-started/caching/)。

## Rewrite（重写） {#rewrite}

将传入的请求路径映射到不同的目标路径，而不改变浏览器中的 URL。在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/) 中配置，或从 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 返回。适用于代理到外部服务或旧版 URL。

## Route Groups（路由组） {#route-groups}

不影响 URL 结构的路由组织方式。通过用圆括号包裹文件夹名称（例如 `(marketing)`）创建，路由组便于组织相关路由并启用组级别的[布局](#layout)。详见[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)。

## Route Handler（路由处理器） {#route-handler}

处理特定路由 HTTP 请求的函数，在 [`route.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中定义。路由处理器使用 Web Request 和 Response API，并可处理 `GET`、`POST`、`PUT`、`PATCH`、`DELETE`、`HEAD` 和 `OPTIONS` 方法。详见[路由处理器](/zh-doc-nextjs/docs/app/getting-started/route-handlers/)。

## Route Segment（路由段） {#route-segment}

由 `app` 目录中的文件夹定义的 URL 路径的一部分（两个斜杠之间）。每个文件夹代表 URL 结构中的一个段。详见[项目结构](/zh-doc-nextjs/docs/app/getting-started/project-structure/)。

## RSC Payload（RSC 载荷） {#rsc-payload}

React Server Component Payload 是渲染后的 React Server Components 树的紧凑二进制表示。包含服务端组件的渲染结果、客户端组件的占位符，以及在它们之间传递的 props。详见[服务端组件与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#how-do-server-and-client-components-work-in-nextjs)。

**S**

## Server Component（服务端组件） {#server-component}

App Router 中的默认组件类型。服务端组件在服务器上渲染，可以直接获取数据，并且不会增加客户端 JavaScript 包的体积。它们无法使用状态或浏览器 API。详见[服务端组件与客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。

## Server Action（服务端操作） {#server-action}

作为 prop 传递给客户端组件或绑定到表单 action 的[服务端函数](#server-function)。Server Actions 常用于表单提交和数据变更。详见[服务端操作和数据变更](/zh-doc-nextjs/docs/app/guides/server-actions/)。

## Server Function（服务端函数） {#server-function}

在服务器上运行、由 [`"use server"` 指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/)标记的异步函数。服务端函数可以在客户端组件中调用。当它作为 prop 传递给客户端组件或绑定到表单 action 时，被称为 [Server Action](#server-action)。详见 [React 服务端函数](https://react.dev/reference/rsc/server-functions)。

## Static Export（静态导出） {#static-export}

生成由 HTML、CSS 和 JavaScript 文件构成的完全静态网站的部署模式。通过在 `next.config.js` 中设置 `output: 'export'` 启用。静态导出可以托管在任何静态文件服务器上，而不需要 Node.js 服务器。详见[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)。

## Static rendering（静态渲染） {#static-rendering}

参见[预渲染](#prerendering)。

## Static Assets（静态资源） {#static-assets}

无需处理即可直接提供的图片、字体、视频和其他媒体文件。静态资源通常存放在 `public` 目录中，并以相对路径引用。详见[静态资源](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)。

## Static Shell（静态外壳） {#static-shell}

页面预渲染的 HTML 结构，会立即提供给浏览器。采用[部分预渲染](#partial-prerendering-ppr)时，静态外壳包含所有可静态渲染的内容，以及之后流式传输的动态内容对应的 [Suspense 边界](#suspense-boundary)后备界面。

## Streaming（流式渲染） {#streaming}

允许服务器在页面的各部分就绪时便发送给客户端，而不必等待整个页面渲染完毕的技术。通过 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 或手动使用 `<Suspense>` 边界自动启用。详见[流式渲染指南](/zh-doc-nextjs/docs/app/guides/streaming/)。

## Suspense boundary（Suspense 边界） {#suspense-boundary}

包裹异步内容并在加载期间显示后备 UI 的 React [`<Suspense>`](https://react.dev/reference/react/Suspense) 组件。在 Next.js 中，Suspense 边界定义[静态外壳](#static-shell)结束和[流式渲染](#streaming)开始的位置，从而支持[部分预渲染](#partial-prerendering-ppr)。

**T**

## Turbopack {#turbopack}

使用 Rust 编写、面向 Next.js 的快速打包器。Turbopack 是 `next dev` 的默认打包器，并可用于 `next build`。与 Webpack 相比，它大幅缩短了编译时间。详见 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)。

## Tree Shaking（摇树优化） {#tree-shaking}

在构建期间从 JavaScript 包中移除未使用代码的过程。Next.js 自动对代码进行 tree shaking，减少包体积。详见[包打包指南](/zh-doc-nextjs/docs/app/guides/package-bundling/)。

**U**

## URL data（URL 数据） {#url-data}

标识某个特定 URL 的数据，例如路径名和查询参数。在 App Router 中指 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) 和 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)，以及读取它们的客户端 Hook，例如 [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 和 [`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/)。URL 数据因链接而异，而非因会话而异，因此不能成为共享[应用外壳](#app-shell)的一部分。

## `"use cache"` 指令 {#use-cache-directive}

将组件或函数标记为可缓存的指令。可以放在文件顶部，表示该文件中所有导出均可缓存；也可以内联放在函数或组件顶部，将特定作用域标记为可缓存。详见 [`"use cache"` 参考](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)。

## `"use client"` 指令 {#use-client-directive}

标记服务端与客户端代码边界的 React 专用指令。必须置于文件顶部，位于所有导入或其他代码之前。它表示 React 组件、辅助函数、变量声明以及所有导入的依赖都应包含在[客户端包](#client-bundles)中。详见 [`"use client"` 参考](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/)。

## `"use server"` 指令 {#use-server-directive}

将函数标记为可由客户端代码调用的[服务端函数](#server-function)的指令。可以放在文件顶部，表示文件中所有导出均为服务端函数；也可以内联放在函数顶部，标记特定函数。详见 [`"use server"` 参考](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/)。

**V**

## Version skew（版本偏差） {#version-skew}

部署应用的新版本之后，仍处于活跃状态的客户端可能引用来自旧构建的 JavaScript、CSS 或数据。客户端和服务端版本之间的这种不一致称为版本偏差，可能导致资源缺失、Server Action 错误和导航失败。Next.js 使用 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/) 检测并处理版本偏差。详见[自托管：版本偏差](/zh-doc-nextjs/docs/app/guides/self-hosting/#version-skew)。
