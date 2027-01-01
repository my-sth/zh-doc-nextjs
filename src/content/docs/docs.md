---
title: "Next.js 文档"
slug: "docs"
original: "https://nextjs.org/docs"
sourceHash: "d222c8bfb9c47e2e4474a33a6804f5286db993814439ef33cc788f00c4580864"
---

欢迎阅读 Next.js 文档！

## 什么是 Next.js？ {#what-is-nextjs}

Next.js 是一个用于构建全栈 Web 应用的 React 框架。你使用 React 组件构建用户界面，再借助 Next.js 提供的额外功能和优化能力完善应用。

它还会自动配置打包器、编译器等底层工具，让你专注于构建产品并快速交付。

无论是独立开发者，还是大型团队中的一员，Next.js 都可以帮助你构建交互丰富、动态且响应迅速的 React 应用。

## 如何使用本文档 {#how-to-use-the-docs}

文档分为三个板块：

- [入门](/zh-doc-nextjs/docs/app/getting-started/)：循序渐进的教程，帮助你创建新应用并掌握 Next.js 的核心功能。
- [指南](/zh-doc-nextjs/docs/app/guides/)：针对特定使用场景的教程，可以挑选与你当前需求相关的内容阅读。
- [API 参考](/zh-doc-nextjs/docs/app/api-reference/)：涵盖各项功能的详细技术参考资料。

使用左侧目录浏览各板块，或者通过搜索（`Ctrl+K` 或 `Cmd+K`）快速找到页面。

## App Router 与 Pages Router {#app-router-and-pages-router}

Next.js 提供两种不同的路由器：

- **App Router**：较新的路由器，支持 Server Components（服务端组件）等 React 新特性。
- **Pages Router**：早期提供的路由器，目前仍然受到支持并持续改进。

在本站左侧文档目录中，可以切换阅读 [App Router](/zh-doc-nextjs/docs/app/) 与 [Pages Router](/zh-doc-nextjs/docs/pages/) 文档。（英文官网的切换入口位于其侧栏顶部。）

### React 版本的处理方式 {#react-version-handling}

App Router 和 Pages Router 处理 React 版本的方式有所不同：

- **App Router**：内置 [React Canary 版本](https://react.dev/blog/2023/05/03/react-canaries)，包含 React 19 的全部稳定变更，以及尚未随新 React 版本发布、正在框架中验证的新特性。
- **Pages Router**：使用项目 `package.json` 中安装的 React 版本。

这种方式确保 React 新特性能够在 App Router 中可靠运行，同时保留与现有 Pages Router 应用的向后兼容性。

## 前置知识 {#pre-requisite-knowledge}

本文档假定你已对 Web 开发有一定了解。开始之前，熟悉以下内容会很有帮助：

- HTML
- CSS
- JavaScript
- React

如果你初学 React，或者需要复习，我们推荐先学习 [React 基础课程](https://nextjs.org/learn/react-foundations)，再学习 [Next.js 基础课程](https://nextjs.org/learn/dashboard-app)，在学习过程中动手构建一款应用。

## 无障碍访问 {#accessibility}

为了在使用屏幕阅读器时获得最佳体验，我们推荐搭配使用 Firefox 与 NVDA，或 Safari 与 VoiceOver。

## 加入我们的社区 {#join-our-community}

如果你对 Next.js 有任何问题，欢迎在 [GitHub Discussions](https://github.com/vercel/next.js/discussions)、[Discord](https://discord.com/invite/bUG2bvbtHy)、[X（Twitter）](https://x.com/nextjs) 和 [Reddit](https://www.reddit.com/r/nextjs) 向我们的社区提问。

## 接下来 {#next-steps}

创建你的第一个应用，并学习 Next.js 的核心功能。

- [入门](/zh-doc-nextjs/docs/app/getting-started/)：学习如何借助 Next.js App Router 构建全栈 Web 应用。
