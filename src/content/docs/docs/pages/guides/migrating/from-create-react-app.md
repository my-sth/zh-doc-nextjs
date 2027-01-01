---
title: "如何从 Create React App 迁移到 Next.js"
slug: "docs/pages/guides/migrating/from-create-react-app"
original: "https://nextjs.org/docs/pages/guides/migrating/from-create-react-app"
sourceHash: "67466553d9d0541dc489905eb91e5d383637c27c5bd4b26dff19949b3ef103f5"
---

本指南将帮助你把现有的 Create React App（CRA）站点迁移到 Next.js。

## 为什么要迁移？ {#why-switch}

你可能出于以下几个原因希望从 Create React App 转向 Next.js：

### 首次页面加载速度慢 {#slow-initial-page-loading-time}

Create React App 使用纯客户端渲染。纯客户端应用也被称为[单页应用（SPA）](/zh-doc-nextjs/docs/app/guides/single-page-applications/)，往往面临首次页面加载缓慢的问题。这主要由以下两个原因导致：

1. 浏览器需要等待 React 代码和整个应用的打包产物下载并运行，之后你的代码才能发送请求加载数据。
2. 每当你添加新功能和依赖，应用代码都会进一步增长。

### 没有自动代码拆分 {#no-automatic-code-splitting}

此前提到的加载缓慢问题，可以通过代码拆分得到一定缓解。然而，手动进行代码拆分时，你可能在无意中引入网络请求瀑布。Next.js 在其路由器与构建流程中内置了自动代码拆分和 tree-shaking。

### 网络请求瀑布 {#network-waterfalls}

性能不佳的一个常见原因是应用通过依次发送客户端与服务端之间的请求来获取数据。[SPA](/zh-doc-nextjs/docs/app/guides/single-page-applications/) 中一种数据获取模式是先渲染占位内容，然后在组件挂载后获取数据。遗憾的是，子组件只能在父组件加载完自身的数据后才开始获取自己的数据，最终形成“瀑布式”的请求。

虽然 Next.js 支持客户端数据获取，但它也允许将数据获取移至服务端，这往往能彻底消除客户端与服务端之间的请求瀑布。

### 快速且经过设计的加载状态 {#fast-and-intentional-loading-states}

凭借内置的 [React Suspense 流式传输](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#streaming)支持，可以定义 UI 的哪些部分先加载、按什么顺序加载，而不产生网络请求瀑布。

这使你能够构建加载更快的页面，并消除[布局偏移](https://vercel.com/blog/how-core-web-vitals-affect-seo)。

### 选择数据获取策略 {#choose-the-data-fetching-strategy}

Next.js 允许你根据需要，以页面或组件为单位选择数据获取策略。例如，可在构建时从 CMS 获取数据并渲染博客文章（SSG）以加快加载速度，也可在必要时在请求时获取数据（SSR）。

### Proxy {#proxy}

[Next.js Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 允许在请求完成前在服务端运行代码。例如，针对仅允许认证用户访问的页面，可以在 Proxy 中将用户重定向到登录页，以避免未经认证的内容短暂闪现。还可以将其用于 A/B 测试、实验以及[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)等功能。

### 内置优化 {#built-in-optimizations}

[图片](/zh-doc-nextjs/docs/app/api-reference/components/image/)、[字体](/zh-doc-nextjs/docs/app/api-reference/components/font/)和[第三方脚本](/zh-doc-nextjs/docs/app/guides/scripts/)往往对应用性能有很大影响。Next.js 提供专门的组件与 API，自动帮你优化这些资源。

## 迁移步骤 {#migration-steps}

我们的目标是尽快得到一个可正常运行的 Next.js 应用，以便之后逐步采用 Next.js 功能。首先，我们将应用视为纯客户端应用（[SPA](/zh-doc-nextjs/docs/app/guides/single-page-applications/)），而不立即替换现有路由器。这能降低复杂度并减少合并冲突。

> **注意**：如果你使用 CRA 的高级配置，例如 `package.json` 中的自定义 `homepage` 字段、自定义 Service Worker 或特定的 Babel/webpack 调整，请参阅本指南末尾的**其他注意事项**章节，了解如何在 Next.js 中复现或调整这些功能。

### 第 1 步：安装 Next.js 依赖 {#step-1-install-the-nextjs-dependency}

在现有项目中安装 Next.js：

```bash package="pnpm"
pnpm add next@latest
```

```bash package="npm"
npm install next@latest
```

```bash package="yarn"
yarn add next@latest
```

```bash package="bun"
bun add next@latest
```

### 第 2 步：创建 Next.js 配置文件 {#step-2-create-the-nextjs-configuration-file}

在项目根目录创建 `next.config.ts`（与 `package.json` 同级）。此文件用于保存 [Next.js 配置选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/)。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA)
  distDir: 'build', // Changes the build output directory to `build`
}

export default nextConfig
```

> **注意**：使用 `output: 'export'` 意味着进行静态导出。你将**无法**使用 SSR 或 API 等服务端功能。可以移除此行，以使用 Next.js 的服务端功能。

### 第 3 步：创建根布局 {#step-3-create-the-root-layout}

Next.js [App Router](/zh-doc-nextjs/docs/app/) 应用必须包含[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)文件。它是一个包裹全部页面的 [React 服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。

在 CRA 应用中，与根布局文件最接近的是 `public/index.html`，它包含 `<html>`、`<head>` 和 `<body>` 标签。

1. 在 `src` 文件夹内创建新的 `app` 目录（如果希望 `app` 位于根目录，也可以直接在项目根目录创建）。
2. 在 `app` 目录内创建 `layout.tsx`（或 `layout.js`）文件：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return '...'
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return '...'
}
```

现在，将旧 `index.html` 的内容复制到此 `<RootLayout>` 组件中。将 `body div#root`（以及 `body noscript`）替换为 `<div id="root">{children}</div>`。

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

> **提示**：默认情况下，Next.js 会忽略 CRA 的 `public/manifest.json`、额外的图标资源以及[测试配置](/zh-doc-nextjs/docs/app/guides/testing/)。如果需要这些功能，Next.js 可通过其 [Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/) 与[测试](/zh-doc-nextjs/docs/app/guides/testing/)配置提供支持。

### 第 4 步：元数据 {#step-4-metadata}

Next.js 自动包含 `<meta charset="UTF-8" />` 与 `<meta name="viewport" content="width=device-width, initial-scale=1" />` 标签，因此可以将它们从 `<head>` 中移除：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

只要将 `favicon.ico`、`icon.png`、`robots.txt` 等[元数据文件](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/#file-based-metadata)放在 `app` 目录的顶层，它们就会被自动添加到应用的 `<head>` 标签中。将[所有受支持的文件](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/#file-based-metadata)移入 `app` 目录后，可以安全地删除它们对应的 `<link>` 标签：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>React App</title>
        <meta name="description" content="Web site created..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

最后，Next.js 可以通过 [Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/) 管理剩余的 `<head>` 标签。将剩余的元数据信息移入一个导出的 [`metadata` 对象](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#metadata-object)：

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'React App',
  description: 'Web site created with Next.js.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  title: 'React App',
  description: 'Web site created with Next.js.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

经过上述调整，你已从在 `index.html` 中声明所有内容，转变为使用 Next.js 框架内置的基于约定的方式（[Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)）。这种方式让你更容易改善 SEO 和页面在 Web 上分享时的表现。

### 第 5 步：样式 {#step-5-styles}

与 CRA 一样，Next.js 开箱即用地支持 [CSS Modules](/zh-doc-nextjs/docs/app/getting-started/css/#css-modules)，也支持[全局 CSS 导入](/zh-doc-nextjs/docs/app/getting-started/css/#global-css)。

如果有全局 CSS 文件，请将其导入 `app/layout.tsx`：

```tsx filename="app/layout.tsx" switcher
import '../index.css'

export const metadata = {
  title: 'React App',
  description: 'Web site created with Next.js.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

如果使用 Tailwind CSS，请参阅[安装文档](/zh-doc-nextjs/docs/app/getting-started/css/#tailwind-css)。

### 第 6 步：创建入口页面 {#step-6-create-the-entrypoint-page}

Create React App 使用 `src/index.tsx`（或 `index.js`）作为入口。在 Next.js（App Router）中，`app` 目录内每个文件夹对应一个路由，每个文件夹应包含一个 `page.tsx`。

由于目前希望保留 SPA，并拦截**所有**路由，因此使用[可选的全匹配路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#optional-catch-all-segments)。

1. **在 `app` 内创建 `[[...slug]]` 目录。**

```bash
app
 ┣ [[...slug]]
 ┃ ┗ page.tsx
 ┣ layout.tsx
```

2. **在 `page.tsx` 中添加以下内容：**

```tsx filename="app/[[...slug]]/page.tsx" switcher
export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return '...' // We'll update this
}
```

```jsx filename="app/[[...slug]]/page.js" switcher
export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return '...' // We'll update this
}
```

这告诉 Next.js 针对空 slug（`/`）生成单个路由，实际上将**全部**路由映射到同一个页面。该页面是[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，会被预渲染为静态 HTML。

### 第 7 步：添加纯客户端入口 {#step-7-add-a-client-only-entrypoint}

接下来，我们把 CRA 的根 App 组件嵌入[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，使所有逻辑仍在客户端运行。如果你是第一次使用 Next.js，需要知道客户端组件（默认情况下）仍会在服务端预渲染。可以理解为它们额外拥有在客户端运行 JavaScript 的能力。

在 `app/[[...slug]]/` 中创建 `client.tsx`（或 `client.js`）：

```tsx filename="app/[[...slug]]/client.tsx" switcher
'use client'

import dynamic from 'next/dynamic'

const App = dynamic(() => import('../../App'), { ssr: false })

export function ClientOnly() {
  return <App />
}
```

```jsx filename="app/[[...slug]]/client.js" switcher
'use client'

import dynamic from 'next/dynamic'

const App = dynamic(() => import('../../App'), { ssr: false })

export function ClientOnly() {
  return <App />
}
```

- `'use client'` 指令使该文件成为**客户端组件**。
- 带有 `ssr: false` 的 `dynamic` 导入禁用了 `<App />` 组件的服务端渲染，使其真正成为纯客户端应用（SPA）。

现在修改 `page.tsx`（或 `page.js`），使用新组件：

```tsx filename="app/[[...slug]]/page.tsx" switcher
import { ClientOnly } from './client'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return <ClientOnly />
}
```

```jsx filename="app/[[...slug]]/page.js" switcher
import { ClientOnly } from './client'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return <ClientOnly />
}
```

### 第 8 步：更新静态图片导入 {#step-8-update-static-image-imports}

在 CRA 中，导入图片文件会以字符串形式返回其公开 URL：

```tsx
import image from './img.png'

export default function App() {
  return <img src={image} />
}
```

在 Next.js 中，静态图片导入返回一个对象。可以直接将该对象用于 Next.js [`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)，也可在现有 `<img>` 标签中使用该对象的 `src` 属性。

`<Image>` 组件具有[自动图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)的额外优势。`<Image>` 组件依据图片尺寸自动设置最终生成的 `<img>` 的 `width` 和 `height` 属性。这可以防止图片加载时出现布局偏移。但如果应用中的图片仅通过样式设置了一项尺寸，而未将另一项设为 `auto`，这就可能引发问题。如果未将其设为 `auto`，该尺寸将默认采用 `<img>` 上尺寸属性的值，可能导致图片看起来变形。

保留 `<img>` 标签能够减少应用的改动量，并避免上述问题。之后可以选择迁移到 `<Image>` 组件，通过[配置 loader](/zh-doc-nextjs/docs/app/api-reference/components/image/#loader) 或转向具备自动图片优化功能的默认 Next.js 服务端来获得优化图片的优势。

**将从 `/public` 导入图片的绝对导入路径转换为相对导入路径：**

```tsx
// Before
import logo from '/logo.png'

// After
import logo from '../public/logo.png'
```

**将图片的 `src` 属性传给 `<img>` 标签，而非传入整个图片对象：**

```tsx
// Before
<img src={logo} />

// After
<img src={logo.src} />
```

或者，可根据文件名引用图片资源的公开 URL。例如，`public/logo.png` 会在应用的 `/logo.png` 处提供该图片，这就是 `src` 的值。

> **警告**：如果使用 TypeScript，访问 `src` 属性时可能遇到类型错误。要修复这些错误，需要将 `next-env.d.ts` 添加到 `tsconfig.json` 文件的 [`include` 数组](https://www.typescriptlang.org/tsconfig#include)中。Next.js 会在第 9 步运行应用时自动生成该文件。

### 第 9 步：迁移环境变量 {#step-9-migrate-environment-variables}

Next.js 与 CRA 类似，支持[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)，但**要求**任何要暴露给浏览器的变量都拥有 `NEXT_PUBLIC_` 前缀。

主要区别在于用于将环境变量暴露给客户端的前缀。将所有带有 `REACT_APP_` 前缀的环境变量改为 `NEXT_PUBLIC_`。

### 第 10 步：更新 `package.json` 中的脚本 {#step-10-update-scripts-in-packagejson}

更新 `package.json` 的脚本以使用 Next.js 命令。同时将 `.next` 和 `next-env.d.ts` 添加到 `.gitignore`：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "npx serve@latest ./build"
  }
}
```

```txt filename=".gitignore"
# ...
.next
next-env.d.ts
```

现在可以运行：

```bash package="pnpm"
pnpm dev
```

```bash package="npm"
npm run dev
```

```bash package="yarn"
yarn dev
```

```bash package="bun"
bun dev
```

打开 `http://localhost:3000`。你应该能看到应用已经在 Next.js 上运行（SPA 模式）。

### 第 11 步：清理 {#step-11-clean-up}

现在可以移除 Create React App 专属的产物：

- `public/index.html`
- `src/index.tsx`
- `src/react-app-env.d.ts`
- `reportWebVitals` 配置
- `react-scripts` 依赖（从 `package.json` 卸载）

## 其他注意事项 {#additional-considerations}

### 在 CRA 中使用自定义 `homepage` {#using-a-custom-homepage-in-cra}

如果在 CRA 的 `package.json` 中使用了 `homepage` 字段，将应用部署在特定的子路径下，可通过 `next.config.ts` 中的 [`basePath` 配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)在 Next.js 中实现相同行为：

```ts filename="next.config.ts"
import { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: '/my-subpath',
  // ...
}

export default nextConfig
```

### 处理自定义 `Service Worker` {#handling-a-custom-service-worker}

如果使用了 CRA 的 Service Worker（例如 `create-react-app` 中的 `serviceWorker.js`），可以使用以下语法注册这个 Service Worker：

```ts
await navigator.serviceWorker.register(new URL('../serviceWorker.js', import.meta.url), ...)
```

进一步了解如何使用 Next.js 创建[渐进式 Web 应用（PWA）](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)。

### 代理 API 请求 {#proxying-api-requests}

如果 CRA 应用使用 `package.json` 中的 `proxy` 字段将请求转发给后端服务，可通过 `next.config.ts` 中的 [Next.js rewrites](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/) 实现相同行为：

```ts filename="next.config.ts"
import { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://your-backend.com/:path*',
      },
    ]
  },
}
```

### 自定义 Webpack {#custom-webpack}

如果 CRA 中存在自定义 webpack 或 Babel 配置，可以在 `next.config.ts` 中扩展 Next.js 的配置：

```ts filename="next.config.ts"
import { NextConfig } from 'next'

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Modify the webpack config here
    return config
  },
}

export default nextConfig
```

> **注意**：这需要使用 Webpack，即在 `dev` 脚本中添加 `--webpack`。

### TypeScript 配置 {#typescript-setup}

如果有 `tsconfig.json`，Next.js 会自动配置 TypeScript。确保 `next-env.d.ts` 已列入 `tsconfig.json` 的 `include` 数组：

```json
{
  "include": ["next-env.d.ts", "app/**/*", "src/**/*"]
}
```

## 打包工具兼容性 {#bundler-compatibility}

Create React App 使用 webpack 打包。现在 Next.js 默认使用 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)，以加快本地开发：

```bash
next dev  # Uses Turbopack by default
```

要改用 Webpack（与 CRA 类似）：

```bash
next dev --webpack
```

如果需要从 CRA 迁移高级 webpack 设置，仍可提供[自定义 webpack 配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/webpack/)。

## 后续步骤 {#next-steps}

如果一切顺利，现在你已有一个正常运行的 Next.js 单页应用。你还没有利用服务端渲染、基于文件的路由等 Next.js 功能，不过现在可以逐步采用它们：

- **从 React Router 迁移**至 [Next.js App Router](/zh-doc-nextjs/docs/app/)，以获得：
  - 自动代码拆分
  - [流式服务端渲染](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
  - [React 服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)
- 使用 [`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)**优化图片**。
- 使用 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/)**优化字体**。
- 使用 [`<Script>` 组件](/zh-doc-nextjs/docs/app/guides/scripts/)**优化第三方脚本**。
- 使用 Next.js 的[推荐规则](/zh-doc-nextjs/docs/app/api-reference/config/eslint/#setup-eslint)**启用 ESLint**。

> **注意**：静态导出（`output: 'export'`）[目前不支持](https://github.com/vercel/next.js/issues/54393) `useParams` Hook 或其他服务端功能。要使用全部 Next.js 功能，请从 `next.config.ts` 中移除 `output: 'export'`。
