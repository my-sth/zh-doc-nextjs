---
title: "如何优化 Next.js 应用以投入生产"
slug: "docs/app/guides/production-checklist"
original: "https://nextjs.org/docs/app/guides/production-checklist"
sourceHash: "d913dba601d6ca81b6d200fc2f2183375023b678b26598cdbb72d7a0a7cdd42a"
---

在将 Next.js 应用投入生产之前，你应该考虑实现一些优化和模式，以提供最佳的用户体验、性能和安全性。

本页提供了[开发应用期间](#during-development)和[投入生产之前](#before-going-to-production)可供参考的最佳实践，以及你应当了解的 [Next.js 自动优化](#automatic-optimizations)。

## 自动优化 {#automatic-optimizations}

以下 Next.js 优化默认启用，无需配置：

- **[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)：** Next.js 默认使用服务端组件。服务端组件在服务端运行，不需要在客户端使用 JavaScript 进行渲染，因此不会影响客户端 JavaScript 打包产物的大小。之后可以按需使用[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)实现交互。
- **[代码拆分](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#how-navigation-works)：** 服务端组件支持按路由段自动拆分代码。你还可以在适当的场景中[懒加载](/zh-doc-nextjs/docs/app/guides/lazy-loading/)客户端组件及第三方库。
- **[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)：** 当一个指向新路由的链接进入用户视口时，Next.js 会在后台预取该路由。这使得导航至新路由几乎可以瞬间完成。必要时可以关闭预取。
- **[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)：** Next.js 在构建时于服务端预渲染服务端组件和客户端组件，缓存渲染结果以提升应用性能。必要时可以为特定路由启用[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)。
- **[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：** Next.js 缓存数据请求、服务端与客户端组件的渲染结果、静态资源等，以减少向服务端、数据库及后端服务发出的网络请求次数。必要时可以关闭缓存。

这些默认行为旨在提高应用性能、减少每次网络请求的成本和数据传输量。

## 开发期间 {#during-development}

构建应用时，建议使用以下功能来确保最佳性能及用户体验：

### 路由与渲染 {#routing-and-rendering}

- **[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)：** 使用布局在页面之间共享 UI，并在导航时实现[局部渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)。
- **[`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)：** 使用 `<Link>` 组件实现[客户端导航和预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#how-navigation-works)。
- **[错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/)：** 创建自定义错误页面，在生产环境中优雅处理[全局捕获的错误](/zh-doc-nextjs/docs/app/getting-started/error-handling/)和 [404 错误](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/)。
- **[客户端组件与服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#examples)：** 遵循服务端组件与客户端组件的推荐组合模式，检查 [`"use client"` 边界](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#reducing-js-bundle-size)的设置位置，以免不必要地增大客户端 JavaScript 打包产物。仅向客户端组件传递[其实际使用的 props](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#passing-data-from-server-to-client-components)，因为 props 会随 RSC Payload 一同发送到浏览器。
- **[请求时 API](/zh-doc-nextjs/docs/app/getting-started/caching/#working-with-runtime-apis)：** 诸如 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 和 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) prop 等请求时 API，会读取只有用户发起请求时才已知的数据。将使用这些 API 的组件包裹在 `<Suspense>` 中，使路由的其余部分仍然能够预渲染。不使用 Cache Components 时，这些 API 会让整个路由采用[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)（如果在[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)中使用，则是整个应用）。

### 数据获取与缓存 {#data-fetching-and-caching}

- **[服务端组件](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)：** 利用服务端组件在服务端获取数据的优势。
- **[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)：** 使用路由处理程序从客户端组件访问后端资源。但不要从服务端组件调用路由处理程序，以免产生额外的服务端请求。
- **[流式传输](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)：** 使用加载 UI 和 React Suspense，从服务端渐进式地向客户端发送 UI，避免整个路由因等待数据获取而阻塞。
- **[并行数据获取](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#parallel-data-fetching)：** 在适当场景下并行获取数据，减少网络请求瀑布。
- **[数据缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：** 核实数据请求是否被缓存，并在适当场景中启用缓存。确保不使用 `fetch` 的请求也得到[缓存](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/)。
- **[静态图片](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)：** 使用 `public` 目录自动缓存应用的静态资源，例如图片。

### UI 与无障碍 {#ui-and-accessibility}

- **[表单和验证](/zh-doc-nextjs/docs/app/guides/forms/)：** 使用 Server Actions 处理表单提交、服务端验证以及错误。
- **[全局错误 UI](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/#global-error)：** 添加 `app/global-error.tsx`，为整个应用未捕获的错误提供一致、可访问的回退 UI 和恢复机制。
- **[全局 404](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/#global-not-foundjs-experimental)：** 添加 `app/global-not-found.tsx`，为整个应用未匹配的路由提供可访问的 404 页面。
- **[字体模块](/zh-doc-nextjs/docs/app/api-reference/components/font/)：** 使用字体模块优化字体，它会将字体文件随其他静态资源一起托管，消除外部网络请求并减少[布局偏移](https://web.dev/articles/cls)。
- **[`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)：** 使用 Image 组件优化图片，它能够自动优化图片、防止布局偏移，并以 WebP 等现代格式提供图片。
- **[`<Script>` 组件](/zh-doc-nextjs/docs/app/guides/scripts/)：** 使用 Script 组件优化第三方脚本，它能够自动延迟脚本执行，避免阻塞主线程。
- **[ESLint](/zh-doc-nextjs/docs/architecture/accessibility/#linting)：** 使用内置的 `eslint-plugin-jsx-a11y` 插件，尽早发现无障碍问题。

### 安全 {#security}

- **[数据标记（Tainting）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/taint/)：** 通过标记数据对象和/或特定值，防止敏感数据暴露给客户端。
- **[Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)：** 在每个 Action 内部校验身份认证和授权。不要仅依靠 Proxy、布局级或页面级检查。将数据库访问移至仅服务端的（`server-only`）[数据访问层](/zh-doc-nextjs/docs/app/guides/data-security/#data-access-layer)，并考虑对开销较大的操作进行[限流](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#rate-limiting)。请查阅推荐的[安全实践](https://nextjs.org/blog/security-nextjs-server-components-actions)。
- **[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)：** 确保将 `.env.*` 文件添加到 `.gitignore`，并且仅为公开变量添加 `NEXT_PUBLIC_` 前缀。
- **[内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)：** 考虑添加内容安全策略，保护应用免受各种安全威胁，例如跨站脚本攻击、点击劫持及其他代码注入攻击。

### 元数据与 SEO {#metadata-and-seo}

- **[Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)：** 使用 Metadata API 添加页面标题、描述等信息，提高应用的搜索引擎优化（SEO）效果。
- **[Open Graph（OG）图片](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)：** 创建 OG 图片，为在社交媒体上分享应用做好准备。
- **[Sitemap](/zh-doc-nextjs/docs/app/api-reference/functions/generate-sitemaps/) 与 [Robots](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/)：** 通过生成 Sitemap 和 Robots 文件，帮助搜索引擎抓取页面并建立索引。

### 类型安全 {#type-safety}

- **TypeScript 与 [TS 插件](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)：** 使用 TypeScript 和 TypeScript 插件提高类型安全性，并帮助你及早发现错误。

## 投入生产之前 {#before-going-to-production}

在正式上线之前，可以运行 `next build` 在本地构建应用并发现构建错误，再运行 `next start`，在类似生产环境的条件下衡量应用性能。

### Core Web Vitals {#core-web-vitals}

- **[Lighthouse](https://developers.google.com/web/tools/lighthouse)：** 在无痕模式下运行 Lighthouse，更好地了解用户访问站点时的体验，并发现可以优化的方面。这是一种模拟测试，应该与真实用户数据（例如 Core Web Vitals）结合使用。
- **[`useReportWebVitals` Hook](/zh-doc-nextjs/docs/app/api-reference/functions/use-report-web-vitals/)：** 使用该 Hook 将 [Core Web Vitals](https://web.dev/articles/vitals) 数据发送至分析工具。

### 分析打包产物 {#analyzing-bundles}

使用 [`@next/bundle-analyzer` 插件](/zh-doc-nextjs/docs/app/guides/package-bundling/#nextbundle-analyzer-for-webpack)分析 JavaScript 打包产物的大小，识别可能影响应用性能的大型模块和依赖。

此外，以下工具可以帮助你了解新增依赖对应用的影响：

- [Import Cost](https://marketplace.visualstudio.com/items?itemName=wix.vscode-import-cost)
- [Package Phobia](https://packagephobia.com/)
- [Bundle Phobia](https://bundlephobia.com/)
- [bundlejs](https://bundlejs.com/)
