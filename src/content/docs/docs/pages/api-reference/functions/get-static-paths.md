---
title: "getStaticPaths"
slug: "docs/pages/api-reference/functions/get-static-paths"
original: "https://nextjs.org/docs/pages/api-reference/functions/get-static-paths"
sourceHash: "6f4664f36f06a681ffd10e58096e3d028a3c5b0432e33f3381f5d7cfdce190d0"
---

当使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的页面导出名为 `getStaticPaths` 的函数时，Next.js 会静态预渲染 `getStaticPaths` 指定的所有路径。

```tsx filename="pages/repo/[name].tsx" switcher
import type {
  InferGetStaticPropsType,
  GetStaticProps,
  GetStaticPaths,
} from 'next'

type Repo = {
  name: string
  stargazers_count: number
}

export const getStaticPaths = (async () => {
  return {
    paths: [
      {
        params: {
          name: 'next.js',
        },
      }, // See the "paths" section below
    ],
    fallback: true, // false or "blocking"
  }
}) satisfies GetStaticPaths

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

```jsx filename="pages/repo/[name].js" switcher
export async function getStaticPaths() {
  return {
    paths: [
      {
        params: {
          name: 'next.js',
        },
      }, // See the "paths" section below
    ],
    fallback: true, // false or "blocking"
  }
}

export async function getStaticProps() {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  return { props: { repo } }
}

export default function Page({ repo }) {
  return repo.stargazers_count
}
```

## getStaticPaths 返回值 {#getstaticpaths-return-values}

`getStaticPaths` 函数应返回一个包含以下**必填**属性的对象：

### `paths` {#paths}

`paths` 键决定哪些路径会被预渲染。例如，假设有一个名为 `pages/posts/[id].js`、使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的页面。如果从该页面导出 `getStaticPaths` 并为 `paths` 返回如下内容：

```js
return {
  paths: [
    { params: { id: '1' }},
    {
      params: { id: '2' },
      // with i18n configured the locale for the path can be returned as well
      locale: "en",
    },
  ],
  fallback: ...
}
```

那么，Next.js 会在 `next build` 期间使用 `pages/posts/[id].js` 中的页面组件，静态生成 `/posts/1` 和 `/posts/2`。

每个 `params` 对象的值必须与页面名称中使用的参数相匹配：

- 如果页面名为 `pages/posts/[postId]/[commentId]`，那么 `params` 应包含 `postId` 和 `commentId`。
- 如果页面名称使用类似 `pages/[...slug]` 的[捕获所有路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/#catch-all-segments)，则 `params` 应包含 `slug`（一个数组）。如果此数组为 `['hello', 'world']`，则 Next.js 会静态生成 `/hello/world` 页面。
- 如果页面使用[可选捕获所有路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/#optional-catch-all-segments)，使用 `null`、`[]`、`undefined` 或 `false` 渲染最根层路由。例如，在 `pages/[[...slug]]` 中提供 `slug: false`，Next.js 会静态生成页面 `/`。

`params` 字符串**区分大小写**，理想情况下应对其进行规范化，以确保正确生成路径。例如，某个参数返回 `WoRLD` 时，只有实际访问的路径为 `WoRLD` 才会匹配，而不是 `world` 或 `World`。

当[配置了国际化](/zh-doc-nextjs/docs/pages/guides/internationalization/)时，可以在 `params` 对象之外返回 `locale` 字段，为正在生成的路径配置语言区域。

### `fallback: false` {#fallback-false}

如果 `fallback` 为 `false`，则 `getStaticPaths` 未返回的所有路径都将得到 **404 页面**。

运行 `next build` 时，Next.js 会检查 `getStaticPaths` 是否返回了 `fallback: false`，随后**仅**构建 `getStaticPaths` 返回的路径。如果要创建的路径数量较少，或新的页面数据不经常添加，这个选项就很有用。如果发现需要添加更多路径，且设置了 `fallback: false`，则必须再次运行 `next build`，才能生成新路径。

以下示例为名为 `pages/posts/[id].js` 的每个页面预渲染一篇博客文章。博客文章列表将从 CMS 获取并由 `getStaticPaths` 返回。随后针对每个页面，使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 从 CMS 获取文章数据。

```jsx filename="pages/posts/[id].js"
function Post({ post }) {
  // Render post...
}

// This function gets called at build time
export async function getStaticPaths() {
  // Call an external API endpoint to get posts
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // Get the paths we want to prerender based on posts
  const paths = posts.map((post) => ({
    params: { id: post.id },
  }))

  // We'll prerender only these paths at build time.
  // { fallback: false } means other routes should 404.
  return { paths, fallback: false }
}

// This also gets called at build time
export async function getStaticProps({ params }) {
  // params contains the post `id`.
  // If the route is like /posts/1, then params.id is 1
  const res = await fetch(`https://.../posts/${params.id}`)
  const post = await res.json()

  // Pass post data to the page via props
  return { props: { post } }
}

export default Post
```

### `fallback: true` {#fallback-true}

<details>
  <summary>示例</summary>

- [静态生成大量页面](https://react-tweet.vercel.app/)

</details>

如果 `fallback` 为 `true`，则 `getStaticProps` 的行为会发生以下变化：

- `getStaticPaths` 返回的路径会在构建时通过 `getStaticProps` 渲染为 `HTML`。
- 构建时尚未生成的路径**不会**得到 404 页面。相反，第一次请求此类路径时，Next.js 会提供该页面的[“回退”版本](#fallback-pages)。Google 等网络爬虫不会收到回退页面，而会像使用 [`fallback: 'blocking'`](#fallback-blocking) 一样处理该路径。
- 通过 `next/link` 或 `next/router`（客户端）导航到 `fallback: true` 页面时，Next.js *不会*提供回退页面，而会像使用 [`fallback: 'blocking'`](#fallback-blocking) 一样处理页面。
- Next.js 会在后台静态生成所请求路径的 `HTML` 和 `JSON`，包括运行 `getStaticProps`。
- 完成后，浏览器会接收生成路径的 `JSON`，用于自动以所需 props 渲染页面。从用户角度来看，页面将从回退页面切换为完整页面。
- 同时，Next.js 会将此路径加入预渲染页面列表。此后对同一路径的请求将获得已生成的页面，如同其他在构建时预渲染的页面一样。

> **提示**：使用 [`output: 'export'`](/zh-doc-nextjs/docs/pages/guides/static-exports/) 时不支持 `fallback: true`。

#### 何时适合使用 `fallback: true`？ {#when-is-fallback-true-useful}

如果应用包含大量依赖数据的静态页面（例如规模很大的电子商务网站），`fallback: true` 就很有用。如果希望预渲染所有商品页面，构建会耗费很长时间。

可以改为静态生成少量页面，其余页面使用 `fallback: true`。当有人请求尚未生成的页面时，用户会看到带有加载提示或骨架组件的页面。

片刻之后，`getStaticProps` 完成，页面将使用所请求的数据进行渲染。从那时起，所有请求同一页面的用户都会得到静态预渲染的页面。

这样既能确保用户始终获得快速体验，又能保持快速构建及静态生成的优势。

`fallback: true` 不会*更新*已生成的页面，如需更新，请参阅[增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)。

### `fallback: 'blocking'` {#fallback-blocking}

如果 `fallback` 为 `'blocking'`，则 `getStaticPaths` 未返回的新路径会等待 `HTML` 生成完成，这与 SSR 相同（因此称为*阻塞式*），然后缓存结果供后续请求使用，使每条路径只需要生成一次。

`getStaticProps` 将采用以下行为：

- `getStaticPaths` 返回的路径会在构建时通过 `getStaticProps` 渲染为 `HTML`。
- 构建时尚未生成的路径**不会**得到 404 页面。相反，Next.js 会在首次请求时执行 SSR 并返回生成的 `HTML`。
- 完成后，浏览器会收到生成路径的 `HTML`。从用户角度来看，会从“浏览器正在请求页面”直接过渡到“完整页面已加载”，不会闪现加载或回退状态。
- 同时，Next.js 会将此路径加入预渲染页面列表。此后对同一路径的请求将获得已生成的页面，如同其他在构建时预渲染的页面一样。

默认情况下，`fallback: 'blocking'` 不会*更新*生成的页面。要更新已生成页面，请结合 `fallback: 'blocking'` 使用[增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)。

> **提示**：使用 [`output: 'export'`](/zh-doc-nextjs/docs/pages/guides/static-exports/) 时不支持 `fallback: 'blocking'`。

### 回退页面 {#fallback-pages}

在页面的“回退”版本中：

- 页面的 props 将为空。
- 可以通过[路由器](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)检测是否正在渲染回退页面，此时 `router.isFallback` 将为 `true`。

以下示例展示了 `isFallback` 的用法：

```jsx filename="pages/posts/[id].js"
import { useRouter } from 'next/router'

function Post({ post }) {
  const router = useRouter()

  // If the page is not yet generated, this will be displayed
  // initially until getStaticProps() finishes running
  if (router.isFallback) {
    return <div>Loading...</div>
  }

  // Render post...
}

// This function gets called at build time
export async function getStaticPaths() {
  return {
    // Only `/posts/1` and `/posts/2` are generated at build time
    paths: [{ params: { id: '1' } }, { params: { id: '2' } }],
    // Enable statically generating additional pages
    // For example: `/posts/3`
    fallback: true,
  }
}

// This also gets called at build time
export async function getStaticProps({ params }) {
  // params contains the post `id`.
  // If the route is like /posts/1, then params.id is 1
  const res = await fetch(`https://.../posts/${params.id}`)
  const post = await res.json()

  // Pass post data to the page via props
  return {
    props: { post },
    // Re-generate the post at most once per second
    // if a request comes in
    revalidate: 1,
  }
}

export default Post
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.4.0` | [App Router](/zh-doc-nextjs/docs/app/getting-started/fetching-data/) 已稳定，采用更简洁的数据获取方式，包括 [`generateStaticParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)。 |
| `v12.2.0` | [按需增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)已稳定。 |
| `v12.1.0` | 新增[按需增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)（Beta）。 |
| `v9.5.0` | [增量静态再生](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)已稳定。 |
| `v9.3.0` | 引入 `getStaticPaths`。 |
