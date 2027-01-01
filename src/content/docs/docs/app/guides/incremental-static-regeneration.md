---
title: "如何实现增量静态再生成（ISR）"
slug: "docs/app/guides/incremental-static-regeneration"
original: "https://nextjs.org/docs/app/guides/incremental-static-regeneration"
sourceHash: "ef2b2d85d5576e2e6b845b7f6bcd6f9e6b3715cc69a4ef9b538c0880bdfdb8d2"
---

<details>
<summary>示例</summary>

- [Next.js Commerce](https://vercel.com/templates/next.js/nextjs-commerce)
- [按需 ISR](https://on-demand-isr.vercel.app)
- [Next.js Forms](https://github.com/vercel/next.js/tree/canary/examples/next-forms)

</details>

> **提示**：本指南介绍不使用 Cache Components 的 ISR。如果你正在使用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，请参见[结合 Cache Components 使用 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

增量静态再生成（Incremental Static Regeneration，ISR）可以让你：

- 无须重新构建整个站点，即可更新静态内容。
- 为大多数请求提供预渲染的静态页面，降低服务器负载。
- 确保页面自动带有正确的 `cache-control` 响应头。
- 处理大量内容页面，而无须让 `next build` 运行很长时间。

下面是一个最小化示例：

```tsx filename="app/blog/[id]/page.tsx" switcher
interface Post {
  id: string
  title: string
  content: string
}

// Next.js will invalidate the cache when a
// request comes in, at most once every 60 seconds.
export const revalidate = 60

export async function generateStaticParams() {
  const posts: Post[] = await fetch('https://api.vercel.app/blog').then((res) =>
    res.json()
  )
  return posts.map((post) => ({
    id: String(post.id),
  }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const post: Post = await fetch(`https://api.vercel.app/blog/${id}`).then(
    (res) => res.json()
  )
  return (
    <main>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </main>
  )
}
```

```jsx filename="app/blog/[id]/page.jsx" switcher
// Next.js will invalidate the cache when a
// request comes in, at most once every 60 seconds.
export const revalidate = 60

export async function generateStaticParams() {
  const posts = await fetch('https://api.vercel.app/blog').then((res) =>
    res.json()
  )
  return posts.map((post) => ({
    id: String(post.id),
  }))
}

export default async function Page({ params }) {
  const { id } = await params
  const post = await fetch(`https://api.vercel.app/blog/${id}`).then((res) =>
    res.json()
  )
  return (
    <main>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </main>
  )
}
```

这个示例的工作方式如下：

1. [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 返回要预渲染的文章列表，从而为动态路由启用 ISR。
2. 在执行 `next build` 期间，每篇文章都会预渲染出一个页面。
3. 对这些页面（例如 `/blog/1`）的所有请求都由缓存立即响应。
4. 经过 60 秒后，下一个请求仍然会返回缓存中的（此时已经过期的）页面。
5. 缓存失效，后台开始生成新版本页面。
6. 成功生成后，下一个请求会返回更新后的页面，并将其缓存供后续请求使用。
7. 如果请求 `/blog/26`，且对应文章存在，则按需生成页面。可以通过设置不同的 [dynamicParams](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/) 值来改变这一行为。如果文章不存在，则返回 404。

## API 参考 {#reference}

### 路由段配置 {#route-segment-config}

- [`revalidate`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#route-segment-config-revalidate)
- [`dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/)

### 函数 {#functions}

- [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)
- [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)
- [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)

## 示例 {#examples}

### 基于时间的重新验证 {#time-based-revalidation}

以下示例获取博客文章列表，并在 /blog 页面显示它们。经过一小时后，下一个访客仍会立即得到缓存中（已经过期）的页面版本，以获得快速响应。与此同时，Next.js 在后台触发新版本的再生成。新版本成功生成后，会替换缓存中的旧版本，后续访客将收到更新后的内容。

```tsx filename="app/blog/page.tsx" switcher
interface Post {
  id: string
  title: string
  content: string
}

export const revalidate = 3600 // invalidate every hour

export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts: Post[] = await data.json()
  return (
    <main>
      <h1>Blog Posts</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
```

```jsx filename="app/blog/page.js" switcher
export const revalidate = 3600 // invalidate every hour

export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()
  return (
    <main>
      <h1>Blog Posts</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
```

建议设置较长的重新验证间隔，例如一小时，而不是一秒。如果需要更精细的时机控制，可以考虑按需重新验证。如果需要实时数据，可以考虑切换到[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)。

### 使用 `revalidatePath` 按需重新验证 {#on-demand-revalidation-with-revalidatepath}

如果需要更精确的重新验证方式，可以使用 `revalidatePath` 函数按需使缓存的页面失效。

例如，下面的 Server Action 会在添加新文章后被调用。不论在服务端组件中如何获取数据，是使用 `fetch` 还是连接数据库，这都会使整个路由的缓存失效。该路由的下一个请求会触发再生成并提供最新数据，随后将其缓存供后续请求使用。

> **注意**：`revalidatePath` 使缓存条目失效，但再生成发生在下一次请求时。如果希望立即主动重新生成缓存条目，而不是等待下一次请求，可以使用 Pages Router 的 [`res.revalidate`](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate) 方法。我们正在努力为 App Router 添加提供主动再生成能力的新方法。

```ts filename="app/actions.ts" switcher
'use server'

import { revalidatePath } from 'next/cache'

export async function createPost() {
  // Invalidate the cache for the /posts route
  revalidatePath('/posts')
}
```

```js filename="app/actions.js" switcher
'use server'

import { revalidatePath } from 'next/cache'

export async function createPost() {
  // Invalidate the cache for the /posts route
  revalidatePath('/posts')
}
```

[查看演示](https://on-demand-isr.vercel.app)和[探索源代码](https://github.com/nextjs/on-demand-isr)。

### 使用 `revalidateTag` 按需重新验证 {#on-demand-revalidation-with-revalidatetag}

在大多数使用场景下，优先重新验证整个路径。如果需要更细粒度的控制，可以使用 `revalidateTag` 函数。例如，可为单独的 `fetch` 调用添加标签：

```tsx filename="app/blog/page.tsx" switcher
export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog', {
    next: { tags: ['posts'] },
  })
  const posts = await data.json()
  // ...
}
```

```jsx filename="app/blog/page.js" switcher
export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog', {
    next: { tags: ['posts'] },
  })
  const posts = await data.json()
  // ...
}
```

如果使用 ORM 或连接数据库，则可以使用 `unstable_cache`：

```tsx filename="app/blog/page.tsx" switcher
import { unstable_cache } from 'next/cache'
import { db, posts } from '@/lib/db'

const getCachedPosts = unstable_cache(
  async () => {
    return await db.select().from(posts)
  },
  ['posts'],
  { revalidate: 3600, tags: ['posts'] }
)

export default async function Page() {
  const posts = getCachedPosts()
  // ...
}
```

```jsx filename="app/blog/page.js" switcher
import { unstable_cache } from 'next/cache'
import { db, posts } from '@/lib/db'

const getCachedPosts = unstable_cache(
  async () => {
    return await db.select().from(posts)
  },
  ['posts'],
  { revalidate: 3600, tags: ['posts'] }
)

export default async function Page() {
  const posts = getCachedPosts()
  // ...
}
```

随后可以在 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 或[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中使用 `revalidateTag`：

```ts filename="app/actions.ts" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function createPost() {
  // Invalidate all data tagged with 'posts'
  revalidateTag('posts', 'max')
}
```

```js filename="app/actions.js" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function createPost() {
  // Invalidate all data tagged with 'posts'
  revalidateTag('posts', 'max')
}
```

### 处理未捕获的异常 {#handling-uncaught-exceptions}

如果尝试重新验证数据时抛出错误，仍会继续从缓存提供上一次成功生成的数据。下次收到请求时，Next.js 将重试数据的重新验证。[了解更多错误处理相关内容。](/zh-doc-nextjs/docs/app/getting-started/error-handling/)

### 自定义缓存位置 {#customizing-the-cache-location}

如果需要将缓存页面和数据持久化到可靠的存储中，或在 Next.js 应用的多个容器、实例之间共享缓存，就可以配置 Next.js 的缓存位置。[了解更多。](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)

## 故障排查 {#troubleshooting}

### 在本地开发时调试缓存数据 {#debugging-cached-data-in-local-development}

如果使用 `fetch` API，可以添加额外的日志，了解哪些请求被缓存，哪些未被缓存。[了解 `logging` 选项。](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)

```jsx filename="next.config.js"
module.exports = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
}
```

### 验证生产环境行为是否正确 {#verifying-correct-production-behavior}

要验证生产环境页面是否正确缓存和重新验证，可以在本地先运行 `next build`，再运行 `next start` 启动 Next.js 生产环境服务器进行测试。

这样可以测试 ISR 在生产环境中的实际行为。如需进一步调试，在 `.env` 文件中添加以下环境变量：

```bash filename=".env"
NEXT_PRIVATE_DEBUG_CACHE=1
```

这将使 Next.js 服务端控制台记录 ISR 缓存命中与未命中的情况。可以检查输出，了解哪些页面在 `next build` 时生成，以及按需访问路径时页面如何更新。

## 注意事项 {#caveats}

- ISR 仅在使用 Node.js 运行时（默认）时受支持。
- 创建[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)时不支持 ISR。
- 如果预渲染路由中有多个 `fetch` 请求，且各自的 `revalidate` 频率不同，则 ISR 采用最短时间。不过，[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)仍会遵守各自的重新验证频率。
- 如果路由中的任何 `fetch` 请求将 `revalidate` 时间设为 `0`，或显式设置 `no-store`，该路由将动态渲染。
- Proxy 不会在按需 ISR 请求中执行，因此 Proxy 中的路径重写或逻辑不会生效。确保重新验证的是准确路径，例如 `/post/1`，而不是重写后的 `/post-1`。
- 运行多个实例时，默认的文件系统缓存按实例独立存储。按需重新验证仅会使接收该调用的实例缓存失效。使用共享的[自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/)协调各实例。有关完整架构，请参见[重新验证的工作原理](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。
- 后台再生成（stale-while-revalidate，即先提供过期数据，同时重新验证）会在接收触发请求的实例上运行。在按请求计费的平台上，此后台工作会产生额外的计算开销。
- 可使用 `x-nextjs-cache` 响应头观察缓存行为：`HIT`（从缓存提供）、`STALE`（从缓存提供，后台正在重新验证）、`MISS`（未命中缓存，重新渲染）或 `REVALIDATED`（通过按需重新验证完成再生成）。

## 平台支持 {#platform-support}

| 部署选项 | 支持情况 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 支持 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 支持 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 不支持 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自托管 Next.js 时如何[配置 ISR](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.1.0` | 自定义 `cacheHandler` 进入稳定状态。 |
| `v13.0.0` | 引入 App Router。 |
| `v12.2.0` | Pages Router：按需 ISR 进入稳定状态。 |
| `v12.0.0` | Pages Router：添加[面向爬虫的 ISR 回退机制](https://nextjs.org/blog/next-12#bot-aware-isr-fallback)。 |
| `v9.5.0` | Pages Router：[引入稳定版 ISR](https://nextjs.org/blog/next-9-5)。 |
