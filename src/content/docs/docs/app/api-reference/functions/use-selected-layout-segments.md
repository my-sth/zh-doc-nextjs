---
title: "useSelectedLayoutSegments"
slug: "docs/app/api-reference/functions/use-selected-layout-segments"
original: "https://nextjs.org/docs/app/api-reference/functions/use-selected-layout-segments"
sourceHash: "934f1bf5088f8dfbd56359337d20b6d1e2d7bead93c14fd64328a9466ab20689"
---

`useSelectedLayoutSegments` 是一个**客户端组件** Hook，用于读取调用它的 Layout **下方**的活动路由段。

它适用于在父 Layout 内创建需要了解活动子路由段的 UI，例如面包屑导航。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useSelectedLayoutSegments } from 'next/navigation'

export default function ExampleClientComponent() {
  const segments = useSelectedLayoutSegments()

  return (
    <ul>
      {segments.map((segment, index) => (
        <li key={index}>{segment}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useSelectedLayoutSegments } from 'next/navigation'

export default function ExampleClientComponent() {
  const segments = useSelectedLayoutSegments()

  return (
    <ul>
      {segments.map((segment, index) => (
        <li key={index}>{segment}</li>
      ))}
    </ul>
  )
}
```

> **值得了解：**
>
> - 因为 `useSelectedLayoutSegments` 是[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) Hook，而 Layout 默认是[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，所以通常通过导入 Layout 的客户端组件来调用 `useSelectedLayoutSegments`。
> - 返回的路由段包含[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)，但你可能不希望它们出现在 UI 中。可以使用数组的 [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) 方法移除以括号开头的项目。
> - 对于[捕获所有路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)的路由，匹配到的路由段作为一个拼接后的字符串返回在数组中。例如，给定 `app/blog/[...slug]/page.js`，访问 `/blog/a/b/c` 时从 `app/layout.js` 调用会返回 `['blog', 'a/b/c']`，而不是 `['blog', 'a', 'b', 'c']`。

## 参数 {#parameters}

```tsx
const segments = useSelectedLayoutSegments(parallelRouteKey?: string)
```

`useSelectedLayoutSegments` 可以选择接收一个 [`parallelRouteKey`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#with-useselectedlayoutsegments)，从而读取该插槽内的活动路由段。

## 返回值 {#returns}

`useSelectedLayoutSegments` 返回一个字符串数组，包含从调用此 Hook 的布局下一层开始的活动路由段。如果没有活动路由段，则返回空数组。

例如，给定以下 Layout 和 URL，返回的路由段为：

| 布局 | 访问的 URL | 返回的路由段 |
| --- | --- | --- |
| `app/layout.js` | `/` | `[]` |
| `app/layout.js` | `/dashboard` | `['dashboard']` |
| `app/layout.js` | `/dashboard/settings` | `['dashboard', 'settings']` |
| `app/dashboard/layout.js` | `/dashboard` | `[]` |
| `app/dashboard/layout.js` | `/dashboard/settings` | `['settings']` |

对于捕获所有路由段的路由（`[...slug]`），所有匹配的路径段会拼接成一个字符串，作为数组中的一项返回：

| 布局 | 访问的 URL | 返回的路由段 |
| --- | --- | --- |
| `app/layout.js` | `/blog/a/b/c` | `['blog', 'a/b/c']` |
| `app/blog/layout.js` | `/blog/a/b/c` | `['a/b/c']` |

## 行为 {#behavior}

### Cache Components {#cache-components}

启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，`useSelectedLayoutSegments` 可能需要 [`Suspense`](https://react.dev/reference/react/Suspense) 边界。这取决于活动路由段能否在预渲染期间解析。

- **静态路由以及使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的路由**：包括动态参数在内的每个路由段在构建时都已知。活动路由段可在预渲染期间解析，所以 `useSelectedLayoutSegments` 在服务端解析，无需 `Suspense` 边界。
- **包含未被 `generateStaticParams` 覆盖的动态参数的路由**：该参数是直到请求时才可知的[后备参数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/#all-paths-at-build-time)。活动路由段无法在预渲染期间解析，所以 `useSelectedLayoutSegments` 会挂起。将组件或其父组件包裹在 `Suspense` 边界中，以便在预渲染期间渲染后备内容；否则构建失败。

即使调用 `useSelectedLayoutSegments` 的组件本身是静态的，也适用上述规则。例如，父布局中渲染的面包屑组件会在其下方任何包含未知动态参数的页面上挂起。为了保持布局其余部分的预渲染状态，将调用 `useSelectedLayoutSegments` 的组件（或其父组件）包裹在带有后备内容的 `Suspense` 边界中。

参见 [Next.js 在 Suspense 外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)，了解完整的修复选项及其取舍。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `useSelectedLayoutSegments`。 |
