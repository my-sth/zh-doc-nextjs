---
title: "如何从 Pages Router 迁移到 App Router"
slug: "docs/pages/guides/migrating/app-router-migration"
original: "https://nextjs.org/docs/pages/guides/migrating/app-router-migration"
sourceHash: "2590c7268a68052e9c36b5c14f964f1a3e1495b958de8ea5a4e50cbfbb8f60fc"
---

本指南将帮助你：

- [将 Next.js 应用从版本 12 升级到版本 13](#nextjs-version)
- [升级在 `pages` 和 `app` 目录中均可使用的功能](#upgrading-new-features)
- [将现有应用从 `pages` 逐步迁移到 `app`](#migrating-from-pages-to-app)

## 升级 {#upgrading}

### Node.js 版本 {#nodejs-version}

现在要求的最低 Node.js 版本是 **v18.17**。更多信息请参见 [Node.js 文档](https://nodejs.org/docs/latest-v18.x/api/)。

### Next.js 版本 {#nextjs-version}

要升级到 Next.js 13，请使用你偏好的包管理器执行以下命令：

```bash package="pnpm"
pnpm add next@latest react@latest react-dom@latest
```

```bash package="npm"
npm install next@latest react@latest react-dom@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest
```

### ESLint 版本 {#eslint-version}

如果你使用 ESLint，需要升级 ESLint 的版本：

```bash package="pnpm"
pnpm add -D eslint-config-next@latest
```

```bash package="npm"
npm install -D eslint-config-next@latest
```

```bash package="yarn"
yarn add -D eslint-config-next@latest
```

```bash package="bun"
bun add -D eslint-config-next@latest
```

> **提示**：你可能需要在 VS Code 中重启 ESLint 服务才能使 ESLint 的变更生效。打开命令面板（Mac 上为 `cmd+shift+p`，Windows 上为 `ctrl+shift+p`），搜索 `ESLint: Restart ESLint Server`。

## 后续步骤 {#next-steps}

升级之后，请参阅以下章节了解接下来的步骤：

- [升级新功能](#upgrading-new-features)：帮助你升级改进后的 Image、Link 组件等新功能。
- [从 `pages` 目录迁移到 `app` 目录](#migrating-from-pages-to-app)：逐步将应用从 `pages` 迁移到 `app` 的分步指南。

## 升级新功能 {#upgrading-new-features}

Next.js 13 引入了全新的 [App Router](/zh-doc-nextjs/docs/app/)，带来了新功能和约定。这个新路由器适用于 `app` 目录，并且可以与 `pages` 目录共存。

升级到 Next.js 13 **并不要求**使用 App Router。你可以继续使用 `pages`，同时使用在两个目录下都适用的新功能，比如更新后的 [Image 组件](#image-component)、[Link 组件](#link-component)、[Script 组件](#script-component)和[字体优化](#font-optimization)。

### `<Image/>` 组件 {#image-component}

Next.js 12 通过一个临时导入路径 `next/future/image` 对 Image 组件进行了改进，包括减少客户端 JavaScript、让图片更容易扩展和设置样式、改善无障碍访问，以及利用浏览器原生懒加载。

在版本 13 中，这些新行为成为 `next/image` 的默认行为。

以下两个 codemod 可以帮助你迁移到新 Image 组件：

- [**`next-image-to-legacy-image` codemod**](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#next-image-to-legacy-image)：安全地将 `next/image` 导入自动重命名为 `next/legacy/image`。现有组件的行为不变。
- [**`next-image-experimental` codemod**](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#next-image-experimental)：会冒险添加内联样式并移除无用的 props。这会改变现有组件的行为，使其匹配新的默认行为。使用此 codemod 前，需要先运行 `next-image-to-legacy-image` codemod。

### `<Link>` 组件 {#link-component}

[`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)不再要求手动添加子 `<a>` 标签。此行为在 [12.2 版本](https://nextjs.org/blog/next-12-2)中作为实验性选项加入，现在已成为默认行为。在 Next.js 13 中，`<Link>` 始终渲染 `<a>`，并允许你将 props 转发给底层标签。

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

要把链接升级到 Next.js 13，可以使用 [`new-link` codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#new-link)。

### `<Script>` 组件 {#script-component}

[`next/script`](/zh-doc-nextjs/docs/app/api-reference/components/script/) 的行为已更新，同时支持 `pages` 和 `app`，但为了顺利迁移，需要进行一些调整：

- 将此前包含在 `_document.js` 中的任何 `beforeInteractive` 脚本移至[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，例如 `app/layout.tsx` 或 `app/[locale]/layout.tsx`。
- 实验性的 `worker` 策略尚不能在 `app` 中使用。使用此策略的脚本需要移除，或者改为使用不同的策略（如 `lazyOnload`）。
- `onLoad`、`onReady` 和 `onError` 处理函数在服务端组件中无法运行，因此务必将其移至[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，或将其全部移除。

### 字体优化 {#font-optimization}

此前，Next.js 通过[内联字体 CSS](/zh-doc-nextjs/docs/app/api-reference/components/font/) 帮助你优化字体。版本 13 引入了新的 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/) 模块，使你在保证出色性能和隐私的同时，可以自定义字体加载体验。`pages` 和 `app` 目录均支持 `next/font`。

虽然[内联 CSS](/zh-doc-nextjs/docs/app/api-reference/components/font/) 在 `pages` 中仍然可用，但在 `app` 中不可用。你应改用 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/)。

请查看[字体优化](/zh-doc-nextjs/docs/app/api-reference/components/font/)页面，了解如何使用 `next/font`。

## 从 `pages` 迁移到 `app` {#migrating-from-pages-to-app}

> **🎥 视频**：了解如何逐步采用 App Router → [YouTube（16 分钟）](https://www.youtube.com/watch?v=YQMSietiFm0)。

迁移到 App Router 可能是你首次使用 Next.js 所依赖的 React 功能，例如服务端组件、Suspense 等。再加上 Next.js 新引入的[特殊文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/)和[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)，迁移意味着需要学习新的概念、心智模型以及行为变化。

我们建议通过将迁移拆分成更小的步骤来降低这些更新叠加产生的复杂度。`app` 目录特意设计为可以与 `pages` 目录同时运行，以便逐页迁移。

- `app` 目录支持嵌套路由*及*布局。[了解更多](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)。
- 使用嵌套文件夹定义路由，并通过特殊文件 `page.js` 使路由段可公开访问。[了解更多](#step-4-migrating-pages)。
- 使用[特殊文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/)为每个路由段创建 UI。最常见的特殊文件是 `page.js` 和 `layout.js`。
  - 使用 `page.js` 定义某个路由独有的 UI。
  - 使用 `layout.js` 定义多个路由共享的 UI。
  - 特殊文件可使用 `.js`、`.jsx` 或 `.tsx` 扩展名。
- 可以把组件、样式、测试等其他文件放在 `app` 目录内，就近组织。[了解更多](/zh-doc-nextjs/docs/app/)。
- 在 `app` 中，`getServerSideProps` 和 `getStaticProps` 等数据获取函数已被[新 API](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)取代。`getStaticPaths` 已被 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 取代。
- `pages/_app.js` 和 `pages/_document.js` 已由单个 `app/layout.js` 根布局取代。[了解更多](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)。
- `pages/_error.js` 已被粒度更细的特殊文件 `error.js` 取代。[了解更多](/zh-doc-nextjs/docs/app/getting-started/error-handling/)。
- `pages/404.js` 已被 [`not-found.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/) 取代。
- `pages/api/*` API Routes 已被特殊文件 [`route.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)（Route Handler，路由处理函数）取代。

### 第 1 步：创建 `app` 目录 {#step-1-creating-the-app-directory}

升级到最新 Next.js 版本（需要 13.4 或更高版本）：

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

然后，在项目根目录（或 `src/` 目录）中创建新的 `app` 目录。

### 第 2 步：创建根布局 {#step-2-creating-a-root-layout}

在 `app` 目录中创建新的 `app/layout.tsx` 文件。这是一个[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，将应用于 `app` 中的全部路由。

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  // Layouts must accept a children prop.
  // This will be populated with nested layouts or pages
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
export default function RootLayout({
  // Layouts must accept a children prop.
  // This will be populated with nested layouts or pages
  children,
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

- `app` 目录**必须**包含根布局。
- 根布局必须定义 `<html>` 和 `<body>` 标签，因为 Next.js 不会自动创建它们。
- 根布局取代了 `pages/_app.tsx` 和 `pages/_document.tsx` 文件。
- 布局文件可以使用 `.js`、`.jsx` 或 `.tsx` 扩展名。

要管理 `<head>` HTML 元素，可以使用[内置 SEO 支持](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)：

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Home',
  description: 'Welcome to Next.js',
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  title: 'Home',
  description: 'Welcome to Next.js',
}
```

#### 迁移 `_document.js` 和 `_app.js` {#migrating-_documentjs-and-_appjs}

如果已有 `_app` 或 `_document` 文件，可以将其内容（例如全局样式）复制到根布局（`app/layout.tsx`）中。`app/layout.tsx` 中的样式*不会*作用于 `pages/*`。迁移期间应保留 `_app`/`_document`，以免破坏 `pages/*` 的路由。完成全部迁移之后，就可以安全地删除它们。

如果你使用了任何 React Context provider，需要将它们移至[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。

#### 将 `getLayout()` 模式迁移到布局（可选） {#migrating-the-getlayout-pattern-to-layouts-optional}

Next.js 曾建议通过[给 Page 组件添加属性](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/#layout-pattern)在 `pages` 目录中实现逐页布局。这个模式可以用 `app` 目录对[嵌套布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)的原生支持取代。

:::details[查看迁移前后的示例]

**迁移前**

```jsx filename="components/DashboardLayout.js"
export default function DashboardLayout({ children }) {
  return (
    <div>
      <h2>My Dashboard</h2>
      {children}
    </div>
  )
}
```

```jsx filename="pages/dashboard/index.js"
import DashboardLayout from '../components/DashboardLayout'

export default function Page() {
  return <p>My Page</p>
}

Page.getLayout = function getLayout(page) {
  return <DashboardLayout>{page}</DashboardLayout>
}
```

**迁移后**

- 从 `pages/dashboard/index.js` 中移除 `Page.getLayout` 属性，并按照[迁移页面的步骤](#step-4-migrating-pages)将其迁移到 `app` 目录。

  ```jsx filename="app/dashboard/page.js"
  export default function Page() {
    return <p>My Page</p>
  }
  ```

- 将 `DashboardLayout` 的内容移至新的[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，以保留 `pages` 目录中的行为。

  ```jsx filename="app/dashboard/DashboardLayout.js"
  'use client' // this directive should be at top of the file, before any imports.

  // This is a Client Component
  export default function DashboardLayout({ children }) {
    return (
      <div>
        <h2>My Dashboard</h2>
        {children}
      </div>
    )
  }
  ```

- 在 `app` 目录中的新 `layout.js` 文件内导入 `DashboardLayout`。

  ```jsx filename="app/dashboard/layout.js"
  import DashboardLayout from './DashboardLayout'

  // This is a Server Component
  export default function Layout({ children }) {
    return <DashboardLayout>{children}</DashboardLayout>
  }
  ```

- 可以逐步将 `DashboardLayout.js`（客户端组件）中的非交互部分移入 `layout.js`（服务端组件），减少发送到客户端的组件 JavaScript 体积。

:::

### 第 3 步：迁移 `next/head` {#step-3-migrating-nexthead}

在 `pages` 目录中，React 组件 `next/head` 用于管理 `<head>` 中的 HTML 元素，例如 `title` 和 `meta`。在 `app` 目录中，`next/head` 被全新的[内置 SEO 支持](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)取代。

**迁移前：**

```tsx filename="pages/index.tsx" switcher
import Head from 'next/head'

export default function Page() {
  return (
    <>
      <Head>
        <title>My page title</title>
      </Head>
    </>
  )
}
```

```jsx filename="pages/index.js" switcher
import Head from 'next/head'

export default function Page() {
  return (
    <>
      <Head>
        <title>My page title</title>
      </Head>
    </>
  )
}
```

**迁移后：**

```tsx filename="app/page.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Page Title',
}

export default function Page() {
  return '...'
}
```

```jsx filename="app/page.js" switcher
export const metadata = {
  title: 'My Page Title',
}

export default function Page() {
  return '...'
}
```

[查看所有 metadata 选项](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)。

### 第 4 步：迁移页面 {#step-4-migrating-pages}

- [`app` 目录](/zh-doc-nextjs/docs/app/)中的页面默认为[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。与 `pages` 目录不同，后者的页面是[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)。
- `app` 中的[数据获取](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)方式已改变。`getServerSideProps`、`getStaticProps` 和 `getInitialProps` 已由更简单的 API 取代。
- `app` 目录使用嵌套文件夹来定义路由，并使用特殊文件 `page.js` 让路由段可公开访问。

| `pages` 目录 | `app` 目录 | 路由 |
| --- | --- | --- |
| `index.js` | `page.js` | `/` |
| `about.js` | `about/page.js` | `/about` |
| `blog/[slug].js` | `blog/[slug]/page.js` | `/blog/post-1` |

我们建议将页面迁移拆分成两个主要步骤：

- 第 1 步：将默认导出的 Page 组件移入一个新的客户端组件。
- 第 2 步：将新的客户端组件导入 `app` 目录中新的 `page.js` 文件。

> **提示**：这是最简单的迁移路径，因为其行为最接近 `pages` 目录中的行为。

**第 1 步：创建新的客户端组件**

- 在 `app` 目录中创建一个独立的新文件（例如 `app/home-page.tsx`），导出客户端组件。要定义客户端组件，请在文件最前面（任何 import 之前）添加 `'use client'` 指令。
  - 与 Pages Router 类似，有一个[优化步骤](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#on-the-client-first-load)，会在首次加载页面时，将客户端组件预渲染为静态 HTML。
- 将 `pages/index.js` 中默认导出的页面组件移至 `app/home-page.tsx`。

```tsx filename="app/home-page.tsx" switcher
'use client'

// This is a Client Component (same as components in the `pages` directory)
// It receives data as props, has access to state and effects, and is
// prerendered on the server during the initial page load.
export default function HomePage({ recentPosts }) {
  return (
    <div>
      {recentPosts.map((post) => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

```jsx filename="app/home-page.js" switcher
'use client'

// This is a Client Component. It receives data as props and
// has access to state and effects just like Page components
// in the `pages` directory.
export default function HomePage({ recentPosts }) {
  return (
    <div>
      {recentPosts.map((post) => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

**第 2 步：创建新页面**

- 在 `app` 目录中创建新的 `app/page.tsx` 文件。它默认为服务端组件。
- 将 `home-page.tsx` 客户端组件导入页面。
- 如果此前在 `pages/index.js` 中获取数据，请使用新的[数据获取 API](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)将数据获取逻辑直接移到服务端组件中。详情请参阅[数据获取升级指南](#step-6-migrating-data-fetching-methods)。

  ```tsx filename="app/page.tsx" switcher
  // Import your Client Component
  import HomePage from './home-page'

  async function getPosts() {
    const res = await fetch('https://...')
    const posts = await res.json()
    return posts
  }

  export default async function Page() {
    // Fetch data directly in a Server Component
    const recentPosts = await getPosts()
    // Forward fetched data to your Client Component
    return <HomePage recentPosts={recentPosts} />
  }
  ```

  ```jsx filename="app/page.js" switcher
  // Import your Client Component
  import HomePage from './home-page'

  async function getPosts() {
    const res = await fetch('https://...')
    const posts = await res.json()
    return posts
  }

  export default async function Page() {
    // Fetch data directly in a Server Component
    const recentPosts = await getPosts()
    // Forward fetched data to your Client Component
    return <HomePage recentPosts={recentPosts} />
  }
  ```

- 如果此前的页面使用 `useRouter`，则需要升级为新的路由 Hook。[了解更多](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。
- 启动开发服务器并访问 `http://localhost:3000`。你应该能看到现有的首页路由，现在已通过 app 目录提供。

### 第 5 步：迁移路由 Hook {#step-5-migrating-routing-hooks}

为了支持 `app` 目录中的新行为，Next.js 增加了新的路由器。

在 `app` 中，你应使用从 `next/navigation` 导入的三个新 Hook：[`useRouter()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)、[`usePathname()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 和 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/)。

- 新的 `useRouter` Hook 从 `next/navigation` 导入，其行为不同于 `pages` 中从 `next/router` 导入的 `useRouter` Hook。
  - [从 `next/router` 导入的 `useRouter` Hook](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)不受 `app` 目录支持，但可以在 `pages` 目录中继续使用。
- 新的 `useRouter` 不返回 `pathname` 字符串。请改用独立的 `usePathname` Hook。
- 新的 `useRouter` 不返回 `query` 对象。现在搜索参数与动态路由参数已分离。请改用 `useSearchParams` 和 `useParams` Hook。
- 可以同时使用 `useSearchParams` 和 `usePathname` 监听页面变化。更多详情请参阅[路由事件](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/#router-events)章节。
- 这些新 Hook 仅在客户端组件中受支持，不能在服务端组件中使用。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'

export default function ExampleClientComponent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // ...
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'

export default function ExampleClientComponent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // ...
}
```

此外，新的 `useRouter` Hook 还有以下变更：

- `isFallback` 已移除，因为 `fallback` [已被取代](#replacing-fallback)。
- `locale`、`locales`、`defaultLocale`、`domainLocales` 的值已移除，因为 `app` 目录不再需要 Next.js 内置的国际化功能。[进一步了解 i18n](/zh-doc-nextjs/docs/app/guides/internationalization/)。
- `basePath` 已移除。它的替代方案不会是 `useRouter` 的一部分，目前尚未实现。
- `asPath` 已移除，因为新路由器移除了 `as` 的概念。
- `isReady` 已移除，因为不再需要它。在[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)期间，任何使用 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) Hook 的组件都会跳过预渲染步骤，改为在运行时于客户端渲染。
- `route` 已移除。`usePathname` 或 `useSelectedLayoutSegments()` 提供了替代方式。
- `router.push()` 与 `router.replace()` 不再返回 Promise。它们将路由变化作为 React Transition 加入队列，然后立即返回。要显示等待状态，请在 [`useTransition`](https://react.dev/reference/react/useTransition) 返回的 `startTransition` 内调用它们，并读取 `isPending`。参阅[带等待反馈的筛选](/zh-doc-nextjs/docs/app/guides/interactive-apps/#step-3-filter-with-pending-feedback)示例。

[查看 `useRouter()` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。

#### 在 `pages` 与 `app` 之间共享组件 {#sharing-components-between-pages-and-app}

为了让组件同时兼容 `pages` 和 `app` 路由器，请参阅[来自 `next/compat/router` 的 `useRouter` Hook](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#the-nextcompatrouter-export)。

这就是 `pages` 目录下的 `useRouter` Hook，但设计用于在路由器之间共享组件时使用。当你准备好仅在 `app` 路由器中使用它时，请更新到[来自 `next/navigation` 的新 `useRouter`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。

### 第 6 步：迁移数据获取方法 {#step-6-migrating-data-fetching-methods}

`pages` 目录使用 `getServerSideProps` 与 `getStaticProps` 为页面获取数据。在 `app` 目录中，这些旧的数据获取函数被基于 `fetch()` 与 `async` React 服务端组件构建的[更简单的 API](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)取代。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  // Opt into the Next.js Data Cache for this request.
  // The cached response can be reused across requests and revalidated on demand.
  // Similar to `getStaticProps`.
  const cachedData = await fetch('https://...', { cache: 'force-cache' })

  // Opt out of caching for this request.
  // Next.js fetches this from the data source on every request.
  // This is the default fetch behavior.
  // Similar to `getServerSideProps`.
  const uncachedData = await fetch('https://...', { cache: 'no-store' })

  // Cache this request, but revalidate it at most every 10 seconds.
  // Similar to `getStaticProps` with the `revalidate` option.
  const revalidatedData = await fetch('https://...', {
    next: { revalidate: 10 },
  })

  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
export default async function Page() {
  // Opt into the Next.js Data Cache for this request.
  // The cached response can be reused across requests and revalidated on demand.
  // Similar to `getStaticProps`.
  const cachedData = await fetch('https://...', { cache: 'force-cache' })

  // Opt out of caching for this request.
  // Next.js fetches this from the data source on every request.
  // This is the default fetch behavior.
  // Similar to `getServerSideProps`.
  const uncachedData = await fetch('https://...', { cache: 'no-store' })

  // Cache this request, but revalidate it at most every 10 seconds.
  // Similar to `getStaticProps` with the `revalidate` option.
  const revalidatedData = await fetch('https://...', {
    next: { revalidate: 10 },
  })

  return <div>...</div>
}
```

#### 服务端渲染（`getServerSideProps`） {#server-side-rendering-getserversideprops}

在 `pages` 目录中，`getServerSideProps` 用于在服务端获取数据，并将 props 转发给文件中默认导出的 React 组件。页面的初始 HTML 由服务端预渲染，随后在浏览器中对页面执行“水合”（使其具备交互能力）。

```jsx filename="pages/dashboard.js"
// `pages` directory

export async function getServerSideProps() {
  const res = await fetch(`https://...`)
  const projects = await res.json()

  return { props: { projects } }
}

export default function Dashboard({ projects }) {
  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>{project.name}</li>
      ))}
    </ul>
  )
}
```

在 App Router 中，可以借助[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，将数据获取逻辑就近放在 React 组件内部。这使我们可以减少发送到客户端的 JavaScript，同时保留服务端渲染的 HTML。

通过将 `cache` 选项设为 `no-store`，可以指明获取的数据[永远不应被缓存](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)。这类似于 `pages` 目录中的 `getServerSideProps`。

```tsx filename="app/dashboard/page.tsx" switcher
// `app` directory

// This function can be named anything
async function getProjects() {
  const res = await fetch(`https://...`, { cache: 'no-store' })
  const projects = await res.json()

  return projects
}

export default async function Dashboard() {
  const projects = await getProjects()

  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>{project.name}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
// `app` directory

// This function can be named anything
async function getProjects() {
  const res = await fetch(`https://...`, { cache: 'no-store' })
  const projects = await res.json()

  return projects
}

export default async function Dashboard() {
  const projects = await getProjects()

  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>{project.name}</li>
      ))}
    </ul>
  )
}
```

#### 访问请求对象 {#accessing-request-object}

在 `pages` 目录中，可以基于 Node.js HTTP API 获取与请求有关的数据。

例如，可以从 `getServerSideProps` 获取 `req` 对象，并使用它获取请求的 Cookie 与请求头。

```jsx filename="pages/index.js"
// `pages` directory

export async function getServerSideProps({ req, query }) {
  const authHeader = req.getHeaders()['authorization'];
  const theme = req.cookies['theme'];

  return { props: { ... }}
}

export default function Page(props) {
  return ...
}
```

`app` 目录提供新的只读函数来获取请求数据：

- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)：基于 Web Headers API，可在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)内部获取请求头。
- [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)：基于 Web Cookies API，可在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)内部获取 Cookie。

```tsx filename="app/page.tsx" switcher
// `app` directory
import { cookies, headers } from 'next/headers'

async function getData() {
  const authHeader = (await headers()).get('authorization')

  return '...'
}

export default async function Page() {
  // You can use `cookies` or `headers` inside Server Components
  // directly or in your data fetching function
  const theme = (await cookies()).get('theme')
  const data = await getData()
  return '...'
}
```

```jsx filename="app/page.js" switcher
// `app` directory
import { cookies, headers } from 'next/headers'

async function getData() {
  const authHeader = (await headers()).get('authorization')

  return '...'
}

export default async function Page() {
  // You can use `cookies` or `headers` inside Server Components
  // directly or in your data fetching function
  const theme = (await cookies()).get('theme')
  const data = await getData()
  return '...'
}
```

#### 静态站点生成（`getStaticProps`） {#static-site-generation-getstaticprops}

在 `pages` 目录中，`getStaticProps` 函数用于在构建时预渲染页面。这个函数可以从外部 API 或直接从数据库获取数据，并在构建过程中生成整个页面时将这些数据向下传递给页面。

```jsx filename="pages/index.js"
// `pages` directory

export async function getStaticProps() {
  const res = await fetch(`https://...`)
  const projects = await res.json()

  return { props: { projects } }
}

export default function Index({ projects }) {
  return projects.map((project) => <div>{project.name}</div>)
}
```

在 `app` 目录中，使用 [`fetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 获取数据默认使用 `cache: 'force-cache'`，这会将请求数据缓存至手动使其失效为止。这类似于 `pages` 目录中的 `getStaticProps`。

```jsx filename="app/page.js"
// `app` directory

// This function can be named anything
async function getProjects() {
  const res = await fetch(`https://...`)
  const projects = await res.json()

  return projects
}

export default async function Index() {
  const projects = await getProjects()

  return projects.map((project) => <div>{project.name}</div>)
}
```

#### 动态路径（`getStaticPaths`） {#dynamic-paths-getstaticpaths}

在 `pages` 目录中，`getStaticPaths` 函数用于定义应在构建时预渲染的动态路径。

```jsx filename="pages/posts/[id].js"
// `pages` directory
import PostLayout from '@/components/post-layout'

export async function getStaticPaths() {
  return {
    paths: [{ params: { id: '1' } }, { params: { id: '2' } }],
  }
}

export async function getStaticProps({ params }) {
  const res = await fetch(`https://.../posts/${params.id}`)
  const post = await res.json()

  return { props: { post } }
}

export default function Post({ post }) {
  return <PostLayout post={post} />
}
```

在 `app` 目录中，`getStaticPaths` 被 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 取代。

[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的行为与 `getStaticPaths` 类似，但提供了更简洁的 API 来返回路由参数，并可在[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)中使用。`generateStaticParams` 的返回值结构是一个路由段数组，而不是嵌套 `param` 对象数组或解析后的路径字符串数组。

```jsx filename="app/posts/[id]/page.js"
// `app` directory
import PostLayout from '@/components/post-layout'

export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }]
}

async function getPost(params) {
  const res = await fetch(`https://.../posts/${(await params).id}`)
  const post = await res.json()

  return post
}

export default async function Post({ params }) {
  const post = await getPost(params)

  return <PostLayout post={post} />
}
```

对于 `app` 目录中的新模型，`generateStaticParams` 比 `getStaticPaths` 这一名称更合适。前缀 `get` 被更具描述性的 `generate` 取代。由于 `getStaticProps` 与 `getServerSideProps` 不再需要，单独使用这个命名更恰当。后缀 `Paths` 则被 `Params` 取代，对于存在多个动态段的嵌套路由而言更为贴切。

---

#### 替换 `fallback` {#replacing-fallback}

在 `pages` 目录中，`getStaticPaths` 返回的 `fallback` 属性用于定义未在构建时预渲染的页面的行为。该属性可以设为 `true`，在页面生成期间显示兜底页面；设为 `false`，显示 404 页面；或设为 `blocking`，在请求时生成页面。

```jsx filename="pages/posts/[id].js"
// `pages` directory

export async function getStaticPaths() {
  return {
    paths: [],
    fallback: 'blocking'
  };
}

export async function getStaticProps({ params }) {
  ...
}

export default function Post({ post }) {
  return ...
}
```

在 `app` 目录中，[`config.dynamicParams` 属性](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/)控制如何处理 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 之外的参数：

- **`true`**：（默认值）按需生成未包含在 `generateStaticParams` 中的动态段。
- **`false`**：未包含在 `generateStaticParams` 中的动态段会返回 404。

这取代了 `pages` 目录中 `getStaticPaths` 的 `fallback: true | false | 'blocking'` 选项。`dynamicParams` 不包含 `fallback: 'blocking'` 选项，因为有了流式传输，`'blocking'` 与 `true` 之间的区别可以忽略不计。

```jsx filename="app/posts/[id]/page.js"
// `app` directory

export const dynamicParams = true;

export async function generateStaticParams() {
  return [...]
}

async function getPost(params) {
  ...
}

export default async function Post({ params }) {
  const post = await getPost(params);

  return ...
}
```

当 [`dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/) 设为 `true`（默认值）时，如果请求的路由段尚未生成，将会对其执行服务端渲染并缓存。

#### 增量静态再生成（带 `revalidate` 的 `getStaticProps`） {#incremental-static-regeneration-getstaticprops-with-revalidate}

在 `pages` 目录中，`getStaticProps` 函数允许添加 `revalidate` 字段，在一段时间后自动重新生成页面。

```jsx filename="pages/index.js"
// `pages` directory

export async function getStaticProps() {
  const res = await fetch(`https://.../posts`)
  const posts = await res.json()

  return {
    props: { posts },
    revalidate: 60,
  }
}

export default function Index({ posts }) {
  return (
    <Layout>
      <PostList posts={posts} />
    </Layout>
  )
}
```

在 `app` 目录中，使用 [`fetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 获取数据时，可以使用 `revalidate`，请求会被缓存指定的秒数。

```jsx filename="app/page.js"
// `app` directory

async function getPosts() {
  const res = await fetch(`https://.../posts`, { next: { revalidate: 60 } })
  const data = await res.json()

  return data.posts
}

export default async function PostList() {
  const posts = await getPosts()

  return posts.map((post) => <div>{post.name}</div>)
}
```

#### API Routes {#api-routes}

API Routes 在 `pages/api` 目录中无需任何改动即可继续工作。然而，在 `app` 目录中，它们已被[路由处理函数（Route Handlers）](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)取代。

路由处理函数允许你使用 Web [Request](https://developer.mozilla.org/docs/Web/API/Request) 与 [Response](https://developer.mozilla.org/docs/Web/API/Response) API 为给定路由创建自定义请求处理函数。

```ts filename="app/api/route.ts" switcher
export async function GET(request: Request) {}
```

```js filename="app/api/route.js" switcher
export async function GET(request) {}
```

> **提示**：如果此前使用 API Routes 从客户端调用外部 API，现在可以改用[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)安全地获取数据。进一步了解[数据获取](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)。

#### 单页应用 {#single-page-applications}

如果同时还在从单页应用（SPA）迁移到 Next.js，请参阅我们的[相关文档](/zh-doc-nextjs/docs/app/guides/single-page-applications/)了解更多信息。

### 第 7 步：样式 {#step-7-styling}

在 `pages` 目录中，全局样式表仅限于 `pages/_app.js` 中使用。在 `app` 目录中，这一限制已取消。全局样式可以添加到任意布局、页面或组件中。

- [CSS Modules](/zh-doc-nextjs/docs/app/getting-started/css/#css-modules)
- [Tailwind CSS](/zh-doc-nextjs/docs/app/getting-started/css/#tailwind-css)
- [全局样式](/zh-doc-nextjs/docs/app/getting-started/css/#global-css)
- [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)
- [外部样式表](/zh-doc-nextjs/docs/app/getting-started/css/#external-stylesheets)
- [Sass](/zh-doc-nextjs/docs/app/guides/sass/)

#### Tailwind CSS {#tailwind-css}

如果使用 Tailwind CSS，需要在 `tailwind.config.js` 文件中添加 `app` 目录：

```js filename="tailwind.config.js"
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}', // <-- Add this line
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
}
```

还需要在 `app/layout.js` 文件中导入全局样式：

```jsx filename="app/layout.js"
import '../styles/globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

进一步了解[使用 Tailwind CSS 设置样式](/zh-doc-nextjs/docs/app/getting-started/css/#tailwind-css)。

## 同时使用 App Router 与 Pages Router {#using-app-router-together-with-pages-router}

在不同的 Next.js 路由器提供的路由之间导航时，会发生硬导航。`next/link` 的自动链接预取不会跨路由器生效。

作为替代，你可以[优化 App Router 与 Pages Router 之间的导航](https://vercel.com/guides/optimizing-hard-navigations)，以保留预取和快速的页面切换效果。[了解更多](https://vercel.com/guides/optimizing-hard-navigations)。

## Codemods {#codemods}

Next.js 提供 codemod 转换工具，帮助你在功能被弃用时升级代码库。更多信息请参阅 [Codemods](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/)。
