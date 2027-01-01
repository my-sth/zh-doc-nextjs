---
title: "如何升级至版本 13"
slug: "docs/pages/guides/upgrading/version-13"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-13"
sourceHash: "f0a0acfb6629c4fd88ad875cd57830db005b7c39b9b9bd2faedb3c9b3d2176d0"
---

## 从 12 升级至 13 {#upgrading-from-12-to-13}

若要升级至 Next.js 13，请使用你偏好的包管理器运行以下命令：

```bash filename="Terminal"
npm i next@13 react@latest react-dom@latest eslint-config-next@13
```

```bash filename="Terminal"
yarn add next@13 react@latest react-dom@latest eslint-config-next@13
```

```bash filename="Terminal"
pnpm i next@13 react@latest react-dom@latest eslint-config-next@13
```

```bash filename="Terminal"
bun add next@13 react@latest react-dom@latest eslint-config-next@13
```

> **值得了解**：如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级至最新版本。

### v13 概览 {#v13-summary}

- [支持的浏览器](/zh-doc-nextjs/docs/architecture/supported-browsers/)范围发生变化，不再支持 Internet Explorer，并面向现代浏览器。
- Node.js 最低版本从 12.22.0 提升至 16.14.0，因为 12.x 和 14.x 已结束生命周期。
- React 最低版本从 17.0.2 提升至 18.2.0。
- `swcMinify` 配置属性从 `false` 改为 `true`。更多信息参见 [Next.js 编译器](/zh-doc-nextjs/docs/architecture/nextjs-compiler/)。
- `next/image` 导入被重命名为 `next/legacy/image`。`next/future/image` 导入被重命名为 `next/image`。可使用[现有 Codemod](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#next-image-to-legacy-image)安全地自动重命名你的导入。
- `next/link` 的子元素不能再是 `<a>`。添加 `legacyBehavior` prop 以使用旧版行为，或移除 `<a>` 进行升级。[现有 Codemod](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#new-link) 可以自动升级代码。
- `target` 配置属性已被移除，并由[输出文件追踪](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/output/)取代。

## 迁移共享功能 {#migrating-shared-features}

Next.js 13 引入了新的 [`app` 目录](/zh-doc-nextjs/docs/app/)，具有新的功能和约定。不过，升级至 Next.js 13 **并不要求**使用新的 `app` Router。

你可以继续使用 `pages` 并采用两个目录都支持的新功能，例如更新后的 [Image 组件](#image-component)、[Link 组件](#link-component)、[Script 组件](#script-component)和[字体优化](#font-optimization)。

### `<Image/>` 组件 {#image-component}

Next.js 12 通过临时导入 `next/future/image` 为 Image 组件引入了诸多改进，包括减少客户端 JavaScript、简化图片扩展和样式设置、改善可访问性，以及原生浏览器懒加载。

从 Next.js 13 起，这种新行为成为 `next/image` 的默认行为。

有两个 Codemod 可以帮助你迁移至新的 Image 组件：

- [next-image-to-legacy-image](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#next-image-to-legacy-image)：此 Codemod 会安全地自动将 `next/image` 导入重命名为 `next/legacy/image`，以保持与 Next.js 12 相同的行为。我们建议运行此 Codemod，快速自动升级至 Next.js 13。
- [next-image-experimental](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#next-image-experimental)：运行前一个 Codemod 后，可以选择运行这个实验性 Codemod，将 `next/legacy/image` 升级至新的 `next/image`，它将移除未使用的 props，并添加行内样式。请注意此 Codemod 为实验性，仅覆盖静态用法（例如 `<Image src={img} layout="responsive" />`），而不覆盖动态用法（例如 `<Image {...props} />`）。

或者，你可以遵循[迁移指南](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#next-image-experimental)进行手动升级，并查看[旧版对比](/zh-doc-nextjs/docs/pages/api-reference/components/image-legacy/#comparison)。

### `<Link>` 组件 {#link-component}

[`<Link>` 组件](/zh-doc-nextjs/docs/pages/api-reference/components/link/)不再要求手动添加 `<a>` 标签作为子元素。这种行为在[版本 12.2](https://nextjs.org/blog/next-12-2) 中作为实验性功能加入，现在成为默认行为。在 Next.js 13 中，`<Link>` 始终渲染 `<a>`，允许你将 props 转发至底层标签。

例如：

```jsx
import Link from 'next/link'

// Next.js 12: `<a>` has to be nested otherwise it's excluded
<Link href="/about">
  <a>About</a>
</Link>

// Next.js 13: `<Link>` always renders `<a>` under the hood
<Link href="/about">
  About
</Link>
```

要将链接升级至 Next.js 13，可以使用 [`new-link` Codemod](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#new-link)。

### `<Script>` 组件 {#script-component}

[`next/script`](/zh-doc-nextjs/docs/pages/api-reference/components/script/) 的行为已更新，以同时支持 `pages` 和 `app`。如果逐步采用 `app`，请阅读[升级指南](/zh-doc-nextjs/docs/pages/guides/upgrading/)。

### 字体优化 {#font-optimization}

以前，Next.js 通过内联字体 CSS 来帮助你优化字体。版本 13 引入了新的 [`next/font`](/zh-doc-nextjs/docs/pages/api-reference/components/font/) 模块，让你在保证良好的性能和隐私的同时，自定义字体加载体验。

参阅[优化字体](/zh-doc-nextjs/docs/pages/api-reference/components/font/)，了解 `next/font` 的用法。
