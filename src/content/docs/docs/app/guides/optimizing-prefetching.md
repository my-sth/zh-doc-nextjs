---
title: "优化预取"
slug: "docs/app/guides/optimizing-prefetching"
original: "https://nextjs.org/docs/app/guides/optimizing-prefetching"
sourceHash: "c2fef38dc3e240e8f3bf654551e6532e864edd911a7e72f4c7b4896c16c899f8"
---

预取会在用户导航到某个路由之前，下载该路由的 JavaScript、CSS 和 RSC payload，使路由器无需等待一次网络往返即可渲染下一个路由。[预取指南](/zh-doc-nextjs/docs/app/guides/prefetching/)介绍 App Router 默认会预取哪些内容。

使用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)和[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)时，Next.js 会在客户端导航之前和期间分阶段加载服务端渲染的输出。以下是路由的[导航阶段](/zh-doc-nextjs/docs/app/glossary/#navigation-stages)：

1. 默认的 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 加载路由的 [**App Shell（应用外壳）**](/zh-doc-nextjs/docs/app/glossary/#app-shell)。其中包含路由的静态输出；对于读取 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 或 [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 的路由，还包含会话专属的 UI。指向同一路由的链接共享它。
2. [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch) 或 [`router.prefetch(href, { kind: 'full' })`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) 还会加载依赖链接 [URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data) 的静态或已缓存内容，例如共享外壳中不能包含的 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) 和 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional)。
3. 用户点击链接后，导航渲染路由剩余部分。

使用 [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 和 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 将开销较大的工作移到更靠后的阶段。若要确保整个路由的某个阶段保持静态，请参阅[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

## 使用优化 Skill（推荐） {#use-the-optimizer-skill-recommended}

[`next-partial-prefetching-optimizer`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-partial-prefetching-optimizer) Skill 可以借助编码 Agent 应用本指南。它在 [`instant()` 测试](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations)中定义选定链接应准备就绪的 UI，验证当前行为，再持续修改直至测试通过。

安装 Skill：

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-partial-prefetching-optimizer
```

然后向 Agent 提供起始页面、目标页面和应当立即可用的 UI：

```prompt
Make the search results instant when navigating from / to /search?q=react. Use the next-partial-prefetching-optimizer Skill.
```

应用这些优化之前，启用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)和 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：

```ts filename="next.config.ts" highlight={4,5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

如果路由尚未按照即时导航的要求组织，请先通过[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/)验证缓存结构。

## 在预取时解析 URL 数据 {#resolve-url-data-at-prefetch-time}

设置 `<Link prefetch={true}>`，便可在导航前解析该链接的 URL 数据。目标路由必须使用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)，可以通过 `partialPrefetching` 全局启用，也可以通过 [`prefetch = 'partial'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/prefetch/#partial) 在各个路由段启用。

对于自定义链接，调用 `router.prefetch(href, { kind: 'full' })` 请求同样的逐链接阶段。调用 `router.prefetch(href)` 而不提供 `kind` 选项时，只会请求 App Shell。

位于 `/` 的用户可以看到指向 `/search?q=react` 和 `/search?q=next` 的链接，两者分别通过 `prefetch={true}` 启用这一行为：

```tsx filename="app/page.tsx"
import Link from 'next/link'

export default function Home() {
  return (
    <nav>
      <Link href="/search?q=react" prefetch={true}>
        React
      </Link>
      <Link href="/search?q=next" prefetch={true}>
        Next.js
      </Link>
    </nav>
  )
}
```

`'auto'` 等价于省略 `prefetch` 或传入 `undefined`。在条件表达式中，对于希望保留默认 App Shell 预取行为的链接，返回 `'auto'`：

```tsx filename="app/page.tsx"
<Link href={href} prefetch={isFeatured ? true : 'auto'} />
```

仅当你希望禁用某条链接的预取时，才使用 `prefetch={false}`。

`/search` 页面渲染一个静态标题和一个基于查询条件的 `<Results>` 列表。`search()` 函数按查询缓存结果，使后续请求能够复用结果。

```tsx filename="app/search/page.tsx"
import { Suspense } from 'react'

export default function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <>
      <h1>Search</h1>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Results({
  searchParams,
}: {
  searchParams: PageProps<'/search'>['searchParams']
}) {
  const { q } = await searchParams
  return <ResultList items={await search(q)} />
}

async function search(q: string) {
  'use cache'
  return db.search(q)
}
```

不使用 `prefetch={true}` 时，App Shell 渲染 `<h1>` 并显示 `<Results>` 的 fallback。点击后查询才会完成，并以流式方式传入结果。

链接使用 `prefetch={true}` 时，路由器会请求逐链接预取，在点击前解析 `<Results>`。`q` 的值来自链接 URL，预取时已知，已缓存的 `search(q)` 调用提供结果。用户点击时，结果立即渲染，无需显示 fallback。

Next.js 会在预取中包含静态和已缓存内容，直到遇到未缓存的读取操作。随后包含外围 `<Suspense>` 边界的 fallback。在[按照即时导航的要求组织路由](/zh-doc-nextjs/docs/app/guides/instant-navigation/)时，该边界已经设置好了。

生成逐链接预取需要 **每个可预取链接触发一次服务端调用**，因此需要按链接主动启用。对于全部内容都可以静态渲染的页面，Next.js 会改为从静态缓存提供预取内容。访问非静态数据的页面会在每次预取时生成，除非将这种访问[推迟到导航阶段](#keep-the-prefetch-static)。

> **须知：** 缓存处于冷态（首次访问或过期后）时，服务端仍需要计算缓存结果。用户可能会在首次导航时看到加载动画。只要缓存已预热，后续导航就是即时的。

与 `searchParams` 一样，`params` 也需要 `<Suspense>` 边界，即使值已经通过 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 定义。静态已知的参数仍然属于某个 URL。使用 `prefetch={true}` 的逐链接预取会解析 `generateStaticParams` 未涵盖的值。

## 在外壳中包含会话数据 {#include-session-data-in-the-shell}

`prefetch={true}` 用于解析 URL 数据。会话数据单独处理。读取 `cookies()` 或 `headers()` 的路由（包括通过 `"use cache: private"` 读取的情况）会得到包含会话数据的 App Shell，它按照会话缓存在客户端，在导航时无需逐链接预取便已准备就绪。

基于会话数据的查询需要缓存有效期，就像 `search(q)` 针对 URL 的处理一样。以一个读取 cookie、随后根据 cookie 查询内容的仪表盘导航栏为例：

```tsx filename="app/dashboard/layout.tsx"
import { Suspense } from 'react'

export default function DashboardLayout({
  children,
}: LayoutProps<'/dashboard'>) {
  return (
    <div>
      <Suspense fallback={<nav>Loading...</nav>}>
        <UserNav />
      </Suspense>
      <main>{children}</main>
    </div>
  )
}
```

App Shell 渲染时可以读取会话数据。然而，`"use cache"` 不允许在被缓存的函数内部调用 `cookies()`，因此采用以下模式之一：

- **提取并传入**：查询结果由多个会话共享时。
- **`"use cache: private"`**：查询结果与单个会话绑定时。

### 提取并传入 {#extract-and-pass}

在被缓存的函数外部读取 cookie，再将值作为参数传入。`cookies()` 调用位于缓存作用域之外，参数跨越边界，被缓存的函数具有确定的签名。缓存条目以该参数为键，共享该值的会话也共享该条目。

```tsx filename="app/dashboard/user-nav.tsx"
import { cookies } from 'next/headers'

async function UserNav() {
  const team = (await cookies()).get('team')?.value
  const topics = await getTopics(team)
  return (
    <nav>
      {topics.map((topic) => (
        <a key={topic.id} href={topic.href}>
          {topic.label}
        </a>
      ))}
    </nav>
  )
}

async function getTopics(team: string | undefined) {
  'use cache'
  return db.topics.forTeam(team)
}
```

直接访问时，`<UserNav>` 显示 fallback，直到查询完成。客户端导航时，App Shell 已经解析该内容，因为团队 cookie 属于外壳可以读取的会话数据。同一团队的会话共享缓存条目，因此底层数据访问量随团队数量而非会话数量增长。

未使用缓存指令的内容仍在导航后以流式方式传入。外壳只包含可以在导航前准备好的内容，而不是整个页面。它只能推进至缓存结构所允许的阶段。

### `"use cache: private"` {#use-cache-private}

如果查询与单个会话绑定，使用 [`"use cache: private"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。它为直接读取 cookie、header 或其他运行时数据的函数指定缓存有效期。结果仅缓存在浏览器中，限定于该会话。

```tsx filename="app/dashboard/user-nav.tsx"
import { cookies } from 'next/headers'

async function UserNav() {
  const user = await getUser()
  return <nav>{user.name}</nav>
}

async function getUser() {
  'use cache: private'
  const session = (await cookies()).get('session')?.value
  return db.users.findBySession(session)
}
```

此处 `cookies()` 位于被缓存的函数内部，这只有在 `"use cache: private"` 下才有效。如果无法在调用处提取运行时数据，也使用相同模式。例如认证辅助函数可能会将 `Date.now()` 与 token 的过期时间比较，会话辅助函数也可能在其自身代码中读取 cookie。

作用域内的所有内容共享同一个有效期。将 `"use cache: private"` 放在尽可能靠近运行时数据访问的位置。

## 将工作推迟到后续阶段 {#defer-work-to-a-later-stage}

指向同一路由的链接共享 App Shell。逐链接预取针对可见的 `<Link prefetch={true}>` 或手动调用 `router.prefetch(href, { kind: 'full' })` 执行，而导航在用户点击时执行。对于用户从未点击的链接，可能不值得进行昂贵的生成工作。

未缓存的工作已经被排除在预取之外。对于可缓存的工作，`next/cache` 导出了用于推迟各调用下方代码执行的函数：

- [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 将代码推迟到逐链接预取或导航阶段。
- [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) 将代码推迟到导航阶段。

下图中，灰色虚线轮廓表示 Suspense fallback，蓝色表示延迟工作完成渲染后的内容：

:::info[原文图示]
图中列出了 Shell、Prefetch 和 Navigation 三个阶段。`prefetch()` 下方的工作从逐链接预取阶段起渲染，`navigation()` 下方的工作只在导航时渲染，之前的阶段则显示 Suspense fallback。[查看官网原图（浅色与深色主题）](https://nextjs.org/docs/app/guides/optimizing-prefetching#defer-work-to-a-later-stage)
:::

这两个函数仅在运行时渲染期间生效，因此不会改变完全静态的路由。每次调用都会延迟等待它的组件及其后代组件。之前的阶段会渲染最近的 [`<Suspense>`](https://react.dev/reference/react/Suspense) fallback，在相应阶段运行时，延迟的子树将取代它。与 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 不同，这两个函数都不会将子树排除在静态预渲染之外。参阅[`navigation()` 与 `connection()` 的区别](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/#how-navigation-differs-from-connection)。

### 将昂贵的会话数据排除在 App Shell 之外 {#keep-expensive-session-data-out-of-the-app-shell}

再次以仪表盘为例。基于会话的排名计算成本很高，而指向仪表盘的每个默认 `<Link>` 都会为外壳生成排名。在排名计算之前等待 `prefetch()`，这样只有 `<Link prefetch={true}>` 才会在点击前解析它：

```tsx filename="app/dashboard/recommendations.tsx" highlight={6}
import { cookies } from 'next/headers'
import { prefetch } from 'next/cache'

async function Recommendations() {
  const session = (await cookies()).get('session')?.value
  await prefetch()
  const items = await rank(session)
  return <List items={items} />
}

async function rank(session?: string) {
  'use cache: private'
  return db.recommendations.rank({ session })
}
```

会话是在 `prefetch()` 上方读取的，因此仍然在外壳中解析。App Shell 不会生成排名。默认 `<Link>` 包含 `<Suspense>` fallback，并在导航期间由排名取代。`<Link prefetch={true}>` 则在点击之前解析排名。两种情况下 `rank` 都保留其缓存有效期。

这两个函数都不能在缓存作用域内等待，因此缓存指令应放在它下方调用的函数中，如此处的 `rank`。

### 等待导航 {#wait-for-the-navigation}

考虑一个收件箱，其中每个可见会话线程均使用 `<Link prefetch={true}>`。预取应包含线程主题，但在用户打开线程前获取每条消息正文会浪费计算资源。

在单独的 `<Suspense>` 边界内渲染最新消息，并在加载它之前等待 `navigation()`：

```tsx filename="app/inbox/[threadId]/thread.tsx" highlight={19}
import { Suspense } from 'react'
import { navigation } from 'next/cache'
import { getLatestMessage, getThreadSummary } from '@/lib/mail'

export async function Thread({ threadId }: { threadId: string }) {
  const thread = await getThreadSummary(threadId)

  return (
    <article>
      <h1>{thread.subject}</h1>
      <Suspense fallback={<p>Loading message...</p>}>
        <LatestMessage threadId={threadId} />
      </Suspense>
    </article>
  )
}

async function LatestMessage({ threadId }: { threadId: string }) {
  await navigation()
  const message = await getLatestMessage(threadId)
  return <p>{message.body}</p>
}
```

两个查询仍然使用缓存：

```ts filename="lib/mail.ts"
import { db } from '@/lib/db'

export async function getThreadSummary(threadId: string) {
  'use cache'
  return db.thread.findUniqueOrThrow({
    select: { subject: true },
    where: { id: threadId },
  })
}

export async function getLatestMessage(threadId: string) {
  'use cache'
  return db.message.findFirstOrThrow({
    orderBy: { sentAt: 'desc' },
    select: { body: true },
    where: { threadId },
  })
}
```

逐链接预取包含已缓存的主题以及消息 fallback。用户打开线程时加载已缓存的消息正文，之后的访问仍可使用它。

若要为用户即将打开的线程也加载消息正文，可以遵循[悬停触发预取](/zh-doc-nextjs/docs/app/guides/prefetching/#hover-triggered-prefetch)模式，在鼠标悬停时使用 `prefetch={active ? 'navigation' : true}` 升级链接。当线程依赖请求数据（例如未预渲染的线程 ID）时，每次升级的预取都是对应一个用户、一条链接的服务端渲染。参阅[为可能发生的导航预取延迟内容](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/#prefetching-deferred-content-for-a-likely-navigation)。

让子树保持未缓存同样可以将其排除在预取之外，但在导航时也会失去缓存有效期。对于 `use cache` 内容，五分钟或更长的 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间可以使客户端路由器在首次导航之后复用它。低于该时间，每次导航都会重新获取内容。

### 保持预取静态 {#keep-the-prefetch-static}

当对 `cookies()`、`headers()`、`params` 和 `searchParams` 的所有读取均位于 `navigation()` 下方时，运行时预取的输出将与构建时相同。因此 Next.js 可以从静态输出提供预取内容。CDN 可以缓存该输出，指向路由的链接无需服务端计算。

仪表盘无法采用这种结构，因为 `<UserNav>` 在外壳中读取团队 cookie。但具有静态页头的信息流可以这样：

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

在 `navigation()` 下方读取 cookie，不会让逐链接预取在每次请求时渲染，因为该读取本来就不会在预取阶段执行。`prefetch()` 与 App Shell 之间也存在同样的关系。当所有 `cookies()` 和 `headers()` 读取均位于 `prefetch()` 下方时，外壳由静态输出提供。读取 `params` 或 `searchParams` 不要求外壳在运行时渲染。URL 数据被排除在共享外壳之外，但是如果它不处在 `navigation()` 下方，仍可能导致逐链接预取在运行时渲染。

每次调用延迟一个子树。若要要求整个路由具有静态输出，从而防止后续修改重新引入请求时渲染，请设置 [`ensureStatic`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)。[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)指南逐一介绍各个级别。

## 测试预取和延迟的内容 {#test-prefetched-and-deferred-content}

使用 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 检查目标路由预取的 UI。Playwright 指南介绍安装、测试配置以及导航中的注意事项。

在[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/#verify-prefetched-ui-with-tests)时，请在启用功能之前运行此测试，并在启用后重新运行相同的断言。这样能保留从旧的完整预取中选择的 UI，而将其实现移到 App Shell 或逐链接预取中。

在回调内，点击链接，等待目标 URL，并断言哪些内容可用。回调释放导航之后，断言延迟的内容最终渲染：

```ts filename="e2e/product-navigation.test.ts" highlight={8-15,18}
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('prefetches the product summary but not reviews', async ({ page }) => {
  await page.goto('/products')

  await instant(page, async () => {
    await page.click('a[href="/products/baseball-cap"]')
    await page.waitForURL((url) => url.pathname === '/products/baseball-cap')

    await expect(
      page.getByRole('heading', { name: 'Baseball Cap' })
    ).toBeVisible()
    await expect(page.getByTestId('product-summary')).toBeVisible()
    await expect(page.getByTestId('reviews')).toHaveCount(0)
  })

  await expect(page.getByTestId('reviews')).toBeVisible()
})
```

`instant()` 回调运行时，动态内容处于暂停状态。在这个示例中，商品摘要属于预取的 UI，而评论等待导航阶段。最后的断言确认评论在解除暂停后渲染。

开发过程中，在 `<Suspense>` 之外调用 `prefetch()` 或 `navigation()` 会产生一条 [Instant Insight](https://nextjs.org/docs/messages/instant-navigation-stage)。完全预渲染的路由不受影响，但该提示指出，如果路由之后需要运行时渲染，此调用将延迟内容却没有 fallback。[`generateMetadata()`](https://nextjs.org/docs/messages/instant-navigation-stage-metadata) 和 [`generateViewport()`](https://nextjs.org/docs/messages/instant-navigation-stage-viewport) 内的调用有各自的提示。

## 权衡取舍 {#trade-offs}

对以下路由使用 `prefetch={true}`：

- 部分组件树依赖 URL 数据：完整 URL、`searchParams` 或未被 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 解析的 `params`
- 该部分组件树有已知的缓存有效期（可用 `"use cache"` 或 `"use cache: private"` 表达）
- 流量足以证明逐链接服务端调用的成本合理

预取已缓存的数据不会改变其新鲜度行为。如果 mutation 可以更新数据，请[标记并使缓存结果失效](/zh-doc-nextjs/docs/app/getting-started/revalidating/)。

如果预取无法产生比 App Shell 更好的 UI，就跳过预取。每个可见的 `<Link prefetch={true}>` 都可能唤醒服务端，只有当点击之前有更多页面内容准备就绪时，这个成本才值得：

- 路由很少或者完全不依赖 URL 数据。App Shell 已经使导航即时完成。
- 依赖数据的内容必须在每次请求时保持最新。预渲染会停在相同的 `<Suspense>` fallback，因此无论哪种方式，用户看到的 UI 都一样。
- 很少导航到该路由。无论是否点击，每个可见链接都会产生成本。

逐链接预取是尽力而为的。它只对点击前完成预取的导航有帮助。网络连接缓慢、信息流中链接很多或者直接访问时，用户导航时可能尚未准备就绪，此时导航会退回到 App Shell。

当同时有多条指向路由的链接可见时，例如卡片网格，每个 `<Link prefetch={true}>` 在进入视口时都会预取该链接的内容，因此每张卡片都会发起一次此类服务端请求。改为按意图预取。[悬停触发的预取](/zh-doc-nextjs/docs/app/guides/prefetching/#hover-triggered-prefetch)只获取用户可能点击的链接。默认 `<Link>`（不使用 `prefetch={true}`）只加载 App Shell，因此没有这项成本。

| | App Shell | 使用 `prefetch={true}` 的逐链接预取 | 导航 |
| --- | --- | --- | --- |
| 范围 | 每个路由一个 | 每个可见 `<Link prefetch={true}>` 一个 | 每次点击一个 |
| 内容 | 路由渲染输出，排除逐链接数据以及 `prefetch()` 或 `navigation()` 下方的工作 | App Shell 加上逐链接 URL 数据和 `prefetch()` 下方的工作，但排除 `navigation()` 下方的工作 | 剩余所有内容，包括 `navigation()` 下方的工作 |
| 成本 | 受路由数量限制 | 受可见链接数量限制 | 受导航次数限制 |
| 作用 | 默认预取 | 点击前渲染更多内容 | 完成路由 |

[延迟工作](#defer-work-to-a-later-stage)避免为可能永远不会使用的预取生成内容。代价是导航期间，在延迟内容渲染时可能显示最近的 `<Suspense>` fallback。

## 后续步骤 {#next-steps}

- [采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)：了解新模型下 `<Link>` 的行为及现有应用的迁移方式。
- [`prefetch()`](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) 和 [`navigation()`](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/)：了解各导航阶段 API 的完整行为。
- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)：使用 `ensureStatic` 要求静态 App Shell、预取或完整路由。
- [即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：验证路由的缓存结构。

## 延伸阅读 {#learn-more}

深入了解本指南中使用的 API 和概念。

- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/) —— 在应用变化时保持选定的路由输出为静态。
- [partialPrefetching](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) —— 配置默认链接预取行为，仅获取各路由的静态部分。
- [prefetch](/zh-doc-nextjs/docs/app/api-reference/functions/prefetch/) —— 使用 prefetch 函数将运行时工作推迟到逐链接预取或导航。
- [navigation](/zh-doc-nextjs/docs/app/api-reference/functions/navigation/) —— 使用 navigation 函数将运行时工作推迟到用户导航时。
