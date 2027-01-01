---
title: "CSS"
slug: "docs/app/getting-started/css"
original: "https://nextjs.org/docs/app/getting-started/css"
sourceHash: "616cf74b2d90d348209d940284a7e3a19c7d4de7d7fbdfd254a33db0913bb5b1"
---

Next.js 提供多种使用 CSS 为应用添加样式的方式，包括：

- [Tailwind CSS](#tailwind-css)
- [CSS Modules](#css-modules)
- [全局 CSS](#global-css)
- [外部样式表](#external-stylesheets)
- [Sass](/zh-doc-nextjs/docs/app/guides/sass/)
- [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)

## Tailwind CSS {#tailwind-css}

[Tailwind CSS](https://tailwindcss.com/) 是一种工具类优先（utility-first）的 CSS 框架，提供用于构建自定义设计的底层工具类。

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

如果使用 webpack（`--webpack`）或 Rspack 构建，请安装 `@tailwindcss/postcss` 而非 `@tailwindcss/turbopack`，跳过 `turbopack.rules` 配置，并在 `postcss.config.mjs` 文件中添加 PostCSS 插件：

```js filename="postcss.config.mjs"
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

:::info[补充说明]
`create-next-app` 默认生成 Turbopack 配置；选择 Rspack 时则生成 PostCSS 配置。
:::

在全局 CSS 文件中导入 Tailwind：

```css filename="app/globals.css"
@import 'tailwindcss';
```

在根布局中导入 CSS 文件：

```tsx filename="app/layout.tsx" switcher
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import './globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

现在就可以在应用中使用 Tailwind 工具类了：

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Next.js!</h1>
    </main>
  )
}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Next.js!</h1>
    </main>
  )
}
```

:::info[补充说明]
如果需要兼容很老的浏览器，请参阅 [Tailwind CSS v3 配置指南](/zh-doc-nextjs/docs/app/guides/tailwind-v3-css/)。
:::

## CSS Modules {#css-modules}

CSS Modules 通过生成唯一类名实现 CSS 局部作用域，因此你可以在不同文件中使用相同类名，而无需担心命名冲突。

要开始使用 CSS Modules，请创建扩展名为 `.module.css` 的文件，并将其导入 `app` 目录内的任意组件：

```css filename="app/blog/blog.module.css"
.blog {
  padding: 24px;
}
```

```tsx filename="app/blog/page.tsx" switcher
import styles from './blog.module.css'

export default function Page() {
  return <main className={styles.blog}></main>
}
```

```jsx filename="app/blog/page.js" switcher
import styles from './blog.module.css'

export default function Page() {
  return <main className={styles.blog}></main>
}
```

## 全局 CSS {#global-css}

可以使用全局 CSS 为整个应用设置样式。

创建 `app/global.css` 文件，并在根布局中导入它，使样式应用于应用中的**每条路由**：

```css filename="app/global.css"
body {
  padding: 20px 20px 60px;
  max-width: 680px;
  margin: 0 auto;
}
```

```tsx filename="app/layout.tsx" switcher
// These styles apply to every route in the application
import './global.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
// These styles apply to every route in the application
import './global.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

:::info[补充说明]
全局样式可以导入 `app` 目录中的任何布局、页面或组件。然而，由于 Next.js 使用 React 内置的样式表支持与 Suspense 集成，目前在路由之间导航时不会移除样式表，这可能导致冲突。建议仅对真正全局的 CSS（例如 Tailwind 基础样式）使用全局样式，对组件样式使用 [Tailwind CSS](#tailwind-css)，必要时使用 [CSS Modules](#css-modules) 编写自定义的局部 CSS。
:::

## 外部样式表 {#external-stylesheets}

外部包发布的样式表可导入到 `app` 目录中的任意位置，包括同目录组织的组件：

```tsx filename="app/layout.tsx" switcher
import 'bootstrap/dist/css/bootstrap.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="container">{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import 'bootstrap/dist/css/bootstrap.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="container">{children}</body>
    </html>
  )
}
```

:::info[补充说明]
React 19 也可以使用 `<link rel="stylesheet" href="..." />`。详情见 [React link 文档](https://react.dev/reference/react-dom/components/link)。
:::

## 排序与合并 {#ordering-and-merging}

Next.js 在生产构建期间自动对样式表进行分块（合并），以优化 CSS。CSS 的**顺序**取决于**代码中导入样式的顺序**。

例如，由于 `<BaseButton>` 的导入先于 `page.module.css`，`base-button.module.css` 会排在 `page.module.css` 之前：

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

为使 CSS 顺序可预测：

- 尽量将 CSS 导入集中在一个 JavaScript 或 TypeScript 入口文件中。
- 在应用根部导入全局样式和 Tailwind 样式表。
- 大多数样式需求**使用 Tailwind CSS**，它通过工具类覆盖常见设计模式。
- 当 Tailwind 工具类不够用时，使用 CSS Modules 编写组件专属样式。
- CSS Modules 采用一致的命名约定。例如，相比 `<name>.tsx`，使用 `<name>.module.css`。
- 将共享样式提取到共享组件中，避免重复导入。
- 关闭自动对 import 排序的校验或格式化规则，例如 ESLint 的 [`sort-imports`](https://eslint.org/docs/latest/rules/sort-imports)。
- 可以通过 `next.config.js` 中的 [`cssChunking`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cssChunking/) 选项控制 CSS 的分块方式。

## 开发环境与生产环境 {#development-vs-production}

- 在开发环境（`next dev`）中，借助 [Fast Refresh](/zh-doc-nextjs/docs/architecture/fast-refresh/)，CSS 更新即时应用。
- 在生产环境（`next build`）中，所有 CSS 文件会自动拼接为**多个经过压缩和代码分割的** `.css` 文件，确保路由加载的 CSS 尽可能少。
- 在生产环境禁用 JavaScript 后，CSS 仍然可以加载；但开发环境的 Fast Refresh 需要 JavaScript。
- 开发环境中的 CSS 顺序可能表现不同，因此务必检查构建产物（`next build`），验证最终 CSS 顺序。

导入的样式表会在服务端渲染的 HTML 的 `<head>` 中通过链接引入，因此浏览器在首次绘制前应用这些样式。有关 Next.js 如何避免无样式内容闪烁（FOUC），请参阅[避免水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/#stylesheets-and-fonts)。

## 后续步骤 {#next-steps}

进一步了解在应用中使用 CSS 的其他方式。

- [Tailwind CSS v3](/zh-doc-nextjs/docs/app/guides/tailwind-v3-css/)
- [Sass](/zh-doc-nextjs/docs/app/guides/sass/)
- [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)
