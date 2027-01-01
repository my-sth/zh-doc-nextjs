---
title: "Form 组件"
slug: "docs/app/api-reference/components/form"
original: "https://nextjs.org/docs/app/api-reference/components/form"
sourceHash: "17d1773683228f8e5f2e1b80db3dc0d1bfbe8dda7312e3abb22caa4c046eea42"
---

`<Form>` 组件扩展了 HTML 的 `<form>` 元素，支持[加载界面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)的[**预取**](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)、提交时的**客户端导航**和**渐进增强**。

对于需要更新 URL 查询参数的表单，它非常实用，因为它减少了实现上述功能所需的样板代码。

基本用法：

```tsx filename="/app/ui/search.tsx" switcher
import Form from 'next/form'

export default function Page() {
  return (
    <Form action="/search">
      {/* On submission, the input value will be appended to
          the URL, e.g. /search?query=abc */}
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

```jsx filename="/app/ui/search.js" switcher
import Form from 'next/form'

export default function Search() {
  return (
    <Form action="/search">
      {/* On submission, the input value will be appended to
          the URL, e.g. /search?query=abc */}
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

## API 参考 {#reference}

`<Form>` 组件的行为取决于 `action` prop 传入的是 `string` 还是 `function`。

- 当 `action` 为**字符串**时，`<Form>` 的行为与使用 **`GET`** 方法的原生 HTML 表单一致。表单数据编码为 URL 查询参数，提交表单时导航到指定 URL。此外，Next.js 还会：
  - 当表单进入可见区域时[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)目标路径，提前加载共享 UI（例如 `layout.js` 和 `loading.js`），从而加快导航速度。
  - 提交表单时执行[客户端导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，而非重新加载整个页面，因此共享 UI 和客户端状态得以保留。
- 当 `action` 为**函数**（Server Action）时，`<Form>` 的行为与 [React 表单](https://react.dev/reference/react-dom/components/form)一致，提交表单时执行对应的 action。

### `action`（字符串）Props {#action-string-props}

当 `action` 为字符串时，`<Form>` 组件支持以下 props：

| Prop | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| `action` | `action="/search"` | `string`（URL 或相对路径） | 是 |
| `replace` | `replace={false}` | `boolean` | - |
| `scroll` | `scroll={true}` | `boolean` | - |
| `prefetch` | `prefetch={true}` | `boolean` | - |

- **`action`**：提交表单时要导航到的 URL 或路径。
  - 空字符串 `""` 表示在更新查询参数后导航到同一路由。
- **`replace`**：替换当前历史记录状态，而不是向[浏览器历史记录](https://developer.mozilla.org/en-US/docs/Web/API/History_API)栈推入新状态。默认值为 `false`。
- **`scroll`**：控制导航时的滚动行为。默认为 `true`，即滚动到新路由顶部，并在前进、后退导航时保持滚动位置。
- **`prefetch`**：控制表单进入用户视口可见区域时是否预取目标路径。默认值为 `true`。

### `action`（函数）Props {#action-function-props}

当 `action` 为函数时，`<Form>` 组件支持以下 prop：

| Prop | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| `action` | `action={myAction}` | `function`（Server Action） | 是 |

- **`action`**：提交表单时调用的 Server Action。更多信息请参阅 [React 文档](https://react.dev/reference/react-dom/components/form#props)。

> **了解一下：** 当 `action` 为函数时，`replace` 和 `scroll` props 会被忽略。

### 注意事项 {#caveats}

- **`formAction`**：可以在 `<button>` 或 `<input type="submit">` 字段中使用，以覆盖 `action` prop。Next.js 将执行客户端导航，但这种方式不支持预取。
  - 使用 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/) 时，也必须将其包含在 `formAction` 路径中。例如 `formAction="/base-path/search"`。
- **`key`**：当 `action` 为字符串时，不支持传入 `key` prop。如果想触发重新渲染或执行数据变更，可以考虑改用函数形式的 `action`。
- **`onSubmit`**：可用于处理表单提交逻辑。但是，调用 `event.preventDefault()` 会覆盖 `<Form>` 的行为，例如导航到指定 URL。
- **[`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method)、[`encType`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#enctype)、[`target`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#target)**：不受支持，因为它们会覆盖 `<Form>` 的行为。
  - 类似地，可以使用 `formMethod`、`formEncType` 和 `formTarget` 分别覆盖 `method`、`encType` 和 `target` prop，但使用这些属性会回退到浏览器原生行为。
  - 如果需要使用这些 props，请改用 HTML 的 `<form>` 元素。
- **`<input type="file">`**：当 `action` 为字符串时，使用这类输入框会与浏览器行为一致，即提交文件名，而非文件对象。

## 示例 {#examples}

### 导航到搜索结果页的搜索表单 {#search-form-that-leads-to-a-search-result-page}

将路径作为 `action` 传入，即可创建导航到搜索结果页的搜索表单：

```tsx filename="/app/page.tsx" switcher
import Form from 'next/form'

export default function Page() {
  return (
    <Form action="/search">
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

```jsx filename="/app/page.js" switcher
import Form from 'next/form'

export default function Page() {
  return (
    <Form action="/search">
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

当用户更新查询输入框并提交表单时，表单数据会被编码为 URL 查询参数，例如 `/search?query=abc`。

> **了解一下：** 如果向 `action` 传入空字符串 `""`，表单将携带更新后的查询参数导航到同一路由。

在结果页中，可以通过 `page.js` 的 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) prop 获取查询内容，并用它从外部来源获取数据。

```tsx filename="/app/search/page.tsx" switcher
import { getSearchResults } from '@/lib/search'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const results = await getSearchResults((await searchParams).query)

  return <div>...</div>
}
```

```jsx filename="/app/search/page.js" switcher
import { getSearchResults } from '@/lib/search'

export default async function SearchPage({ searchParams }) {
  const results = await getSearchResults((await searchParams).query)

  return <div>...</div>
}
```

当 `<Form>` 进入用户视口的可见区域时，`/search` 页面上的共享 UI（例如 `layout.js` 和 `loading.js`）将被预取。提交时，表单将立即导航到新路由，并在获取结果的过程中显示加载界面。可以使用 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 来设计后备 UI：

```tsx filename="/app/search/loading.tsx" switcher
export default function Loading() {
  return <div>Loading...</div>
}
```

```jsx filename="/app/search/loading.js" switcher
export default function Loading() {
  return <div>Loading...</div>
}
```

为覆盖共享 UI 尚未加载完成的情况，你可以使用 [`useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus) 向用户展示即时反馈。

首先，创建一个在表单处于等待状态时显示加载状态的组件：

```tsx filename="/app/ui/search-button.tsx" switcher
'use client'
import { useFormStatus } from 'react-dom'

export default function SearchButton() {
  const status = useFormStatus()
  return (
    <button type="submit">{status.pending ? 'Searching...' : 'Search'}</button>
  )
}
```

```jsx filename="/app/ui/search-button.js" switcher
'use client'
import { useFormStatus } from 'react-dom'

export default function SearchButton() {
  const status = useFormStatus()
  return (
    <button type="submit">{status.pending ? 'Searching...' : 'Search'}</button>
  )
}
```

然后，更新搜索表单页面，使其使用 `SearchButton` 组件：

```tsx filename="/app/page.tsx" switcher
import Form from 'next/form'
import SearchButton from '@/ui/search-button'

export default function Page() {
  return (
    <Form action="/search">
      <input name="query" />
      <SearchButton />
    </Form>
  )
}
```

```jsx filename="/app/page.js" switcher
import Form from 'next/form'
import SearchButton from '@/ui/search-button'

export default function Page() {
  return (
    <Form action="/search">
      <input name="query" />
      <SearchButton />
    </Form>
  )
}
```

### 使用 Server Actions 执行数据变更 {#mutations-with-server-actions}

你可以通过向 `action` prop 传入函数来执行数据变更。

```tsx filename="/app/posts/create/page.tsx" switcher
import Form from 'next/form'
import { createPost } from '@/posts/actions'

export default function Page() {
  return (
    <Form action={createPost}>
      <input name="title" />
      {/* ... */}
      <button type="submit">Create Post</button>
    </Form>
  )
}
```

```jsx filename="/app/posts/create/page.js" switcher
import Form from 'next/form'
import { createPost } from '@/posts/actions'

export default function Page() {
  return (
    <Form action={createPost}>
      <input name="title" />
      {/* ... */}
      <button type="submit">Create Post</button>
    </Form>
  )
}
```

数据变更完成后，通常会重定向到新资源。你可以使用 `next/navigation` 中的 [`redirect`](/zh-doc-nextjs/docs/app/guides/redirecting/) 函数导航到新文章的页面。

> **了解一下：** 由于必须执行 action 才能确定表单提交的“目标”，因此 `<Form>` 无法自动预取共享 UI。

```tsx filename="/app/posts/actions.ts" switcher
'use server'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  // Create a new post
  // ...

  // Redirect to the new post
  redirect(`/posts/${data.id}`)
}
```

```jsx filename="/app/posts/actions.js" switcher
'use server'
import { redirect } from 'next/navigation'

export async function createPost(formData) {
  // Create a new post
  // ...

  // Redirect to the new post
  redirect(`/posts/${data.id}`)
}
```

然后，在新页面中可以使用 `params` prop 获取数据：

```tsx filename="/app/posts/[id]/page.tsx" switcher
import { getPost } from '@/posts/data'

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getPost(id)

  return (
    <div>
      <h1>{data.title}</h1>
      {/* ... */}
    </div>
  )
}
```

```jsx filename="/app/posts/[id]/page.js" switcher
import { getPost } from '@/posts/data'

export default async function PostPage({ params }) {
  const { id } = await params
  const data = await getPost(id)

  return (
    <div>
      <h1>{data.title}</h1>
      {/* ... */}
    </div>
  )
}
```

更多示例请参见[修改数据](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)。
