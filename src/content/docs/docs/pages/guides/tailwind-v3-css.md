---
title: "Tailwind CSS"
slug: "docs/pages/guides/tailwind-v3-css"
original: "https://nextjs.org/docs/pages/guides/tailwind-v3-css"
sourceHash: "c48ae04e6c58dcf3b05a2a8cdb4aed6b534c0a1dcdb21ea9a6e5c46ea301aae5"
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
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

将 Tailwind 指令添加到全局 CSS 文件中：

```css filename="styles/globals.css"
@tailwind base;
@tailwind components;
@tailwind utilities;
```

在 `pages/_app.js` 文件中导入该 CSS 文件：

```jsx filename="pages/_app.js"
import '@/styles/globals.css'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

## 使用类名 {#using-classes}

安装 Tailwind CSS 并添加全局样式后，就可以在应用中使用 Tailwind 的工具类了。

```tsx filename="pages/index.tsx" switcher
export default function Page() {
  return <h1 className="text-3xl font-bold underline">Hello, Next.js!</h1>
}
```

```jsx filename="pages/index.js" switcher
export default function Page() {
  return <h1 className="text-3xl font-bold underline">Hello, Next.js!</h1>
}
```

## 与 Turbopack 配合使用 {#usage-with-turbopack}

从 Next.js 13.1 起，[Turbopack](https://turbo.build/pack/docs/features/css#tailwind-css) 支持 Tailwind CSS 和 PostCSS。
