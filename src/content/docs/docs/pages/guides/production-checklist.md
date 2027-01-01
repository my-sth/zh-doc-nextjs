---
title: "如何针对生产环境优化 Next.js 应用"
slug: "docs/pages/guides/production-checklist"
original: "https://nextjs.org/docs/pages/guides/production-checklist"
sourceHash: "5bb749e907e28adecdaca81d47c38629c46ed4147f1f088ec553c0b004c3f957"
---

在将 Next.js 应用投入生产之前，为确保最佳的用户体验、性能和安全性，你应该考虑实施一些优化措施和开发模式。

本页提供了最佳实践，可供你在[开发应用期间](#during-development)和[投入生产之前](#before-going-to-production)参考，以及你应了解的 [Next.js 自动优化机制](#automatic-optimizations)。

## 自动优化 {#automatic-optimizations}

以下 Next.js 优化措施默认启用，无需配置：

- **[代码分割](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/)：** Next.js 会按页面自动分割应用代码。这意味着导航时只会加载当前页面所需的代码。在适当的情况下，你也可以考虑[懒加载](/zh-doc-nextjs/docs/pages/guides/lazy-loading/)第三方库。
- **[预取](/zh-doc-nextjs/docs/pages/api-reference/components/link/#prefetch)：** 当指向新路由的链接进入用户视口时，Next.js 会在后台预取该路由。这使得导航至新路由几乎可以瞬间完成。你可以在适当时选择退出预取。
- **[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)：** 如果页面没有阻塞式数据需求，Next.js 会自动判断该页面是静态的（可以预渲染）。优化后的页面可被缓存，并从多个 CDN 节点提供给最终用户。在适当的情况下，你可以选择[服务端渲染](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。

这些默认机制旨在提高应用性能，并降低每次网络请求的成本和数据传输量。

## 开发期间 {#during-development}

在构建应用时，我们建议使用以下功能，以确保最佳性能和用户体验：

### 路由与渲染 {#routing-and-rendering}

- **[`<Link>` 组件](/zh-doc-nextjs/docs/pages/building-your-application/routing/linking-and-navigating/)：** 使用 `<Link>` 组件实现客户端导航和预取。
- **[自定义错误](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/)：** 妥善处理 [500](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#500-page) 和 [404 错误](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#404-page)。

### 数据获取与缓存 {#data-fetching-and-caching}

- **[API Routes](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)：** 使用路由处理器访问后端资源，并防止敏感的秘密信息暴露给客户端。
- **[数据缓存](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)：** 确认数据请求是否已被缓存，并在适当时使用缓存。确保在适当情况下，不使用 `getStaticProps` 的请求也能得到缓存。
- **[增量静态再生成](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)：** 通过增量静态再生成，在静态页面构建完成后对其进行更新，而无需重新构建整个站点。
- **[静态图片](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/public-folder/)：** 使用 `public` 目录自动缓存应用的静态资源，例如图片。

### UI 与可访问性 {#ui-and-accessibility}

- **[字体模块](/zh-doc-nextjs/docs/app/api-reference/components/font/)：** 使用字体模块来优化字体。它会自动将字体文件与其他静态资源一同托管，消除外部网络请求，并减少[布局偏移](https://web.dev/articles/cls)。
- **[`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)：** 使用图片组件优化图片，它会自动优化图片、防止布局偏移，并以 WebP 等现代格式提供图片。
- **[`<Script>` 组件](/zh-doc-nextjs/docs/app/guides/scripts/)：** 使用脚本组件来优化第三方脚本。它会自动延后执行脚本，避免它们阻塞主线程。
- **[ESLint](/zh-doc-nextjs/docs/architecture/accessibility/#linting)：** 使用内置的 `eslint-plugin-jsx-a11y` 插件及早发现可访问性问题。

### 安全性 {#security}

- **[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)：** 确保 `.env.*` 文件已添加到 `.gitignore`，并且只有公开变量使用 `NEXT_PUBLIC_` 前缀。
- **[内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)：** 考虑添加内容安全策略，以保护应用免受跨站脚本攻击、点击劫持及其他代码注入攻击等各种安全威胁。

### 元数据与 SEO {#metadata-and-seo}

- **[`<Head>` 组件](/zh-doc-nextjs/docs/pages/api-reference/components/head/)：** 使用 `next/head` 组件添加页面标题、描述等信息。

### 类型安全 {#type-safety}

- **TypeScript 与 [TS 插件](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)：** 使用 TypeScript 和 TypeScript 插件来提高类型安全性，并帮助你及早发现错误。

## 投入生产之前 {#before-going-to-production}

在投入生产之前，可以运行 `next build` 在本地构建应用并发现构建错误，再运行 `next start`，在类似生产环境的环境中衡量应用性能。

### Core Web Vitals（核心网页指标） {#core-web-vitals}

- **[Lighthouse](https://developers.google.com/web/tools/lighthouse)：** 在无痕模式下运行 Lighthouse，以更好地了解用户将如何体验站点，并识别可改进之处。这是一种模拟测试，应与实际现场数据（例如 Core Web Vitals）结合使用。

### 分析 Bundle {#analyzing-bundles}

使用 [`@next/bundle-analyzer` 插件](/zh-doc-nextjs/docs/app/guides/package-bundling/#nextbundle-analyzer-for-webpack) 分析 JavaScript bundle 的大小，并找出可能影响应用性能的大型模块和依赖。

此外，以下工具可以帮助你了解向应用添加新依赖的影响：

- [Import Cost](https://marketplace.visualstudio.com/items?itemName=wix.vscode-import-cost)
- [Package Phobia](https://packagephobia.com/)
- [Bundle Phobia](https://bundlephobia.com/)
- [bundlejs](https://bundlejs.com/)
