---
title: "获取数据"
slug: "docs/app/getting-started/fetching-data"
original: "https://nextjs.org/docs/app/getting-started/fetching-data"
sourceHash: "41e6419f94adc6134b00e6827f3775c75dc8fee443ff31ee385b9db36fa3ed5d"
---

本页将逐步介绍如何在[服务端组件](#server-components)和[客户端组件](#client-components)中获取数据，以及如何[流式传输](#streaming)依赖未缓存数据的组件。

## 获取数据 {#fetching-data}

### 服务端组件 {#server-components}

你可以使用任意异步 I/O 在服务端组件中获取数据，例如：

1. [`fetch` API](#with-the-fetch-api)
2. [ORM 或数据库](#with-an-orm-or-database)

#### 使用 `fetch` API {#with-the-fetch-api}

要使用 `fetch` API 获取数据，将组件转换为异步函数，并使用 await 等待 `fetch` 调用。例如：

```tsx filename="app/blog/page.tsx" switcher
export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/blog/page.js" switcher
export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

> **提示：**
>
> - React 组件树中相同的 `fetch` 请求默认会被[记忆化](/zh-doc-nextjs/docs/app/glossary/#memoization)，因此可以直接在需要数据的组件内获取数据，而不用逐层传递 props。
> - 默认情况下，`fetch` 请求不会被缓存，并会阻塞页面渲染，直到请求完成。使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令缓存结果，或者用 [`<Suspense>`](/zh-doc-nextjs/docs/app/getting-started/caching/#streaming-uncached-data) 包裹获取数据的组件，以便在请求时流式传输最新数据。详细信息参阅[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)。
> - 在开发期间，可以记录 `fetch` 调用，提高可见性，便于调试。参阅 [`logging` API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)。

#### 使用 ORM 或数据库 {#with-an-orm-or-database}

由于服务端组件在服务端渲染，凭证与查询逻辑不会包含在客户端 bundle 中，因此你可以安全地使用 ORM 或数据库客户端执行数据库查询。

```tsx filename="app/blog/page.tsx" switcher
import { db, posts } from '@/lib/db'

export default async function Page() {
  const allPosts = await db.select().from(posts)
  return (
    <ul>
      {allPosts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/blog/page.js" switcher
import { db, posts } from '@/lib/db'

export default async function Page() {
  const allPosts = await db.select().from(posts)
  return (
    <ul>
      {allPosts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

你仍应确保请求经过正确的身份验证与授权。关于保护服务端数据访问的最佳实践，请参阅[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/)。

### 流式传输 {#streaming}

在服务端组件中获取数据时，每次请求都会在服务端获取数据并执行渲染。如果存在较慢的数据请求，整个路由的渲染会被阻塞，直到获取全部数据。

为了改善首次加载时间与用户体验，可以将页面拆分成更小的*块*，并从服务端逐步将这些块发送给客户端。这称为流式传输。参阅[流式传输指南](/zh-doc-nextjs/docs/app/guides/streaming/)，深入了解其工作原理，包括 HTTP 协议约定、基础设施方面的考量以及性能取舍。

[查看官方图例：使用流式传输时服务端渲染的工作方式](https://nextjs.org/docs/app/getting-started/fetching-data#streaming)。

你可以通过两种方式在应用中使用流式传输：

1. 用 [`loading.js` 文件](#with-loadingjs)包裹页面。
2. 用 [`<Suspense>`](#with-suspense) 包裹组件。

> **提示：** 对于机器人和爬虫，处理方式与浏览器不同。Next.js 会等到数据获取完成后发送完整渲染的页面，而非逐步流式传输。参阅[机器人与爬虫](/zh-doc-nextjs/docs/app/guides/streaming/#bots-and-crawlers)。

#### 使用 `loading.js` {#with-loadingjs}

可以在页面所在的文件夹中创建 `loading.js` 文件，在获取数据期间对**整个页面**进行流式传输。例如，要对 `app/blog/page.js` 进行流式传输，请在 `app/blog` 文件夹内添加该文件。

[查看官方图例：包含 loading.js 文件的 blog 目录结构](https://nextjs.org/docs/app/getting-started/fetching-data#with-loadingjs)。

```tsx filename="app/blog/loading.tsx" switcher
export default function Loading() {
  // Define the Loading UI here
  return <div>Loading...</div>
}
```

```jsx filename="app/blog/loading.js" switcher
export default function Loading() {
  // Define the Loading UI here
  return <div>Loading...</div>
}
```

导航时，用户会立即看到布局，并在页面渲染期间看到[加载状态](#creating-meaningful-loading-states)。渲染完成后，新内容会自动替换加载状态。

[查看官方图例：加载 UI](https://nextjs.org/docs/app/getting-started/fetching-data#with-loadingjs)。

在内部，`loading.js` 会[嵌套在 `layout.js` 中](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)，并自动通过 `<Suspense>` 边界包裹 `page.js` 文件及它下面的所有子组件。

[查看官方图例：loading.js 的作用范围](https://nextjs.org/docs/app/getting-started/fetching-data#with-loadingjs)。

因此，一个访问未缓存数据或运行时数据（例如 `cookies()`、`headers()` 或未缓存的 fetch）的布局，不会回退到同一路由片段的 `loading.js`。相反，它会阻塞导航，直到布局渲染完成。[Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 会通过构建错误引导你避免这种情况。

解决方法是，为访问未缓存数据的部分单独添加带有 fallback 的 [`<Suspense>`](#with-suspense) 边界；或者将数据获取移到 `page.js` 中，让 `loading.js` 能够覆盖它。更多信息参阅 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)。

这就是为什么虽然 `loading.js` 很适合流式传输路由片段，但仍然推荐在更靠近运行时数据或未缓存数据访问的位置使用 `<Suspense>`。

#### 使用 `<Suspense>` {#with-suspense}

`<Suspense>` 允许你更细粒度地决定流式传输页面的哪些部分。例如，可以立即显示位于 `<Suspense>` 边界之外的页面内容，同时流式传输边界内的博客文章列表。

```tsx filename="app/blog/page.tsx" switcher
import { Suspense } from 'react'
import BlogList from '@/components/BlogList'
import BlogListSkeleton from '@/components/BlogListSkeleton'

export default function BlogPage() {
  return (
    <div>
      {/* This content will be sent to the client immediately */}
      <header>
        <h1>Welcome to the Blog</h1>
        <p>Read the latest posts below.</p>
      </header>
      <main>
        {/* If there's any dynamic content inside this boundary, it will be streamed in */}
        <Suspense fallback={<BlogListSkeleton />}>
          <BlogList />
        </Suspense>
      </main>
    </div>
  )
}
```

```jsx filename="app/blog/page.js" switcher
import { Suspense } from 'react'
import BlogList from '@/components/BlogList'
import BlogListSkeleton from '@/components/BlogListSkeleton'

export default function BlogPage() {
  return (
    <div>
      {/* This content will be sent to the client immediately */}
      <header>
        <h1>Welcome to the Blog</h1>
        <p>Read the latest posts below.</p>
      </header>
      <main>
        {/* If there's any dynamic content inside this boundary, it will be streamed in */}
        <Suspense fallback={<BlogListSkeleton />}>
          <BlogList />
        </Suspense>
      </main>
    </div>
  )
}
```

#### 创建有意义的加载状态 {#creating-meaningful-loading-states}

即时加载状态是在导航后立即展示给用户的回退 UI。为了获得最佳用户体验，我们建议设计有实际意义的加载状态，帮助用户理解应用正在响应。例如，可以使用骨架屏和加载旋转指示器，或展示未来画面的一小部分但有意义的内容，例如封面图片、标题等。

在开发环境中，可以使用 [React Devtools](https://react.dev/learn/react-developer-tools) 预览和检查组件的加载状态。

### 客户端组件 {#client-components}

在客户端组件中获取数据有两种方式：

1. React 的 [`use` API](https://react.dev/reference/react/use)
2. [SWR](https://swr.vercel.app/) 或 [React Query](https://tanstack.com/query/latest) 等社区库

#### 使用 `use` API 流式传输数据 {#streaming-data-with-the-use-api}

可以使用 React 的 [`use` API](https://react.dev/reference/react/use)，从服务端向客户端[流式传输](#streaming)数据。首先，在服务端组件中获取数据，并将 Promise 作为 prop 传入客户端组件：

```tsx filename="app/blog/page.tsx" switcher
import Posts from '@/app/ui/posts'
import { Suspense } from 'react'

export default function Page() {
  // Don't await the data fetching function
  const posts = getPosts()

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Posts posts={posts} />
    </Suspense>
  )
}
```

```jsx filename="app/blog/page.js" switcher
import Posts from '@/app/ui/posts'
import { Suspense } from 'react'

export default function Page() {
  // Don't await the data fetching function
  const posts = getPosts()

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Posts posts={posts} />
    </Suspense>
  )
}
```

然后在客户端组件中，使用 `use` API 读取 Promise：

```tsx filename="app/ui/posts.tsx" switcher
'use client'
import { use } from 'react'

export default function Posts({
  posts,
}: {
  posts: Promise<{ id: string; title: string }[]>
}) {
  const allPosts = use(posts)

  return (
    <ul>
      {allPosts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/ui/posts.js" switcher
'use client'
import { use } from 'react'

export default function Posts({ posts }) {
  const allPosts = use(posts)

  return (
    <ul>
      {allPosts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

在上面的示例中，`<Posts>` 组件被包裹在 [`<Suspense>` 边界](https://react.dev/reference/react/Suspense)内。这意味着 Promise 等待兑现期间会显示 fallback。进一步了解[流式传输](#streaming)。

可以在服务端通过 `await` 等待 Promise，或者在客户端组件中通过 `use()` 读取其结果。React 文档介绍了[何时在服务端或客户端组件中解析 Promise](https://react.dev/reference/react/use#resolve-promise-in-server-or-client-component)。若要在多个客户端组件之间共享一个 Promise，而不是将其作为 prop 传递，可使用 Context。参阅[在 Context Provider 中使用 React 的 `use`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#using-reacts-use-within-a-context-provider)。

#### 社区库 {#community-libraries}

可以使用 [SWR](https://swr.vercel.app/) 或 [React Query](https://tanstack.com/query/latest) 等社区库在客户端组件中获取数据。这些库具有各自的缓存、流式传输等功能的语义。例如，使用 SWR：

```tsx filename="app/blog/page.tsx" switcher
'use client'
import useSWR from 'swr'

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function BlogPage() {
  const { data, error, isLoading } = useSWR(
    'https://api.vercel.app/blog',
    fetcher
  )

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <ul>
      {data.map((post: { id: string; title: string }) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/blog/page.js" switcher
'use client'

import useSWR from 'swr'

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function BlogPage() {
  const { data, error, isLoading } = useSWR(
    'https://api.vercel.app/blog',
    fetcher
  )

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <ul>
      {data.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

参阅[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)，了解在浏览器直接获取数据、从服务端组件提供初始数据，以及协调库的缓存和 Next.js 服务端及客户端缓存。

## 示例 {#examples}

### 顺序获取数据 {#sequential-data-fetching}

当一个请求依赖另一个请求的数据时，就会发生顺序数据获取。

例如，`<Playlists>` 只能在 `getArtist()` 的 Promise 兑现之后获取数据，因为它需要 `artistID`：

```tsx filename="app/artist/[username]/page.tsx" switcher
export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  // Get artist information
  const artist = await getArtist(username)

  return (
    <>
      <h1>{artist.name}</h1>
      {/* Show fallback UI while the Playlists component is loading */}
      <Suspense fallback={<div>Loading...</div>}>
        {/* Pass the artist ID to the Playlists component */}
        <Playlists artistID={artist.id} />
      </Suspense>
    </>
  )
}

async function Playlists({ artistID }: { artistID: string }) {
  // Use the artist ID to fetch playlists
  const playlists = await getArtistPlaylists(artistID)

  return (
    <ul>
      {playlists.map((playlist) => (
        <li key={playlist.id}>{playlist.name}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/artist/[username]/page.js" switcher
export default async function Page({ params }) {
  const { username } = await params
  // Get artist information
  const artist = await getArtist(username)

  return (
    <>
      <h1>{artist.name}</h1>
      {/* Show fallback UI while the Playlists component is loading */}
      <Suspense fallback={<div>Loading...</div>}>
        {/* Pass the artist ID to the Playlists component */}
        <Playlists artistID={artist.id} />
      </Suspense>
    </>
  )
}

async function Playlists({ artistID }) {
  // Use the artist ID to fetch playlists
  const playlists = await getArtistPlaylists(artistID)

  return (
    <ul>
      {playlists.map((playlist) => (
        <li key={playlist.id}>{playlist.name}</li>
      ))}
    </ul>
  )
}
```

在这个示例中，`<Suspense>` 让播放列表在艺术家数据加载完成之后流式传入。不过页面仍然要等到艺术家数据准备好才会显示任何内容。为避免这种情况，可以将整个页面组件包裹在 `<Suspense>` 边界中（例如使用 [`loading.js` 文件](#with-loadingjs)），立即显示加载状态。

确保数据源能快速完成第一个请求，因为它会阻塞其他所有工作。如果无法进一步优化请求，并且数据变化不频繁，可以考虑[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)其结果。

### 并行获取数据 {#parallel-data-fetching}

如果同一路由内的数据请求被主动发起，并且同时启动，就会发生并行数据获取。

默认情况下，[布局和页面](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)并行渲染。因此每个片段都会尽早开始获取数据。

不过，在*任意*组件内部，如果多个 `async` / `await` 请求依次排列，仍然可能顺序执行。例如，`getAlbums` 会被阻塞，直到 `getArtist` 完成：

```tsx filename="app/artist/[username]/page.tsx" switcher
import { getArtist, getAlbums } from '@/app/lib/data'

export default async function Page({ params }) {
  // These requests will be sequential
  const { username } = await params
  const artist = await getArtist(username)
  const albums = await getAlbums(username)
  return <div>{artist.name}</div>
}
```

先调用 `fetch` 发起多个请求，然后使用 [`Promise.all`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) 等待它们完成。调用 `fetch` 的那一刻，请求就已启动。

```tsx filename="app/artist/[username]/page.tsx" highlight={3,8,24} switcher
import Albums from './albums'

async function getArtist(username: string) {
  const res = await fetch(`https://api.example.com/artist/${username}`)
  return res.json()
}

async function getAlbums(username: string) {
  const res = await fetch(`https://api.example.com/artist/${username}/albums`)
  return res.json()
}

export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params

  // Initiate requests
  const artistData = getArtist(username)
  const albumsData = getAlbums(username)

  const [artist, albums] = await Promise.all([artistData, albumsData])

  return (
    <>
      <h1>{artist.name}</h1>
      <Albums list={albums} />
    </>
  )
}
```

```jsx filename="app/artist/[username]/page.js" highlight={3,8,20} switcher
import Albums from './albums'

async function getArtist(username) {
  const res = await fetch(`https://api.example.com/artist/${username}`)
  return res.json()
}

async function getAlbums(username) {
  const res = await fetch(`https://api.example.com/artist/${username}/albums`)
  return res.json()
}

export default async function Page({ params }) {
  const { username } = await params

  // Initiate requests
  const artistData = getArtist(username)
  const albumsData = getAlbums(username)

  const [artist, albums] = await Promise.all([artistData, albumsData])

  return (
    <>
      <h1>{artist.name}</h1>
      <Albums list={albums} />
    </>
  )
}
```

> **提示：** 使用 `Promise.all` 时，只要其中一个请求失败，整个操作就会失败。为处理这种情况，可以改用 [`Promise.allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) 方法。

### 使用 `React.cache` 复用数据 {#reusing-data-with-reactcache}

对于不使用 `fetch` 的数据访问，例如 ORM 或数据库查询，可使用 [`React.cache`](https://react.dev/reference/react/cache) 包裹函数。这样多个组件便能在同一次请求中调用该函数，同时共享一个结果：

```ts filename="app/lib/user.ts" switcher
import { cache } from 'react'
import { db, eq, users } from '@/lib/db'

export const getUser = cache(async (id: string) => {
  return db.query.users.findFirst({
    where: eq(users.id, id),
  })
})
```

```js filename="app/lib/user.js" switcher
import { cache } from 'react'
import { db, eq, users } from '@/lib/db'

export const getUser = cache(async (id) => {
  return db.query.users.findFirst({
    where: eq(users.id, id),
  })
})
```

服务端组件可以直接调用 `getUser()`：

```tsx filename="app/dashboard/page.tsx" switcher
import { getUser } from '../lib/user'

export default async function DashboardPage() {
  const user = await getUser('1')

  if (!user) {
    return null
  }

  return <h1>Dashboard for {user.name}</h1>
}
```

```jsx filename="app/dashboard/page.js" switcher
import { getUser } from '../lib/user'

export default async function DashboardPage() {
  const user = await getUser('1')

  if (!user) {
    return null
  }

  return <h1>Dashboard for {user.name}</h1>
}
```

由于 `getUser` 已被 `React.cache` 包裹，同一次请求中传入相同 `id` 的调用会返回同一个被记忆化的结果。

> **提示：** [`React.cache`](https://react.dev/reference/react/cache#caveats) 仅在当前请求范围内有效。每个请求都有自己的记忆化范围，请求之间不共享结果。

### 预加载数据 {#preloading-data}

当组件在其他阻塞性工作结束后才开始渲染时，即使请求所需的输入已就绪，组件的数据请求也会延迟发起。预加载会更早启动请求，让它与这些工作并行进行，避免请求瀑布。

要预加载数据，请在阻塞性工作之前先调用数据获取函数，不使用 `await`，然后在消费结果的组件内再次调用同一个函数。

数据获取函数必须对相同调用进行去重，让组件能够复用预加载期间发起的请求。可以采用以下方式之一：

- 对于 `fetch`，[相同请求会自动进行记忆化](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/#memoization)。
- 对于 ORM 或数据库，使用 [`React.cache`](#reusing-data-with-reactcache) 包裹数据获取函数。
- 使用 Cache Components 时，为数据获取函数添加 [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)。如果函数读取 `cookies()` 或 `headers()` 等请求 API，请使用 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。

在生产环境中，对私有 Cache Function 的相同调用可以在同一次请求内复用同一个结果。这样组件可以复用预加载期间发起的请求，而无须将结果存储到跨请求的服务端缓存中。

将预加载函数放在消费数据的组件附近。这样，在移动或移除组件时更容易找到这个依赖：

```tsx filename="app/item/[id]/item.tsx" switcher
async function getItem(id: string) {
  const res = await fetch(`https://api.example.com/items/${id}`)
  return res.json()
}

export const preload = (id: string) => {
  void getItem(id)
}

export default async function Item({ id }: { id: string }) {
  const item = await getItem(id)
  return <div>{item.name}</div>
}
```

```jsx filename="app/item/[id]/item.js" switcher
async function getItem(id) {
  const res = await fetch(`https://api.example.com/items/${id}`)
  return res.json()
}

export const preload = (id) => {
  void getItem(id)
}

export default async function Item({ id }) {
  const item = await getItem(id)
  return <div>{item.name}</div>
}
```

在另一个阻塞性请求前调用 `preload()`，更早开始加载条目：

```tsx filename="app/item/[id]/page.tsx" switcher
import Item, { preload } from './item'
import { checkIsAvailable } from '@/app/lib/data'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  preload(id)
  const isAvailable = await checkIsAvailable(id)

  return isAvailable ? <Item id={id} /> : null
}
```

```jsx filename="app/item/[id]/page.js" switcher
import Item, { preload } from './item'
import { checkIsAvailable } from '@/app/lib/data'

export default async function Page({ params }) {
  const { id } = await params

  preload(id)
  const isAvailable = await checkIsAvailable(id)

  return isAvailable ? <Item id={id} /> : null
}
```

当 `checkIsAvailable()` 运行时，条目的请求仍在进行。如果页面渲染了 `<Item>`，相同的 `fetch` 调用会复用 `preload()` 发起的请求。

## 后续步骤 {#next-steps}

进一步了解高级数据获取模式以及本页提到的特性：

- [单页应用](/zh-doc-nextjs/docs/app/guides/single-page-applications/)
- [数据安全](/zh-doc-nextjs/docs/app/guides/data-security/)
- [fetch](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/)
- [loading](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)
- [logging](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)
- [taint](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/taint/)
