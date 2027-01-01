---
title: "布局与页面"
slug: "docs/app/getting-started/layouts-and-pages"
original: "https://nextjs.org/docs/app/getting-started/layouts-and-pages"
sourceHash: "64403c4edbbb609faabb80ec4e529bab24fe1b6709e7d36b382ef4020df63b4f"
---

Next.js 使用**基于文件系统的路由机制**，也就是说，你可以通过文件夹和文件定义路由。本页将介绍如何创建布局、页面，以及如何在它们之间建立链接。

## 创建页面 {#creating-a-page}

**页面**是在特定路由上渲染的 UI。要创建页面，在 `app` 目录内添加 [`page` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)，并默认导出一个 React 组件。例如，要创建首页（`/`）：

[查看官方图例：page.js 特殊文件](https://nextjs.org/docs/app/getting-started/layouts-and-pages#creating-a-page)。

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return <h1>Hello Next.js!</h1>
}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  return <h1>Hello Next.js!</h1>
}
```

## 创建布局 {#creating-a-layout}

布局是多个页面之间**共享**的 UI。在路由导航过程中，布局会保留状态、保持交互能力，而且不会重新渲染。

要定义布局，可以在 [`layout` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)中默认导出 React 组件。该组件应该接收一个 `children` prop，它可以是页面或者另一个[布局](#nesting-layouts)。

例如，要创建一个以首页为子组件的布局，在 `app` 目录内添加 `layout` 文件：

[查看官方图例：layout.js 特殊文件](https://nextjs.org/docs/app/getting-started/layouts-and-pages#creating-a-layout)。

```tsx filename="app/layout.tsx" switcher
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {/* Layout UI */}
        {/* Place children where you want to render a page or nested layout */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function DashboardLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* Layout UI */}
        {/* Place children where you want to render a page or nested layout */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

上述布局称为[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，因为它定义在 `app` 目录的根部。**必须**提供根布局，且它必须包含 `html` 和 `body` 标签。

## 创建嵌套路由 {#creating-a-nested-route}

嵌套路由是由多个 URL 片段组成的路由。例如，`/blog/[slug]` 路由包含三个片段：

- `/`（根片段）
- `blog`（普通片段）
- `[slug]`（叶子片段）

在 Next.js 中：

- **文件夹**用于定义映射到 URL 片段的路由片段。
- **文件**（例如 `page` 和 `layout`）用于创建该片段下显示的 UI。

要创建嵌套路由，可以一层层嵌套文件夹。例如，要添加 `/blog` 路由，在 `app` 目录内创建名为 `blog` 的文件夹。为了让 `/blog` 能够被公开访问，再添加一个 `page.tsx` 文件：

[查看官方图例：包含 blog 文件夹和 page.js 文件的目录层级](https://nextjs.org/docs/app/getting-started/layouts-and-pages#creating-a-nested-route)。

```tsx filename="app/blog/page.tsx" switcher
// Dummy imports
import { getPosts } from '@/lib/posts'
import { Post } from '@/ui/post'

export default async function Page() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <Post key={post.id} post={post} />
      ))}
    </ul>
  )
}
```

```jsx filename="app/blog/page.js" switcher
// Dummy imports
import { getPosts } from '@/lib/posts'
import { Post } from '@/ui/post'

export default async function Page() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <Post key={post.id} post={post} />
      ))}
    </ul>
  )
}
```

你可以继续嵌套文件夹，创建更深层的路由。例如，要为某篇特定博客文章创建路由，在 `blog` 内创建新的 `[slug]` 文件夹，再添加一个 `page` 文件：

[查看官方图例：blog 内嵌 slug 文件夹和 page.js 文件](https://nextjs.org/docs/app/getting-started/layouts-and-pages#creating-a-nested-route)。

```tsx filename="app/blog/[slug]/page.tsx" switcher
export function generateStaticParams() {}

export default function Page() {
  return <h1>Hello, Blog Post Page!</h1>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export function generateStaticParams() {}

export default function Page() {
  return <h1>Hello, Blog Post Page!</h1>
}
```

用方括号包住文件夹名称（例如 `[slug]`）即可创建[动态路由片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)，用于根据数据生成多个页面，例如博客文章、商品详情页等。

## 嵌套布局 {#nesting-layouts}

默认情况下，文件夹层级中的布局也是嵌套的，也就是说，父布局通过 `children` prop 包裹子布局。可以在特定路由片段（文件夹）内添加 `layout` 来嵌套布局。

例如，要为 `/blog` 路由创建布局，在 `blog` 文件夹内添加新的 `layout` 文件。

[查看官方图例：根布局包裹 blog 布局的目录层级](https://nextjs.org/docs/app/getting-started/layouts-and-pages#nesting-layouts)。

```tsx filename="app/blog/layout.tsx" switcher
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <section>{children}</section>
}
```

```jsx filename="app/blog/layout.js" switcher
export default function BlogLayout({ children }) {
  return <section>{children}</section>
}
```

如果将上面两个布局结合起来，根布局（`app/layout.js`）会包裹博客布局（`app/blog/layout.js`），后者又会包裹博客页面（`app/blog/page.js`）与博客文章页面（`app/blog/[slug]/page.js`）。

## 创建动态片段 {#creating-a-dynamic-segment}

[动态片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)允许根据数据生成路由。例如，不必手动为每篇博客文章都创建一个路由，可以创建动态片段，从博客文章数据生成相应路由。

要创建动态片段，用方括号包住片段（文件夹）名称：`[segmentName]`。例如，在 `app/blog/[slug]/page.tsx` 路由中，`[slug]` 就是动态片段。

```tsx filename="app/blog/[slug]/page.tsx" switcher
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <div>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </div>
  )
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export default async function BlogPostPage({ params }) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <div>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </div>
  )
}
```

进一步了解[动态片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)与 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) prop。

[动态片段内的嵌套布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#params-optional)也可以访问 `params` prop。

## 使用查询参数渲染 {#rendering-with-search-params}

在服务端组件的**页面**中，可以通过 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) prop 访问查询参数：

```tsx filename="app/page.tsx" switcher
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const filters = (await searchParams).filters
}
```

```jsx filename="app/page.jsx" switcher
export default async function Page({ searchParams }) {
  const filters = (await searchParams).filters
}
```

使用 `searchParams` 会使页面采用[**动态渲染**](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)，因为需要从传入的请求中读取查询参数。

客户端组件可以使用 [`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) Hook 读取查询参数。

进一步了解 `useSearchParams` 在[预渲染](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#prerendering)和[动态渲染](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#dynamic-rendering)路由中的用法。

### 何时使用哪种方式 {#what-to-use-and-when}

- 需要查询参数来**为页面加载数据**时（例如分页、通过数据库筛选），使用 `searchParams` prop。
- 仅在**客户端**使用查询参数时（例如筛选已经通过 props 加载的列表），使用 `useSearchParams`。
- 作为一个小优化，可以在**回调函数或事件处理函数**中使用 `new URLSearchParams(window.location.search)` 读取查询参数，而不触发重新渲染。

## 在页面之间建立链接 {#linking-between-pages}

可以使用 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)在路由之间导航。`<Link>` 是 Next.js 内置组件，它扩展 HTML 的 `<a>` 标签，提供[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)和[客户端导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)。

例如，要生成博客文章列表，从 `next/link` 导入 `<Link>`，并向组件传入 `href` prop：

```tsx filename="app/ui/post.tsx" highlight={1,2,11} switcher
import Link from 'next/link'
import { getPosts } from '@/lib/posts'

export default async function Posts() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/ui/post.js" highlight={1,2,11} switcher
import Link from 'next/link'
import { getPosts } from '@/lib/posts'

export default async function Posts() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}
```

> **提示：** `<Link>` 是 Next.js 中在路由之间导航的主要方式。如果需要更高级的导航操作，也可以使用 [`useRouter` Hook](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。

## 路由 Props 辅助类型 {#route-props-helpers}

Next.js 提供了一些工具类型，它们可以根据路由结构推断 `params` 和命名插槽：

- [**PageProps**](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper)：`page` 组件的 props，包括 `params` 和 `searchParams`。
- [**LayoutProps**](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper)：`layout` 组件的 props，包括 `children` 和所有命名插槽（例如 `@analytics` 文件夹）。

这些辅助类型全局可用，会在运行 `next dev`、`next build` 或 [`next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options) 时生成。

```tsx filename="app/blog/[slug]/page.tsx"
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  return <h1>Blog post: {slug}</h1>
}
```

```tsx filename="app/dashboard/layout.tsx"
export default function Layout(props: LayoutProps<'/dashboard'>) {
  return (
    <section>
      {props.children}
      {/* If you have app/dashboard/@analytics, it appears as a typed slot: */}
      {/* {props.analytics} */}
    </section>
  )
}
```

> **提示**
>
> - 静态路由的 `params` 会解析为 `{}`。
> - `PageProps`、`LayoutProps` 是全局辅助类型，无须导入。
> - 类型在运行 `next dev`、`next build` 或 `next typegen` 时生成。

## API 参考 {#api-reference}

阅读以下 API 参考资料，进一步了解本页提到的特性：

- [链接与导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/)
- [layout](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)
- [page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)
- [Link](/zh-doc-nextjs/docs/app/api-reference/components/link/)
- [动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)
