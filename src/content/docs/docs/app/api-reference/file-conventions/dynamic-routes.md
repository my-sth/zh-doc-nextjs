---
title: "动态路由段"
slug: "docs/app/api-reference/file-conventions/dynamic-routes"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes"
sourceHash: "387f5dfd9a0400c38ed4ee143df7917abf1ef2a3c258c9eca2aa41bf02249130"
---

URL 路径是一系列路径片段组成的序列。在 App Router 中，片段可以是**静态的**（精确匹配的字面值），也可以是**动态的**（用于捕获 URL 中的值的占位符）。如果无法预先知道某个片段的值，可定义动态路由段以根据动态数据创建路由。Next.js 通过路径 `params` prop 向页面传递捕获的值，这些值可以在请求时填入，也可以在构建时预渲染。

> **了解一下：** 动态路由段通常也称为路径参数（path params）、路由参数（route params）或 URL 参数（URL params）。

## 约定 {#convention}

将文件夹名称放在方括号中（`[folderName]`），即可创建动态路由段。例如，博客可包含路由 `app/blog/[slug]/page.js`，其中 `[slug]` 就是博客文章的动态路由段。

```tsx filename="app/blog/[slug]/page.tsx" switcher
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <div>My Post: {slug}</div>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export default async function Page({ params }) {
  const { slug } = await params
  return <div>My Post: {slug}</div>
}
```

动态路由段作为 `params` prop 传给 [`layout`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)、[`page`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)、[`route`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 和 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#generatemetadata-function) 函数。

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `app/blog/[slug]/page.js` | `/blog/a` | `{ slug: 'a' }` |
| `app/blog/[slug]/page.js` | `/blog/b` | `{ slug: 'b' }` |
| `app/blog/[slug]/page.js` | `/blog/c` | `{ slug: 'c' }` |

出现在[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)之前的动态路由段是**根参数**，还可以在任意服务器组件中通过 [`next/root-params`](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/) 读取。

### 在客户端组件中 {#in-client-components}

在客户端组件**页面**中，可以使用 [`use`](https://react.dev/reference/react/use) API 访问来自 props 的动态路由段。

```tsx filename="app/blog/[slug]/page.tsx" switcher
'use client'
import { use } from 'react'

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = use(params)

  return (
    <div>
      <p>{slug}</p>
    </div>
  )
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
'use client'
import { use } from 'react'

export default function BlogPostPage({ params }) {
  const { slug } = use(params)

  return (
    <div>
      <p>{slug}</p>
    </div>
  )
}
```

客户端组件也可以使用 [`useParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-params/) Hook，在客户端组件树的任意位置访问 `params`。

### 全匹配路由段（Catch-all Segments） {#catch-all-segments}

通过在方括号内添加省略号 `[...folderName]`，可以扩展动态路由段，使其**匹配后续的所有路由段**。

例如，`app/shop/[...slug]/page.js` 不仅会匹配 `/shop/clothes`，还会匹配 `/shop/clothes/tops`、`/shop/clothes/tops/t-shirts`，依此类推。

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `app/shop/[...slug]/page.js` | `/shop/a` | `{ slug: ['a'] }` |
| `app/shop/[...slug]/page.js` | `/shop/a/b` | `{ slug: ['a', 'b'] }` |
| `app/shop/[...slug]/page.js` | `/shop/a/b/c` | `{ slug: ['a', 'b', 'c'] }` |

### 可选全匹配路由段（Optional Catch-all Segments） {#optional-catch-all-segments}

将参数放在双方括号内（`[[...folderName]]`），可以使全匹配路由段成为**可选的**。

例如，`app/shop/[[...slug]]/page.js` 除了匹配 `/shop/clothes`、`/shop/clothes/tops`、`/shop/clothes/tops/t-shirts`，还**会**匹配 `/shop`。

**全匹配**与**可选全匹配**路由段的区别在于，可选形式也会匹配不包含该参数的路由（即上述示例中的 `/shop`）。

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `app/shop/[[...slug]]/page.js` | `/shop` | `{ slug: undefined }` |
| `app/shop/[[...slug]]/page.js` | `/shop/a` | `{ slug: ['a'] }` |
| `app/shop/[[...slug]]/page.js` | `/shop/a/b` | `{ slug: ['a', 'b'] }` |
| `app/shop/[[...slug]]/page.js` | `/shop/a/b/c` | `{ slug: ['a', 'b', 'c'] }` |

### TypeScript {#typescript}

使用 TypeScript 时，可以根据配置的路由段为 `params` 添加类型。分别使用 [`PageProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper)、[`LayoutProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper) 或 [`RouteContext<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#route-context-helper) 来为 `page`、`layout` 和 `route` 中的 `params` 标注类型。

路由 `params` 的值被定义为 `string`、`string[]` 或 `undefined`（对于可选全匹配路由段），因为它们的值直到运行时才知道。用户可以在地址栏中输入任意 URL，这些宽泛的类型有助于确保应用代码处理所有可能的情况。

| 路由 | `params` 类型定义 |
| --- | --- |
| `app/blog/[slug]/page.js` | `{ slug: string }` |
| `app/shop/[...slug]/page.js` | `{ slug: string[] }` |
| `app/shop/[[...slug]]/page.js` | `{ slug?: string[] }` |
| `app/[categoryId]/[itemId]/page.js` | `{ categoryId: string, itemId: string }` |

如果正在开发一个 `params` 只允许有限数量的有效值的路由，例如具有一组已知语言代码的 `[locale]` 参数，可以使用运行时验证处理用户可能输入的无效 params，并让应用的其余部分使用来自已知集合的更窄类型。

```tsx filename="/app/[locale]/page.tsx"
import { notFound } from 'next/navigation'
import type { Locale } from '@i18n/types'
import { isValidLocale } from '@i18n/utils'

function assertValidLocale(value: string): asserts value is Locale {
  if (!isValidLocale(value)) notFound()
}

export default async function Page(props: PageProps<'/[locale]'>) {
  const { locale } = await props.params // locale is typed as string
  assertValidLocale(locale)
  // locale is now typed as Locale
}
```

## 行为 {#behavior}

- 由于 `params` prop 是 Promise，必须使用 `async`/`await` 或 React 的 use 函数访问其值。
  - 在版本 14 及更早版本中，`params` 是同步 prop。为向后兼容，Next.js 15 中仍可同步访问它，但此行为将在未来弃用。

### 与 Cache Components 配合使用 {#with-cache-components}

在包含动态路由段的页面中使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，params 的处理方式取决于是否使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)。

未使用 `generateStaticParams` 时，预渲染期间参数值未知，因此 params 属于运行时数据。必须将参数访问包裹在 `<Suspense>` 边界内，以提供后备界面。

使用 `generateStaticParams` 时，可提供构建期间可用的示例参数值。构建过程会验证是否正确处理了动态内容和其他运行时 API，然后为示例参数生成静态 HTML 文件。使用运行时参数渲染的页面会在第一次请求成功后保存到磁盘。

以下各节演示这两种模式。

#### 不使用 `generateStaticParams` {#without-generatestaticparams}

所有 params 均为运行时数据。参数访问必须由 Suspense 的后备界面包裹。Next.js 在构建时生成静态 shell，并在每次请求时加载内容。

> **了解一下：**
>
> - 还可使用 [`loading.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 提供页面级后备界面。
> - 在布局中，应避免在顶层 await `params`。这样做会阻止布局的预渲染。应将 params Promise 向下传给需要它的组件，并在那里等待。示例请参见[最大化静态 Shell](/zh-doc-nextjs/docs/app/getting-started/caching/#maximizing-the-static-shell)。

```tsx filename="app/blog/[slug]/page.tsx"
import { Suspense } from 'react'

export default function Page({ params }: PageProps<'/blog/[slug]'>) {
  return (
    <div>
      <h1>Blog Post</h1>
      <Suspense fallback={<div>Loading...</div>}>
        {params.then(({ slug }) => (
          <Content slug={slug} />
        ))}
      </Suspense>
    </div>
  )
}

async function Content({ slug }: { slug: string }) {
  const res = await fetch(`https://api.vercel.app/blog/${slug}`)
  const post = await res.json()

  return (
    <article>
      <h2>{post.title}</h2>
      <p>{post.content}</p>
    </article>
  )
}
```

#### 使用 `generateStaticParams` {#with-generatestaticparams}

预先提供 params，以便在构建时预渲染页面。可以按需求预渲染所有路由或部分路由。

在构建过程中，路由会使用每个示例参数执行，以收集 HTML 结果。如果未正确访问动态内容或运行时数据，构建将失败。

```tsx filename="app/blog/[slug]/page.tsx" highlight={3-5,8,19}
import { Suspense } from 'react'

export async function generateStaticParams() {
  return [{ slug: '1' }, { slug: '2' }, { slug: '3' }]
}

export default async function Page({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params

  return (
    <div>
      <h1>Blog Post</h1>
      <Content slug={slug} />
    </div>
  )
}

async function Content({ slug }: { slug: string }) {
  const post = await getPost(slug)
  return (
    <article>
      <h2>{post.title}</h2>
      <p>{post.content}</p>
    </article>
  )
}

async function getPost(slug: string) {
  'use cache'
  const res = await fetch(`https://api.vercel.app/blog/${slug}`)
  return res.json()
}
```

构建时验证仅涵盖使用示例 params 执行的代码路径。如果路由包含条件逻辑，并在示例中没有包含的某些参数值下访问运行时 API，则这些分支不会在构建时验证：

```tsx filename="app/blog/[slug]/page.tsx"
import { cookies } from 'next/headers'

export async function generateStaticParams() {
  return [{ slug: 'public-post' }, { slug: 'hello-world' }]
}

export default async function Page({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params

  if (slug.startsWith('private-')) {
    // This branch is never executed at build time
    // Runtime requests for 'private-*' slugs will error
    return <PrivatePost slug={slug} />
  }

  return <PublicPost slug={slug} />
}

async function PrivatePost({ slug }: { slug: string }) {
  const token = (await cookies()).get('token')
  // ... fetch and render private post using token for auth
}
```

对于 `generateStaticParams` 未返回的运行时参数，验证在首次请求时执行。上述示例中，以 `private-` 开头的 slug 请求将失败，因为 `PrivatePost` 在没有 Suspense 边界的情况下访问了 `cookies()`。未进入该条件分支的其他运行时参数会成功渲染并保存至磁盘，供后续请求使用。

要解决这个问题，请使用 Suspense 包裹 `PrivatePost`：

```tsx filename="app/blog/[slug]/page.tsx" highlight={13-15}
import { Suspense } from 'react'
import { cookies } from 'next/headers'

export async function generateStaticParams() {
  return [{ slug: 'public-post' }, { slug: 'hello-world' }]
}

export default async function Page({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params

  if (slug.startsWith('private-')) {
    return (
      <Suspense fallback={<div>Loading...</div>}>
        <PrivatePost slug={slug} />
      </Suspense>
    )
  }

  return <PublicPost slug={slug} />
}

async function PrivatePost({ slug }: { slug: string }) {
  const token = (await cookies()).get('token')
  // ... fetch and render private post using token for auth
}
```

## 示例 {#examples}

### 使用 `generateStaticParams` {#with-generatestaticparams-1}

可以使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 函数，在构建时[静态生成](/zh-doc-nextjs/docs/app/glossary/#prerendering)路由，而不是在请求时按需生成。

```tsx filename="app/blog/[slug]/page.tsx" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}
```

在 `generateStaticParams` 函数内部使用 `fetch` 时，请求会[自动去重](/zh-doc-nextjs/docs/app/glossary/#memoization)。这样可避免布局、页面及其他 `generateStaticParams` 函数对相同数据发起多次网络调用，从而加快构建速度。

### 使用 `generateStaticParams` 的动态 GET Route Handler {#dynamic-get-route-handlers-with-generatestaticparams}

`generateStaticParams` 也可与动态 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 配合使用，在构建时静态生成 API 响应：

```ts filename="app/api/posts/[id]/route.ts" switcher
export async function generateStaticParams() {
  const posts: { id: number }[] = await fetch(
    'https://api.vercel.app/blog'
  ).then((res) => res.json())

  return posts.map((post) => ({
    id: `${post.id}`,
  }))
}

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/posts/[id]'>
) {
  const { id } = await params
  const res = await fetch(`https://api.vercel.app/blog/${id}`)

  if (!res.ok) {
    return Response.json({ error: 'Post not found' }, { status: 404 })
  }

  const post = await res.json()
  return Response.json(post)
}
```

```js filename="app/api/posts/[id]/route.js" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://api.vercel.app/blog').then((res) =>
    res.json()
  )

  return posts.map((post) => ({
    id: `${post.id}`,
  }))
}

export async function GET(request, { params }) {
  const { id } = await params
  const res = await fetch(`https://api.vercel.app/blog/${id}`)

  if (!res.ok) {
    return Response.json({ error: 'Post not found' }, { status: 404 })
  }

  const post = await res.json()
  return Response.json(post)
}
```

在该示例中，`generateStaticParams` 返回的所有博客文章 ID 对应的 Route Handler 都将在构建时静态生成。对其他 ID 的请求将在请求时动态处理。

## 下一步 {#next-steps}

有关后续工作的更多信息，推荐阅读以下章节：

- [generateStaticParams](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)：generateStaticParams 函数的 API 参考。
