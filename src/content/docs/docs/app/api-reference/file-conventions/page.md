---
title: "page.js"
slug: "docs/app/api-reference/file-conventions/page"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/page"
sourceHash: "484967fd5ae71da920c4fb749cf20f36e16411fcedc2a22e12d10580f054248f"
---

`page` 文件允许定义某个路由**独有**的界面。通过从文件中默认导出一个组件，便可以创建页面：

```tsx filename="app/blog/[slug]/page.tsx" switcher
export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  return <h1>My Page</h1>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export default function Page({ params, searchParams }) {
  return <h1>My Page</h1>
}
```

## 了解一下 {#good-to-know}

- `page` 可以使用 `.js`、`.jsx` 或 `.tsx` 文件扩展名。
- `page` 始终是路由子树的**叶节点**。
- 要让路由片段**可公开访问**，必须具有 `page` 文件。
- 页面默认是[服务器组件](https://react.dev/reference/rsc/server-components)，但也可设为[客户端组件](https://react.dev/reference/rsc/use-client)。
- 在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`page.js` 是最内层的文件约定。它被同一路由片段中的 `loading.js`（Suspense 边界）、`error.js`（错误边界）、`template.js` 和 `layout.js` 包裹。

## API 参考 {#reference}

### Props {#props}

#### `params`（可选） {#params-optional}

一个 Promise，兑现为包含从根路由片段直到该页面的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。

```tsx filename="app/shop/[slug]/page.tsx" switcher
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
}
```

```jsx filename="app/shop/[slug]/page.js" switcher
export default async function Page({ params }) {
  const { slug } = await params
}
```

| 示例路由 | URL | `params` |
| --- | --- | --- |
| `app/shop/[slug]/page.js` | `/shop/1` | `Promise<{ slug: '1' }>` |
| `app/shop/[category]/[item]/page.js` | `/shop/1/2` | `Promise<{ category: '1', item: '2' }>` |
| `app/shop/[...slug]/page.js` | `/shop/1/2` | `Promise<{ slug: ['1', '2'] }>` |

- 由于 `params` prop 是 Promise，必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数来访问其值。
  - 在版本 14 及更早版本中，`params` 是同步 prop。为向后兼容，Next.js 15 中仍可以同步访问它，但此行为将在未来弃用。

#### `searchParams`（可选） {#searchparams-optional}

一个 Promise，兑现为包含当前 URL [查询参数](https://developer.mozilla.org/docs/Learn/Common_questions/What_is_a_URL#parameters)的对象。例如：

```tsx filename="app/shop/page.tsx" switcher
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const filters = (await searchParams).filters
}
```

```jsx filename="app/shop/page.js" switcher
export default async function Page({ searchParams }) {
  const filters = (await searchParams).filters
}
```

客户端组件**页面**也可以通过 React 的 [`use`](https://react.dev/reference/react/use) Hook 访问 `searchParams`：

```tsx filename="app/shop/page.tsx" switcher
'use client'
import { use } from 'react'

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const filters = use(searchParams).filters
}
```

```jsx filename="app/shop/page.js" switcher
'use client'
import { use } from 'react'

export default function Page({ searchParams }) {
  const filters = use(searchParams).filters
}
```

| 示例 URL | `searchParams` |
| --- | --- |
| `/shop?a=1` | `Promise<{ a: '1' }>` |
| `/shop?a=1&b=2` | `Promise<{ a: '1', b: '2' }>` |
| `/shop?a=1&a=2` | `Promise<{ a: ['1', '2'] }>` |

- 由于 `searchParams` prop 是 Promise，必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数访问其值。
  - 在版本 14 及更早版本中，`searchParams` 是同步 prop。为向后兼容，Next.js 15 中仍可同步访问它，但此行为将在未来弃用。
- `searchParams` 是一个**[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)**，其值无法提前获知。使用它将使页面在请求时采用**[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)**。
- 在使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，在组件树中访问 `searchParams` 的位置决定了页面中有多少内容可被预渲染。参见[最大化静态 Shell](/zh-doc-nextjs/docs/app/getting-started/caching/#maximizing-the-static-shell)。
- `searchParams` 是普通的 JavaScript 对象，而非 `URLSearchParams` 实例。

### Page Props 辅助类型 {#page-props-helper}

可以使用 `PageProps` 为页面标注类型，从路由字面量中得到强类型的 `params` 和 `searchParams`。`PageProps` 是全局可用的辅助类型。

```tsx filename="app/blog/[slug]/page.tsx"
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const query = await props.searchParams
  return <h1>Blog Post: {slug}</h1>
}
```

> **了解一下：**
>
> - 使用路由字面量（例如 `'/blog/[slug]'`）可为 `params` 提供自动补全和严格的键类型。
> - 路由字面量不包含[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)文件夹。例如，将 `app/(marketing)/blog/[slug]/page.tsx` 的页面类型标注为 `PageProps<'/blog/[slug]'>`。
> - 静态路由的 `params` 解析为 `{}`。
> - 类型在运行 `next dev`、`next build` 或 `next typegen` 时生成。
> - 类型生成后，`PageProps` 辅助类型全局可用，无需导入。

## 示例 {#examples}

### 根据 `params` 显示内容 {#displaying-content-based-on-params}

使用[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)，可以根据 `params` prop 为页面显示或获取特定内容。

```tsx filename="app/blog/[slug]/page.tsx" switcher
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <h1>Blog Post: {slug}</h1>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export default async function Page({ params }) {
  const { slug } = await params
  return <h1>Blog Post: {slug}</h1>
}
```

### 使用 `searchParams` 处理筛选 {#handling-filtering-with-searchparams}

可以使用 `searchParams` prop，根据 URL 查询字符串处理筛选、分页或排序。

```tsx filename="app/shop/page.tsx" switcher
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { page = '1', sort = 'asc', query = '' } = await searchParams

  return (
    <div>
      <h1>Product Listing</h1>
      <p>Search query: {query}</p>
      <p>Current page: {page}</p>
      <p>Sort order: {sort}</p>
    </div>
  )
}
```

```jsx filename="app/shop/page.js" switcher
export default async function Page({ searchParams }) {
  const { page = '1', sort = 'asc', query = '' } = await searchParams

  return (
    <div>
      <h1>Product Listing</h1>
      <p>Search query: {query}</p>
      <p>Current page: {page}</p>
      <p>Sort order: {sort}</p>
    </div>
  )
}
```

### 在客户端组件中读取 `searchParams` 和 `params` {#reading-searchparams-and-params-in-client-components}

要在客户端组件（不能为 `async`）中使用 `searchParams` 和 `params`，可以使用 React 的 [`use`](https://react.dev/reference/react/use) 函数读取 Promise：

```tsx filename="app/page.tsx" switcher
'use client'

import { use } from 'react'

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { slug } = use(params)
  const { query } = use(searchParams)
}
```

```js filename="app/page.js" switcher
'use client'

import { use } from 'react'

export default function Page({ params, searchParams }) {
  const { slug } = use(params)
  const { query } = use(searchParams)
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `params` 和 `searchParams` 现在是 Promise。提供 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150)。 |
| `v13.0.0` | 引入 `page`。 |
