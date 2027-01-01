---
title: "在 Next.js 应用中安装 Tailwind CSS v3"
slug: "docs/app/guides/tailwind-v3-css"
original: "https://nextjs.org/docs/app/guides/tailwind-v3-css"
sourceHash: "a3cd3b3d93771dfade34bf45bb0c73ccd4545684e4597b9e8059909e5a30c797"
---

本指南将介绍如何在 Next.js 应用中安装 [Tailwind CSS v3](https://v3.tailwindcss.com/)。

> **提示：** 关于最新版 Tailwind 4 的安装配置，请参阅 [Tailwind CSS 配置说明](/zh-doc-nextjs/docs/app/getting-started/css/#tailwind-css)。

## 安装 Tailwind v3 {#installing-tailwind-v3}

安装 Tailwind CSS 及其 peer dependencies，然后执行 `init` 命令生成 `tailwind.config.js` 和 `postcss.config.js` 两个文件：

```bash package="pnpm"
pnpm add -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p
```

```bash package="npm"
npm install -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p
```

```bash package="yarn"
yarn add -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p
```

```bash package="bun"
bun add -D tailwindcss@^3 postcss autoprefixer
bunx tailwindcss init -p
```

## 配置 Tailwind v3 {#configuring-tailwind-v3}

在 `tailwind.config.js` 文件中配置模板文件的路径：

```js filename="tailwind.config.js"
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

将 Tailwind 指令添加到全局 CSS 文件中：

```css filename="app/globals.css"
@tailwind base;
@tailwind components;
@tailwind utilities;
```

在根布局中导入该 CSS 文件：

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

## 使用类名 {#using-classes}

安装 Tailwind CSS 并添加全局样式后，就可以在应用中使用 Tailwind 的工具类了。

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return <h1 className="text-3xl font-bold underline">Hello, Next.js!</h1>
}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  return <h1 className="text-3xl font-bold underline">Hello, Next.js!</h1>
}
```

## 与 Turbopack 配合使用 {#usage-with-turbopack}

从 Next.js 13.1 起，[Turbopack](https://turbo.build/pack/docs/features/css#tailwind-css) 支持 Tailwind CSS 和 PostCSS。
