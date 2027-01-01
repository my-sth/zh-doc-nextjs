---
title: "如何实现增量静态再生成（ISR）"
slug: "docs/pages/guides/incremental-static-regeneration"
original: "https://nextjs.org/docs/pages/guides/incremental-static-regeneration"
sourceHash: "086ace1ab63c230de5368fc175246a70be6444ba1ee4a123f56346f450daa446"
---

:::details[示例]

- [Next.js Commerce](https://vercel.com/templates/next.js/nextjs-commerce)
- [按需 ISR](https://on-demand-isr.vercel.app)
- [Next.js 表单](https://github.com/vercel/next.js/tree/canary/examples/next-forms)

:::

> **须知**：本指南讲解不使用 Cache Components 时的 ISR。如果使用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，请改为参阅[搭配 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

增量静态再生成（ISR）使你能够：

- 在无需重新构建整个站点的情况下更新静态内容
- 通过为大多数请求提供预渲染的静态页面，减少服务器负载
- 确保自动为页面添加适当的 `cache-control` 响应头
- 处理大量内容页面，而不需要漫长的 `next build` 时间

下面是一个最小示例：

```tsx filename="pages/blog/[id].tsx" switcher
import type { GetStaticPaths, GetStaticProps } from 'next'

interface Post {
  id: string
  title: string
  content: string
}

interface Props {
  post: Post
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await fetch('https://api.vercel.app/blog').then((res) =>
    res.json()
  )
  const paths = posts.map((post: Post) => ({
    params: { id: String(post.id) },
  }))

  return { paths, fallback: 'blocking' }
}

export const getStaticProps: GetStaticProps<Props> = async ({
  params,
}: {
  params: { id: string }
}) => {
  const post = await fetch(`https://api.vercel.app/blog/${params.id}`).then(
    (res) => res.json()
  )

  return {
    props: { post },
    // Next.js will invalidate the cache when a
    // request comes in, at most once every 60 seconds.
    revalidate: 60,
  }
}

export default function Page({ post }: Props) {
  return (
    <main>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </main>
  )
}
```

```jsx filename="pages/blog/[id].jsx" switcher
export async function getStaticPaths() {
  const posts = await fetch('https://api.vercel.app/blog').then((res) =>
    res.json()
  )
  const paths = posts.map((post) => ({
    params: { id: post.id },
  }))

  return { paths, fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  const post = await fetch(`https://api.vercel.app/blog/${params.id}`).then(
    (res) => res.json()
  )

  return {
    props: { post },
    // Next.js will invalidate the cache when a
    // request comes in, at most once every 60 seconds.
    revalidate: 60,
  }
}

export default function Page({ post }) {
  return (
    <main>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </main>
  )
}
```

该示例的工作流程如下：

1. 在 `next build` 期间生成所有已知的博客文章页面。
2. 对这些页面（例如 `/blog/1`）的所有请求都使用缓存，立即得到响应。
3. 经过 60 秒后，下一次请求仍会返回已缓存但已过期的页面。
4. 缓存失效，后台开始生成页面的新版本。
5. 成功生成后，下一次请求将返回更新后的页面，并缓存它以供后续请求使用。
6. 如果请求 `/blog/26`，且它存在，则按需生成该页面。可以使用不同的 [fallback](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-false) 值改变此行为。但是，如果文章不存在，则返回 404。

## 参考 {#reference}

### 函数 {#functions}

- [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)
- [`res.revalidate`](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/#response-helpers)

## 示例 {#examples}

### 使用 `res.revalidate()` 进行按需重新验证 {#on-demand-validation-with-resrevalidate}

若需要更精确地控制重新验证，可使用 `res.revalidate` 从 API 路由按需生成新页面。

例如，可以在 `/api/revalidate?secret=<token>` 调用此 API 路由，对指定博客文章执行重新验证。请创建一个只有 Next.js 应用知道的密钥令牌。此密钥用于防止未获授权的用户访问重新验证 API 路由。

```ts filename="pages/api/revalidate.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check for secret to confirm this is a valid request
  if (req.query.secret !== process.env.MY_SECRET_TOKEN) {
    return res.status(401).json({ message: 'Invalid token' })
  }

  try {
    // This should be the actual path not a rewritten path
    // e.g. for "/posts/[id]" this should be "/posts/1"
    await res.revalidate('/posts/1')
    return res.json({ revalidated: true })
  } catch (err) {
    // If there was an error, Next.js will continue
    // to show the last successfully generated page
    return res.status(500).send('Error revalidating')
  }
}
```

```js filename="pages/api/revalidate.js" switcher
export default async function handler(req, res) {
  // Check for secret to confirm this is a valid request
  if (req.query.secret !== process.env.MY_SECRET_TOKEN) {
    return res.status(401).json({ message: 'Invalid token' })
  }

  try {
    // This should be the actual path not a rewritten path
    // e.g. for "/posts/[id]" this should be "/posts/1"
    await res.revalidate('/posts/1')
    return res.json({ revalidated: true })
  } catch (err) {
    // If there was an error, Next.js will continue
    // to show the last successfully generated page
    return res.status(500).send('Error revalidating')
  }
}
```

如果使用按需重新验证，就不必在 `getStaticProps` 中指定 `revalidate` 时间。Next.js 将使用默认值 `false`（不重新验证），仅在调用 `res.revalidate()` 时按需重新验证页面。

### 处理未捕获的异常 {#handling-uncaught-exceptions}

如果 `getStaticProps` 在处理后台再生成时发生错误，或你手动抛出错误，最后一次成功生成的页面仍会继续显示。下次请求到来时，Next.js 将重试调用 `getStaticProps`。

```tsx filename="pages/blog/[id].tsx" switcher
import type { GetStaticProps } from 'next'

interface Post {
  id: string
  title: string
  content: string
}

interface Props {
  post: Post
}

export const getStaticProps: GetStaticProps<Props> = async ({
  params,
}: {
  params: { id: string }
}) => {
  // If this request throws an uncaught error, Next.js will
  // not invalidate the currently shown page and
  // retry getStaticProps on the next request.
  const res = await fetch(`https://api.vercel.app/blog/${params.id}`)
  const post: Post = await res.json()

  if (!res.ok) {
    // If there is a server error, you might want to
    // throw an error instead of returning so that the cache is not updated
    // until the next successful request.
    throw new Error(`Failed to fetch posts, received status ${res.status}`)
  }

  return {
    props: { post },
    // Next.js will invalidate the cache when a
    // request comes in, at most once every 60 seconds.
    revalidate: 60,
  }
}
```

```jsx filename="pages/blog/[id].jsx" switcher
export async function getStaticProps({ params }) {
  // If this request throws an uncaught error, Next.js will
  // not invalidate the currently shown page and
  // retry getStaticProps on the next request.
  const res = await fetch(`https://api.vercel.app/blog/${params.id}`)
  const post = await res.json()

  if (!res.ok) {
    // If there is a server error, you might want to
    // throw an error instead of returning so that the cache is not updated
    // until the next successful request.
    throw new Error(`Failed to fetch posts, received status ${res.status}`)
  }

  return {
    props: { post },
    // Next.js will invalidate the cache when a
    // request comes in, at most once every 60 seconds.
    revalidate: 60,
  }
}
```

### 自定义缓存位置 {#customizing-the-cache-location}

如果想将缓存的页面和数据持久化到持久存储中，或在 Next.js 应用的多个容器或实例之间共享缓存，可以配置 Next.js 的缓存位置。[了解更多](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

## 故障排查 {#troubleshooting}

### 在本地开发中调试缓存数据 {#debugging-cached-data-in-local-development}

如果使用 `fetch` API，可以添加额外日志，了解哪些请求已缓存、哪些未缓存。[进一步了解 `logging` 选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)。

```jsx filename="next.config.js"
module.exports = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
}
```

### 验证正确的生产环境行为 {#verifying-correct-production-behavior}

要验证页面在生产环境中是否正确缓存及重新验证，可以通过在本地运行 `next build` 然后运行 `next start`，启动生产环境的 Next.js 服务器。

这样可以测试 ISR 在生产环境中的实际行为。为了进一步调试，请在 `.env` 文件中添加以下环境变量：

```bash filename=".env"
NEXT_PRIVATE_DEBUG_CACHE=1
```

这会让 Next.js 服务器控制台记录 ISR 缓存命中和未命中。可以检查输出来查看 `next build` 期间生成了哪些页面，以及按需访问路径时页面如何更新。

## 注意事项 {#caveats}

- ISR 仅在使用 Node.js 运行时（默认）时受到支持。
- 创建[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)时不支持 ISR。
- 按需 ISR 请求不会执行 Proxy，这意味着 Proxy 中的任何路径重写或逻辑都不会应用。确保重新验证的是真实路径。例如，应使用 `/post/1`，而不是重写后的 `/post-1`。

## 平台支持 {#platform-support}

| 部署选项 | 是否支持 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 因平台而异 |

了解自托管 Next.js 时如何[配置 ISR](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.1.0` | 自定义 `cacheHandler` 已稳定。 |
| `v13.0.0` | 引入 App Router。 |
| `v12.2.0` | Pages Router：按需 ISR 已稳定。 |
| `v12.0.0` | Pages Router：添加[感知爬虫的 ISR fallback](https://nextjs.org/blog/next-12#bot-aware-isr-fallback)。 |
| `v9.5.0` | Pages Router：[引入稳定版 ISR](https://nextjs.org/blog/next-9-5)。 |
