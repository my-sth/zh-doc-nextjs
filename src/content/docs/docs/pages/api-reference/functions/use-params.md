---
title: "useParams"
slug: "docs/pages/api-reference/functions/use-params"
original: "https://nextjs.org/docs/pages/api-reference/functions/use-params"
sourceHash: "e1dd698054dd1f8bfbff8e07967344bc931852ea35c3bd571237a65f6603c9b1"
---

`useParams` 是一个 Hook，可读取当前 URL 填充的路由[动态参数](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)。

```tsx filename="pages/shop/[slug].tsx" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams<{ slug: string }>()

  if (!params) {
    // Render fallback UI while params are not yet available
    return null
  }

  // Route -> /shop/[slug]
  // URL -> /shop/shoes
  // `params` -> { slug: 'shoes' }
  return <>Shop: {params.slug}</>
}
```

```jsx filename="pages/shop/[slug].js" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams()

  if (!params) {
    // Render fallback UI while params are not yet available
    return null
  }

  // Route -> /shop/[slug]
  // URL -> /shop/shoes
  // `params` -> { slug: 'shoes' }
  return <>Shop: {params.slug}</>
}
```

## 参数 {#parameters}

```tsx
const params = useParams()
```

`useParams` 不接收任何参数。

## 返回值 {#returns}

`useParams` 返回一个包含当前路由已填充的[动态参数](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的对象，或在[预渲染期间](#behavior-during-prerendering)返回 `null`。

- 对象中的每个属性都对应一个当前活跃的动态路由段。
- 属性名为路由段的名称，属性值为路由段填充的内容。
- 根据[动态路由段类型](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)，属性值为 `string` 或 `string` 数组。
- 如果路由不包含动态参数，`useParams` 返回空对象。

例如：

| 路由 | URL | `useParams()` |
| --- | --- | --- |
| `pages/shop/page.js` | `/shop` | `{}` |
| `pages/shop/[slug].js` | `/shop/1` | `{ slug: '1' }` |
| `pages/shop/[tag]/[item].js` | `/shop/1/2` | `{ tag: '1', item: '2' }` |
| `pages/shop/[...slug].js` | `/shop/1/2` | `{ slug: ['1', '2'] }` |

> **提示**：`useParams` 是 [React Hook](https://react.dev/learn#using-hooks)，不能用于类组件。

## 行为 {#behavior}

### 预渲染期间的行为 {#behavior-during-prerendering}

对于[经过静态优化的页面](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)，`useParams` 在初始渲染时返回 `null`。水合之后，等路由器准备就绪，值将更新为实际参数。

这是因为动态路由的参数在静态生成期间无法获知。

```tsx filename="pages/shop/[slug].tsx" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams<{ slug: string }>()

  if (!params) {
    // Return a fallback UI while params are loading
    // This prevents hydration mismatches
    return <ShopPageSkeleton />
  }

  return <>Shop: {params.slug}</>
}
```

```jsx filename="pages/shop/[slug].js" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams()

  if (!params) {
    // Return a fallback UI while params are loading
    // This prevents hydration mismatches
    return <ShopPageSkeleton />
  }

  return <>Shop: {params.slug}</>
}
```

### 与 `getServerSideProps` 配合使用 {#using-with-getserversideprops}

使用 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 时，页面会在每次请求时进行服务端渲染，`useParams` 将立即返回实际参数：

```tsx filename="pages/shop/[slug].tsx" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams<{ slug: string }>()

  // With getServerSideProps, this fallback is never rendered because
  // params is always available on the server. However, keeping
  // the fallback allows this component to be reused on other pages
  // that may not use getServerSideProps.
  if (!params) {
    return null
  }

  return <>Shop: {params.slug}</>
}

export async function getServerSideProps() {
  return { props: {} }
}
```

```jsx filename="pages/shop/[slug].js" switcher
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const params = useParams()

  // With getServerSideProps, this fallback is never rendered because
  // params is always available on the server. However, keeping
  // the fallback allows this component to be reused on other pages
  // that may not use getServerSideProps.
  if (!params) {
    return null
  }

  return <>Shop: {params.slug}</>
}

export async function getServerSideProps() {
  return { props: {} }
}
```

### 与 `router.query` 比较 {#comparison-with-routerquery}

`useParams` 只返回动态路由参数，而 `useRouter` 中的 [`router.query`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object) 同时包含动态参数和查询字符串参数。

```tsx filename="pages/shop/[slug].tsx" switcher
import { useRouter } from 'next/router'
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const router = useRouter()
  const params = useParams()

  // URL -> /shop/shoes?color=red

  // router.query -> { slug: 'shoes', color: 'red' }
  // params -> { slug: 'shoes' }

  // ...
}
```

```jsx filename="pages/shop/[slug].js" switcher
import { useRouter } from 'next/router'
import { useParams } from 'next/navigation'

export default function ShopPage() {
  const router = useRouter()
  const params = useParams()

  // URL -> /shop/shoes?color=red

  // router.query -> { slug: 'shoes', color: 'red' }
  // params -> { slug: 'shoes' }

  // ...
}
```

## 示例 {#examples}

### 与 App Router 共享组件 {#sharing-components-with-app-router}

来自 `next/navigation` 的 `useParams` 在 Pages Router 和 App Router 中均可工作。这使得你可以创建适用于两种上下文的共享组件：

```tsx filename="components/breadcrumb.tsx" switcher
import { useParams } from 'next/navigation'

// This component works in both pages/ and app/
export function Breadcrumb() {
  const params = useParams<{ slug: string }>()

  if (!params) {
    // Fallback for Pages Router during prerendering
    return <nav>Home / ...</nav>
  }

  return <nav>Home / {params.slug}</nav>
}
```

```jsx filename="components/breadcrumb.js" switcher
import { useParams } from 'next/navigation'

// This component works in both pages/ and app/
export function Breadcrumb() {
  const params = useParams()

  if (!params) {
    // Fallback for Pages Router during prerendering
    return <nav>Home / ...</nav>
  }

  return <nav>Home / {params.slug}</nav>
}
```

> **提示**：在 App Router 中使用此组件时，`useParams` 永远不会返回 `null`，因此不会渲染回退分支。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.3.0` | 引入 `useParams`。 |
