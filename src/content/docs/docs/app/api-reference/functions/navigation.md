---
title: "navigation"
slug: "docs/app/api-reference/functions/navigation"
original: "https://nextjs.org/docs/app/api-reference/functions/navigation"
sourceHash: "329568ca92f6e5cae191235a68ae36c307762555b6616443ccba4911b5257583"
---

调用 `await navigation()` 会将其下方的运行时工作排除在[应用外壳（App Shell）](/zh-doc-nextjs/docs/app/glossary/#app-shell)和逐链接预取之外。这些工作在用户导航时运行，而最近的 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界的 fallback 会渲染在预取输出中。

对生成成本较高、可复用且应等待导航的内容使用 `navigation()`。静态预渲染仍会在其输出中包含内容，因此它可以出现在静态预取中。

## 用法 {#usage}

此函数需要 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，否则会抛出异常。它适用于使用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)的路由；可以[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，在全局范围内启用，或逐个路由启用。

```ts filename="next.config.ts" highlight={4,5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

启用部分预取后，Next.js 在客户端导航之前和期间分阶段加载服务器渲染输出。这些阶段是路由的[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)：

1. 默认的 `<Link>` 加载[应用外壳](/zh-doc-nextjs/docs/app/glossary/#app-shell)，包含路由中不依赖 URL 的部分。
2. 可选的 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 还可以加载依赖链接 URL 的内容。
3. 用户点击链接时，导航会渲染路由其余部分。

运行时渲染期间，等待 `navigation()` 会将内容排除在应用外壳和逐链接预取之外，使其在导航期间渲染。静态预渲染仍可包含此内容。若希望特定链接在点击前加载内容，请参见[为可能发生的导航预取延迟内容](#prefetching-deferred-content-for-a-likely-navigation)。

未启用部分预取时，`navigation()` 仍会为默认的 `<Link>` 延迟内容，但 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 会获取整个路由（包括延迟内容），与导航相同。

若要将内容排除在应用外壳之外，同时仍将其包含在逐链接预取中，请使用 [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)。

> **注意：** `navigation()` 延迟一棵子树。若要要求整个路由使用静态应用外壳和静态逐链接预取，请使用 [`ensureStatic = 'prefetch'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#prefetch)。完整示例见[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

`navigation()` 上方的所有内容都可以在应用外壳或逐链接预取中渲染，而下方的所有内容等待导航。延迟范围局限于等待它的组件及其下方的树：同级分支保持现有行为。将其放在要延迟的代码上方，并用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹组件：

```tsx filename="app/post/[slug]/page.tsx" highlight={20} switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, navigation } from 'next/cache'

export default function Page({ params }: PageProps<'/post/[slug]'>) {
  return (
    <>
      <Suspense fallback={<p>Loading post...</p>}>
        <PostBody params={params} /> {/* in a per-link prefetch */}
      </Suspense>
      <Suspense fallback={<p>Loading comments...</p>}>
        {/* the fallback is in the prefetch, the comments are not */}
        <Comments params={params} />
      </Suspense>
    </>
  )
}

async function Comments({ params }: { params: Promise<{ slug: string }> }) {
  await navigation() // runtime work below renders on navigation
  const { slug } = await params
  const sort = (await cookies()).get('comment-sort')?.value ?? 'newest'
  const items = await getComments(slug, sort)
  return <CommentList items={items} />
}

async function getComments(slug: string, sort: string) {
  'use cache'
  cacheLife('hours')
  return db.comments.list({ slug, sort })
}
```

```jsx filename="app/post/[slug]/page.js" highlight={20} switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, navigation } from 'next/cache'

export default function Page({ params }) {
  return (
    <>
      <Suspense fallback={<p>Loading post...</p>}>
        <PostBody params={params} /> {/* in a per-link prefetch */}
      </Suspense>
      <Suspense fallback={<p>Loading comments...</p>}>
        {/* the fallback is in the prefetch, the comments are not */}
        <Comments params={params} />
      </Suspense>
    </>
  )
}

async function Comments({ params }) {
  await navigation() // runtime work below renders on navigation
  const { slug } = await params
  const sort = (await cookies()).get('comment-sort')?.value ?? 'newest'
  const items = await getComments(slug, sort)
  return <CommentList items={items} />
}

async function getComments(slug, sort) {
  'use cache'
  cacheLife('hours')
  return db.comments.list({ slug, sort })
}
```

根据 slug 获取评论，因此预取评论需要逐链接预取。在访问这些数据之前等待 `navigation()` 可以将评论排除在预取之外，使其在用户导航时渲染。

slug 和 Cookie 都在 `navigation()` 下方读取，并作为参数传入，所以 `getComments` 的缓存按文章和排序方式划分，而不是按访问者划分。延迟内容渲染时，URL 已经解析完成，因此 `params` 在 `navigation()` 下方可用。

将指令放在其下方调用的函数上，如示例中的 `getComments`。不允许在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 或 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 等缓存作用域内等待 `navigation()`。

## `navigation()` 与 `connection()` 的区别 {#how-navigation-differs-from-connection}

[`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 函数等待真实请求。后续代码被排除在预渲染和所有预取之外，因此永远不会出现在静态输出中。

等待 `navigation()` 仅改变后续代码的加载时机。静态预渲染仍会包含它，使用 [`prefetch="navigation"`](#prefetching-deferred-content-for-a-likely-navigation) 的链接也可在点击之前加载它。

当工作必须针对真实请求运行时使用 `connection()`。当工作可复用，但应等到用户导航时才执行，请使用 `navigation()`。

## 何时使用 {#when-to-use-it}

当下方内容的生成成本较高，且应用外壳和逐链接预取都不应生成该内容时，请使用 `navigation()`。

运行时应用外壳和运行时逐链接预取都不会运行这段代码，因此直到用户导航才会发出上游请求。

不缓存内容也能使其不出现在预取中，但会失去缓存生命周期。

使用 `navigation()`，可以通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存内容，指定有效期并推迟到导航阶段。将 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间设为五分钟或更长，用户首次导航到此路由后，客户端路由器便可复用内容。如果低于该值，[较短的生命周期会将内容排除在应用外壳之外](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)，因此每次导航都会重新获取。

### 保持路由的预取为静态 {#keeping-a-routes-prefetch-static}

当对 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)、`params` 和 `searchParams` 的所有读取都在 `navigation()` 下方时，预取触发的预渲染无法生成比构建时已经生成的静态输出更多的内容，因此直接从该输出提供预取结果。采用这种路由结构是一项可选优化：静态响应可缓存在 CDN 中，所以指向路由的链接完全不消耗服务器 CPU。

```tsx filename="app/feed/page.tsx" highlight={17}
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { navigation } from 'next/cache'

export default function Page() {
  return (
    <>
      <FeedHeader /> {/* static, and so is the whole prefetch */}
      <Suspense fallback={<p>Loading stories...</p>}>
        <Stories />
      </Suspense>
    </>
  )
}

async function Stories() {
  await navigation()
  const topic = (await cookies()).get('topic')?.value ?? 'all'
  return <StoryList items={await getStories(topic)} />
}
```

### 为可能发生的导航预取延迟内容 {#prefetching-deferred-content-for-a-likely-navigation}

应用外壳和逐链接预取适合作为大多数链接的起点。对于已使用 `navigation()` 延迟工作的路由，在 `<Link>` 上设置 `prefetch="navigation"` 是一种逐链接的进一步优化。将它用于用户可能点击的链接（例如系列文章中的下一篇），以在点击之前加载延迟内容：

```tsx filename="app/post/[slug]/next-post.tsx" switcher
import Link from 'next/link'

export function NextPost({ slug }: { slug: string }) {
  return (
    <Link href={`/post/${slug}`} prefetch="navigation">
      Next post
    </Link>
  )
}
```

```jsx filename="app/post/[slug]/next-post.js" switcher
import Link from 'next/link'

export function NextPost({ slug }) {
  return (
    <Link href={`/post/${slug}`} prefetch="navigation">
      Next post
    </Link>
  )
}
```

在文章页面中，预取会越过 `navigation()`，但不会越过未缓存的数据：

```tsx filename="app/post/[slug]/page.tsx" highlight={7,10} switcher
import { Suspense } from 'react'

export default function Page({ params }: PageProps<'/post/[slug]'>) {
  return (
    <>
      <Suspense fallback={<p>Loading comments...</p>}>
        <Comments params={params} /> {/* in the prefetch */}
      </Suspense>
      <Suspense fallback={<p>Loading views...</p>}>
        <ViewCount params={params} /> {/* renders on navigation */}
      </Suspense>
    </>
  )
}

async function ViewCount({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const views = await getViewCount(slug)
  return <p>{views} views</p>
}

async function getViewCount(slug: string) {
  return db.views.count({ slug }) // uncached, read on every request
}
```

```jsx filename="app/post/[slug]/page.js" highlight={7,10} switcher
import { Suspense } from 'react'

export default function Page({ params }) {
  return (
    <>
      <Suspense fallback={<p>Loading comments...</p>}>
        <Comments params={params} /> {/* in the prefetch */}
      </Suspense>
      <Suspense fallback={<p>Loading views...</p>}>
        <ViewCount params={params} /> {/* renders on navigation */}
      </Suspense>
    </>
  )
}

async function ViewCount({ params }) {
  const { slug } = await params
  const views = await getViewCount(slug)
  return <p>{views} views</p>
}

async function getViewCount(slug) {
  return db.views.count({ slug }) // uncached, read on every request
}
```

评论来自[上面的示例](#usage)中的 `Comments` 组件，该组件在读取数据前等待 `navigation()`，因此用户一导航，评论就会出现。浏览次数未缓存，所以仍会在导航时渲染。

当延迟内容读取请求数据（例如 Cookie 或未预渲染的参数）时，每次这种预取都是针对单个用户、单个链接的服务器渲染，因此应结合用户点击该链接的频率进行权衡。

不读取任何请求数据的延迟内容已包含在构建的静态输出中，因此任何链接都可以在不显式启用的情况下加载它。若要为整个路由强制这一要求，请设置 [`ensureStatic = 'navigation'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#navigation)。

未启用部分预取时，`prefetch="navigation"` 的行为与 `prefetch={true}` 相同。如果需要通过代码启动相同的预取，请调用 [`router.prefetch(href, { kind: 'navigation' })`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/#routerprefetch)。

## 注意事项 {#good-to-know}

- 函数不会影响页面的初始加载。
- 在 `navigation()` 下方读取 `cookies()` 或 `headers()` 不会使应用外壳或逐链接预取按请求渲染，因此仍可从静态输出提供它们。这些访问会被忽略，因为它们在预取中也不会解析完成。
- 在 `<Suspense>` 边界外调用会在开发环境中显示 [Instant Insight](https://nextjs.org/docs/messages/instant-navigation-stage)。完全预渲染的路由不受影响，但该提示指出，如果路由以后需要运行时渲染，这次调用会在没有 fallback 的情况下延迟内容。
- 在 `use cache`、`use cache: private`、[`unstable_cache()`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/)、[`after()`](/zh-doc-nextjs/docs/app/api-reference/functions/after/)、[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 或客户端组件内调用它会抛出异常。

## 参考 {#reference}

### 类型 {#type}

```ts
function navigation(): Promise<void>
```

### 参数 {#parameters}

- 函数不接受任何参数。

### 返回值 {#returns}

返回 `Promise<void>`，不应消费其值。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 引入 `navigation`，取代之前 Canary 版本中使用的 `unstable_navigation` 名称。 |

- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)：解析逐链接 URL 数据、在应用外壳中包含会话数据，或将昂贵的工作延迟到后续导航阶段。
- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)：在应用变化时保持指定路由的输出为静态。
- [prefetch](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/)：使用 prefetch 函数将运行时工作推迟到逐链接预取或导航阶段。
- [connection](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)：connection 函数的 API 参考。
- [partialPrefetching](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：配置默认链接预取行为，以便仅获取各路由的静态部分。
