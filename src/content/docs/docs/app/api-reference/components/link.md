---
title: "Link 组件"
slug: "docs/app/api-reference/components/link"
original: "https://nextjs.org/docs/app/api-reference/components/link"
sourceHash: "6c8bc4257f1d90c2291178b4b3892f90e5fb406b5177fa7d2581aa355a316a39"
---

`<Link>` 是一个扩展 HTML `<a>` 元素的 React 组件，支持路由之间的[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)和客户端导航。它是 Next.js 中在不同路由之间导航的主要方式。

基本用法：

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

## API 参考 {#reference}

可向 `<Link>` 组件传入以下 props：

| Prop | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| [`href`](#href-required) | `href="/dashboard"` | 字符串或对象 | 是 |
| [`replace`](#replace) | `replace={false}` | 布尔值 | - |
| [`scroll`](#scroll) | `scroll={false}` | 布尔值 | - |
| [`prefetch`](#prefetch) | `prefetch={false}` | 布尔值、`"auto"`、`"shell"`、`"prefetch"`、`"navigation"` 或 null | - |
| [`onNavigate`](#onnavigate) | `onNavigate={(e) => {}}` | 函数 | - |
| [`transitionTypes`](#transitiontypes) | `transitionTypes={['slide-in']}` | `string[]` | - |

> **了解一下：** `className` 或 `target="_blank"` 等 `<a>` 标签属性可以作为 props 添加到 `<Link>` 上，并将被传递给底层的 `<a>` 元素。

### `href`（必填） {#href-required}

要导航到的路径或 URL。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

// Navigate to /about?name=test
export default function Page() {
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

```jsx filename="app/page.js" switcher
import Link from 'next/link'

// Navigate to /about?name=test
export default function Page() {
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

**默认为 `false`。** 当为 `true` 时，`next/link` 会替换当前的历史记录状态，而不是向[浏览器历史记录](https://developer.mozilla.org/docs/Web/API/History_API)栈添加新的 URL。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" replace>
      Dashboard
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" replace>
      Dashboard
    </Link>
  )
}
```

### `scroll` {#scroll}

**默认为 `true`。** Next.js 中 `<Link>` 的默认滚动行为是**保持滚动位置**，类似浏览器处理后退和前进导航的方式。当你导航到新的 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 时，只要 Page 在视口中可见，滚动位置就会保持不变。不过，如果 Page 在视口中不可见，Next.js 将滚动到第一个 Page 元素的顶部。

当 `scroll = {false}` 时，Next.js 不会尝试滚动到第一个 Page 元素。

> **了解一下：** Next.js 在管理滚动行为之前会检查是否设置了 `scroll: false`。如果启用了滚动，它会识别与导航相关的 DOM 节点，并检查每一个顶层元素。所有不可滚动的元素以及没有渲染 HTML 的元素都会被跳过，包括 sticky 或 fixed 定位的元素，以及通过 `getBoundingClientRect` 等方法计算为不可见的元素。Next.js 会继续检查兄弟元素，直到找到在视口中可见的可滚动元素。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" scroll={false}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" scroll={false}>
      Dashboard
    </Link>
  )
}
```

### `prefetch` {#prefetch}

当 `<Link />` 组件进入用户的视口时（初次渲染或通过滚动），就会执行预取。Next.js 在后台预取并加载链接指向的路由（由 `href` 指定）及其数据，以提升客户端导航的性能。如果在用户将指针悬停在 `<Link />` 上时，已经预取的数据已过期，Next.js 会尝试重新预取。**预取仅在生产环境中启用。**

`prefetch` prop 可以接受以下值：

- **`"auto"`、`"shell"` 或 `null`（默认值）：** 预取行为取决于路由是静态还是动态的。对于静态路由，会预取完整路由（包括所有数据）。对于动态路由，会预取部分路由，直到最近具有 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#instant-loading-states) 边界的路由片段。
- **`true` 或 `"prefetch"`：** 对静态路由与动态路由均预取完整路由。启用[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)后，预取包含 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell) 和依赖链接 URL 数据的缓存内容。参见[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。
- **`"navigation"`：** 启用部分预取后，预取还会渲染通过 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 延迟的内容，使这些内容在用户执行导航时立即出现。如果这些内容读取 Cookie 等请求数据，则每次这种预取都会针对单个用户和单个链接进行服务器渲染。未启用部分预取时，它的行为与 `true` 一致。参见[为可能发生的导航预取延迟内容](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/#prefetching-deferred-content-for-a-likely-navigation)。
- `false`：无论是进入视口还是指针悬停，都不会进行预取。

`"shell"` 和 `"prefetch"` 分别是默认值和 `true` 的别名。各名称与预取所加载的[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)相对应，与 [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 和 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 函数相似。只有 `"navigation"` 增加了新的行为。

> **启用部分预取后**（[`partialPrefetching: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)）：默认行为会变化。`auto` 预取各路由的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)（路由的静态内容及缓存内容），而不是完整页面。有关完整的行为变更，请参见[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" prefetch={false}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/dashboard" prefetch={false}>
      Dashboard
    </Link>
  )
}
```

### `onNavigate` {#onnavigate}

在客户端导航期间调用的事件处理函数。处理函数会接收一个事件对象，其中包含 `preventDefault()` 方法，允许你在必要时取消导航。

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

> **了解一下：** 虽然 `onClick` 与 `onNavigate` 看起来类似，但用途不同。`onClick` 会在所有点击事件中执行，而 `onNavigate` 只会在客户端导航期间执行。主要区别如下：
>
> - 使用修饰键（`Ctrl`/`Cmd` + 点击）时，`onClick` 会执行，但 `onNavigate` 不会执行，因为 Next.js 针对新标签页阻止默认导航。
> - 外部 URL 不会触发 `onNavigate`，因为它仅适用于客户端同源导航。
> - 具有 `download` 属性的链接会触发 `onClick`，但不会触发 `onNavigate`，因为浏览器会将链接的 URL 视为下载。

### `transitionTypes` {#transitiontypes}

要应用于导航的一组过渡类型。这些类型会在导航 transition 内传给 [`React.addTransitionType`](https://react.dev/reference/react/addTransitionType)，使 [`<ViewTransition>`](https://react.dev/reference/react/ViewTransition) 组件能够根据导航类型应用不同的动画。

这些类型在点击链接进行导航时生效。通过浏览器后退或前进返回时，不会触发视图过渡动画。参见[浏览器历史导航期间的视图过渡](/zh-doc-nextjs/docs/app/guides/view-transitions/#browser-history-navigation)。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/about" transitionTypes={['slide-in']}>
      About
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/about" transitionTypes={['slide-in']}>
      About
    </Link>
  )
}
```

## 示例 {#examples}

以下示例演示如何在不同场景中使用 `<Link>` 组件。

### 链接到动态路由片段 {#linking-to-dynamic-route-segments}

链接到[动态片段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)时，可以使用[模板字面量与插值](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Template_literals)生成链接列表。例如，生成博客文章列表：

```tsx filename="app/blog/post-list.tsx" switcher
import Link from 'next/link'

interface Post {
  id: number
  title: string
  slug: string
}

export default function PostList({ posts }: { posts: Post[] }) {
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
```

```jsx filename="app/blog/post-list.js" switcher
import Link from 'next/link'

export default function PostList({ posts }) {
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
```

### 检查当前激活的链接 {#checking-active-links}

可以使用 [`usePathname()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 确定某个链接是否处于激活状态。例如，要为激活的链接添加一个 class，可以检查当前 `pathname` 是否与链接的 `href` 匹配：

```tsx filename="app/ui/nav-links.tsx" switcher
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

export function Links() {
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

export function Links() {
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

### 滚动到指定 `id` {#scrolling-to-an-id}

如果希望在导航时滚动到特定 `id`，可以在 URL 末尾附加一个 `#` 片段链接，也可以直接将片段链接传给 `href` prop。这是因为 `<Link>` 会渲染为 `<a>` 元素。

```jsx
<Link href="/dashboard#settings">Settings</Link>

// Output
<a href="/dashboard#settings">Settings</a>
```

> **了解一下：**
>
> - 在导航时，如果 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 在视口中不可见，Next.js 将滚动到 Page。

### 替换 URL，而不是推入新 URL {#replace-the-url-instead-of-push}

`Link` 组件的默认行为是将新的 URL `push` 到 `history` 栈中。可以使用 `replace` prop 避免添加新记录，如下例所示：

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/about" replace>
      About us
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/about" replace>
      About us
    </Link>
  )
}
```

### 禁止滚动到页面顶部 {#disable-scrolling-to-the-top-of-the-page}

Next.js 中 `<Link>` 的默认滚动行为是**保持滚动位置**，与浏览器处理后退和前进导航的方式类似。当你导航到新的 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 时，只要 Page 在视口内可见，滚动位置就会保持不变。

不过，如果 Page 在视口内不可见，Next.js 将滚动到第一个 Page 元素的顶部。如果想禁用此行为，可以向 `<Link>` 组件传入 `scroll={false}`，或向 `router.push()` 或 `router.replace()` 传入 `scroll: false`。

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/#hashid" scroll={false}>
      Disables scrolling to the top
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <Link href="/#hashid" scroll={false}>
      Disables scrolling to the top
    </Link>
  )
}
```

使用 `router.push()` 或 `router.replace()`：

```jsx
// useRouter
import { useRouter } from 'next/navigation'

const router = useRouter()

router.push('/dashboard', { scroll: false })
```

### 使用吸顶页头时的滚动偏移 {#scroll-offset-with-sticky-headers}

由于 Next.js 在寻找滚动目标时会跳过 sticky 和 fixed 定位的元素，导航后内容可能出现在吸顶页头的下方，被其遮挡。例如，布局中具有吸顶页头：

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

可以在滚动容器上使用 [`scroll-padding-top`](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding-top)，将页头的高度纳入滚动偏移的计算：

```css filename="app/globals.css"
html {
  scroll-padding-top: 64px; /* Match the height of your sticky header */
}
```

这是浏览器提供的 CSS 属性，用于为基于滚动的定位设置偏移。每当 Next.js 使用原生 [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) API 时（包括通过 URL 片段 `#id` 的导航），此属性都会生效。或者，可以在各个目标元素上使用 [`scroll-margin-top`](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top)，而不设置全局偏移量。

### 在 Proxy 中预取链接 {#prefetching-links-in-proxy}

使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 完成身份验证或其他需要将用户重写到不同页面的任务很常见。为了让 `<Link />` 组件正确预取由 Proxy 重写的链接，需要同时告知 Next.js 用于显示的 URL 和用于预取的 URL。这样可以避免为确定正确的预取路由而向 Proxy 发起不必要的请求。

例如，希望提供一个 `/dashboard` 路由，对已认证用户和访客展示不同的视图，可以在 Proxy 中添加以下代码，将用户导向正确的页面：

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

这种情况下，应在 `<Link />` 组件中使用以下代码：

```tsx filename="app/page.tsx" switcher
'use client'

import Link from 'next/link'
import useIsAuthed from './hooks/useIsAuthed' // Your auth hook

export default function Page() {
  const isAuthed = useIsAuthed()
  const path = isAuthed ? '/auth/dashboard' : '/public/dashboard'
  return (
    <Link as="/dashboard" href={path}>
      Dashboard
    </Link>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import Link from 'next/link'
import useIsAuthed from './hooks/useIsAuthed' // Your auth hook

export default function Page() {
  const isAuthed = useIsAuthed()
  const path = isAuthed ? '/auth/dashboard' : '/public/dashboard'
  return (
    <Link as="/dashboard" href={path}>
      Dashboard
    </Link>
  )
}
```

### 阻止导航 {#blocking-navigation}

可以使用 `onNavigate` prop 在满足特定条件时阻止导航，例如表单中存在未保存的修改。如果需要在应用的多个组件之间阻止导航（例如在编辑表单期间阻止从任意链接导航离开），React Context 提供了一种简洁的方式来共享此阻止状态。首先，创建一个用于追踪导航阻止状态的 context：

```tsx filename="app/contexts/navigation-blocker.tsx" switcher
'use client'

import { createContext, useState, useContext } from 'react'

interface NavigationBlockerContextType {
  isBlocked: boolean
  setIsBlocked: (isBlocked: boolean) => void
}

export const NavigationBlockerContext =
  createContext<NavigationBlockerContextType>({
    isBlocked: false,
    setIsBlocked: () => {},
  })

export function NavigationBlockerProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [isBlocked, setIsBlocked] = useState(false)

  return (
    <NavigationBlockerContext.Provider value={{ isBlocked, setIsBlocked }}>
      {children}
    </NavigationBlockerContext.Provider>
  )
}

export function useNavigationBlocker() {
  return useContext(NavigationBlockerContext)
}
```

```jsx filename="app/contexts/navigation-blocker.js" switcher
'use client'

import { createContext, useState, useContext } from 'react'

export const NavigationBlockerContext = createContext({
  isBlocked: false,
  setIsBlocked: () => {},
})

export function NavigationBlockerProvider({ children }) {
  const [isBlocked, setIsBlocked] = useState(false)

  return (
    <NavigationBlockerContext.Provider value={{ isBlocked, setIsBlocked }}>
      {children}
    </NavigationBlockerContext.Provider>
  )
}

export function useNavigationBlocker() {
  return useContext(NavigationBlockerContext)
}
```

创建一个使用该 context 的表单组件：

```tsx filename="app/components/form.tsx" switcher
'use client'

import { useNavigationBlocker } from '../contexts/navigation-blocker'

export default function Form() {
  const { setIsBlocked } = useNavigationBlocker()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setIsBlocked(false)
      }}
      onChange={() => setIsBlocked(true)}
    >
      <input type="text" name="name" />
      <button type="submit">Save</button>
    </form>
  )
}
```

```jsx filename="app/components/form.js" switcher
'use client'

import { useNavigationBlocker } from '../contexts/navigation-blocker'

export default function Form() {
  const { setIsBlocked } = useNavigationBlocker()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setIsBlocked(false)
      }}
      onChange={() => setIsBlocked(true)}
    >
      <input type="text" name="name" />
      <button type="submit">Save</button>
    </form>
  )
}
```

创建一个可阻止导航的自定义 Link 组件：

```tsx filename="app/components/custom-link.tsx" switcher
'use client'

import Link from 'next/link'
import { useNavigationBlocker } from '../contexts/navigation-blocker'

interface CustomLinkProps extends React.ComponentProps<typeof Link> {
  children: React.ReactNode
}

export function CustomLink({ children, ...props }: CustomLinkProps) {
  const { isBlocked } = useNavigationBlocker()

  return (
    <Link
      onNavigate={(e) => {
        if (
          isBlocked &&
          !window.confirm('You have unsaved changes. Leave anyway?')
        ) {
          e.preventDefault()
        }
      }}
      {...props}
    >
      {children}
    </Link>
  )
}
```

```jsx filename="app/components/custom-link.js" switcher
'use client'

import Link from 'next/link'
import { useNavigationBlocker } from '../contexts/navigation-blocker'

export function CustomLink({ children, ...props }) {
  const { isBlocked } = useNavigationBlocker()

  return (
    <Link
      onNavigate={(e) => {
        if (
          isBlocked &&
          !window.confirm('You have unsaved changes. Leave anyway?')
        ) {
          e.preventDefault()
        }
      }}
      {...props}
    >
      {children}
    </Link>
  )
}
```

创建一个导航组件：

```tsx filename="app/components/nav.tsx" switcher
'use client'

import { CustomLink as Link } from './custom-link'

export default function Nav() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
    </nav>
  )
}
```

```jsx filename="app/components/nav.js" switcher
'use client'

import { CustomLink as Link } from './custom-link'

export default function Nav() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
    </nav>
  )
}
```

最后，在根布局中使用 `NavigationBlockerProvider` 包裹应用，并在页面中使用这些组件：

```tsx filename="app/layout.tsx" switcher
import { NavigationBlockerProvider } from './contexts/navigation-blocker'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <NavigationBlockerProvider>{children}</NavigationBlockerProvider>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { NavigationBlockerProvider } from './contexts/navigation-blocker'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavigationBlockerProvider>{children}</NavigationBlockerProvider>
      </body>
    </html>
  )
}
```

然后，在页面中使用 `Nav` 和 `Form` 组件：

```tsx filename="app/page.tsx" switcher
import Nav from './components/nav'
import Form from './components/form'

export default function Page() {
  return (
    <div>
      <Nav />
      <main>
        <h1>Welcome to the Dashboard</h1>
        <Form />
      </main>
    </div>
  )
}
```

```jsx filename="app/page.js" switcher
import Nav from './components/nav'
import Form from './components/form'

export default function Page() {
  return (
    <div>
      <Nav />
      <main>
        <h1>Welcome to the Dashboard</h1>
        <Form />
      </main>
    </div>
  )
}
```

当表单存在未保存的修改，且用户尝试通过 `CustomLink` 导航离开时，会收到提示，要求确认后才能离开。

### 链接到 Route Handler 和下载地址 {#linking-to-route-handlers-and-downloads}

`<Link>` 假定 `href` 指向页面。如果它实际指向 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，Next.js 可能在[预取](#prefetch)期间，以及点击后导航之前请求该 URL，从而执行相应的 handler。对于文件下载，这可能使 handler 执行多次。对于存在副作用的 handler，例如退出登录，副作用可能在用户点击之前就已发生。

对于 Route Handler、文件下载以及其他非页面 URL，请使用普通的 `<a>` 元素：

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return (
    <a href="/reports/export" download>
      Download CSV
    </a>
  )
}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  return (
    <a href="/reports/export" download>
      Download CSV
    </a>
  )
}
```

> **了解一下：**
>
> - 如果 `<Link>` 具有 `download` 属性，点击它时会跳过客户端导航，交由浏览器下载文件。
> - 用于 `GET` 请求的 Route Handler 应当可以在任意时刻安全执行。对于退出登录等操作，请使用 `POST` 请求，例如通过表单调用 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | 在 App Router 中为 `prefetch` 增加 `"shell"`、`"prefetch"` 和 `"navigation"` 取值。 |
| `v16.2.0` | 新增 `transitionTypes` prop。 |
| `v15.4.0` | 新增 `auto` 作为默认 `prefetch` 行为的别名。 |
| `v15.3.0` | 新增 `onNavigate` API。 |
| `v13.0.0` | 不再要求子元素为 `<a>` 标签。提供 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#remove-a-tags-from-link-components) 自动更新代码库。 |
| `v10.0.0` | 指向动态路由的 `href` props 会自动解析，不再需要 `as` prop。 |
| `v8.0.0` | 改善预取性能。 |
| `v1.0.0` | 引入 `next/link`。 |
