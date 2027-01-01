---
title: "如何在应用中使用 CSS"
slug: "docs/pages/getting-started/css"
original: "https://nextjs.org/docs/pages/getting-started/css"
sourceHash: "982b60e252526a409eb0b024f5784dfb6e980f2a5d704111cd02783eba95d5df"
---

Next.js 提供多种使用 CSS 设置应用样式的方式，包括：

- [Tailwind CSS](#tailwind-css)
- [CSS Modules](#css-modules)
- [全局 CSS](#global-css)
- [外部样式表](#external-stylesheets)
- [Sass](/zh-doc-nextjs/docs/app/guides/sass/)
- [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)

## Tailwind CSS {#tailwind-css}

[Tailwind CSS](https://tailwindcss.com/) 是一种 utility-first CSS 框架，提供底层工具类来构建自定义设计。

安装 Tailwind CSS 及其 Turbopack loader：

```bash package="pnpm"
pnpm add -D tailwindcss @tailwindcss/turbopack
```

```bash package="npm"
npm install -D tailwindcss @tailwindcss/turbopack
```

```bash package="yarn"
yarn add -D tailwindcss @tailwindcss/turbopack
```

```bash package="bun"
bun add -D tailwindcss @tailwindcss/turbopack
```

在 `next.config` 文件的 [`turbopack.rules`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders) 中添加 loader：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
}

module.exports = nextConfig
```

如果使用 webpack（`--webpack`）或 Rspack 构建，请安装 `@tailwindcss/postcss` 而非 `@tailwindcss/turbopack`，跳过 `turbopack.rules` 条目，并在 `postcss.config.mjs` 文件中添加 PostCSS 插件：

```js filename="postcss.config.mjs"
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

> **须知：** `create-next-app` 默认生成 Turbopack 配置；选择 Rspack 时则生成 PostCSS 配置。

在全局 CSS 文件中导入 Tailwind：

```css filename="styles/globals.css"
@import 'tailwindcss';
```

在 `pages/_app.js` 文件中导入 CSS 文件：

```jsx filename="pages/_app.js"
import '@/styles/globals.css'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

现在可以在应用中开始使用 Tailwind 的工具类：

```tsx filename="pages/index.tsx" switcher
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Next.js!</h1>
    </main>
  )
}
```

```jsx filename="pages/index.js" switcher
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Next.js!</h1>
    </main>
  )
}
```

> **须知：** 如果需要为非常旧的浏览器提供更广泛的支持，请参阅 [Tailwind CSS v3 设置说明](/zh-doc-nextjs/docs/app/guides/tailwind-v3-css/)。

## CSS Modules {#css-modules}

CSS Modules 通过生成唯一的类名，使 CSS 具有局部作用域。这让你可以在不同文件中使用相同的类名，而不必担心命名冲突。

要开始使用 CSS Modules，请创建一个扩展名为 `.module.css` 的新文件，并将其导入 `pages` 目录下的任意组件：

```css filename="styles/blog.module.css"
.blog {
  padding: 24px;
}
```

```tsx filename="pages/blog/index.tsx" switcher
import styles from '@/styles/blog.module.css'

export default function Page() {
  return <main className={styles.blog}></main>
}
```

```jsx filename="pages/blog/index.js" switcher
import styles from '@/styles/blog.module.css'

export default function Page() {
  return <main className={styles.blog}></main>
}
```

## 全局 CSS {#global-css}

可以使用全局 CSS 为整个应用应用样式。

在 `pages/_app.js` 文件中导入样式表，将样式应用到应用的**每个路由**：

```jsx filename="pages/_app.js"
import '@/styles/global.css'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

由于样式表具有全局性，为避免冲突，应在 [`pages/_app.js`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/) 内导入它们。

## 外部样式表 {#external-stylesheets}

Next.js 允许从 JavaScript 文件导入 CSS 文件。这是因为 Next.js 将 [`import`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import) 的概念扩展到了 JavaScript 之外。

### 从 `node_modules` 导入样式 {#import-styles-from-node_modules}

自 Next.js **9.5.4** 起，允许在应用中的任意位置从 `node_modules` 导入 CSS 文件。

对于 `bootstrap` 或 `nprogress` 等全局样式表，应在 `pages/_app.js` 中导入文件。例如：

```jsx filename="pages/_app.js"
import 'bootstrap/dist/css/bootstrap.css'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

若要导入第三方组件所需的 CSS，可以在自己的组件内执行导入。例如：

```jsx filename="components/example-dialog.js"
import { useState } from 'react'
import { Dialog } from '@reach/dialog'
import VisuallyHidden from '@reach/visually-hidden'
import '@reach/dialog/styles.css'

function ExampleDialog(props) {
  const [showDialog, setShowDialog] = useState(false)
  const open = () => setShowDialog(true)
  const close = () => setShowDialog(false)

  return (
    <div>
      <button onClick={open}>Open Dialog</button>
      <Dialog isOpen={showDialog} onDismiss={close}>
        <button className="close-button" onClick={close}>
          <VisuallyHidden>Close</VisuallyHidden>
          <span aria-hidden>×</span>
        </button>
        <p>Hello there. I am a dialog</p>
      </Dialog>
    </div>
  )
}
```

## 排序与合并 {#ordering-and-merging}

Next.js 在生产构建期间通过自动分块（合并）样式表来优化 CSS。**CSS 的顺序**取决于**代码中导入样式的顺序**。

例如，`base-button.module.css` 将排在 `page.module.css` 前面，因为 `<BaseButton>` 在 `page.module.css` 之前导入：

```tsx filename="page.tsx" switcher
import { BaseButton } from './base-button'
import styles from './page.module.css'

export default function Page() {
  return <BaseButton className={styles.primary} />
}
```

```jsx filename="page.js" switcher
import { BaseButton } from './base-button'
import styles from './page.module.css'

export default function Page() {
  return <BaseButton className={styles.primary} />
}
```

```tsx filename="base-button.tsx" switcher
import styles from './base-button.module.css'

export function BaseButton() {
  return <button className={styles.primary} />
}
```

```jsx filename="base-button.js" switcher
import styles from './base-button.module.css'

export function BaseButton() {
  return <button className={styles.primary} />
}
```

### 建议 {#recommendations}

为了让 CSS 顺序保持可预测：

- 尽量将 CSS 导入集中在单个 JavaScript 或 TypeScript 入口文件中。
- 在应用根部导入全局样式与 Tailwind 样式表。
- **使用 Tailwind CSS** 满足大多数样式需求，因为其工具类覆盖了常见设计模式。
- 当 Tailwind 工具类不足以满足需求时，使用 CSS Modules 实现组件专用样式。
- 为 CSS Modules 使用一致的命名约定。例如使用 `<name>.module.css`，而不是 `<name>.tsx`。
- 将共享样式提取到共享组件中，避免重复导入。
- 关闭自动排序导入语句的代码检查或格式化工具（例如 ESLint 的 [`sort-imports`](https://eslint.org/docs/latest/rules/sort-imports)）。
- 可以在 `next.config.js` 中配置 [`cssChunking`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cssChunking/) 选项，控制 CSS 的分块方式。

## 开发与生产环境 {#development-vs-production}

- 开发环境（`next dev`）中，CSS 更新通过 [Fast Refresh](/zh-doc-nextjs/docs/architecture/fast-refresh/) 立即生效。
- 生产环境（`next build`）中，所有 CSS 文件会自动合并为**多个经过压缩和代码分割的** `.css` 文件，确保每个路由仅加载最少量的 CSS。
- 生产环境禁用 JavaScript 后仍会加载 CSS，但开发环境中的 Fast Refresh 需要 JavaScript。
- 开发环境的 CSS 顺序行为可能不同，请始终检查构建（`next build`）以确认最终 CSS 顺序。

## 后续步骤 {#next-steps}

进一步了解本页提到的功能。

- [Tailwind CSS](/zh-doc-nextjs/docs/pages/guides/tailwind-v3-css/)：使用 Tailwind CSS 设置 Next.js 应用的样式。
- [Sass](/zh-doc-nextjs/docs/pages/guides/sass/)：了解如何在 Next.js 应用中使用 Sass。
- [CSS-in-JS](/zh-doc-nextjs/docs/pages/guides/css-in-js/)：在 Next.js 中使用 CSS-in-JS 库。
