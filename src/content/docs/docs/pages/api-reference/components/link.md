---
title: "Link"
slug: "docs/pages/api-reference/components/link"
original: "https://nextjs.org/docs/pages/api-reference/components/link"
sourceHash: "14fe3778bf505168492351d5a04e9caabb7fd5e9484d882617e0ff427f614448"
---

`<Link>` 是一个 React 组件，扩展了 HTML `<a>` 元素，提供[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)及路由之间的客户端导航能力。它是 Next.js 中在路由之间导航的主要方式。

基本用法：

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

## 参考 {#reference}

可以向 `<Link>` 组件传递以下属性：

| 属性 | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| [`href`](#href-required) | `href="/dashboard"` | 字符串或对象 | 是 |
| [`as`](#as) | `as="/post/abc"` | 字符串或对象 | - |
| [`replace`](#replace) | `replace={false}` | 布尔值 | - |
| [`scroll`](#scroll) | `scroll={false}` | 布尔值 | - |
| [`prefetch`](#prefetch) | `prefetch={false}` | 布尔值 | - |
| [`shallow`](#shallow) | `shallow={false}` | 布尔值 | - |
| [`locale`](#locale) | `locale="fr"` | 字符串或布尔值 | - |
| [`onNavigate`](#onnavigate) | `onNavigate={(e) => {}}` | 函数 | - |

> **提示**：`<a>` 标签的属性（如 `className` 或 `target="_blank"`）可作为属性传递给 `<Link>`，并会传递给底层 `<a>` 元素。

### `href`（必填） {#href-required}

导航目标的路径或 URL。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

// Navigate to /about?name=test
export default function Home() {
  return (
    <Link
      href={{
        pathname: '/about',
        query: { name: 'test' },
      }}
    >
      About
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

// Navigate to /about?name=test
export default function Home() {
  return (
    <Link
      href={{
        pathname: '/about',
        query: { name: 'test' },
      }}
    >
      About
    </Link>
  )
}
```

### `replace` {#replace}

**默认值为 `false`。** 为 `true` 时，`next/link` 会替换当前历史记录状态，而不是向[浏览器历史记录](https://developer.mozilla.org/docs/Web/API/History_API)栈添加新 URL。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" replace>
      Dashboard
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" replace>
      Dashboard
    </Link>
  )
}
```

### `scroll` {#scroll}

**默认值为 `true`。** Next.js 中 `<Link>` 的默认滚动行为是**保持滚动位置**，类似于浏览器处理后退和前进导航的方式。当导航到新的 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 时，只要该 Page 在视口中可见，就会保持滚动位置不变。不过，如果 Page 在视口中不可见，Next.js 会滚动到第一个 Page 元素的顶部。

当 `scroll = {false}` 时，Next.js 不会尝试滚动到第一个 Page 元素。

> **提示**：Next.js 在管理滚动行为之前会检查是否设置了 `scroll: false`。如果启用了滚动，它会识别与导航相关的 DOM 节点，并检查每个顶层元素。所有不可滚动的元素以及没有渲染 HTML 的元素都会被跳过，包括粘性或固定定位元素，也包括通过 `getBoundingClientRect` 等方式计算出不可见的元素。随后 Next.js 会继续检查兄弟元素，直到识别出一个在视口中可见的可滚动元素。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" scroll={false}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" scroll={false}>
      Dashboard
    </Link>
  )
}
```

### `prefetch` {#prefetch}

当 `<Link />` 组件进入用户视口（初始进入或通过滚动进入）时，就会触发预取。Next.js 在后台预取并加载链接指向的路由（由 `href` 指定）及数据，以提升客户端导航性能。**预取仅在生产环境启用。**

可以向 `prefetch` 属性传递以下值：

- **`true`（默认）**：预取完整路由及其数据。
- `false`：进入视口时不进行预取，但悬停时仍会预取。如果希望完全禁用悬停时的获取，可考虑使用 `<a>` 标签，或[逐步迁移](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/)到 App Router（后者也支持禁用悬停预取）。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" prefetch={false}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" prefetch={false}>
      Dashboard
    </Link>
  )
}
```

### `shallow` {#shallow}

更新当前页面路径而不重新运行 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)、[`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 或 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/)。默认值为 `false`。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" shallow={false}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/dashboard" shallow={false}>
      Dashboard
    </Link>
  )
}
```

### `locale` {#locale}

当前语言区域会自动作为前缀添加。`locale` 允许指定另一种语言区域。当设为 `false` 时，由于默认行为已禁用，`href` 必须包含语言区域。

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <>
      {/* Default behavior: locale is prepended */}
      <Link href="/dashboard">Dashboard (with locale)</Link>

      {/* Disable locale prepending */}
      <Link href="/dashboard" locale={false}>
        Dashboard (without locale)
      </Link>

      {/* Specify a different locale */}
      <Link href="/dashboard" locale="fr">
        Dashboard (French)
      </Link>
    </>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <>
      {/* Default behavior: locale is prepended */}
      <Link href="/dashboard">Dashboard (with locale)</Link>

      {/* Disable locale prepending */}
      <Link href="/dashboard" locale={false}>
        Dashboard (without locale)
      </Link>

      {/* Specify a different locale */}
      <Link href="/dashboard" locale="fr">
        Dashboard (French)
      </Link>
    </>
  )
}
```

### `as` {#as}

可选的路径修饰参数，用于指定浏览器地址栏中显示的路径。在 Next.js 9.5.3 之前，它用于动态路由；请参阅[旧版文档](https://github.com/vercel/next.js/blob/v9.5.2/docs/api-reference/next/link.md#dynamic-routes)了解其工作方式。

当此路径与 `href` 中提供的路径不同时，将使用[旧版文档](https://github.com/vercel/next.js/blob/v9.5.2/docs/api-reference/next/link.md#dynamic-routes)所示的原有 `href`/`as` 行为。

### `onNavigate` {#onnavigate}

在客户端导航期间调用的事件处理程序。处理程序会接收一个包含 `preventDefault()` 方法的事件对象，可在需要时取消导航。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link
      href="/dashboard"
      onNavigate={(e) => {
        // Only executes during SPA navigation
        console.log('Navigating...')

        // Optionally prevent navigation
        // e.preventDefault()
      }}
    >
      Dashboard
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link
      href="/dashboard"
      onNavigate={(e) => {
        // Only executes during SPA navigation
        console.log('Navigating...')

        // Optionally prevent navigation
        // e.preventDefault()
      }}
    >
      Dashboard
    </Link>
  )
}
```

> **提示**：虽然 `onClick` 和 `onNavigate` 可能看起来相似，但它们用途不同。`onClick` 会针对所有点击事件执行，而 `onNavigate` 仅在客户端导航期间运行。几个关键区别：
>
> - 使用修饰键（`Ctrl`/`Cmd` + 点击）时，`onClick` 会执行，但 `onNavigate` 不执行，因为 Next.js 会阻止在新标签页中的默认导航。
> - 外部 URL 不会触发 `onNavigate`，因为它仅用于客户端同源导航。
> - 带 `download` 属性的链接可触发 `onClick`，但不能触发 `onNavigate`，因为浏览器会将链接的 URL 视作下载。

### `transitionTypes` {#transitiontypes}

## 示例 {#examples}

以下示例演示如何在不同场景中使用 `<Link>` 组件。

### 链接到动态路由段 {#linking-to-dynamic-route-segments}

对于[动态路由段](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/#convention)，使用模板字面量创建链接路径会很方便。

例如，可以生成一组指向动态路由 `pages/blog/[slug].js` 的链接。

```tsx filename="pages/blog/index.tsx" switcher
import Link from 'next/link'

function Posts({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}

export default Posts
```

```jsx filename="pages/blog/index.js" switcher
import Link from 'next/link'

function Posts({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}

export default Posts
```

### 滚动到指定 `id` {#scrolling-to-an-id}

如果希望在导航时滚动到特定的 `id`，可以在 URL 末尾添加 `#` 哈希链接，或直接将哈希链接传递给 `href` 属性。这是因为 `<Link>` 会被渲染为 `<a>` 元素。

```jsx
<Link href="/dashboard#settings">Settings</Link>

// Output
<a href="/dashboard#settings">Settings</a>
```

### 传递 URL 对象 {#passing-a-url-object}

`Link` 也可以接收 URL 对象，并自动将它格式化为 URL 字符串：

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

function Home() {
  return (
    <ul>
      <li>
        <Link
          href={{
            pathname: '/about',
            query: { name: 'test' },
          }}
        >
          About us
        </Link>
      </li>
      <li>
        <Link
          href={{
            pathname: '/blog/[slug]',
            query: { slug: 'my-post' },
          }}
        >
          Blog Post
        </Link>
      </li>
    </ul>
  )
}

export default Home
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

function Home() {
  return (
    <ul>
      <li>
        <Link
          href={{
            pathname: '/about',
            query: { name: 'test' },
          }}
        >
          About us
        </Link>
      </li>
      <li>
        <Link
          href={{
            pathname: '/blog/[slug]',
            query: { slug: 'my-post' },
          }}
        >
          Blog Post
        </Link>
      </li>
    </ul>
  )
}

export default Home
```

上述示例包含指向以下目标的链接：

- 预定义的路由：`/about?name=test`
- [动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/#convention)：`/blog/my-post`

可以使用 [Node.js URL 模块文档](https://nodejs.org/api/url.html#url_url_strings_and_url_objects)定义的所有属性。

### 替换 URL 而不是追加 {#replace-the-url-instead-of-push}

`Link` 组件的默认行为是向 `history` 栈中 `push` 一个新 URL。可使用 `replace` 属性来避免添加新记录，如下例所示：

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/about" replace>
      About us
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/about" replace>
      About us
    </Link>
  )
}
```

### 禁用滚动到页面顶部 {#disable-scrolling-to-the-top-of-the-page}

`Link` 的默认行为是滚动到页面顶部。定义了哈希时，它会像普通的 `<a>` 标签一样滚动到特定的 id。为阻止滚动到顶部或哈希目标，可以为 `Link` 添加 `scroll={false}`：

```tsx filename="pages/index.tsx" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/#hashid" scroll={false}>
      Disables scrolling to the top
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
import Link from 'next/link'

export default function Home() {
  return (
    <Link href="/#hashid" scroll={false}>
      Disables scrolling to the top
    </Link>
  )
}
```

### 粘性页眉的滚动偏移 {#scroll-offset-with-sticky-headers}

由于 Next.js 会在查找滚动目标时跳过粘性和固定定位元素，导航后内容可能被粘性页眉遮挡。例如，如果布局包含粘性页眉：

```tsx filename="app/layout.tsx" switcher
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 h-16 bg-white">
          {/* Navigation */}
        </header>
        {children}
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import './globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 h-16 bg-white">
          {/* Navigation */}
        </header>
        {children}
      </body>
    </html>
  )
}
```

可以在滚动容器上使用 [`scroll-padding-top`](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding-top)，为页眉高度预留空间：

```css filename="app/globals.css"
html {
  scroll-padding-top: 64px; /* Match the height of your sticky header */
}
```

这是浏览器用于调整基于滚动的定位偏移的 CSS 属性。每当 Next.js 使用原生 [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) API 时都会生效，包括哈希片段（`#id`）导航。或者，也可在各个目标元素上使用 [`scroll-margin-top`](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top)，而无需设置全局偏移。

### 在 Proxy 中预取链接 {#prefetching-links-in-proxy}

通常会使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 进行身份验证，或实现其他需要将用户重写到不同页面的目的。为了让 `<Link />` 组件正确预取通过 Proxy 重写的链接，需要同时告诉 Next.js 要显示的 URL 和要预取的 URL。这样就能避免为了确定正确的预取路由而向 Proxy 发起不必要的请求。

例如，如果希望提供具有已验证用户视图和访客视图的 `/dashboard` 路由，可以在 Proxy 中添加如下代码，将用户重定向到正确页面：

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const nextUrl = request.nextUrl
  if (nextUrl.pathname === '/dashboard') {
    if (request.cookies.has('authToken')) {
      return NextResponse.rewrite(new URL('/auth/dashboard', request.url))
    } else {
      return NextResponse.rewrite(new URL('/public/dashboard', request.url))
    }
  }
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  const nextUrl = request.nextUrl
  if (nextUrl.pathname === '/dashboard') {
    if (request.cookies.has('authToken')) {
      return NextResponse.rewrite(new URL('/auth/dashboard', request.url))
    } else {
      return NextResponse.rewrite(new URL('/public/dashboard', request.url))
    }
  }
}
```

此时，应该在 `<Link />` 组件中使用以下代码：

```tsx filename="pages/index.tsx" switcher
'use client'

import Link from 'next/link'
import useIsAuthed from './hooks/useIsAuthed' // Your auth hook

export default function Home() {
  const isAuthed = useIsAuthed()
  const path = isAuthed ? '/auth/dashboard' : '/public/dashboard'
  return (
    <Link as="/dashboard" href={path}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="pages/index.js" switcher
'use client'

import Link from 'next/link'
import useIsAuthed from './hooks/useIsAuthed' // Your auth hook

export default function Home() {
  const isAuthed = useIsAuthed()
  const path = isAuthed ? '/auth/dashboard' : '/public/dashboard'
  return (
    <Link as="/dashboard" href={path}>
      Dashboard
    </Link>
  )
}
```

> **提示**：如果使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/#convention)，需要相应调整 `as` 和 `href` 属性。例如，若有 `/dashboard/authed/[user]` 这样的动态路由，希望通过 Proxy 以不同路径展示，可以这样写：<code v-pre>&lt;Link href={{ pathname: &#39;/dashboard/authed/[user]&#39;, query: { user: username } }} as="/dashboard/[user]"&gt;Profile&lt;/Link&gt;</code>。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | App Router 的 `prefetch` 新增 `"shell"`、`"prefetch"` 和 `"navigation"` 值。 |
| `v16.2.0` | 新增 `transitionTypes` 属性。 |
| `v15.4.0` | 新增 `auto`，作为默认 `prefetch` 行为的别名。 |
| `v15.3.0` | 新增 `onNavigate` API。 |
| `v13.0.0` | 不再需要子 `<a>` 标签。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#remove-a-tags-from-link-components) 自动更新代码库。 |
| `v10.0.0` | 指向动态路由的 `href` 属性会自动解析，不再需要 `as` 属性。 |
| `v8.0.0` | 改进预取性能。 |
| `v1.0.0` | 引入 `next/link`。 |
