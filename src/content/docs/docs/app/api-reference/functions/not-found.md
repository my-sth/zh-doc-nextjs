---
title: "notFound"
slug: "docs/app/api-reference/functions/not-found"
original: "https://nextjs.org/docs/app/api-reference/functions/not-found"
sourceHash: "e4c2067b66735b93c3fdd31a37557838c0c05e842290e4bda4fcb824366a4745"
---

`notFound` 函数抛出错误并渲染 not-found UI，适合在应用中处理缺失的资源。可以使用 [`not-found.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/)自定义 UI。

调用 `notFound()` 会抛出 `NEXT_HTTP_ERROR_FALLBACK;404` 错误，并终止抛出该错误的路由段的渲染。Next.js 还会注入 `<meta name="robots" content="noindex" />` 标签，使页面不被索引。因为它通过抛出错误工作，所以请在渲染路径中调用它：在组件内，或组件通过 `await` 等待的函数内。如果在未等待的 Promise 中调用它，错误将在没有捕获者的地方抛出，且不会渲染 not-found UI（开发环境中服务器记录 `⨯ unhandledRejection: NEXT_HTTP_ERROR_FALLBACK;404`）。

`notFound()` 可在[服务器组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)和[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中调用。

```tsx filename="app/user/[id]/page.tsx" switcher
import { notFound } from 'next/navigation'

async function fetchUser(id: string) {
  const res = await fetch('https://...')
  if (!res.ok) return undefined
  return res.json()
}

export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await fetchUser(id)

  if (!user) {
    notFound()
  }

  // ...
}
```

```jsx filename="app/user/[id]/page.js" switcher
import { notFound } from 'next/navigation'

async function fetchUser(id) {
  const res = await fetch('https://...')
  if (!res.ok) return undefined
  return res.json()
}

export default async function Profile({ params }) {
  const { id } = await params
  const user = await fetchUser(id)

  if (!user) {
    notFound()
  }

  // ...
}
```

## 注意事项 {#good-to-know}

无需编写 `return notFound()`。仅调用它就足够，因为它会抛出异常并停止函数执行。TypeScript 可从其 [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never) 返回类型理解这一点，因此先检查的值在后续代码中仍会保持类型收窄：

```tsx
// fetchUser resolves to a user object, or undefined
const user = await fetchUser(id)

if (!user) {
  notFound()
}

// user is defined here
return <Profile user={user} />
```

与任何异常一样，它沿调用栈向上传播，直到被捕获。在调用外包裹 `try/catch` 会抑制异常，使 not-found UI 无法渲染。若需捕获调用附近的错误，请使用 [`unstable_rethrow`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_rethrow/) 让中断信号优先继续传播。

## 示例 {#examples}

### 在流式传输开始后调用 `notFound()` {#calling-notfound-after-streaming-has-started}

为了在数据加载时保持页面外壳与加载 UI 可见，请在包裹于 [`<Suspense>`](https://react.dev/reference/react/Suspense) 的组件中进行存在性检查，而不是阻塞整个路由。惯用做法是在数据访问函数本身进行检查，并由需要数据的组件等待该函数：

```tsx filename="app/blog/[slug]/page.tsx" switcher highlight={8}
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

async function getPost(slug: string) {
  const res = await fetch(`https://api.example.com/posts/${slug}`)
  if (res.status === 404) {
    notFound()
  }
  if (!res.ok) {
    throw new Error(`Failed to load post: ${res.status}`)
  }
  return res.json()
}

async function Article({ slug }: { slug: string }) {
  const post = await getPost(slug)
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  )
}

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params

  return (
    <section>
      <Link href="/blog">Blog</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <Article slug={slug} />
      </Suspense>
    </section>
  )
}
```

```jsx filename="app/blog/[slug]/page.js" switcher highlight={8}
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

async function getPost(slug) {
  const res = await fetch(`https://api.example.com/posts/${slug}`)
  if (res.status === 404) {
    notFound()
  }
  if (!res.ok) {
    throw new Error(`Failed to load post: ${res.status}`)
  }
  return res.json()
}

async function Article({ slug }) {
  const post = await getPost(slug)
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  )
}

export default async function PostPage({ params }) {
  const { slug } = await params

  return (
    <section>
      <Link href="/blog">Blog</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <Article slug={slug} />
      </Suspense>
    </section>
  )
}
```

当文章不存在时，`getPost` 调用 `notFound()`，从而抛出异常。因为此操作发生在渲染期间，异常会传播到最近的 [`not-found`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/) 边界。即使页面外壳已发送，该边界也会渲染以替代流式传入的内容。

在路由旁添加 `not-found.tsx` 来定义此 UI。如果未添加，将渲染最近的父级 `not-found` 边界，最终回退至 Next.js 默认的 404 页面：

```tsx filename="app/blog/[slug]/not-found.tsx" switcher
export default function NotFound() {
  return (
    <section>
      <h1>Post not found</h1>
      <p>The post you're looking for doesn't exist.</p>
    </section>
  )
}
```

```jsx filename="app/blog/[slug]/not-found.js" switcher
export default function NotFound() {
  return (
    <section>
      <h1>Post not found</h1>
      <p>The post you're looking for doesn't exist.</p>
    </section>
  )
}
```

响应会在 `notFound()` 运行之前，从 `<Suspense>` 边界开始流式传输，因此仍保持 `200` 状态。Next.js 会添加 `noindex` 标签。

当 `notFound()` 在响应开始前（包括预渲染期间）运行时，返回 `404`。参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

### 从路由处理器返回 404 {#serving-a-404-from-a-route-handler}

`notFound()` 也适用于[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，向调用方返回 `404`。

```tsx filename="app/api/posts/[slug]/route.ts" switcher
import { NextResponse } from 'next/server'
import { notFound } from 'next/navigation'

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/posts/[slug]'>
) {
  const { slug } = await params
  const res = await fetch(`https://api.example.com/posts/${slug}`)
  if (!res.ok) {
    notFound()
  }
  return NextResponse.json(await res.json())
}
```

```jsx filename="app/api/posts/[slug]/route.js" switcher
import { NextResponse } from 'next/server'
import { notFound } from 'next/navigation'

export async function GET(request, { params }) {
  const { slug } = await params
  const res = await fetch(`https://api.example.com/posts/${slug}`)
  if (!res.ok) {
    notFound()
  }
  return NextResponse.json(await res.json())
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `notFound`。 |

- [not-found.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/)：not-found.js 文件的 API 参考。
- [forbidden](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)：forbidden 函数的 API 参考。
- [unauthorized](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/)：unauthorized 函数的 API 参考。
