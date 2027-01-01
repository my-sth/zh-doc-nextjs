---
title: "getStaticProps"
slug: "docs/pages/api-reference/functions/get-static-props"
original: "https://nextjs.org/docs/pages/api-reference/functions/get-static-props"
sourceHash: "97c3a9c4ba9d140800fab688ae5082d74acefdef1d6a5a55c8b638bcf4645fc4"
---

导出名为 `getStaticProps` 的函数，会在构建阶段使用该函数返回的 props 预渲染页面：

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

可以在顶层作用域中导入模块，供 `getStaticProps` 使用。此处使用的导入项**不会打包到客户端**。这意味着可以**直接在 `getStaticProps` 中编写服务端代码**，包括从数据库获取数据。

## Context 参数 {#context-parameter}

`context` 参数是一个包含以下键的对象：

| 名称 | 说明 |
| --- | --- |
| `params` | 包含使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的页面的路由参数。例如，如果页面名为 `[id].js`，则 `params` 的形式为 `{ id: ... }`。应该将它与下文将介绍的 `getStaticPaths` 一起使用。 |
| `preview` | （已弃用，改用 `draftMode`）页面处于[预览模式](/zh-doc-nextjs/docs/pages/guides/preview-mode/)时为 `true`，否则为 `false`。 |
| `previewData` | （已弃用，改用 `draftMode`）由 `setPreviewData` 设置的[预览](/zh-doc-nextjs/docs/pages/guides/preview-mode/)数据。 |
| `draftMode` | 页面处于[草稿模式](/zh-doc-nextjs/docs/pages/guides/draft-mode/)时为 `true`，否则为 `false`。 |
| `locale` | 包含当前语言区域（启用时）。 |
| `locales` | 包含所有支持的语言区域（启用时）。 |
| `defaultLocale` | 包含配置的默认语言区域（启用时）。 |
| `revalidateReason` | 提供调用函数的原因。可以是以下值之一：`"build"`（构建时运行）、`"stale"`（重新验证周期已过，或运行于[开发模式](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/#runs-on-every-request-in-development)）、`"on-demand"`（通过[按需重新验证](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)触发）。 |

## getStaticProps 返回值 {#getstaticprops-return-values}

`getStaticProps` 函数应返回包含 `props`、`redirect` 或 `notFound` 之一的对象，并可附带**可选的** `revalidate` 属性。

### `props` {#props}

`props` 对象由键值对组成，其每个值都会被页面组件接收。它应该是一个[可序列化对象](https://developer.mozilla.org/docs/Glossary/Serialization)，以便所有传递的 props 都能够使用 [`JSON.stringify`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) 序列化。

```jsx
export async function getStaticProps(context) {
  return {
    props: { message: `Next.js is awesome` }, // will be passed to the page component as props
  }
}
```

### `revalidate` {#revalidate}

`revalidate` 属性表示经过多少秒之后可以重新生成页面（默认为 `false`，即不进行重新验证）。

```js
// This function gets called at build time on server-side.
// It may be called again, on a serverless function, if
// revalidation is enabled and a new request comes in
export async function getStaticProps() {
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  return {
    props: {
      posts,
    },
    // Next.js will attempt to re-generate the page:
    // - When a request comes in
    // - At most once every 10 seconds
    revalidate: 10, // In seconds
  }
}
```

进一步了解[增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)。

可以读取 `x-nextjs-cache` 响应头的值，判断使用 ISR 的页面的缓存状态。可能的值如下：

- `MISS`：路径不在缓存中（最多发生一次，即首次访问）。
- `STALE`：路径在缓存中，但已超过重新验证时间，因此将在后台更新。
- `HIT`：路径在缓存中，且尚未超过重新验证时间。

### `notFound` {#notfound}

布尔值 `notFound` 允许页面返回 `404` 状态及 [404 页面](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#404-page)。使用 `notFound: true` 时，即使之前已成功生成过页面，也会返回 `404`。这旨在支持用户生成内容被其作者删除等场景。请注意，`notFound` 遵循[此处描述的](#revalidate)相同 `revalidate` 行为。

```js
export async function getStaticProps(context) {
  const res = await fetch(`https://.../data`)
  const data = await res.json()

  if (!data) {
    return {
      notFound: true,
    }
  }

  return {
    props: { data }, // will be passed to the page component as props
  }
}
```

> **提示**：在 [`fallback: false`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-false) 模式下不需要 `notFound`，因为只会预渲染 `getStaticPaths` 返回的路径。

### `redirect` {#redirect}

`redirect` 对象允许重定向到内部或外部资源，其结构应符合 `{ destination: string, permanent: boolean }`。

在某些少见情况下，可能需要为较旧的 HTTP 客户端指定自定义状态码，以便正常重定向。此时可以使用 `statusCode` 属性替代 `permanent` 属性，**但两者不能同时使用**。也可以设置 `basePath: false`，与 `next.config.js` 中的重定向类似。

```js
export async function getStaticProps(context) {
  const res = await fetch(`https://...`)
  const data = await res.json()

  if (!data) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
        // statusCode: 301
      },
    }
  }

  return {
    props: { data }, // will be passed to the page component as props
  }
}
```

如果在构建时已知重定向，应改为将其添加到 [`next.config.js`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/redirects/) 中。

## 读取文件：使用 `process.cwd()` {#reading-files-use-processcwd}

可以在 `getStaticProps` 中直接从文件系统读取文件。

为此必须获取文件的完整路径。

由于 Next.js 会将代码编译到单独的目录中，因此不能使用 `__dirname`，因为它返回的路径将不同于 Pages Router 中的路径。

可以改用 `process.cwd()`，它会提供运行 Next.js 的目录。

```jsx
import { promises as fs } from 'fs'
import path from 'path'

// posts will be populated at build time by getStaticProps()
function Blog({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li>
          <h3>{post.filename}</h3>
          <p>{post.content}</p>
        </li>
      ))}
    </ul>
  )
}

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries.
export async function getStaticProps() {
  const postsDirectory = path.join(process.cwd(), 'posts')
  const filenames = await fs.readdir(postsDirectory)

  const posts = filenames.map(async (filename) => {
    const filePath = path.join(postsDirectory, filename)
    const fileContents = await fs.readFile(filePath, 'utf8')

    // Generally you would parse/transform the contents
    // For example you can transform markdown to HTML here

    return {
      filename,
      content: fileContents,
    }
  })
  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      posts: await Promise.all(posts),
    },
  }
}

export default Blog
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.4.0` | [App Router](/zh-doc-nextjs/docs/app/getting-started/fetching-data/) 已稳定，提供更简洁的数据获取方式。 |
| `v12.2.0` | [按需增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)已稳定。 |
| `v12.1.0` | 新增[按需增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)（Beta）。 |
| `v10.0.0` | 增加 `locale`、`locales`、`defaultLocale` 和 `notFound` 选项。 |
| `v10.0.0` | 增加 `fallback: 'blocking'` 返回选项。 |
| `v9.5.0` | [增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)已稳定。 |
| `v9.3.0` | 引入 `getStaticProps`。 |
