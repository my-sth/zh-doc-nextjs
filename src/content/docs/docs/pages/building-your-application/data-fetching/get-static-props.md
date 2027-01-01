---
title: "getStaticProps"
slug: "docs/pages/building-your-application/data-fetching/get-static-props"
original: "https://nextjs.org/docs/pages/building-your-application/data-fetching/get-static-props"
sourceHash: "a6d2e06a36adf4fd1ca056f635dc0c2309c7b39eb5cb7ec600e60521d36f8668"
---

如果从页面导出名为 `getStaticProps` 的函数（静态站点生成），Next.js 会在构建时使用 `getStaticProps` 返回的 props 预渲染该页面。

```tsx filename="pages/index.tsx" switcher
import type { InferGetStaticPropsType, GetStaticProps } from 'next'

type Repo = {
  name: string
  stargazers_count: number
}

export const getStaticProps = (async (context) => {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  return { props: { repo } }
}) satisfies GetStaticProps<{
  repo: Repo
}>

export default function Page({
  repo,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return repo.stargazers_count
}
```

```jsx filename="pages/index.js" switcher
export async function getStaticProps() {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  return { props: { repo } }
}

export default function Page({ repo }) {
  return repo.stargazers_count
}
```

> 注意，无论哪种渲染方式，所有 `props` 都会传给页面组件，并可在客户端的初始 HTML 中查看。这是为了使页面能够正确[水合（hydration）](https://react.dev/reference/react-dom/hydrate)。务必不要在 `props` 中传递不应让客户端访问的敏感信息。

[`getStaticProps` API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-props/) 涵盖所有可在 `getStaticProps` 中使用的参数和 props。

## 何时应该使用 getStaticProps？ {#when-should-i-use-getstaticprops}

在以下情况下应该使用 `getStaticProps`：

- 渲染页面所需的数据在构建时即可获取，早于用户请求。
- 数据来自无头 CMS。
- 页面必须预渲染（出于 SEO 考虑）且速度非常快。`getStaticProps` 生成 `HTML` 和 `JSON` 文件，这两种文件都可以被 CDN 缓存以提高性能。
- 数据可以公开缓存（不针对特定用户）。在某些特定情况下，可以使用 Proxy 重写路径，从而绕过这一条件。

## getStaticProps 何时运行 {#when-does-getstaticprops-run}

`getStaticProps` 始终在服务端运行，从不会在客户端运行。你可以使用[此工具](https://next-code-elimination.vercel.app/)来验证 `getStaticProps` 中编写的代码已经从客户端 bundle 中移除。

- `getStaticProps` 始终在 `next build` 期间运行。
- 使用 [`fallback: true`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true) 时，`getStaticProps` 在后台运行。
- 使用 [`fallback: blocking`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-blocking) 时，`getStaticProps` 会在初次渲染前被调用。
- 使用 `revalidate` 时，`getStaticProps` 在后台运行。
- 使用 [`revalidate()`](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate) 时，`getStaticProps` 按需在后台运行。

与[增量静态再生成](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)结合使用时，`getStaticProps` 会在旧页面重新验证的过程中于后台运行，并将最新页面提供给浏览器。

`getStaticProps` 不能访问传入请求（例如查询参数或 HTTP 请求头），因为它生成的是静态 HTML。如果页面需要访问请求，请考虑在 `getStaticProps` 之外使用 [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/)。

## 使用 getStaticProps 从 CMS 获取数据 {#using-getstaticprops-to-fetch-data-from-a-cms}

以下示例展示了如何从 CMS 获取博客文章列表。

```tsx filename="pages/blog.tsx" switcher
// posts will be populated at build time by getStaticProps()
export default function Blog({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li>{post.title}</li>
      ))}
    </ul>
  )
}

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries.
export async function getStaticProps() {
  // Call an external API endpoint to get posts.
  // You can use any data fetching library
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      posts,
    },
  }
}
```

```jsx filename="pages/blog.js" switcher
// posts will be populated at build time by getStaticProps()
export default function Blog({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li>{post.title}</li>
      ))}
    </ul>
  )
}

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries.
export async function getStaticProps() {
  // Call an external API endpoint to get posts.
  // You can use any data fetching library
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      posts,
    },
  }
}
```

[`getStaticProps` API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-props/) 涵盖所有可在 `getStaticProps` 中使用的参数和 props。

## 直接编写服务端代码 {#write-server-side-code-directly}

由于 `getStaticProps` 只在服务端运行，因此它永远不会在客户端运行。它甚至不会被打包到浏览器的 JS bundle 中，所以可以直接编写数据库查询，而不用担心它们被发送到浏览器。

这意味着，与其在 `getStaticProps` 中调用一个**API Route**（该 API Route 本身再从外部源获取数据），不如直接在 `getStaticProps` 中编写服务端代码。

考虑下面的示例。API Route 用于从 CMS 获取数据，然后由 `getStaticProps` 直接调用该 API Route。这增加了额外的一次调用，从而降低性能。作为替代，可以使用 `lib/` 目录共享从 CMS 获取数据的逻辑，然后与 `getStaticProps` 共享该逻辑。

```js filename="lib/load-posts.js"
// The following function is shared
// with getStaticProps and API routes
// from a `lib/` directory
export async function loadPosts() {
  // Call an external API endpoint to get posts
  const res = await fetch('https://.../posts/')
  const data = await res.json()

  return data
}
```

```jsx filename="pages/blog.js"
// pages/blog.js
import { loadPosts } from '../lib/load-posts'

// This function runs only on the server side
export async function getStaticProps() {
  // Instead of fetching your `/api` route you can call the same
  // function directly in `getStaticProps`
  const posts = await loadPosts()

  // Props returned will be passed to the page component
  return { props: { posts } }
}
```

或者，如果你**没有**使用 API Routes 获取数据，则可以直接在 `getStaticProps` 中使用 [`fetch()`](https://developer.mozilla.org/docs/Web/API/Fetch_API) API 获取数据。

要验证 Next.js 从客户端 bundle 中删除了哪些内容，可以使用 [next-code-elimination 工具](https://next-code-elimination.vercel.app/)。

## 同时静态生成 HTML 和 JSON {#statically-generates-both-html-and-json}

在构建时预渲染包含 `getStaticProps` 的页面时，除了页面 HTML 文件，Next.js 还会生成一个包含 `getStaticProps` 运行结果的 JSON 文件。

通过 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 或 [`next/router`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 进行客户端路由时会使用这个 JSON 文件。当你导航到使用 `getStaticProps` 预渲染的页面时，Next.js 会获取此 JSON 文件（在构建时预先计算），并将其用作页面组件的 props。这意味着客户端页面切换**不会**调用 `getStaticProps`，因为只会使用导出的 JSON。

使用增量静态生成时，`getStaticProps` 会在后台执行，以生成客户端导航所需的 JSON。你可能会看到对同一页面发起了多次请求，但这是预期行为，不会影响最终用户的性能体验。

## 在哪里可以使用 getStaticProps？ {#where-can-i-use-getstaticprops}

`getStaticProps` 只能从**页面**中导出。**不能**从非页面文件、`_app`、`_document` 或 `_error` 中导出它。

这种限制的一个原因是 React 在页面渲染前需要拥有所有所需数据。

此外，必须将 `getStaticProps` 作为独立函数导出。如果将 `getStaticProps` 添加为页面组件的属性，它将**无法工作**。

> **值得了解**：如果创建了[自定义 App](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)，请确保按照链接文档中所展示的方式将 `pageProps` 传给页面组件，否则 props 将为空。

## 开发期间每次请求都会运行 {#runs-on-every-request-in-development}

在开发环境中（`next dev`），`getStaticProps` 会在每次请求时被调用。

## 预览模式 {#preview-mode}

可以使用[**预览模式**](/zh-doc-nextjs/docs/pages/guides/preview-mode/)临时绕过静态生成，在**请求时**而非构建时渲染页面。例如，你可能正在使用无头 CMS，并希望在草稿发布之前预览它们。
