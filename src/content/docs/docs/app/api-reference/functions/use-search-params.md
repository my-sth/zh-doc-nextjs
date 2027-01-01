---
title: "useSearchParams"
slug: "docs/app/api-reference/functions/use-search-params"
original: "https://nextjs.org/docs/app/api-reference/functions/use-search-params"
sourceHash: "d92c9976770f67de077c97bc6ee32e1c698b47770850da1a73aa8fad3dc6c5ed"
---

`useSearchParams` 是一个**客户端组件** Hook，用于读取当前 URL 的**查询字符串**。

`useSearchParams` 返回 [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) 接口的**只读**版本。

```tsx filename="app/dashboard/search-bar.tsx" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // URL -> `/dashboard?search=my-project`
  // `search` -> 'my-project'
  return <>Search: {search}</>
}
```

```jsx filename="app/dashboard/search-bar.js" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // URL -> `/dashboard?search=my-project`
  // `search` -> 'my-project'
  return <>Search: {search}</>
}
```

## 参数 {#parameters}

```tsx
const searchParams = useSearchParams()
```

`useSearchParams` 不接收任何参数。

## 返回值 {#returns}

`useSearchParams` 返回 [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) 接口的**只读**版本，其中包含用于读取 URL 查询字符串的实用方法：

- [`URLSearchParams.get()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/get)：返回与查询参数关联的第一个值。例如：

  | URL | `searchParams.get("a")` |
  | --- | --- |
  | `/dashboard?a=1` | `'1'` |
  | `/dashboard?a=` | `''` |
  | `/dashboard?b=3` | `null` |
  | `/dashboard?a=1&a=2` | `'1'` _- 使用 [`getAll()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/getAll) 获取全部值_ |

- [`URLSearchParams.has()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/has)：返回布尔值，指示给定参数是否存在。例如：

  | URL | `searchParams.has("a")` |
  | --- | --- |
  | `/dashboard?a=1` | `true` |
  | `/dashboard?b=3` | `false` |

- 进一步了解 [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) 的其他**只读**方法，包括 [`getAll()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/getAll)、[`keys()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/keys)、[`values()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/values)、[`entries()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/entries)、[`forEach()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/forEach) 和 [`toString()`](https://developer.mozilla.org/docs/Web/API/URLSearchParams/toString)。

> **值得了解：**
>
> - `useSearchParams` 是[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) Hook，**不支持**在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中使用，以避免在[部分渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)过程中读到过期的值。
> - 如果希望在服务端组件中基于查询参数获取数据，通常更好的选择是读取对应 Page 的 [`searchParams` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)，随后可以通过 props 将其传递给该 Page 内的任何组件（服务端或客户端）。
> - 如果应用包含 `/pages` 目录，`useSearchParams` 将返回 `ReadonlyURLSearchParams | null`。`null` 值用于迁移期间的兼容，因为预渲染未使用 `getServerSideProps` 的页面时无法得知查询参数。

## 行为 {#behavior}

### 预渲染 {#prerendering}

如果路由是[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)的，调用 `useSearchParams` 会使直到最近的 [`Suspense` 边界](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#examples)的客户端组件树在客户端渲染。

这使得路由的一部分可以预渲染，而使用 `useSearchParams` 的动态部分则在客户端渲染。

使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，仅当路由的其余部分已经预渲染，该边界才会在客户端渲染。如果路由中的任何组件读取请求数据，例如 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)，Next.js 就会在请求时使用真实查询参数在服务端渲染该边界。为了让读取 `sessionStorage` 等仅浏览器可用 API 的组件不参与服务端渲染，请使用 [`use(browser())`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)，而不是依赖 `useSearchParams` 的边界行为。

我们建议将使用 `useSearchParams` 的客户端组件包裹在 `<Suspense/>` 边界中。这使得它上方的客户端组件可以预渲染，并作为初始 HTML 的一部分发送。

参见 [Next.js 在 Suspense 外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)，了解完整的修复选项及其取舍。

例如：

```tsx filename="app/dashboard/search-bar.tsx" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // This will not be logged on the server during prerendering
  console.log(search)

  return <>Search: {search}</>
}
```

```jsx filename="app/dashboard/search-bar.js" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // This will not be logged on the server during prerendering
  console.log(search)

  return <>Search: {search}</>
}
```

```tsx filename="app/dashboard/page.tsx" switcher
import { Suspense } from 'react'
import SearchBar from './search-bar'

// This component passed as a fallback to the Suspense boundary
// will be rendered in place of the search bar in the initial HTML.
// When the value is available during React hydration the fallback
// will be replaced with the `<SearchBar>` component.
function SearchBarFallback() {
  return <>placeholder</>
}

export default function Page() {
  return (
    <>
      <nav>
        <Suspense fallback={<SearchBarFallback />}>
          <SearchBar />
        </Suspense>
      </nav>
      <h1>Dashboard</h1>
    </>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { Suspense } from 'react'
import SearchBar from './search-bar'

// This component passed as a fallback to the Suspense boundary
// will be rendered in place of the search bar in the initial HTML.
// When the value is available during React hydration the fallback
// will be replaced with the `<SearchBar>` component.
function SearchBarFallback() {
  return <>placeholder</>
}

export default function Page() {
  return (
    <>
      <nav>
        <Suspense fallback={<SearchBarFallback />}>
          <SearchBar />
        </Suspense>
      </nav>
      <h1>Dashboard</h1>
    </>
  )
}
```

> **值得了解：**
>
> - 开发环境中，路由按需渲染，因此 `useSearchParams` 不会挂起，即使没有 `Suspense`，也可能看起来能够正常运行。
> - 在生产构建期间，如果静态页面中的客户端组件调用了 `useSearchParams`，就必须将其包裹在 `Suspense` 边界内，否则构建会失败，并报告[使用 useSearchParams 时缺少 Suspense 边界](https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout)错误。
> - 如果有意让路由动态渲染，优先在服务端组件中先使用 [`connection`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 函数等待传入请求，这会将其下方的所有内容排除在预渲染之外。参见[动态渲染指南](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)，了解什么因素使路由变为动态路由。
> - 如果已经处于服务端组件 Page 中，考虑使用 [`searchParams` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)，将值传递给客户端组件。
> - 还可以将 Page 的 [`searchParams` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) 直接传给客户端组件，然后使用 React 的 `use()` 解包。但这会挂起，因此应使用 `Suspense` 边界包裹客户端组件。

### 动态渲染 {#dynamic-rendering}

如果路由是动态渲染的，那么在首次对客户端组件进行服务端渲染时，`useSearchParams` 在服务端可用。

例如：

```tsx filename="app/dashboard/search-bar.tsx" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // This will be logged on the server during the initial render
  // and on the client on subsequent navigations.
  console.log(search)

  return <>Search: {search}</>
}
```

```jsx filename="app/dashboard/search-bar.js" switcher
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchBar() {
  const searchParams = useSearchParams()

  const search = searchParams.get('search')

  // This will be logged on the server during the initial render
  // and on the client on subsequent navigations.
  console.log(search)

  return <>Search: {search}</>
}
```

```tsx filename="app/dashboard/page.tsx" switcher
import { connection } from 'next/server'
import SearchBar from './search-bar'

export default async function Page() {
  await connection()
  return (
    <>
      <nav>
        <SearchBar />
      </nav>
      <h1>Dashboard</h1>
    </>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { connection } from 'next/server'
import SearchBar from './search-bar'

export default async function Page() {
  await connection()
  return (
    <>
      <nav>
        <SearchBar />
      </nav>
      <h1>Dashboard</h1>
    </>
  )
}
```

> **值得了解：**
>
> - 此前，可通过在页面中设置 `export const dynamic = 'force-dynamic'` 来强制动态渲染。现在优先使用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)，因为它在语义上将动态渲染与传入请求联系起来。

### 服务端组件 {#server-components}

#### Pages {#pages}

要在 [Pages](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)（服务端组件）中访问查询参数，请使用 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) prop。

#### Layouts {#layouts}

与 Pages 不同，[Layouts](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)（服务端组件）**不会**接收 `searchParams` prop。这是因为共享布局[不会在导航期间重新渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，可能导致导航之间的 `searchParams` 过期。查看[详细解释](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#query-params)。

请改用 Page 的 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) prop，或者在客户端组件中使用 [`useSearchParams`](https://nextjs.org/docs/app/api-reference/functions/use-search-params) Hook，后者将在客户端使用最新的 `searchParams` 重新渲染。

## 示例 {#examples}

### 更新 `searchParams` {#updating-searchparams}

可以使用 [`useRouter`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) 或 [`Link`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 设置新的 `searchParams`。执行导航后，当前 [`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 将收到更新后的 [`searchParams` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

export default function ExampleClientComponent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Get a new searchParams string by merging the current
  // searchParams with a provided key/value pair
  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  return (
    <>
      <p>Sort By</p>

      {/* using useRouter */}
      <button
        onClick={() => {
          // <pathname>?sort=asc
          router.push(pathname + '?' + createQueryString('sort', 'asc'))
        }}
      >
        ASC
      </button>

      {/* using <Link> */}
      <Link
        href={
          // <pathname>?sort=desc
          pathname + '?' + createQueryString('sort', 'desc')
        }
      >
        DESC
      </Link>
    </>
  )
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

export default function ExampleClientComponent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Get a new searchParams string by merging the current
  // searchParams with a provided key/value pair
  const createQueryString = useCallback(
    (name, value) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  return (
    <>
      <p>Sort By</p>

      {/* using useRouter */}
      <button
        onClick={() => {
          // <pathname>?sort=asc
          router.push(pathname + '?' + createQueryString('sort', 'asc'))
        }}
      >
        ASC
      </button>

      {/* using <Link> */}
      <Link
        href={
          // <pathname>?sort=desc
          pathname + '?' + createQueryString('sort', 'desc')
        }
      >
        DESC
      </Link>
    </>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `useSearchParams`。 |
