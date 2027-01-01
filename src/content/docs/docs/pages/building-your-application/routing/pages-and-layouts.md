---
title: "页面与布局"
slug: "docs/pages/building-your-application/routing/pages-and-layouts"
original: "https://nextjs.org/docs/pages/building-your-application/routing/pages-and-layouts"
sourceHash: "dbbc791257e8feaa97485e4e24ba3fc569224033b184e2d85a54379c0383fb9d"
---

Pages Router 是基于文件系统的路由器，建立在页面的概念之上。

当文件被添加到 `pages` 目录时，它会自动成为可访问的路由。

在 Next.js 中，**页面**是从 `pages` 目录中的 `.js`、`.jsx`、`.ts` 或 `.tsx` 文件导出的 [React 组件](https://react.dev/learn/your-first-component)。每个页面根据文件名关联到一个路由。

**示例**：如果创建 `pages/about.js` 并像下面这样导出一个 React 组件，那么就可以通过 `/about` 访问它。

```jsx
export default function About() {
  return <div>About</div>
}
```

## 索引路由 {#index-routes}

路由器会自动将名为 `index` 的文件映射到目录的根路径。

- `pages/index.js` → `/`
- `pages/blog/index.js` → `/blog`

## 嵌套路由 {#nested-routes}

路由器支持嵌套文件。如果创建嵌套的文件夹结构，文件仍会以相同方式自动映射到对应路由。

- `pages/blog/first-post.js` → `/blog/first-post`
- `pages/dashboard/settings/username.js` → `/dashboard/settings/username`

## 具有动态路由的页面 {#pages-with-dynamic-routes}

Next.js 支持具有动态路由的页面。例如，如果创建名为 `pages/posts/[id].js` 的文件，那么就可以通过 `posts/1`、`posts/2` 等路径访问它。

> 要进一步了解动态路由，请查看[动态路由文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)。

## 布局模式 {#layout-pattern}

React 的模型允许我们将[页面](https://nextjs.org/docs/pages/building-your-application/routing/pages-and-layouts)拆分为一系列组件。许多组件通常在页面之间重复使用，例如每个页面可能都有相同的导航栏和页脚。

```jsx filename="components/layout.js"
import Navbar from './navbar'
import Footer from './footer'

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  )
}
```

## 示例 {#examples}

### 通过自定义 App 使用单一共享布局 {#single-shared-layout-with-custom-app}

如果整个应用只有一个布局，可以创建一个[自定义 App](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)，并用布局包裹应用。由于切换页面时 `<Layout />` 组件会被复用，其组件状态会被保留（例如输入框的值）。

```jsx filename="pages/_app.js"
import Layout from '../components/layout'

export default function MyApp({ Component, pageProps }) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  )
}
```

### 逐页面布局 {#per-page-layouts}

如果需要多个布局，可以为页面添加 `getLayout` 属性，使其返回一个作为布局的 React 组件。这使你能够**按页面**定义布局。由于返回的是一个函数，因此可以根据需要创建复杂的嵌套布局。

```jsx filename="pages/index.js"

import Layout from '../components/layout'
import NestedLayout from '../components/nested-layout'

export default function Page() {
  return (
    /** Your content */
  )
}

Page.getLayout = function getLayout(page) {
  return (
    <Layout>
      <NestedLayout>{page}</NestedLayout>
    </Layout>
  )
}
```

```jsx filename="pages/_app.js"
export default function MyApp({ Component, pageProps }) {
  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout ?? ((page) => page)

  return getLayout(<Component {...pageProps} />)
}
```

在页面间导航时，我们希望**持续保留**页面状态（输入值、滚动位置等），从而提供单页应用（SPA）体验。

因为页面切换期间会保留 React 组件树，所以这种布局模式能够实现状态持久性。借助组件树，React 可以判断哪些元素发生了变化，从而保留状态。

> **值得了解**：这一过程称为[协调（reconciliation）](https://react.dev/learn/preserving-and-resetting-state)，这是 React 判断哪些元素发生变化的方式。

### 与 TypeScript 配合使用 {#with-typescript}

使用 TypeScript 时，首先需要为页面创建一个包含 `getLayout` 函数的新类型。随后，需要为 `AppProps` 创建一个新类型，其中覆盖 `Component` 属性以使用之前创建的类型。

```tsx filename="pages/index.tsx" switcher
import type { ReactElement } from 'react'
import Layout from '../components/layout'
import NestedLayout from '../components/nested-layout'
import type { NextPageWithLayout } from './_app'

const Page: NextPageWithLayout = () => {
  return <p>hello world</p>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout>
      <NestedLayout>{page}</NestedLayout>
    </Layout>
  )
}

export default Page
```

```jsx filename="pages/index.js" switcher
import Layout from '../components/layout'
import NestedLayout from '../components/nested-layout'

const Page = () => {
  return <p>hello world</p>
}

Page.getLayout = function getLayout(page) {
  return (
    <Layout>
      <NestedLayout>{page}</NestedLayout>
    </Layout>
  )
}

export default Page
```

```tsx filename="pages/_app.tsx" switcher
import type { ReactElement, ReactNode } from 'react'
import type { NextPage } from 'next'
import type { AppProps } from 'next/app'

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout
}

export default function MyApp({ Component, pageProps }: AppPropsWithLayout) {
  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout ?? ((page) => page)

  return getLayout(<Component {...pageProps} />)
}
```

```jsx filename="pages/_app.js" switcher
export default function MyApp({ Component, pageProps }) {
  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout ?? ((page) => page)

  return getLayout(<Component {...pageProps} />)
}
```

### 数据获取 {#data-fetching}

在布局中，你可以使用 `useEffect` 或 [SWR](https://swr.vercel.app/) 等库在客户端获取数据。由于此文件不是[页面](https://nextjs.org/docs/pages/building-your-application/routing/pages-and-layouts)，当前无法使用 `getStaticProps` 或 `getServerSideProps`。

```jsx filename="components/layout.js"
import useSWR from 'swr'
import Navbar from './navbar'
import Footer from './footer'

export default function Layout({ children }) {
  const { data, error } = useSWR('/api/navigation', fetcher)

  if (error) return <div>Failed to load</div>
  if (!data) return <div>Loading...</div>

  return (
    <>
      <Navbar links={data.links} />
      <main>{children}</main>
      <Footer />
    </>
  )
}
```
