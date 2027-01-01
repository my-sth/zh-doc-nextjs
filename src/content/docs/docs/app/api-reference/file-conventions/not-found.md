---
title: "not-found.js"
slug: "docs/app/api-reference/file-conventions/not-found"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/not-found"
sourceHash: "e37ffae524d8dfc0eb26dedf001b27b7dcd27620e79dc50d57ffbb20b19601a4"
---

Next.js 提供两种约定来处理找不到页面的情况：

- **`not-found.js`**：在路由片段中调用 [`notFound`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/) 函数时使用。
- **`global-not-found.js`**：用于为整个应用中未匹配的路由定义全局 404 页面。在路由层面处理，不依赖布局或页面的渲染。

## `not-found.js` {#not-foundjs}

在某个路由片段内调用 [`notFound`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/) 函数抛出异常时，**not-found** 文件渲染界面。

开始流式传输之前，Next.js 返回 `404` 状态码。开始流式传输之后，状态码保持为 `200`，并在响应中渲染 not-found 界面。两种情况下 Next.js 都会注入 `<meta name="robots" content="noindex" />` 标签。详情参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

```tsx filename="app/not-found.tsx" switcher
import Link from 'next/link'

export default function NotFound() {
  return (
    <div>
      <h2>Not Found</h2>
      <p>Could not find requested resource</p>
      <Link href="/">Return Home</Link>
    </div>
  )
}
```

```jsx filename="app/not-found.js" switcher
import Link from 'next/link'

export default function NotFound() {
  return (
    <div>
      <h2>Not Found</h2>
      <p>Could not find requested resource</p>
      <Link href="/">Return Home</Link>
    </div>
  )
}
```

在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`not-found.js` 在 `loading.js` 与 `page.js` 之间渲染。它被同一路由片段中 `loading.js` 的 `<Suspense>` 边界和 `error.js` 的错误边界包裹。

> **了解一下：** 默认的 not-found 界面通过 `prefers-color-scheme` 遵循操作系统的颜色方案，不读取应用级主题（例如 `<html>` 上的 class 或 `data-theme` 属性）。由于它在根布局内渲染，要快速匹配显式主题，可在全局样式表中添加一组选择器优先级更高的规则，并将其限定在主题选择器内，例如 `html[data-theme='light'] body` 和 `html[data-theme='dark'] body`。若要完全控制标记结构，请提供自己的 `not-found.js`。

## `global-not-found.js`（实验性） {#global-not-foundjs-experimental}

`global-not-found.js` 文件允许为整个应用定义 404 页面。与在路由层面工作的 `not-found.js` 不同，当请求的 URL 完全不匹配任何路由时，会使用此文件。Next.js 会**跳过渲染**，直接返回该全局页面。

`global-not-found.js` 文件绕过应用的正常渲染，因此需要自行导入 404 页面所需的所有全局样式、字体或其他依赖。这也包括主题：由于 `global-not-found.js` 绕过布局，默认界面只能感知操作系统的颜色方案，所以请在此文件内部应用主题（class 或属性）。

> **了解一下：** 使用精简版的全局样式及更简单的字体族，可以提高此页面的性能。

如果无法通过组合 `layout.js` 和 `not-found.js` 构建 404 页面，`global-not-found.js` 就很有用。可能发生在以下两种情况下：

- 应用具有多个根布局（例如 `app/(admin)/layout.tsx` 和 `app/(shop)/layout.tsx`），因此不存在单个可用于组合全局 404 页面的布局。
- 根布局使用顶级动态路由段定义（例如 `app/[country]/layout.tsx`），使得组合一致的 404 页面更加困难。

要启用此功能，请在 `next.config.ts` 中添加 `globalNotFound` 标志：

```tsx filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
}

export default nextConfig
```

然后，在 `app` 目录的根部创建文件 `app/global-not-found.js`：

```tsx filename="app/global-not-found.tsx" switcher
// Import global styles and fonts
import './globals.css'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '404 - Page Not Found',
  description: 'The page you are looking for does not exist.',
}

export default function GlobalNotFound() {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <h1>404 - Page Not Found</h1>
        <p>This page does not exist.</p>
      </body>
    </html>
  )
}
```

```jsx filename="app/global-not-found.js" switcher
// Import global styles and fonts
import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: '404 - Page Not Found',
  description: 'The page you are looking for does not exist.',
}

export default function GlobalNotFound() {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <h1>404 - Page Not Found</h1>
        <p>This page does not exist.</p>
      </body>
    </html>
  )
}
```

与 `not-found.js` 不同，此文件必须返回完整的 HTML 文档，其中包含 `<html>` 和 `<body>` 标签。

## API 参考 {#reference}

### Props {#props}

`not-found.js` 或 `global-not-found.js` 组件不接受任何 props。

> **了解一下：**
>
> - 除了捕获预期的 `notFound()` 错误，根目录的 `app/not-found.js` 和 `app/global-not-found.js` 文件还会处理整个应用中任意未匹配的 URL。这意味着访问应用未处理的 URL 的用户会看到导出的界面。
> - Next.js 会随相应路由片段下的每个路由发送各自的 `not-found.js` 文件，而不只是随找不到的页面发送，并在对应页面加载该文件导入的客户端组件。对于根部的 `app/not-found.js`，这意味着应用的每个页面，因此在此文件中请优先使用服务器组件和 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/)，而不是交互式界面。

## 示例 {#examples}

### 数据获取 {#data-fetching}

默认情况下，`not-found` 是一个服务器组件。可以将其标记为 `async`，从而获取并显示数据：

```tsx filename="app/not-found.tsx" switcher
import Link from 'next/link'
import { headers } from 'next/headers'

export default async function NotFound() {
  const headersList = await headers()
  const domain = headersList.get('host')
  const data = await getSiteData(domain)
  return (
    <div>
      <h2>Not Found: {data.name}</h2>
      <p>Could not find requested resource</p>
      <p>
        View <Link href="/blog">all posts</Link>
      </p>
    </div>
  )
}
```

```jsx filename="app/not-found.jsx" switcher
import Link from 'next/link'
import { headers } from 'next/headers'

export default async function NotFound() {
  const headersList = await headers()
  const domain = headersList.get('host')
  const data = await getSiteData(domain)
  return (
    <div>
      <h2>Not Found: {data.name}</h2>
      <p>Could not find requested resource</p>
      <p>
        View <Link href="/blog">all posts</Link>
      </p>
    </div>
  )
}
```

如果需要使用 `usePathname` 等客户端组件 Hook，根据路径显示内容，则必须改为在客户端获取数据。

### 元数据 {#metadata}

根部的 `app/not-found.js` 和 `app/global-not-found.js` 都支持导出 `metadata` 对象或 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 函数，以自定义 404 页面的 `<title>`、`<meta>` 和其他 head 标签：

> **了解一下：** Next.js 会为返回 404 状态码的页面自动注入 `<meta name="robots" content="noindex" />`，包括 `global-not-found.js` 页面。

```tsx filename="app/global-not-found.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Not Found',
  description: 'The page you are looking for does not exist.',
}

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <div>
          <h1>Not Found</h1>
          <p>The page you are looking for does not exist.</p>
        </div>
      </body>
    </html>
  )
}
```

```jsx filename="app/global-not-found.js" switcher
export const metadata = {
  title: 'Not Found',
  description: 'The page you are looking for does not exist.',
}

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <div>
          <h1>Not Found</h1>
          <p>The page you are looking for does not exist.</p>
        </div>
      </body>
    </html>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.4.0` | 引入 `global-not-found.js`（实验性）。 |
| `v13.3.0` | 根部的 `app/not-found` 处理全局未匹配 URL。 |
| `v13.0.0` | 引入 `not-found`。 |
