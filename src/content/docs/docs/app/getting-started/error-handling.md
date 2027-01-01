---
title: "错误处理"
slug: "docs/app/getting-started/error-handling"
original: "https://nextjs.org/docs/app/getting-started/error-handling"
sourceHash: "8ab610e2048a546b7bd00766fe16c2484fcf691d34da1f7774fabfc0abfc326b"
---

错误可分为两类：[预期错误](#handling-expected-errors)和[未捕获的异常](#handling-uncaught-exceptions)。本文将介绍如何在 Next.js 应用中处理这两类错误。

## 处理预期错误 {#handling-expected-errors}

预期错误是指应用正常运行期间可能发生的错误，例如[服务端表单验证](/zh-doc-nextjs/docs/app/guides/forms/)未通过或请求失败。应显式处理这些错误，并将其返回给客户端。

### Server Function {#server-functions}

可以使用 [`useActionState`](https://react.dev/reference/react/useActionState) Hook 处理 [Server Function](https://react.dev/reference/rsc/server-functions) 中的预期错误。

针对这类错误，应避免使用 `try`/`catch` 块和抛出错误，改为将预期错误建模为返回值。

```ts filename="app/actions.ts" switcher
'use server'

export async function createPost(prevState: any, formData: FormData) {
  const title = formData.get('title')
  const content = formData.get('content')

  const res = await fetch('https://api.vercel.app/posts', {
    method: 'POST',
    body: { title, content },
  })
  const json = await res.json()

  if (!res.ok) {
    return { message: 'Failed to create post' }
  }
}
```

```js filename="app/actions.js" switcher
'use server'

export async function createPost(prevState, formData) {
  const title = formData.get('title')
  const content = formData.get('content')

  const res = await fetch('https://api.vercel.app/posts', {
    method: 'POST',
    body: { title, content },
  })
  const json = await res.json()

  if (!res.ok) {
    return { message: 'Failed to create post' }
  }
}
```

将 Action 传给 `useActionState` Hook，可以利用返回的 `state` 展示错误消息。

```tsx filename="app/ui/form.tsx" highlight={11,19} switcher
'use client'

import { useActionState } from 'react'
import { createPost } from '@/app/actions'

const initialState = {
  message: '',
}

export function Form() {
  const [state, formAction, pending] = useActionState(createPost, initialState)

  return (
    <form action={formAction}>
      <label htmlFor="title">Title</label>
      <input type="text" id="title" name="title" required />
      <label htmlFor="content">Content</label>
      <textarea id="content" name="content" required />
      {state?.message && <p aria-live="polite">{state.message}</p>}
      <button disabled={pending}>Create Post</button>
    </form>
  )
}
```

```jsx filename="app/ui/form.js" highlight={11,19} switcher
'use client'

import { useActionState } from 'react'
import { createPost } from '@/app/actions'

const initialState = {
  message: '',
}

export function Form() {
  const [state, formAction, pending] = useActionState(createPost, initialState)

  return (
    <form action={formAction}>
      <label htmlFor="title">Title</label>
      <input type="text" id="title" name="title" required />
      <label htmlFor="content">Content</label>
      <textarea id="content" name="content" required />
      {state?.message && <p aria-live="polite">{state.message}</p>}
      <button disabled={pending}>Create Post</button>
    </form>
  )
}
```

### 服务端组件 {#server-components}

在服务端组件中获取数据时，可以根据响应情况有条件地渲染错误消息或调用 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/) 重定向。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  const res = await fetch(`https://...`)
  const data = await res.json()

  if (!res.ok) {
    return 'There was an error.'
  }

  return '...'
}
```

```jsx filename="app/page.js" switcher
export default async function Page() {
  const res = await fetch(`https://...`)
  const data = await res.json()

  if (!res.ok) {
    return 'There was an error.'
  }

  return '...'
}
```

### 未找到内容 {#not-found}

可以在路由段中调用 [`notFound`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/) 函数，并通过 [`not-found.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/) 文件展示 404 界面。

```tsx filename="app/blog/[slug]/page.tsx" switcher
import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/lib/posts'

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return <div>{post.title}</div>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/lib/posts'

export default async function Page({ params }) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return <div>{post.title}</div>
}
```

```tsx filename="app/blog/[slug]/not-found.tsx" switcher
export default function NotFound() {
  return <div>404 - Page Not Found</div>
}
```

```jsx filename="app/blog/[slug]/not-found.js" switcher
export default function NotFound() {
  return <div>404 - Page Not Found</div>
}
```

## 处理未捕获的异常 {#handling-uncaught-exceptions}

未捕获的异常属于意外错误，表明应用中存在正常流程不应出现的缺陷或问题。应通过抛出错误处理这类情况，随后由错误边界捕获。

### 嵌套错误边界 {#nested-error-boundaries}

Next.js 使用错误边界处理未捕获的异常。错误边界捕获子组件中的错误，并展示 fallback UI（备用界面）来替代发生故障的组件树。

在路由段中添加 [`error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) 文件并导出 React 组件，即可创建错误边界：

```tsx filename="app/dashboard/error.tsx" switcher
'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by re-fetching and re-rendering the segment
          () => retry()
        }
      >
        Try again
      </button>
    </div>
  )
}
```

```jsx filename="app/dashboard/error.js" switcher
'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by re-fetching and re-rendering the segment
          () => retry()
        }
      >
        Try again
      </button>
    </div>
  )
}
```

错误会向上冒泡至最近的父级错误边界。通过在[路由层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)的不同层放置 `error.tsx` 文件，可以进行细粒度错误处理。

:::info[原文图例]
嵌套错误组件的层级结构。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/error-handling#nested-error-boundaries)。
:::

若要实现组件级错误恢复，可以用 [`catchError`](/zh-doc-nextjs/docs/app/api-reference/functions/catchError/) 函数创建能包裹组件树任意部分的错误边界：

```tsx filename="app/custom-error-boundary.tsx" switcher
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

```jsx filename="app/custom-error-boundary.js" switcher
'use client'

import { catchError } from 'next/error'

function ErrorFallback(props, { error, retry }) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

之后，在任意布局或页面中使用返回的组件作为包装组件：

```tsx filename="app/some-component.tsx" switcher
import ErrorBoundary from './custom-error-boundary'

export default function Component({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary title="Dashboard Error">{children}</ErrorBoundary>
}
```

```jsx filename="app/some-component.js" switcher
import ErrorBoundary from './custom-error-boundary'

export default function Component({ children }) {
  return <ErrorBoundary title="Dashboard Error">{children}</ErrorBoundary>
}
```

错误边界不会捕获事件处理函数内部的错误。它们的设计目标是捕获[渲染期间](https://react.dev/reference/react/Component#static-getderivedstatefromerror)的错误，展示**备用界面**而非让整个应用崩溃。

一般而言，错误边界不会处理事件处理函数或异步代码中的错误，因为这些代码在渲染后运行。

要处理这些情况，请手动捕获错误，使用 `useState` 或 `useReducer` 保存错误，然后更新 UI 告知用户。

```tsx
'use client'

import { useState } from 'react'

export function Button() {
  const [error, setError] = useState(null)

  const handleClick = () => {
    try {
      // do some work that might fail
      throw new Error('Exception')
    } catch (reason) {
      setError(reason)
    }
  }

  if (error) {
    /* render fallback UI */
  }

  return (
    <button type="button" onClick={handleClick}>
      Click me
    </button>
  )
}
```

注意，`useTransition` 提供的 `startTransition` 内部未处理的错误会冒泡至最近的错误边界。

```tsx
'use client'

import { useTransition } from 'react'

export function Button() {
  const [pending, startTransition] = useTransition()

  const handleClick = () =>
    startTransition(() => {
      throw new Error('Exception')
    })

  return (
    <button type="button" onClick={handleClick}>
      Click me
    </button>
  )
}
```

### 全局错误 {#global-errors}

虽然相对少见，但即使使用了[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)，也可以通过根 app 目录中的 [`global-error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/#global-error) 文件处理根布局中的错误。全局错误 UI 必须自行定义 `<html>` 和 `<body>` 标签，因为它生效时会替换根布局或模板。

```tsx filename="app/global-error.tsx" switcher
'use client' // Error boundaries must be Client Components

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    // global-error must include html and body tags
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  )
}
```

```jsx filename="app/global-error.js" switcher
'use client' // Error boundaries must be Client Components

export default function GlobalError({ error, retry }) {
  return (
    // global-error must include html and body tags
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  )
}
```

## API 参考 {#api-reference}

阅读 API 参考，进一步了解本文介绍的功能。

- [redirect](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)
- [error.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/)
- [catchError](/zh-doc-nextjs/docs/app/api-reference/functions/catchError/)
- [notFound](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)
- [not-found.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/)
