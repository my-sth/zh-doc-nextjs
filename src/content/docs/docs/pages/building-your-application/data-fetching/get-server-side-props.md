---
title: "getServerSideProps"
slug: "docs/pages/building-your-application/data-fetching/get-server-side-props"
original: "https://nextjs.org/docs/pages/building-your-application/data-fetching/get-server-side-props"
sourceHash: "f42c7f9c006d5c227e035fd2bf06019e38cb2bc61b6865d750cc1b6a1f614fb5"
---

`getServerSideProps` 是 Next.js 的一个函数，可在请求时获取数据并渲染页面内容。

## 示例 {#example}

可以通过从页面组件所在文件导出 `getServerSideProps` 来使用它。以下示例展示如何在 `getServerSideProps` 中从第三方 API 获取数据，并将数据作为 props 传给页面：

```tsx filename="pages/index.tsx" switcher
import type { InferGetServerSidePropsType, GetServerSideProps } from 'next'

type Repo = {
  name: string
  stargazers_count: number
}

export const getServerSideProps = (async () => {
  // Fetch data from external API
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo: Repo = await res.json()
  // Pass data to the page via props
  return { props: { repo } }
}) satisfies GetServerSideProps<{ repo: Repo }>

export default function Page({
  repo,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <p>{repo.stargazers_count}</p>
    </main>
  )
}
```

```jsx filename="pages/index.js" switcher
export async function getServerSideProps() {
  // Fetch data from external API
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  // Pass data to the page via props
  return { props: { repo } }
}

export default function Page({ repo }) {
  return (
    <main>
      <p>{repo.stargazers_count}</p>
    </main>
  )
}
```

## 何时应该使用 `getServerSideProps`？ {#when-should-i-use-getserversideprops}

如果需要渲染依赖个性化用户数据，或必须在请求时才能确定的信息的页面，则应该使用 `getServerSideProps`。例如 `authorization` 请求头或地理位置。

如果不需要在请求时获取数据，或者更希望缓存数据和预渲染的 HTML，我们建议使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)。

## 行为 {#behavior}

- `getServerSideProps` 在服务端运行。
- `getServerSideProps` 只能从**页面**导出。
- `getServerSideProps` 返回 JSON。
- 当用户访问页面时，会在请求时使用 `getServerSideProps` 获取数据，并使用这些数据渲染页面的初始 HTML。
- 传给页面组件的 `props` 可作为初始 HTML 的一部分在客户端被查看。这是为了使页面能够正确[水合（hydration）](https://react.dev/reference/react-dom/hydrate)。务必不要在 `props` 中传递客户端不应访问的敏感信息。
- 当用户通过 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 或 [`next/router`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 访问页面时，Next.js 会向服务端发送 API 请求，在服务端运行 `getServerSideProps`。
- 使用 `getServerSideProps` 时无需调用 Next.js [API Route](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/) 获取数据，因为该函数在服务端运行。作为替代，可以直接在 `getServerSideProps` 中调用 CMS、数据库或其他第三方 API。

> **值得了解**：
>
> - 关于 `getServerSideProps` 可使用的参数和 props，请参阅 [`getServerSideProps` API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/get-server-side-props/)。
> - 可以使用 [next-code-elimination 工具](https://next-code-elimination.vercel.app/)验证 Next.js 从客户端 bundle 中删除了哪些内容。

## 错误处理 {#error-handling}

如果 `getServerSideProps` 内部抛出错误，将显示 `pages/500.js` 文件。请参阅 [500 页面文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#500-page)，了解如何创建它。开发期间不会使用此文件，而是显示开发环境的错误覆盖层。

## 边缘情况 {#edge-cases}

### 服务端渲染（SSR）中的缓存 {#caching-with-server-side-rendering-ssr}

可以在 `getServerSideProps` 内使用缓存响应头（`Cache-Control`）来缓存动态响应。例如，使用 [`stale-while-revalidate`](https://web.dev/stale-while-revalidate/)。

```jsx
// This value is considered fresh for ten seconds (s-maxage=10).
// If a request is repeated within the next 10 seconds, the previously
// cached value will still be fresh. If the request is repeated before 59 seconds,
// the cached value will be stale but still render (stale-while-revalidate=59).
//
// In the background, a revalidation request will be made to populate the cache
// with a fresh value. If you refresh the page, you will see the new value.
export async function getServerSideProps({ req, res }) {
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=10, stale-while-revalidate=59'
  )

  return {
    props: {},
  }
}
```

不过，在采用 `cache-control` 之前，我们建议先考虑 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 与 [ISR](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/) 结合是否更适合你的使用场景。
