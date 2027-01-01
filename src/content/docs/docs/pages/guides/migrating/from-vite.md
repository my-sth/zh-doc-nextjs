---
title: "如何从 Vite 迁移到 Next.js"
slug: "docs/pages/guides/migrating/from-vite"
original: "https://nextjs.org/docs/pages/guides/migrating/from-vite"
sourceHash: "e85c49930838da877892a7278605f24bc07421a4f7eb5ca22782007c76e8c009"
---

本指南将帮助你把现有 Vite 应用迁移到 Next.js。

## 为什么要迁移？ {#why-switch}

你可能出于以下几个原因希望从 Vite 转向 Next.js：

### 首次页面加载速度慢 {#slow-initial-page-loading-time}

如果使用 [Vite 默认的 React 插件](https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react)构建应用，你的应用就是纯客户端应用。纯客户端应用也被称为单页应用（SPA），往往面临首次页面加载缓慢的问题。这主要由以下两个原因导致：

1. 浏览器需要等待 React 代码及整个应用打包产物下载并运行，之后你的代码才能发送请求加载数据。
2. 每当你添加新功能及额外依赖，应用代码都会进一步增长。

### 没有自动代码拆分 {#no-automatic-code-splitting}

此前提到的加载缓慢问题，可以通过代码拆分得到一定缓解。然而，手动进行代码拆分通常会让性能变得更差。手动拆分代码时，很容易无意中引入网络请求瀑布。Next.js 在其路由器中内置了自动代码拆分。

### 网络请求瀑布 {#network-waterfalls}

性能不佳的一个常见原因是应用通过依次发送客户端与服务端之间的请求来获取数据。SPA 中一种常见数据获取模式是先渲染占位内容，再在组件挂载后获取数据。但这意味着获取数据的子组件只能在父组件加载完自身的数据后才能开始获取数据。

虽然 Next.js 支持客户端数据获取，但也提供将数据获取转移到服务端的选项，从而可以消除客户端与服务端之间的请求瀑布。

### 快速且经过设计的加载状态 {#fast-and-intentional-loading-states}

凭借内置的 [React Suspense 流式传输](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#streaming)支持，可以更有意识地设计哪些 UI 部分首先加载、以及加载顺序，而不引入网络请求瀑布。

这使你能够构建加载更快的页面，并消除[布局偏移](https://vercel.com/blog/how-core-web-vitals-affect-seo)。

### 选择数据获取策略 {#choose-the-data-fetching-strategy}

Next.js 允许你根据需要，以页面和组件为单位选择数据获取策略。你可决定在构建时获取数据、在服务端接到请求时获取数据，或者在客户端获取数据。例如，可在构建时获取 CMS 中的数据并渲染博客文章，之后就能将其高效地缓存在 CDN 上。

### Proxy {#proxy}

[Next.js Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 允许你在请求完成前在服务端运行代码。特别适合在用户访问仅限认证用户访问的页面时，将其重定向到登录页，以防未认证内容短暂闪现。Proxy 也适合用于实验和[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)。

### 内置优化 {#built-in-optimizations}

[图片](/zh-doc-nextjs/docs/app/api-reference/components/image/)、[字体](/zh-doc-nextjs/docs/app/api-reference/components/font/)和[第三方脚本](/zh-doc-nextjs/docs/app/guides/scripts/)往往会对应用性能产生显著影响。Next.js 提供内置组件，自动帮你优化这些资源。

## 迁移步骤 {#migration-steps}

此次迁移的目标是尽快得到可正常运行的 Next.js 应用，以便之后逐步采用 Next.js 的功能。首先，我们将保留纯客户端应用（SPA）的形态，不迁移现有路由器。这样可以最大限度降低迁移期间遇到问题的可能性，并减少合并冲突。

### 第 1 步：安装 Next.js 依赖 {#step-1-install-the-nextjs-dependency}

首先需要将 `next` 安装为依赖：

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

在项目根目录创建 `next.config.mjs`。此文件用于保存 [Next.js 配置选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/)。

```js filename="next.config.mjs"
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA).
  distDir: './dist', // Changes the build output directory to `./dist/`.
}

export default nextConfig
```

> **提示**：Next.js 配置文件可以使用 `.js` 或 `.mjs`。

### 第 3 步：更新 TypeScript 配置 {#step-3-update-typescript-configuration}

如果使用 TypeScript，需要对 `tsconfig.json` 作出以下修改，以使其兼容 Next.js。如果不使用 TypeScript，可以跳过本步骤。

1. 移除指向 `tsconfig.node.json` 的[项目引用](https://www.typescriptlang.org/tsconfig#references)。
2. 将 `./dist/types/**/*.ts` 和 `./next-env.d.ts` 添加到 [`include` 数组](https://www.typescriptlang.org/tsconfig#include)中。
3. 将 `./node_modules` 添加到 [`exclude` 数组](https://www.typescriptlang.org/tsconfig#exclude)中。
4. 将 `{ "name": "next" }` 添加到 [`compilerOptions` 中的 `plugins` 数组](https://www.typescriptlang.org/tsconfig#plugins)：`"plugins": [{ "name": "next" }]`。
5. 将 [`esModuleInterop`](https://www.typescriptlang.org/tsconfig#esModuleInterop) 设为 `true`：`"esModuleInterop": true`。
6. 将 [`jsx`](https://www.typescriptlang.org/tsconfig#jsx) 设为 `react-jsx`：`"jsx": "react-jsx"`。
7. 将 [`allowJs`](https://www.typescriptlang.org/tsconfig#allowJs) 设为 `true`：`"allowJs": true`。
8. 将 [`forceConsistentCasingInFileNames`](https://www.typescriptlang.org/tsconfig#forceConsistentCasingInFileNames) 设为 `true`：`"forceConsistentCasingInFileNames": true`。
9. 将 [`incremental`](https://www.typescriptlang.org/tsconfig#incremental) 设为 `true`：`"incremental": true`。

下面是完成这些修改后可正常使用的 `tsconfig.json` 示例：

```json filename="tsconfig.json"
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "allowJs": true,
    "forceConsistentCasingInFileNames": true,
    "incremental": true,
    "plugins": [{ "name": "next" }]
  },
  "include": ["./src", "./dist/types/**/*.ts", "./next-env.d.ts"],
  "exclude": ["./node_modules"]
}
```

更多配置 TypeScript 的信息请参阅 [Next.js 文档](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#ide-plugin)。

### 第 4 步：创建根布局 {#step-4-create-the-root-layout}

Next.js [App Router](/zh-doc-nextjs/docs/app/) 应用必须包含[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)文件。它是一个包裹应用全部页面的 [React 服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。该文件定义于 `app` 目录顶层。

在 Vite 应用中，与根布局文件最接近的是 [`index.html` 文件](https://vitejs.dev/guide/#index-html-and-project-root)，它包含 `<html>`、`<head>` 和 `<body>` 标签。

本步骤将把 `index.html` 文件转换为根布局文件：

1. 在 `src` 文件夹内新建 `app` 目录。
2. 在该 `app` 目录内创建新文件 `layout.tsx`：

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

> **提示**：布局文件可以使用 `.js`、`.jsx` 或 `.tsx` 扩展名。

3. 将 `index.html` 文件的内容复制到此前创建的 `<RootLayout>` 组件中，并将 `body.div#root` 和 `body.script` 标签替换为 `<div id="root">{children}</div>`：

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
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>My App</title>
        <meta name="description" content="My App is a..." />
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
        <meta charSet="UTF-8" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>My App</title>
        <meta name="description" content="My App is a..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

4. Next.js 已默认包含 [meta charset](https://developer.mozilla.org/docs/Web/HTML/Element/meta#charset) 和 [meta viewport](https://developer.mozilla.org/docs/Web/HTML/Viewport_meta_tag) 标签，因此可以安全地将它们从 `<head>` 中移除：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <title>My App</title>
        <meta name="description" content="My App is a..." />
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
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <title>My App</title>
        <meta name="description" content="My App is a..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

5. 只要将 `favicon.ico`、`icon.png`、`robots.txt` 等[元数据文件](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/#file-based-metadata)放到 `app` 目录的顶层，它们会自动添加到应用的 `<head>` 标签内。将[所有受支持的文件](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/#file-based-metadata)移入 `app` 目录后，可以安全地删除它们对应的 `<link>` 标签：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <title>My App</title>
        <meta name="description" content="My App is a..." />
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
        <title>My App</title>
        <meta name="description" content="My App is a..." />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
```

6. 最后，Next.js 可使用 [Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/) 管理剩余的 `<head>` 标签。将剩余的元数据信息移到一个导出的 [`metadata` 对象](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#metadata-object)中：

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My App',
  description: 'My App is a...',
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
  title: 'My App',
  description: 'My App is a...',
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

经过上述修改，你已从在 `index.html` 中声明所有内容，转变为使用 Next.js 框架内置的基于约定的方式（[Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)）。这种方式让你更容易改善 SEO 与页面在 Web 上分享时的表现。

### 第 5 步：创建入口页面 {#step-5-create-the-entrypoint-page}

在 Next.js 中，通过创建 `page.tsx` 文件声明应用的入口。在 Vite 中，与这个文件最接近的是 `main.tsx` 文件。本步骤将配置应用的入口。

1. **在 `app` 目录中创建 `[[...slug]]` 目录。**

由于本指南的初始目标是将 Next.js 配置为 SPA（单页应用），因此需要让页面入口捕获应用的所有可能路由。为此，在 `app` 目录中创建一个新的 `[[...slug]]` 目录。

这个目录就是所谓的[可选全匹配路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#optional-catch-all-segments)。Next.js 使用基于文件系统的路由器，通过文件夹定义路由。这个特殊目录可以确保应用的全部路由都指向目录中包含的 `page.tsx` 文件。

2. **在 `app/[[...slug]]` 目录中创建新的 `page.tsx` 文件，内容如下：**

```tsx filename="app/[[...slug]]/page.tsx" switcher
import '../../index.css'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return '...' // We'll update this
}
```

```jsx filename="app/[[...slug]]/page.js" switcher
import '../../index.css'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return '...' // We'll update this
}
```

> **提示**：页面文件可以使用 `.js`、`.jsx` 或 `.tsx` 扩展名。

该文件是一个[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。运行 `next build` 时，此文件会被预渲染成静态资源，*不*需要任何动态代码。

此文件导入全局 CSS，并告知 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 只生成一个路由，也就是 `/` 处的首页路由。

接下来，将 Vite 应用中其余仅在客户端运行的内容迁移过来。

```tsx filename="app/[[...slug]]/client.tsx" switcher
'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const App = dynamic(() => import('../../App'), { ssr: false })

export function ClientOnly() {
  return <App />
}
```

```jsx filename="app/[[...slug]]/client.js" switcher
'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const App = dynamic(() => import('../../App'), { ssr: false })

export function ClientOnly() {
  return <App />
}
```

该文件是一个[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，由 `'use client'` 指令定义。客户端组件在被发送到客户端之前，仍会在服务端[预渲染成 HTML](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#how-do-server-and-client-components-work-in-nextjs)。

由于我们希望从纯客户端应用开始，因此可以配置 Next.js，从 `App` 组件向下禁用预渲染。

```tsx
const App = dynamic(() => import('../../App'), { ssr: false })
```

现在，修改入口页面以使用新的组件：

```tsx filename="app/[[...slug]]/page.tsx" switcher
import '../../index.css'
import { ClientOnly } from './client'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return <ClientOnly />
}
```

```jsx filename="app/[[...slug]]/page.js" switcher
import '../../index.css'
import { ClientOnly } from './client'

export function generateStaticParams() {
  return [{ slug: [''] }]
}

export default function Page() {
  return <ClientOnly />
}
```

### 第 6 步：更新静态图片导入 {#step-6-update-static-image-imports}

Next.js 对静态图片导入的处理与 Vite 略有不同。在 Vite 中，导入图片文件会以字符串形式返回其公开 URL：

```tsx filename="App.tsx"
import image from './img.png' // `image` will be '/assets/img.2d8efhg.png' in production

export default function App() {
  return <img src={image} />
}
```

在 Next.js 中，静态图片导入返回一个对象。可以直接将该对象用于 Next.js [`<Image>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/image/)，也可以在现有 `<img>` 标签中使用该对象的 `src` 属性。

`<Image>` 组件具有[自动图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)的额外优势。`<Image>` 组件依据图片尺寸自动设置生成的 `<img>` 的 `width` 和 `height` 属性。这可以防止图片加载时出现布局偏移。但如果应用中的图片仅通过样式设置了一项尺寸，而未将另一项设为 `auto`，这就可能引发问题。如果没有将其设为 `auto`，该尺寸将默认为 `<img>` 上尺寸属性的值，导致图片看起来可能变形。

保留 `<img>` 标签会减少应用的修改量，并避免上述问题。之后可选择迁移到 `<Image>` 组件，通过[配置 loader](/zh-doc-nextjs/docs/app/api-reference/components/image/#loader) 或迁移到具备自动图片优化功能的默认 Next.js 服务端，获得图片优化的优势。

1. **将从 `/public` 导入图片的绝对路径转换为相对导入：**

```tsx
// Before
import logo from '/logo.png'

// After
import logo from '../public/logo.png'
```

2. **将图片的 `src` 属性传给 `<img>` 标签，而非传入整个图片对象：**

```tsx
// Before
<img src={logo} />

// After
<img src={logo.src} />
```

或者，可以根据文件名引用图片资源的公开 URL。例如，`public/logo.png` 会在应用的 `/logo.png` 处提供图片，这就是 `src` 的值。

> **警告**：如果使用 TypeScript，访问 `src` 属性时可能遇到类型错误。现在可以安全地忽略这些错误，本指南结束时将修复它们。

### 第 7 步：迁移环境变量 {#step-7-migrate-the-environment-variables}

Next.js 支持与 Vite 类似的 `.env` [环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。主要区别是将环境变量暴露给客户端所使用的前缀。

- 将所有带 `VITE_` 前缀的环境变量改为 `NEXT_PUBLIC_`。

Turbopack 无需任何修改即可支持 Vite 内置的 `import.meta.env.MODE`、`DEV`、`PROD`、`BASE_URL` 和 `SSR` 属性。`BASE_URL` 反映了 Next.js 的 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/) 配置，并带有末尾斜杠，与 Vite 的格式一致。

Turbopack（Next.js 默认打包工具）无需任何修改即可支持 **`import.meta.glob`**。

Turbopack 没有内置处理 Vite 的 `?raw` 和 `?url` 查询的机制。因此，`as` 选项（在 Vite 5 中已弃用）与其替代项 `query` 需要在 `next.config.ts` 中添加匹配规则：

```js
// Before (Vite)
const modules = import.meta.glob('./dir/*.txt', { as: 'raw' })

// After (Next.js / Turbopack)
const modules = import.meta.glob('./dir/*.txt', { query: '?raw' })
```

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Any file imported with `?raw` is loaded as a string
      '*': { condition: { query: '?raw' }, type: 'text' },
    },
  },
}

export default nextConfig
```

完整 API 请参阅 [import.meta.glob 文档](/zh-doc-nextjs/docs/app/api-reference/turbopack/#importmetaglob)。

如果 Vite 应用配置了自定义基础 URL，请在 `next.config.mjs` 文件中设置等效的 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)：

```js filename="next.config.mjs"
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA).
  distDir: './dist', // Changes the build output directory to `./dist/`.
  basePath: '/some-base-path',
}

export default nextConfig
```

### 第 8 步：更新 `package.json` 中的脚本 {#step-8-update-scripts-in-packagejson}

现在应该可以运行应用，测试是否已成功迁移到 Next.js。但在此之前，需要用 Next.js 相关命令更新 `package.json` 中的 `scripts`，并将 `.next` 与 `next-env.d.ts` 添加到 `.gitignore`：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

```txt filename=".gitignore"
# ...
.next
next-env.d.ts
dist
```

现在运行 `npm run dev`，再打开 `http://localhost:3000`。你应该能看到应用已经在 Next.js 上运行。

> **示例**：参阅[此 pull request](https://github.com/inngest/vite-to-nextjs/pull/1)，查看将 Vite 应用迁移到 Next.js 的可运行示例。

### 第 9 步：清理 {#step-9-clean-up}

现在可以清理代码库中的 Vite 相关产物：

- 删除 `main.tsx`
- 删除 `index.html`
- 删除 `vite-env.d.ts`
- 删除 `tsconfig.node.json`
- 删除 `vite.config.ts`
- 卸载 Vite 依赖

## 后续步骤 {#next-steps}

如果一切按计划进行，你现在已有一个正常运行的 Next.js 单页应用。不过，目前还没有利用 Next.js 的大部分优势，现在可以逐步进行修改，以充分获得这些优势。接下来你可能希望：

- 从 React Router 迁移至 [Next.js App Router](/zh-doc-nextjs/docs/app/)，以获得：
  - 自动代码拆分
  - [流式服务端渲染](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
  - [React 服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)
- [使用 `<Image>` 组件优化图片](/zh-doc-nextjs/docs/app/api-reference/components/image/)。
- [使用 `next/font` 优化字体](/zh-doc-nextjs/docs/app/api-reference/components/font/)。
- [使用 `<Script>` 组件优化第三方脚本](/zh-doc-nextjs/docs/app/guides/scripts/)。
- [更新 ESLint 配置以支持 Next.js 规则](/zh-doc-nextjs/docs/app/api-reference/config/eslint/)。
