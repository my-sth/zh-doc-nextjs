---
title: "useSelectedLayoutSegment"
slug: "docs/app/api-reference/functions/use-selected-layout-segment"
original: "https://nextjs.org/docs/app/api-reference/functions/use-selected-layout-segment"
sourceHash: "2f433d85df051bd78fec88bfb1a5c7ca04279b9f73238f8a2ccadd7cf980f85a"
---

`useSelectedLayoutSegment` 是一个**客户端组件** Hook，用于读取调用它的 Layout **下一层**的当前活动路由段。

它适用于导航 UI，例如父布局中的标签页，根据当前活动的子路由段切换样式。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useSelectedLayoutSegment } from 'next/navigation'

export default function ExampleClientComponent() {
  const segment = useSelectedLayoutSegment()

  return <p>Active segment: {segment}</p>
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useSelectedLayoutSegment } from 'next/navigation'

export default function ExampleClientComponent() {
  const segment = useSelectedLayoutSegment()

  return <p>Active segment: {segment}</p>
}
```

> **值得了解：**
>
> - 因为 `useSelectedLayoutSegment` 是[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) Hook，而 Layout 默认是[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，所以通常通过导入 Layout 的客户端组件来调用 `useSelectedLayoutSegment`。
> - `useSelectedLayoutSegment` 只返回下一层的路由段。若要返回所有活动路由段，参见 [`useSelectedLayoutSegments`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segments/)。
> - 对于[捕获所有路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)的路由，匹配到的路由段作为一个拼接后的字符串返回。例如，给定 `app/blog/[...slug]/page.js`，访问 `/blog/a/b/c` 时从 `app/blog/layout.js` 调用会返回 `'a/b/c'`。

## 参数 {#parameters}

```tsx
const segment = useSelectedLayoutSegment(parallelRouteKey?: string)
```

`useSelectedLayoutSegment` 可以选择接收一个 [`parallelRouteKey`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#with-useselectedlayoutsegments)，从而读取该插槽内的活动路由段。

## 返回值 {#returns}

`useSelectedLayoutSegment` 返回活动路由段的字符串，如果不存在，则返回 `null`。

例如，给定以下 Layout 和 URL，返回的路由段为：

| 布局 | 访问的 URL | 返回的路由段 |
| --- | --- | --- |
| `app/layout.js` | `/` | `null` |
| `app/layout.js` | `/dashboard` | `'dashboard'` |
| `app/dashboard/layout.js` | `/dashboard` | `null` |
| `app/dashboard/layout.js` | `/dashboard/settings` | `'settings'` |
| `app/dashboard/layout.js` | `/dashboard/analytics` | `'analytics'` |
| `app/dashboard/layout.js` | `/dashboard/analytics/monthly` | `'analytics'` |

对于捕获所有路由段的路由（`[...slug]`），返回的路由段包含所有匹配的路径段，拼接为一个字符串：

| 布局 | 访问的 URL | 返回的路由段 |
| --- | --- | --- |
| `app/blog/layout.js` | `/blog/a/b/c` | `'a/b/c'` |

## 行为 {#behavior}

### Cache Components {#cache-components}

启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，`useSelectedLayoutSegment` 可能需要 [`Suspense`](https://react.dev/reference/react/Suspense) 边界。这取决于活动路由段能否在预渲染期间解析。

- **静态路由以及使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的路由**：包括动态参数在内的每个路由段在构建时都已知。活动路由段可在预渲染期间解析，所以 `useSelectedLayoutSegment` 在服务端解析，无需 `Suspense` 边界。
- **包含未被 `generateStaticParams` 覆盖的动态参数的路由**：该参数是直到请求时才可知的[后备参数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/#all-paths-at-build-time)。活动路由段无法在预渲染期间解析，所以 `useSelectedLayoutSegment` 会挂起。将组件或其父组件包裹在 `Suspense` 边界中，以便在预渲染期间渲染后备内容；否则构建失败。

即使调用 `useSelectedLayoutSegment` 的组件本身是静态的，也适用上述规则。例如，父布局中渲染的标签页栏会在其下方任何包含未知动态参数的页面上挂起。为了保持布局其余部分的预渲染状态，将调用 `useSelectedLayoutSegment` 的组件（或其父组件）包裹在带有后备内容的 `Suspense` 边界中。

参见 [Next.js 在 Suspense 外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)，了解完整的修复选项及其取舍。

## 示例 {#examples}

### 创建活动链接组件 {#creating-an-active-link-component}

可以使用 `useSelectedLayoutSegment` 创建活动链接组件，根据活动路由段改变样式。例如博客侧边栏中的精选文章列表：

```tsx filename="app/blog/blog-nav-link.tsx" switcher
'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

// This *client* component will be imported into a blog layout
export default function BlogNavLink({
  slug,
  children,
}: {
  slug: string
  children: React.ReactNode
}) {
  // Navigating to `/blog/hello-world` will return 'hello-world'
  // for the selected layout segment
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

```jsx filename="app/blog/blog-nav-link.js" switcher
'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

// This *client* component will be imported into a blog layout
export default function BlogNavLink({ slug, children }) {
  // Navigating to `/blog/hello-world` will return 'hello-world'
  // for the selected layout segment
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

```tsx filename="app/blog/layout.tsx" switcher
// Import the Client Component into a parent Layout (Server Component)
import BlogNavLink from './blog-nav-link'
import getFeaturedPosts from './get-featured-posts'

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const featuredPosts = await getFeaturedPosts()
  return (
    <div>
      {featuredPosts.map((post) => (
        <div key={post.id}>
          <BlogNavLink slug={post.slug}>{post.title}</BlogNavLink>
        </div>
      ))}
      <div>{children}</div>
    </div>
  )
}
```

```jsx filename="app/blog/layout.js" switcher
// Import the Client Component into a parent Layout (Server Component)
import BlogNavLink from './blog-nav-link'
import getFeaturedPosts from './get-featured-posts'

export default async function Layout({ children }) {
  const featuredPosts = await getFeaturedPosts()
  return (
    <div>
      {featuredPosts.map((post) => (
        <div key={post.id}>
          <BlogNavLink slug={post.slug}>{post.title}</BlogNavLink>
        </div>
      ))}
      <div>{children}</div>
    </div>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `useSelectedLayoutSegment`。 |
