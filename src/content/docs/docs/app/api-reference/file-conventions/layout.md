---
title: "layout.js"
slug: "docs/app/api-reference/file-conventions/layout"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/layout"
sourceHash: "bf5a43f1cb98a914f2b91fdfc354e2e9a93527503420eb94f75934c8d8f208c3"
---

`layout` 文件用于在 Next.js 应用中定义布局。

```tsx filename="app/dashboard/layout.tsx" switcher
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <section>{children}</section>
}
```

```jsx filename="app/dashboard/layout.js" switcher
export default function DashboardLayout({ children }) {
  return <section>{children}</section>
}
```

在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`layout.js` 是某个路由片段最外层的组件。它包裹 `template.js`、`error.js`、`loading.js`、`not-found.js` 和 `page.js`。

**根布局**是根 `app` 目录中最顶层的布局，用于定义 `<html>` 和 `<body>` 标签，以及其他全局共享的 UI。

```tsx filename="app/layout.tsx" switcher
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
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

## API 参考 {#reference}

### Props {#props}

#### `children`（必需） {#children-required}

布局组件应当接收并使用 `children` prop。在渲染期间，`children` 会被填充为布局所包裹的路由片段。这些主要是子级[布局](https://nextjs.org/docs/app/api-reference/file-conventions/layout)（如果存在）或[页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)的组件，但在适用的情况下，也可能包含其他特殊文件，例如 [Loading](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 或 [Error](/zh-doc-nextjs/docs/app/getting-started/error-handling/)。

#### `params`（可选） {#params-optional}

一个 Promise，兑现为包含从根片段到该布局的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。

```tsx filename="app/dashboard/[team]/layout.tsx" switcher
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ team: string }>
}) {
  const { team } = await params
}
```

```jsx filename="app/dashboard/[team]/layout.js" switcher
export default async function Layout({ children, params }) {
  const { team } = await params
}
```

| 示例路由 | URL | `params` |
| --- | --- | --- |
| `app/dashboard/[team]/layout.js` | `/dashboard/1` | `Promise<{ team: '1' }>` |
| `app/shop/[tag]/[item]/layout.js` | `/shop/1/2` | `Promise<{ tag: '1', item: '2' }>` |
| `app/blog/[...slug]/layout.js` | `/blog/1/2` | `Promise<{ slug: ['1', '2'] }>` |

- 由于 `params` prop 是 Promise，必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数来访问这些值。
  - 在版本 14 及更早版本中，`params` 是同步 prop。为向后兼容，在 Next.js 15 中仍可同步访问它，但此行为将在未来弃用。

### 布局 Props 辅助类型 {#layout-props-helper}

你可以使用 `LayoutProps` 为布局设置类型，以获得强类型的 `params` 和根据目录结构推断出的命名插槽。`LayoutProps` 是全局可用的辅助类型。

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

> **提示：**
>
> - 在运行 `next dev`、`next build` 或 `next typegen` 时生成类型。
> - 类型生成后，`LayoutProps` 辅助类型全局可用，无需导入。
> - 路由字面量不包含[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)文件夹。位于 `app/(marketing)/layout.tsx` 的布局应标注为 `LayoutProps<'/'>`，位于 `app/dashboard/(details)/layout.tsx` 的布局应标注为 `LayoutProps<'/dashboard'>`。

### 根布局 {#root-layout}

`app` 目录**必须**包含一个**根布局**，即根 `app` 目录中最顶层的布局。通常，根布局是 `app/layout.js`。

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  )
}
```

- 根布局**必须**定义 `<html>` 和 `<body>` 标签。
  - **不应该**手动在根布局中添加 `<title>`、`<meta>` 等 `<head>` 标签。相反，应使用 [Metadata API](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)，它会自动处理流式传输、`<head>` 元素去重等高级需求。
- 可以创建**多个根布局**。任何上层没有 `layout.js` 文件的布局都是根布局。两种常见做法是：
  - 使用[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)，例如 `app/(shop)/layout.js` 和 `app/(marketing)/layout.js`。
  - 省略 `app/layout.js`，让 `app/dashboard/layout.js` 和 `app/blog/layout.js` 等子目录中的布局各自成为所在目录的根布局。
  - 在**多个根布局之间**导航会导致**整页加载**，而不是客户端导航。
- 根布局可以处于**动态片段**下，例如通过 `app/[lang]/layout.js` 实现[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)时。根布局前的动态片段属于**根参数**，可以在任何服务端组件中使用 [`next/root-params`](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/) 读取。

## 注意事项 {#caveats}

### Request 对象 {#request-object}

导航期间，布局会被缓存在客户端以避免不必要的服务器请求。

[布局](https://nextjs.org/docs/app/api-reference/file-conventions/layout)不会重新渲染。它们可以被缓存和复用，以避免在页面间导航时执行不必要的计算。通过限制布局访问原始请求，Next.js 能防止布局内执行可能缓慢或成本高昂的用户代码，因为这些代码可能对性能造成负面影响。

要访问请求对象，可以在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)和函数中使用 [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 和 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) API。

```tsx filename="app/shop/layout.tsx" switcher
import { cookies } from 'next/headers'

export default async function Layout({ children }) {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

```jsx filename="app/shop/layout.js" switcher
import { cookies } from 'next/headers'

export default async function Layout({ children }) {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

### 查询参数 {#query-params}

布局不会在导航期间重新渲染，所以无法访问搜索参数，否则这些参数会变得过时。

要访问最新的查询参数，可以使用 Page 的 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) prop，或者在客户端组件中使用 [`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) Hook 读取。由于客户端组件会在导航期间重新渲染，因此能够取得最新的查询参数。

```tsx filename="app/ui/search.tsx" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function Search() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  return '...'
}
```

```jsx filename="app/ui/search.js" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function Search() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  return '...'
}
```

```tsx filename="app/shop/layout.tsx" switcher
import Search from '@/app/ui/search'

export default function Layout({ children }) {
  return (
    <>
      <Search />
      {children}
    </>
  )
}
```

```jsx filename="app/shop/layout.js" switcher
import Search from '@/app/ui/search'

export default function Layout({ children }) {
  return (
    <>
      <Search />
      {children}
    </>
  )
}
```

### 路径名 {#pathname}

布局不会在导航期间重新渲染，所以无法访问路径名，否则它会变得过时。

要访问当前路径名，可以在客户端组件中使用 [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) Hook 来读取它。由于客户端组件会在导航期间重新渲染，因此可以取得最新的路径名。

```tsx filename="app/ui/breadcrumbs.tsx" switcher
'use client'

import { usePathname } from 'next/navigation'

// Simplified breadcrumbs logic
export default function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split('/')

  return (
    <nav>
      {segments.map((segment, index) => (
        <span key={index}>
          {' > '}
          {segment}
        </span>
      ))}
    </nav>
  )
}
```

```jsx filename="app/ui/breadcrumbs.js" switcher
'use client'

import { usePathname } from 'next/navigation'

// Simplified breadcrumbs logic
export default function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split('/')

  return (
    <nav>
      {segments.map((segment, index) => (
        <span key={index}>
          {' > '}
          {segment}
        </span>
      ))}
    </nav>
  )
}
```

```tsx filename="app/docs/layout.tsx" switcher
import { Breadcrumbs } from '@/app/ui/Breadcrumbs'

export default function Layout({ children }) {
  return (
    <>
      <Breadcrumbs />
      <main>{children}</main>
    </>
  )
}
```

```jsx filename="app/docs/layout.js" switcher
import { Breadcrumbs } from '@/app/ui/Breadcrumbs'

export default function Layout({ children }) {
  return (
    <>
      <Breadcrumbs />
      <main>{children}</main>
    </>
  )
}
```

### 与 `loading.js` 的交互 {#interaction-with-loadingjs}

因为 `loading.js` 在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中位于 `layout.js` 下方，因而它无法为布局自身访问未缓存数据或运行时数据的操作展示 fallback，例如调用 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 或发起未缓存的 fetch 请求。

这一行为取决于是否启用了 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)：

- **未启用 Cache Components：** 导航会一直阻塞，直到布局完成渲染，并且不会展示 `loading.js` 的 fallback。
- **启用 Cache Components：** `loading.js` 被视为普通的 `<Suspense>` 边界，而非特殊的预取标记。必须将布局中未缓存数据或运行时数据的访问操作显式包裹在其自身的 `<Suspense>` 边界内，否则 Next.js 会给出构建时错误提示。静态外壳会立即流式传输，未缓存内容则在就绪时替换进来。

在上述两种情况下，要确保即时导航，可以采用以下任一方式：

- 将布局中访问运行时数据的操作包裹在自身的、带有 fallback 的 `<Suspense>` 边界中。
- 将未缓存的数据获取操作从 `layout.js` 移到 `page.js` 中，以便 `loading.js` 可以展示 fallback。

```tsx filename="app/dashboard/layout.tsx" switcher highlight={8-10}
import { Suspense } from 'react'
import { NavSkeleton } from './nav-skeleton'
import { DashboardNav } from './dashboard-nav'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<NavSkeleton />}>
        <DashboardNav />
      </Suspense>
      <main>{children}</main>
    </>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher highlight={8-10}
import { Suspense } from 'react'
import { NavSkeleton } from './nav-skeleton'
import { DashboardNav } from './dashboard-nav'

export default function Layout({ children }) {
  return (
    <>
      <Suspense fallback={<NavSkeleton />}>
        <DashboardNav />
      </Suspense>
      <main>{children}</main>
    </>
  )
}
```

### 获取数据 {#fetching-data}

布局无法向其 `children` 传递数据。不过，可以在某一路由中多次获取相同的数据，并使用 React 的 [`cache`](https://react.dev/reference/react/cache) 对请求去重而不影响性能。

或者，在 Next.js 中使用 [`fetch`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 时，请求会自动去重。

```tsx filename="app/lib/data.ts" switcher
export async function getUser(id: string) {
  const res = await fetch(`https://.../users/${id}`)
  return res.json()
}
```

```tsx filename="app/dashboard/layout.tsx" switcher
import { getUser } from '@/app/lib/data'
import { UserName } from '@/app/ui/user-name'

export default async function Layout({ children }) {
  const user = await getUser('1')

  return (
    <>
      <nav>
        {/* ... */}
        <UserName user={user.name} />
      </nav>
      {children}
    </>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher
import { getUser } from '@/app/lib/data'
import { UserName } from '@/app/ui/user-name'

export default async function Layout({ children }) {
  const user = await getUser('1')

  return (
    <>
      <nav>
        {/* ... */}
        <UserName user={user.name} />
      </nav>
      {children}
    </>
  )
}
```

```tsx filename="app/dashboard/page.tsx" switcher
import { getUser } from '@/app/lib/data'
import { UserName } from '@/app/ui/user-name'

export default async function Page() {
  const user = await getUser('1')

  return (
    <div>
      <h1>Welcome {user.name}</h1>
    </div>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { getUser } from '@/app/lib/data'
import { UserName } from '@/app/ui/user-name'

export default async function Page() {
  const user = await getUser('1')

  return (
    <div>
      <h1>Welcome {user.name}</h1>
    </div>
  )
}
```

### 访问子路由片段 {#accessing-child-segments}

布局无法访问自身下方的路由片段。要访问所有路由片段，可以在客户端组件中使用 [`useSelectedLayoutSegment`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segment/) 或 [`useSelectedLayoutSegments`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segments/)。

```tsx filename="app/ui/nav-link.tsx" switcher
'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

export default function NavLink({
  slug,
  children,
}: {
  slug: string
  children: React.ReactNode
}) {
  const segment = useSelectedLayoutSegment()
  const isActive = slug === segment

  return (
    <Link
      href={`/blog/${slug}`}
      // Change style depending on whether the link is active
      style={{ fontWeight: isActive ? 'bold' : 'normal' }}
    >
      {children}
    </Link>
  )
}
```

```jsx filename="app/ui/nav-link.js" switcher
'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

export default function NavLink({ slug, children }) {
  const segment = useSelectedLayoutSegment()
  const isActive = slug === segment

  return (
    <Link
      href={`/blog/${slug}`}
      style={{ fontWeight: isActive ? 'bold' : 'normal' }}
    >
      {children}
    </Link>
  )
}
```

```tsx filename="app/blog/layout.tsx" switcher
import NavLink from '@/app/ui/nav-link'
import getPosts from './get-posts'

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const featuredPosts = await getPosts()
  return (
    <div>
      {featuredPosts.map((post) => (
        <div key={post.id}>
          <NavLink slug={post.slug}>{post.title}</NavLink>
        </div>
      ))}
      <div>{children}</div>
    </div>
  )
}
```

```jsx filename="app/blog/layout.js" switcher
import NavLink from '@/app/ui/nav-link'
import getPosts from './get-posts'

export default async function Layout({ children }) {
  const featuredPosts = await getPosts()
  return (
    <div>
      {featuredPosts.map((post) => (
        <div key={post.id}>
          <NavLink slug={post.slug}>{post.title}</NavLink>
        </div>
      ))}
      <div>{children}</div>
    </div>
  )
}
```

## 示例 {#examples}

### 元数据 {#metadata}

可以使用 [`metadata` 对象](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#the-metadata-object)或 [`generateMetadata` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#generatemetadata-function)修改 `title`、`meta` 等 `<head>` HTML 元素。

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return '...'
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  title: 'Next.js',
}

export default function Layout({ children }) {
  return '...'
}
```

> **提示：** **不应该**手动在根布局中添加 `<title>`、`<meta>` 等 `<head>` 标签。相反，应使用 [Metadata API](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)，它会自动处理流式传输、`<head>` 元素去重等高级需求。

### 激活的导航链接 {#active-nav-links}

可以使用 [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) Hook 判断导航链接是否处于激活状态。

由于 `usePathname` 是客户端 Hook，需要将导航链接提取到客户端组件中，再将该组件导入布局：

```tsx filename="app/ui/nav-links.tsx" switcher
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

export function NavLinks() {
  const pathname = usePathname()

  return (
    <nav>
      <Link className={`link ${pathname === '/' ? 'active' : ''}`} href="/">
        Home
      </Link>

      <Link
        className={`link ${pathname === '/about' ? 'active' : ''}`}
        href="/about"
      >
        About
      </Link>
    </nav>
  )
}
```

```jsx filename="app/ui/nav-links.js" switcher
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

export function NavLinks() {
  const pathname = usePathname()

  return (
    <nav>
      <Link className={`link ${pathname === '/' ? 'active' : ''}`} href="/">
        Home
      </Link>

      <Link
        className={`link ${pathname === '/about' ? 'active' : ''}`}
        href="/about"
      >
        About
      </Link>
    </nav>
  )
}
```

```tsx filename="app/layout.tsx" switcher
import { NavLinks } from '@/app/ui/nav-links'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NavLinks />
        <main>{children}</main>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { NavLinks } from '@/app/ui/nav-links'

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavLinks />
        <main>{children}</main>
      </body>
    </html>
  )
}
```

### 根据 `params` 展示内容 {#displaying-content-based-on-params}

使用[动态路由片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)，可以根据 `params` prop 显示或获取特定内容。

```tsx filename="app/dashboard/layout.tsx" switcher
export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ team: string }>
}) {
  const { team } = await params

  return (
    <section>
      <header>
        <h1>Welcome to {team}'s Dashboard</h1>
      </header>
      <main>{children}</main>
    </section>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher
export default async function DashboardLayout({ children, params }) {
  const { team } = await params

  return (
    <section>
      <header>
        <h1>Welcome to {team}'s Dashboard</h1>
      </header>
      <main>{children}</main>
    </section>
  )
}
```

### 在客户端组件中读取 `params` {#reading-params-in-client-components}

要在客户端组件（不能使用 `async`）中使用 `params`，可以用 React 的 [`use`](https://react.dev/reference/react/use) 函数来读取 Promise：

```tsx filename="app/page.tsx" switcher
'use client'

import { use } from 'react'

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = use(params)
}
```

```js filename="app/page.js" switcher
'use client'

import { use } from 'react'

export default function Page({ params }) {
  const { slug } = use(params)
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `params` 现在是 Promise。可使用 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150) 完成迁移。 |
| `v13.0.0` | 引入 `layout`。 |
