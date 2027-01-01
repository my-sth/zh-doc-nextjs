---
title: "useRouter"
slug: "docs/app/api-reference/functions/use-router"
original: "https://nextjs.org/docs/app/api-reference/functions/use-router"
sourceHash: "c830315afb82e2aac490ae90f3e4fa57618915d948104263d2fceb7d759e8096"
---

`useRouter` Hook 允许在[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)内部以编程方式切换路由。

> **建议：** 除非有必须使用 `useRouter` 的特定需求，否则请使用 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)进行导航。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

## `useRouter()` {#userouter}

### `router.push()` {#routerpush}

```ts
router.push(href: string, {
  scroll: boolean
  transitionTypes: string[]
})
```

对给定路由执行客户端导航，在[浏览器的历史记录栈](https://developer.mozilla.org/docs/Web/API/History_API)中添加新的条目。可选的 `transitionTypes` 在导航 Transition 内部传递给 [`React.addTransitionType`](https://react.dev/reference/react/addTransitionType)。

### `router.replace()` {#routerreplace}

```ts
router.replace(href: string, {
  scroll: boolean
  transitionTypes: string[]
})
```

对给定路由执行客户端导航，但不在浏览器的历史记录栈中添加新条目。可选的 `transitionTypes` 在导航 Transition 内部传递给 [`React.addTransitionType`](https://react.dev/reference/react/addTransitionType)。

### `router.refresh()` {#routerrefresh}

```ts
router.refresh()
```

刷新当前路由。向服务端发起新请求，重新获取数据并重新渲染服务端组件。客户端合并更新后的 React Server Component 载荷，不会丢失不受影响的客户端 React 状态（例如 `useState`）或浏览器状态（例如滚动位置）。这会清除当前路由的[客户端缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache)，但**不会**使服务端缓存失效。使用 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 来使服务端缓存数据失效。

### `router.prefetch()` {#routerprefetch}

```ts
router.prefetch(
  href: string,
  options?: {
    kind?: 'auto' | 'shell' | 'full' | 'prefetch' | 'navigation'
    onInvalidate?: () => void
  }
)
```

[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)给定路由，以加快客户端页面切换。可选的 `kind` 控制预取路由的范围。可选的 `onInvalidate` 回调会在[预取的数据过期](/zh-doc-nextjs/docs/app/guides/prefetching/#extending-or-ejecting-link)时被调用。

使用[部分预取（Partial Prefetching）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)时，每个 `router.prefetch()` 调用都对应一个 `<Link>` 预取选项：

<div style="overflow-x: auto; width: 100%;">

| `router.prefetch()` 调用 | 等效的 `<Link>` |
| --- | --- |
| `router.prefetch(href)` | `<Link href={href}>` |
| `router.prefetch(href, { kind: 'auto' })` | `<Link href={href}>` |
| `router.prefetch(href, { kind: 'shell' })` | `<Link href={href} prefetch="shell">` |
| `router.prefetch(href, { kind: 'full' })` | `<Link href={href} prefetch={true}>` |
| `router.prefetch(href, { kind: 'prefetch' })` | `<Link href={href} prefetch="prefetch">` |
| `router.prefetch(href, { kind: 'navigation' })` | `<Link href={href} prefetch="navigation">` |

</div>

默认选项、`'auto'` 和 `'shell'` 预取路由的[应用外壳（App Shell）](/zh-doc-nextjs/docs/app/glossary/#app-shell)。`'full'` 和 `'prefetch'` 还会预取每个链接对应的阶段，包括 [`await prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 之后的内容。

`'navigation'` 选项还会预取通过 [`await navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 延后的内容。参见[针对可能发生的导航预取延后内容](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/#prefetching-deferred-content-for-a-likely-navigation)。

### `router.back()` {#routerback}

```ts
router.back()
```

返回浏览器历史记录栈中的上一个路由。

### `router.forward()` {#routerforward}

```ts
router.forward()
```

前进到浏览器历史记录栈中的下一个页面。

`router.back()` 和 `router.forward()` 不触发视图过渡动画。参见[浏览器历史记录导航期间的视图过渡](/zh-doc-nextjs/docs/app/guides/view-transitions/#browser-history-navigation)。

### `router.bfcacheId` {#routerbfcacheid}

作用域为当前路由段的不透明字符串标识符。通过 push 或 replace 导航重新创建其所在的路由段时，该标识符会改变；后退/前进导航、`router.refresh()` 和仅改变查询参数或 hash 的导航期间则保持不变。详情参见下文的 [`bfcacheId`](#bfcacheid)。

> **值得了解：**
>
> - 严禁将不受信任或未经净化的 URL 传递给 `router.push` 或 `router.replace`，因为这可能使站点遭受跨站脚本（XSS）漏洞。例如，传给 `router.push` 或 `router.replace` 的 `javascript:` URL 会在页面上下文中执行。
> - `<Link>` 组件会在路由链接进入视口时自动预取路由。
> - 如果 fetch 请求已缓存，`refresh()` 可能重新产生相同结果。其他请求时 API（例如 `cookies` 和 `headers`）也可能改变响应。
> - `onInvalidate` 回调在每个预取请求中最多调用一次。它表示此时可能需要触发新的预取来更新路由数据。

### 从 `next/router` 迁移 {#migrating-from-nextrouter}

- 使用 App Router 时，应从 `next/navigation` 而不是 `next/router` 导入 `useRouter` Hook。
- `pathname` 字符串已移除，由 [`usePathname()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 取代。
- `query` 对象已移除，由 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 取代。
- `router.events` 已被替换。[参见下文。](#router-events)

[查看完整的迁移指南](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/)。

## 示例 {#examples}

### 路由器事件 {#router-events}

可以通过组合其他客户端组件 Hook（如 `usePathname` 和 `useSearchParams`）来监听页面变化。

```jsx filename="app/components/navigation-events.js"
'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    const url = `${pathname}?${searchParams}`
    console.log(url)
    // You can now use the current URL
    // ...
  }, [pathname, searchParams])

  return null
}
```

然后将其导入布局。

```jsx filename="app/layout.js" highlight={2,10-12}
import { Suspense } from 'react'
import { NavigationEvents } from './components/navigation-events'

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}

        <Suspense fallback={null}>
          <NavigationEvents />
        </Suspense>
      </body>
    </html>
  )
}
```

> **值得了解：** `<NavigationEvents>` 被包裹在 [`Suspense` 边界](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#examples)中，这是因为 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 会在[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)期间引发直到最近 `Suspense` 边界的客户端渲染。它使用[空后备内容](/zh-doc-nextjs/docs/app/guides/streaming/#choosing-a-fallback)，因为记录导航事件没有可见输出。[了解更多](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#behavior)。

### 禁用滚动到顶部 {#disabling-scroll-to-top}

默认情况下，Next.js 导航到新路由时会滚动到页面顶部。可以向 `router.push()` 或 `router.replace()` 传入 `scroll: false` 来禁用此行为。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => router.push('/dashboard', { scroll: false })}
    >
      Dashboard
    </button>
  )
}
```

```jsx filename="app/example-client-component.jsx" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => router.push('/dashboard', { scroll: false })}
    >
      Dashboard
    </button>
  )
}
```

### `bfcacheId` {#bfcacheid}

`router.bfcacheId` 是作用域为当前路由段的不透明字符串标识符。通过 push 或 replace 导航重新创建其所在的路由段时，它会改变；后退/前进导航、`router.refresh()` 和仅改变查询参数或 hash 的导航期间则保持不变。

建议将它用作 React 的 `key`，从而在新导航时不保留状态，同时仍在后退/前进导航中恢复状态：

```tsx filename="app/example/page.tsx"
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const { bfcacheId } = useRouter()
  return <form key={bfcacheId}>{/* ... */}</form>
}
```

启用 `cacheComponents` 时，App Router 使用 React 的 `<Activity>` 在跨路由导航期间保留客户端组件状态。使用 `bfcacheId` 作为组件的 key，会在每次新导航时重置它，同时在浏览器后退/前进导航期间保留其状态。关于不同场景的推荐重置方案，参见[保留 UI 状态](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/)。

> **值得了解：**
> 相比使用 `bfcacheId`，优先考虑在事件处理函数（例如 `onSubmit`）中显式重置状态，或者从数据中派生 key（例如服务端的草稿 ID）。只有不得已时才使用 `bfcacheId`，例如迁移现有代码库时。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | 为 `router.prefetch` 引入 `kind` 选项，取值为 `'auto'`、`'shell'`、`'full'`、`'prefetch'` 和 `'navigation'`。 |
| `v15.4.0` | 为 `router.prefetch` 引入可选的 `onInvalidate` 回调。 |
| `v13.0.0` | 引入来自 `next/navigation` 的 `useRouter`。 |
