---
title: "缓存"
slug: "docs/app/getting-started/caching"
original: "https://nextjs.org/docs/app/getting-started/caching"
sourceHash: "1097f262f44025705ff2c85afd5485e8cf89f0fe23d94b5a82b99f9edc3b03cd"
---

> 本文介绍启用[缓存组件（Cache Components）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)时的缓存机制。可在 `next.config.ts` 文件中设置 [`cacheComponents: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 启用。如果未使用缓存组件，请参阅[缓存与重新验证（旧模型）](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/)指南。

缓存是一种保存数据获取结果及其他计算结果的技术。未来再次请求同样的数据时，可以更快地提供响应，不必重复执行这些工作。

## 启用缓存组件 {#enabling-cache-components}

使用 [`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 推荐默认配置创建的 App Router 新应用，已经启用了缓存组件与部分预取（Partial Prefetching）。

若要在现有应用或手动创建的应用中启用，请在 Next 配置文件中添加 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 和 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 选项：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

module.exports = nextConfig
```

请显式设置 `partialPrefetching`。若不设置，会记录警告，因为第一版缓存组件不包含部分预取。仅在[迁移早于部分预取功能而采用缓存组件的应用](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)时将其设为 `false`。下一个主要版本会全面启用这两项功能，并移除这两个选项。

:::info[补充说明]
启用缓存组件后，`GET` Route Handler 与页面遵循相同的预渲染模型。详见[使用缓存组件的 Route Handler](/zh-doc-nextjs/docs/app/getting-started/route-handlers/#with-cache-components)。
:::

## 使用方式 {#usage}

[`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令缓存异步函数和组件的返回值。可以在两个层级应用：

- **数据层**：缓存获取或计算数据的函数（例如 `getProducts()`、`getUser(id)`）。
- **UI 层**：缓存整个组件或页面（例如 `async function BlogPosts()`）。

缓存指令为结果赋予一个生命周期，Next.js 据此进行基于时间的重新验证和渲染优化。有关修改数据后的按需重新验证，见[重新验证缓存](/zh-doc-nextjs/docs/app/getting-started/revalidating/)。欲了解缓存结果如何成为静态外壳的一部分，以及如何参与[预取](#prefetching)，请参阅[预渲染](#prerendering)。

:::info[补充说明]
建议每个缓存指令搭配一个 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)。如果未指定，则隐式采用 `default` 预设。
:::

参数及从父作用域捕获的任何值都会自动成为[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)的一部分，因此不同的输入会产生独立的缓存条目。条目保存的内容见[缓存输出](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-output)，可缓存的数据及参数行为详见[序列化要求与限制](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#constraints)。

### 数据层缓存 {#data-level-caching}

要缓存获取数据的异步函数，只需在函数体顶部添加 `use cache` 指令：

```tsx filename="app/lib/data.ts" highlight={1,4,5}
import { cacheLife } from 'next/cache'

export async function getUsers() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM users')
}
```

多个组件使用相同数据，或希望独立于 UI 缓存数据时，数据层缓存很有用。

### UI 层缓存 {#ui-level-caching}

要缓存整个组件、页面或布局，请在组件或页面的函数体顶部添加 `use cache` 指令：

```tsx filename="app/page.tsx" highlight={1,4,5}
import { cacheLife } from 'next/cache'

export default async function Page() {
  'use cache'
  cacheLife('hours')

  const users = await db.query('SELECT * FROM users')

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  )
}
```

> 如果在文件顶部添加 `"use cache"`，该文件导出的所有函数都会被缓存。

### 流式传输不缓存的数据 {#streaming-uncached-data}

若组件从 API、数据库或任何其他异步操作等异步来源获取数据，且每次请求都需要最新数据，请不要使用 `"use cache"`。

改为使用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹组件，并提供 fallback UI（占位界面）。fallback 随预渲染外壳一起交付，异步工作在请求时执行。

```tsx filename="page.tsx"
import { Suspense } from 'react'

async function LatestPosts() {
  const data = await fetch('https://api.example.com/posts')
  const posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}

export default function Page() {
  return (
    <>
      <h1>My Blog</h1>
      <Suspense fallback={<p>Loading posts...</p>}>
        <LatestPosts />
      </Suspense>
    </>
  )
}
```

例如，`<p>Loading posts...</p>` 包含在静态外壳中，文章则在请求时流式传入。

如果未用 `<Suspense>` 边界包裹未缓存的数据读取操作，开发环境浮层会显示 **blocking-route** 诊断提示及以下修复方法：

:::info[修复卡片]
[包裹在 Suspense 中或移动到 Suspense 内部](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense)

`<Suspense fallback={…}>` → `<DataChild />` → `</Suspense>`

[查看原文中的修复卡片](https://nextjs.org/docs/app/getting-started/caching#streaming-uncached-data)
:::

:::info[补充说明]
每张修复卡片都链接到详细的讲解，其中提供模式、代码示例及取舍分析。点击卡片可以深入了解。
:::

`<Suspense>` 在异步工作完成前提供 fallback UI，但本身不会让组件选择动态渲染。如果组件只执行同步工作，无论是否被 `<Suspense>` 包裹，它都会在预渲染时完成。

## 使用运行时 API {#working-with-runtime-apis}

运行时 API 需要用户发起请求后才可获取的信息。其中包括：

- [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)：用户的 Cookie 数据。
- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)：请求头。
- [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)：URL 查询参数。
- [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional)：动态路由参数。使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 在构建时预渲染指定值，或使用[缓存组件下的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)，在后台解析未知参数的同时提供 [App Shell（应用外壳）](/zh-doc-nextjs/docs/app/glossary/#app-shell)。

访问运行时 API 的组件应使用 `<Suspense>` 包裹：

```tsx filename="page.tsx"
import { cookies } from 'next/headers'
import { Suspense } from 'react'

async function UserGreeting() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')?.value || 'light'
  return <p>Your theme: {theme}</p>
}

export default function Page() {
  return (
    <>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <UserGreeting />
      </Suspense>
    </>
  )
}
```

访问运行时 API 时若没有 `<Suspense>`，开发环境浮层会显示同样的 **blocking-route** 诊断信息，并给出同样的修复方法：

:::info[修复卡片]
[包裹在 Suspense 中或移动到 Suspense 内部](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense)

`<Suspense fallback={…}>` → `<DataChild />` → `</Suspense>`

[查看原文中的修复卡片](https://nextjs.org/docs/app/getting-started/caching#working-with-runtime-apis)
:::

依赖运行时数据的内容仍可通过缓存组件提供的另一种指令 [`"use cache: private"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 获得缓存生命周期。它允许函数直接读取 Cookie、请求头或 `searchParams`，并赋予结果生命周期，使之能参与[预取](#prefetching)。

下一节展示 `use cache: private` 的替代方式：提取运行时值，并将其传给共享的缓存函数。

### 将运行时值传递给缓存函数 {#passing-runtime-values-to-cached-functions}

可以从运行时 API 提取值，并将其作为参数传给缓存函数：

```tsx filename="app/profile/page.tsx"
import { cookies } from 'next/headers'
import { Suspense } from 'react'

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfileContent />
    </Suspense>
  )
}

// Component (not cached) reads runtime data
async function ProfileContent() {
  const session = (await cookies()).get('session')?.value
  return <CachedContent sessionId={session} />
}

// Cached component receives extracted value as a prop
async function CachedContent({ sessionId }: { sessionId: string }) {
  'use cache'
  // sessionId becomes part of the cache key
  const data = await fetchUserData(sessionId)
  return <div>{data}</div>
}
```

在请求时，如果未找到匹配的缓存条目，就执行 `<CachedContent />`，并将结果保存下来，以供未来具有相同 `sessionId` 的请求使用。

:::info[补充说明]
由于 `<CachedContent />` 依赖请求数据，因此不会被加入预渲染的静态外壳。运行时默认将其[缓存在内存中](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#runtime-caching-considerations)，这种缓存不会在 Serverless 请求之间持久保存，因此每次请求可能重新求值。若需持久的共享缓存，请使用 [`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)。
:::

采用这一模式后，[预取](#prefetching)可在客户端页面切换期间，使用用户的真实会话预渲染 `<CachedContent />`，并在点击之前准备好结果。即使服务端条目很少能跨请求保留，这仍然有效，因为指定的生命周期使结果能够参与预取，客户端会在其 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 的 `stale` 时间窗口内将其视为新鲜数据。

## 静态内容、缓存内容与流式内容 {#static-cached-and-streaming}

下面的完整示例展示了静态内容、缓存的动态内容以及流式动态内容如何在同一页面上协同工作：

```tsx filename="app/blog/page.tsx"
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'
import Link from 'next/link'

export default function BlogPage() {
  return (
    <>
      {/* Static content - prerendered automatically */}
      <header>
        <h1>Our Blog</h1>
        <nav>
          <Link href="/">Home</Link> | <Link href="/about">About</Link>
        </nav>
      </header>

      {/* Cached dynamic content - included in the static shell */}
      <BlogPosts />

      {/* Runtime dynamic content - streams at request time */}
      <Suspense fallback={<p>Loading your preferences...</p>}>
        <UserPreferences />
      </Suspense>
    </>
  )
}

type Post = { id: string; title: string; author: string; date: string }

// Everyone sees the same blog posts (revalidated every hour)
async function BlogPosts() {
  'use cache'
  cacheLife('hours')
  cacheTag('posts')

  const res = await fetch('https://api.vercel.app/blog')
  const posts: Post[] = await res.json()

  return (
    <section>
      <h2>Latest Posts</h2>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <h3>{post.title}</h3>
            <p>
              By {post.author} on {post.date}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

// UI that depends on a value stored in cookies
async function UserPreferences() {
  const theme = (await cookies()).get('theme')?.value || 'light'
  const favoriteCategory = (await cookies()).get('category')?.value

  return (
    <aside>
      <p>Your theme: {theme}</p>
      {favoriteCategory && <p>Favorite category: {favoriteCategory}</p>}
    </aside>
  )
}
```

预渲染时，页头（静态）和博客文章（由 `use cache` 缓存）以及用户偏好的 fallback UI 都会成为静态外壳的一部分。Cookie 中保存的 UI 偏好则在请求时流式传入。

在这里读取 `cookies()` 不会像旧渲染模型那样，让整个路由转为动态渲染。Suspense 边界为运行时访问流式传入的位置提供 fallback UI，而静态内容和缓存内容仍随初始 HTML 交付。

正如 `<Suspense>` 将异步访问限制在其边界之内，**错误边界**也将故障限制在其边界之内：请用它包裹渲染期间可能出错的子树。使用 [`catchError`](/zh-doc-nextjs/docs/app/api-reference/functions/catchError/) 建立组件级边界，或使用 [`error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) 文件约定建立路由级边界。

开发时请注意，在 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#with-cache-components) 和 [`generateViewport`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/#with-cache-components) 中，未缓存的 fetch 或运行时数据访问也会触发与页面相同的诊断提示和错误，帮助你获得预期的渲染行为。关于同时存在已知和未知参数值时的增量静态再生，见[缓存组件下的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

## 随机值和时间戳 {#random-values-and-timestamps}

`Math.random()`、`Date.now()` 和 `crypto.randomUUID()` 等操作每次执行时会产生不同的值。缓存组件要求你显式处理这些操作。

:::info[补充说明]
`performance.now()` 用于遥测，因此 Next.js 不会将它视为需要约束的值。用它计时，然后将结果传给日志函数或指标系统，而不是渲染到页面上。
:::

**要为每次请求生成唯一值**，请在这些操作前调用 [`await io()`](/zh-doc-nextjs/docs/app/api-reference/functions/io/)，将它们延迟到请求时执行，同时用 `<Suspense>` 包裹组件：

```tsx filename="page.tsx" highlight={1,4-6}
import { io } from 'next/cache'
import { Suspense } from 'react'

async function UniqueContent() {
  await io()
  const uuid = crypto.randomUUID()
  return <p>Request ID: {uuid}</p>
}

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <UniqueContent />
    </Suspense>
  )
}
```

如果代码必须等待真实的用户请求，请改用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)。详见 [`io()` 与 `connection()` 的区别](/zh-doc-nextjs/docs/app/api-reference/functions/io/#how-io-differs-from-connection)。

此外，也可以**缓存结果**，让所有用户看到相同的值，直到缓存重新验证：

```tsx filename="page.tsx"
export default async function Page() {
  'use cache'
  const buildId = crypto.randomUUID()
  return <p>Build ID: {buildId}</p>
}
```

不需要记住哪些操作具有这种行为。开发浮层会根据调用显示 **blocking-prerender-random**、**blocking-prerender-current-time** 或 **blocking-prerender-crypto** 诊断提示，并给出以下修复方案：

:::info[修复卡片]
- [每次请求都生成值](https://nextjs.org/docs/messages/blocking-prerender-random#generate-on-every-request)：`await io()`，再执行 `const id = Math.random()`，返回 `<Item id={id} />`。
- [缓存该值](https://nextjs.org/docs/messages/blocking-prerender-random#cache-the-random-value)：在 `function RandomId() {` 中使用 `"use cache"`，返回 `String(Math.random())`。

[查看原文中的修复卡片](https://nextjs.org/docs/app/getting-started/caching#random-values-and-timestamps)
:::

## 可预测的值 {#predictable-values}

与每次渲染可能不同的随机值和时间戳不同，模块导入、同步 I/O 及纯计算每次执行都会产生相同结果。仅使用这些操作的组件会自动预渲染，其输出在构建时成为静态 HTML 的一部分。

```tsx filename="page.tsx"
import fs from 'node:fs'

export default async function Page() {
  const constants = await import('./constants.json')
  const content = fs.readFileSync('./config.json', 'utf-8')
  const items = JSON.parse(content).items ?? []

  return (
    <div>
      <h1>{constants.appName}</h1>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.value}</li>
        ))}
      </ul>
    </div>
  )
}
```

:::info[补充说明]
这也包括使用同步 API 的嵌入式数据库查询，例如 `better-sqlite3` 或 Node.js 的内置 [`node:sqlite`](https://nodejs.org/api/sqlite.html)。如果需要从同步来源获取每次请求特有的数据，请在查询之前调用 [`await io()`](/zh-doc-nextjs/docs/app/api-reference/functions/io/)，若查询必须等待真实用户请求，则使用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)。
:::

某些异步 API 读取不依赖传入请求的本地资源，例如字体或配置文件。如果预期这些资源对每次请求都相同，请在模块作用域内一次性读取，而不是在渲染时读取。

若数据应在渲染过程中计算并跨请求复用，请用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 包裹读取操作。如果数据依赖传入请求，或预期会随时间变化，请在请求时渲染的过程中读取。

```tsx filename="page.tsx"
import { readFile } from 'node:fs/promises'

const content = await readFile('./config.json', 'utf-8')
const items = JSON.parse(content).items ?? []

export default function Page() {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.value}</li>
      ))}
    </ul>
  )
}
```

在本例中，预期配置文件对每次请求都相同，因此在模块作用域中只读取一次。在组件中调用 `await readFile()` 会被视为未缓存数据，必须在 `use cache` 内访问，或置于 `<Suspense>` 边界之后。由于该文件不依赖请求且预期不会改变，模块作用域是最简单的选择。

## 预渲染 {#prerendering}

在构建时，Next.js 渲染路由的组件树。每个组件的处理方式取决于使用的 API：

- [`use cache`](#usage)：只要生命周期[不是太短](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)，结果就会被缓存并包含在静态外壳中。
- [`<Suspense>`](#streaming-uncached-data)：fallback UI 包含在静态外壳中，内容在请求时流式传入。
- [可预测的值](#predictable-values)：模块导入、`fs.readFileSync` 与纯计算在预渲染期间完成，并自动包含在静态外壳中。
- [随机值和时间戳](#random-values-and-timestamps)：使用 `io()` + `<Suspense>` 为每次请求获取唯一值，或使用 `use cache` 向所有用户共享同一个值。

这样会生成一个静态外壳，其中包含用于首次页面加载的 HTML，以及用于客户端导航的序列化 [RSC Payload](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#on-the-server)。无论用户直接访问 URL 还是从另一页面切换，浏览器都能立即收到完整渲染的内容。这种渲染方式被称为**部分预渲染（Partial Prerendering，PPR）**，是启用缓存组件后的默认行为。

:::info[原文图例]
部分重新渲染的商品页面：导航和商品信息是静态内容，购物车及推荐商品为动态内容。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/caching#prerendering)。
:::

每个生成的静态外壳都可以直接由 CDN 提供，无需经过上游服务器，从而实现直接导航[即时完成](#instant-navigation)。

路由的静态外壳包含什么，取决于构建时已知的内容。如果路由的[动态参数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)已知，外壳就包含这些参数对应的具体内容，其余未缓存数据或运行时数据仍在其 `<Suspense>` fallback 之后流式传入。如果参数未知，则使用可复用、不依赖 URL 的版本，即 [**App Shell（应用外壳）**](/zh-doc-nextjs/docs/app/glossary/#app-shell)：同一个静态外壳，但参数专属部分仍由 fallback 占位。[增量静态再生](#incremental-static-regeneration)会在首次访问后填充对应的具体版本。

:::info[补充说明]
`<Suspense>` 内已预渲染的内容通常是首次绘制的一部分。但在包含大量 HTML 的页面上，直接访问时某个边界的 fallback 仍可能短暂出现。原因见[流式传输指南](/zh-doc-nextjs/docs/app/guides/streaming/#when-a-fallback-shows-around-static-content)。
:::

Next.js 要求显式处理无法在预渲染期间完成的组件。开发浮层与开发服务器控制台会显示验证诊断信息，指出相关路由并给出修复方案：缓存访问结果、移动到 `<Suspense>` 边界内，或者关闭该路由的预渲染。此验证保证每条路由都生成静态外壳，使直接导航保持即时响应。

:::info[原文图例]
客户端部分渲染页面示意图：正在流式传输的数据块以加载界面占位。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/caching#prerendering)。
:::

> **视频：**为什么使用部分预渲染以及它如何工作 → [YouTube（10 分钟）](https://www.youtube.com/watch?v=MTcPrTIBkpA)。

### 最大限度扩大静态外壳 {#maximizing-the-static-shell}

异步工作在组件树中所处的位置越深，页面中可预渲染的部分就越多。这是缓存组件鼓励的结构化模式，值得在各处采用，也是下文即时导航和预取的基础。该原则适用于所有[运行时 API](#working-with-runtime-apis)及数据获取等异步操作。

考虑一个在顶层解构 `params` 的布局：

```tsx filename="app/shop/[slug]/layout.tsx"
export default async function Layout({
  children,
  params,
}: LayoutProps<'/shop/[slug]'>) {
  const { slug } = await params

  return (
    <div>
      <Sidebar />
      <h1>{slug}</h1>
      {children}
    </div>
  )
}
```

如果此参数是动态的（未由 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 提供），它就是运行时数据，因此该布局无法预渲染。

然而，通常可以在组件树中更深的位置读取参数值。不要在布局层等待，而是将 params Promise 向下传递，在下层等待：

```tsx filename="app/shop/[slug]/layout.tsx" highlight={3-4,11-16}
import { Suspense } from 'react'

// Not async: this layout never awaits params
export default function Layout({
  children,
  params,
}: LayoutProps<'/shop/[slug]'>) {
  return (
    <div>
      <Sidebar />
      <Suspense fallback={<h1>Loading...</h1>}>
        {/* await happens inside the boundary, so the shell still renders */}
        {params.then(({ slug }) => (
          <SlugHeading slug={slug} />
        ))}
      </Suspense>
      {children}
    </div>
  )
}

function SlugHeading({ slug }: { slug: string }) {
  return <h1>{slug}</h1>
}
```

现在，`<Sidebar />`、`{children}` 和 Suspense fallback 都成为静态外壳的一部分。只有 `SlugHeading` 在请求时流式传入。也可以传递整个 `params` Promise，并在子组件中等待它。

同样的原则适用于 `cookies()`、`headers()`、`searchParams` 以及数据获取操作。相关模式见[使用 React.cache 复用数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#reusing-data-with-reactcache)。

完整工作流程见[优化静态外壳](/zh-doc-nextjs/docs/app/guides/optimizing-the-static-shell/)。

### 即时导航 {#instant-navigation}

缓存组件在 16.0.0 中推出时，已能够验证直接访问路由会生成静态外壳。客户端导航则不同：覆盖直接访问的 `<Suspense>` 边界，在页面过渡期间可能不参与渲染。框架介入有助于正确构建这种结构。现在，缓存组件也会验证这些导航，并提供诊断信息和错误，指导你实现路由的即时导航。例如将数据包裹在 `<Suspense>` 内，使用 `use cache` 缓存，或调整访问数据的位置。

有关示例和检查工具，请阅读[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

### 预取 {#prefetching}

启用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)后，路由器默认预取每条路由的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)。App Shell 包含静态内容及来自 `cookies()` 与 `headers()` 的会话数据。如果还希望预取依赖链接**URL 数据**（如 `searchParams` 或动态 `params`）的缓存内容，请为该链接设置 `prefetch={true}`。

当 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 指向一条使用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)的路由时，Next.js 会在预取时再次渲染该路由的组件树，但这次已经解析了目标 URL。仍然遵循同样的规则，但组件树中有更多部分能完成渲染，因为 `searchParams` 和 `params` 此时已可用：

- 以从运行时 API 提取的值（作为参数）调用 [`use cache`](#usage) 的内容，会加入按链接进行的预取。
- [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 在服务端执行，直接读取运行时数据，并将结果作为按链接预取的一部分缓存在浏览器中。
- [`<Suspense>`](#streaming-uncached-data) 的 fallback 保留在预取 UI 中，未缓存内容仍在请求时流式传入。

这种按链接预取包含目标 URL 已知后才可解析的缓存内容。每个可预取的链接需要一次服务端调用作为成本。

例如，考虑一个从 URL 读取 `searchParams` 的搜索页面：

```tsx filename="app/search/page.tsx"
import { Suspense } from 'react'

export default function SearchPage(props: PageProps<'/search'>) {
  return (
    <Suspense fallback={<p>Loading results...</p>}>
      <Results searchParams={props.searchParams} />
    </Suspense>
  )
}

async function Results({
  searchParams,
}: Pick<PageProps<'/search'>, 'searchParams'>) {
  const { q } = await searchParams
  const results = await search(q)
  return (
    <ul>
      {results.map((result) => (
        <li key={result.id}>{result.title}</li>
      ))}
    </ul>
  )
}

async function search(query: string | string[] | undefined) {
  'use cache'
  return db.search(query)
}
```

直接访问时，`<Results>` 会在 fallback 之后流式传入。

预取指向 `/search?q=shoes` 的 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 时，框架会解析链接 URL 中的 `searchParams`，因此点击之前，缓存的 `search` 结果就已包含在运行时预渲染中。此后浏览器会重复利用该结果，直到超过其 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时长或 `searchParams` 发生变化。

参阅[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，了解 `<Link>` 预取的行为及采用方法。

完整模式见[优化预取指南](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，所有模式见 [`prefetch` 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/)。

## 缓存内容存放在哪里？ {#where-cached-content-is-stored}

在构建时或运行时，缓存函数的输出都会序列化为 **RSC Payload**。其他环节均以此 Payload 为基础：Next.js 可以将其渲染为 HTML、保存在服务端或远程存储中，或发送给浏览器，且 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置每个副本保持新鲜的时长：

- **预渲染输出。** Payload 被渲染为 HTML。自托管时，HTML 与 RSC Payload 保存在磁盘上；使用平台托管时，则存入 CDN 背后的持久存储。直接访问取得 HTML，客户端导航取得 RSC Payload。二者共同构成构建时的[静态外壳](#prerendering)，以及 [ISR](#incremental-static-regeneration) 升级后的具体页面。由 [`revalidate`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#revalidate) 和 [`expire`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#expire) 控制其重建时机。
- **共享存储。** 默认结果保留在每个实例独有的内存存储中，在 Serverless 环境下是临时性的。[`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 将结果移动至跨实例共享的持久[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)，需要一次网络往返，只有在**高命中率**下才值得。
- **浏览器。** Payload 包含在客户端导航或[预取](#prefetching)时发送的 RSC 中，浏览器在 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间窗口内将其视为新鲜内容。[`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 的结果只存放在这里。

:::info[补充说明]
读取 `cookies()` 或 `headers()` 的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell) 是会话专属的，按会话缓存在客户端，而不进入服务端共享缓存。
:::

预渲染输出与内存存储的作用域限定为单次部署。新部署会生成新的预渲染结果，并从空的内存存储开始。只要缓存函数代码不变，持久[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/) 中的条目（例如由 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 使用的处理器）可以跨部署保留，因为[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)源自函数代码。不同环境的行为见[运行时缓存注意事项](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#runtime-caching-considerations)，配置服务端缓存的方法见[自托管](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

:::info[补充说明]
在使用 Turbopack 的生产构建中，条目可保留到新部署。如果使用 webpack，则作用域限定为单次部署。见[跨部署持久化](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#persistence-across-deploys)。
:::

## 增量静态再生 {#incremental-static-regeneration}

对于包含动态参数段的路由，[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 会在构建时预渲染你列出的 URL。其他 URL 会立即获得 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)，随后在后台用已知参数升级为具体页面，并缓存供下一位访客使用。

完整流程见[缓存组件下的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

## 机器人和爬虫 {#bots-and-crawlers}

使用[部分预渲染](#prerendering)时，即使其余页面已预渲染成静态外壳，元数据也可以是动态的。外壳立即交付，元数据随后流式传入。有些机器人和爬虫不能处理这种方式，需要元数据直接出现在文档的 `<head>` 标签中。Next.js 通过用户代理识别它们，跳过静态外壳，在请求时动态渲染页面。

构建时预渲染期间可用的数据源，在请求时也必须可用。否则渲染可能抛出错误，导致这些机器人收到 500 错误。涉及哪些用户代理以及如何修改列表，详见流式传输指南中的[机器人与爬虫](/zh-doc-nextjs/docs/app/guides/streaming/#bots-and-crawlers)。

## 后续步骤 {#next-steps}

进一步了解重新验证和本文涉及的 API：

- [重新验证缓存](/zh-doc-nextjs/docs/app/getting-started/revalidating/)
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)
- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)
