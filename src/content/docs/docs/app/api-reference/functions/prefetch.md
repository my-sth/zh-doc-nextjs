---
title: "prefetch"
slug: "docs/app/api-reference/functions/prefetch"
original: "https://nextjs.org/docs/app/api-reference/functions/prefetch"
sourceHash: "907d83aeead11360175cee852496746d68da34a80b93ec9c018b055421d76e1d"
---

调用 `await prefetch()` 会将其下方的运行时工作排除在路由的[应用外壳（App Shell）](/zh-doc-nextjs/docs/app/glossary/#app-shell)之外。这些工作可以在逐链接预取或导航期间运行，而最近的 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界的 fallback 在外壳中渲染。

对于原本会由应用外壳渲染、但生成成本较高的内容，请使用 `prefetch()`。静态预渲染仍会在其输出中包含这些内容。

## 用法 {#usage}

此函数需要 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，否则会抛出错误。没有[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)时，路由没有应用外壳，因此该函数不起作用。可以[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，在全局范围内启用，或逐个路由启用。

```ts filename="next.config.ts" highlight={4,5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

启用部分预取后，Next.js 在客户端导航之前和期间分阶段加载服务器渲染输出。这些阶段是路由的[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)：

1. 默认的 `<Link>` 加载应用外壳，其中包含路由不依赖 URL 的部分。
2. 可选的 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 或 [`router.prefetch(href, { kind: 'full' })`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) 还可以加载依赖链接 URL 的内容。
3. 用户点击链接时，导航会渲染路由的其余部分。

运行时渲染期间，等待 `prefetch()` 会将内容排除在应用外壳之外，使其在逐链接预取或导航期间渲染。静态预渲染仍可包含该内容。

在部分预取下，调用 `router.prefetch(href)` 时不传入 `kind`，或者将其设为 `'auto'` 或 `'shell'`，只请求应用外壳，不会渲染 `await prefetch()` 下方的内容。

若要将内容也排除在逐链接预取之外，使其等待导航，请使用 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)。

> **注意：** `prefetch()` 延迟一棵子树。若要要求整个路由使用静态应用外壳，请使用 [`ensureStatic = 'shell'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#shell)。完整示例见[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

`prefetch()` 上方的所有内容在应用外壳中渲染，而下方的所有内容在逐链接预取或导航时渲染。延迟范围局限于等待它的组件及其下方的树；同级分支仍像往常一样在外壳中渲染。将其放在要延迟的工作上方，并用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹组件：

```tsx filename="app/dashboard/page.tsx" highlight={25} switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, prefetch } from 'next/cache'

export default function Page() {
  return (
    <>
      <Suspense fallback={<p>Loading greeting...</p>}>
        <Greeting /> {/* in the App Shell */}
      </Suspense>
      <Suspense fallback={<p>Loading recommendations...</p>}>
        {/* the fallback is in the App Shell, the recommendations are not */}
        <Recommendations />
      </Suspense>
    </>
  )
}

async function Greeting() {
  const session = (await cookies()).get('session')?.value
  return <p>{session ? 'Welcome back' : 'Welcome'}</p>
}

async function Recommendations() {
  await prefetch() // runtime work below renders on a per-link prefetch or navigation
  const items = await getRecommendations()
  return <List items={items} />
}

async function getRecommendations() {
  'use cache: private'
  cacheLife('hours')
  const session = (await cookies()).get('session')?.value
  return db.recommendations.rank({ session })
}
```

```jsx filename="app/dashboard/page.js" highlight={25} switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, prefetch } from 'next/cache'

export default function Page() {
  return (
    <>
      <Suspense fallback={<p>Loading greeting...</p>}>
        <Greeting /> {/* in the App Shell */}
      </Suspense>
      <Suspense fallback={<p>Loading recommendations...</p>}>
        {/* the fallback is in the App Shell, the recommendations are not */}
        <Recommendations />
      </Suspense>
    </>
  )
}

async function Greeting() {
  const session = (await cookies()).get('session')?.value
  return <p>{session ? 'Welcome back' : 'Welcome'}</p>
}

async function Recommendations() {
  await prefetch() // runtime work below renders on a per-link prefetch or navigation
  const items = await getRecommendations()
  return <List items={items} />
}

async function getRecommendations() {
  'use cache: private'
  cacheLife('hours')
  const session = (await cookies()).get('session')?.value
  return db.recommendations.rank({ session })
}
```

问候语读取会话并保留在应用外壳中。推荐内容也在 `getRecommendations` 中读取会话，因此该读取与排名计算一起被延迟。移除 `prefetch()` 后，它们就会成为每个指向该路由的链接都会加载的应用外壳的一部分。

将指令放在其下方调用的函数上，如示例中的 `getRecommendations`。不允许在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 或 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 等缓存作用域内等待 `prefetch()`。

## `prefetch()` 与 `connection()` 的区别 {#how-prefetch-differs-from-connection}

[`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 函数等待真实请求。它将后续代码排除在预渲染和预取之外，使这些工作依赖请求。

等待 `prefetch()` 会将后续代码排除在应用外壳之外。它可在逐链接预取期间解析完成，而不使工作依赖请求。因此，在 `await prefetch()` 之后调用的函数可使用 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 并保持缓存生命周期，而不必为每个指向路由的链接生成结果。

当工作必须针对真实请求运行时，使用 `connection()`。当工作可复用、但仅应针对选定的逐链接预取或导航运行时，使用 `prefetch()`。

## 何时使用 {#when-to-use-it}

当下方内容的生成成本较高，且不应在每个指向路由的 `<Link>` 加载的应用外壳中生成时，使用 `prefetch()`。

生成应用外壳不会运行该代码，因此直到逐链接预取或导航时才会发出上游请求。

不缓存内容也会将其排除在外壳之外，但会失去其缓存生命周期，而且无法使内容在逐链接预取中可用。使用 `prefetch()`，可以通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 或 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 缓存内容、指定生命周期，并将其推迟到逐链接预取或导航阶段。

未缓存的读取、具有较短 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间的值，以及依赖 `params` 或 `searchParams` 的内容本身就已经被排除在外壳之外。

### 保持应用外壳为静态 {#keeping-the-app-shell-static}

当对 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 和 [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 的所有读取都位于 `prefetch()` 下方时，外壳预取触发的预渲染无法生成比构建时已经生成的静态输出更多的内容，因此直接从该输出提供外壳。采用这种路由结构是一项可选优化：静态响应可以缓存在 CDN 中，所以指向该路由的默认 `<Link>` 完全不消耗服务器 CPU。解析 `params` 或 `searchParams` 的路由则仍会执行相应的预渲染，上面的示例也是如此：问候语在外壳中读取会话，因此外壳为每位访问者渲染一次，仅推荐内容被延迟。

## 注意事项 {#good-to-know}

- 函数不会影响页面的初始加载。
- 与 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 不同，此函数不会将子树标记为依赖请求。`await prefetch()` 下方的内容仍然完全可缓存，并可包裹在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 中。
- 在 `<Suspense>` 边界之外调用，会在开发环境中显示 [Instant Insight](https://nextjs.org/docs/messages/instant-navigation-stage)。完全预渲染的路由不受影响，但此提示会指出，如果路由以后需要运行时渲染，该调用会在没有 fallback 的情况下延迟内容。
- 在 `use cache`、`use cache: private`、[`unstable_cache()`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/)、[`after()`](/zh-doc-nextjs/docs/app/api-reference/functions/after/)、[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 或客户端组件内调用它会抛出异常。
- 在设置了 [`prefetch` 路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)的 `page` 或 `layout` 中，请使用另一个名称导入函数，例如 `import { prefetch as prefetchStage } from 'next/cache'`，因为两者都叫 `prefetch`。

## 参考 {#reference}

### 类型 {#type}

```ts
function prefetch(): Promise<void>
```

### 参数 {#parameters}

- 函数不接受任何参数。

### 返回值 {#returns}

返回 `Promise<void>`，不应消费其值。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 引入 `prefetch`，取代早期 Canary 版本中使用的 `unstable_prefetch` 名称。 |

- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)：解析逐链接 URL 数据、在应用外壳中包含会话数据，或将昂贵的工作推迟到后续导航阶段。
- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)：在应用变化时保持指定路由的输出为静态。
- [navigation](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)：使用 navigation 函数将运行时工作推迟到用户导航时。
- [connection](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)：connection 函数的 API 参考。
- [partialPrefetching](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：配置默认链接预取行为，以便仅获取各路由的静态部分。
