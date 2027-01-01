---
title: "使用缓存组件实现身份验证"
slug: "docs/app/guides/authentication-with-cache-components"
original: "https://nextjs.org/docs/app/guides/authentication-with-cache-components"
sourceHash: "6767391c29123c452307a54c73ff87e8a67ab471547c2fa2836b93ad5c7cc343"
---

启用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)后，会话读取发生在请求时，因此无法预渲染到静态外壳中。已认证 UI 会改为从 `<Suspense>` 边界内部流式进入，而由会话派生的数据仍然可以缓存。

示例使用 [iron-session](https://github.com/vvo/iron-session) 实现加密 Cookie 会话，但这些模式适用于任意会话或身份认证库。完整且可运行的版本参见 [with-iron-session-cache-components 示例](https://github.com/vercel/next.js/tree/canary/examples/with-iron-session-cache-components)。

## 前置条件 {#prerequisites}

启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

本指南介绍启用缓存组件时的身份验证代码模式：在请求时读取会话、流式传输已认证 UI，以及缓存会话派生数据。假定你已经熟悉缓存组件（否则请先阅读[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)），并且已经在登录时建立会话。

本指南建立在如下基础之上，推荐阅读两篇指南：

- [身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)：注册、登录、会话管理、授权及数据访问层。
- [数据安全](/zh-doc-nextjs/docs/app/guides/data-security/)：如何让数据访问保留在服务端，并避免敏感数据进入客户端。

## 迁移现有应用 {#migrating-an-existing-app}

启用缓存组件后，即时导航校验会标记所有读取会话的路由，因为请求数据读取不能被预渲染到静态外壳中。不必在发布之前一次性解决所有问题。在页面或布局上设置 [`export const instant = false`](/zh-doc-nextjs/docs/app/guides/instant-navigation/#opting-out)，让它继续在服务端阻塞，然后按路由逐个采用以下模式。有关完整迁移工作流，参见[迁移至缓存组件](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#following-validation)。

## 步骤 1：读取当前用户 {#step-1-read-the-current-user}

读取当前用户时，先读取会话 Cookie，再查找用户。请求数据读取无法成为静态外壳的一部分，因此它始终位于 [`<Suspense>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 边界内，在每次导航时流式进入。

因为用户会话在一定时间内有效，增加缓存有效期可以让框架提前预取该内容。

然而，服务端的指令无法为其赋予这一有效期：普通的 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 和 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 都不能调用 `cookies()`，而且也不能[将值提取出来再传入](/zh-doc-nextjs/docs/app/getting-started/caching/#passing-runtime-values-to-cached-functions)，因为：

- 会话辅助函数在自身代码深处读取 Cookie，因此没有可提取的值。
- 校验会话时，需要将令牌的过期时间与当前时间比较（iron-session 的 `unsealData` 拒绝已经过期的封装数据），因此读取操作依赖请求及时间。

这正是 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 的用途：它直接读取 `cookies()` 和 `headers()`，仅将结果保留在浏览器中，从不保存在服务端。

私有作用域保留在浏览器中，因此不会在服务端缓存。要改为在服务端缓存，请提取某个值（例如 `userId`），并传入普通的 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 或 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)。[步骤 4](#step-4-cache-session-derived-data)讨论缓存会话派生数据时使用相同的模式。

```tsx filename="lib/session.ts"
import 'server-only'
import { cookies } from 'next/headers'
import { sealData, unsealData } from 'iron-session'

export type SessionData = {
  userId?: string
}

const COOKIE_NAME = 'app_session'
const password = process.env.SESSION_PASSWORD!

export async function getSession(): Promise<SessionData> {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value
  if (!cookie) {
    return {}
  }
  return unsealData<SessionData>(cookie, { password })
}
```

```tsx filename="lib/auth.ts"
import 'server-only'
import { redirect } from 'next/navigation'
import { getSession } from './session'
import { findUserById } from './data'

export type User = {
  id: string
  name: string
}

export async function getCurrentUser(): Promise<User> {
  'use cache: private'

  const { userId } = await getSession()
  if (!userId) {
    redirect('/login')
  }

  const user = await findUserById(userId)
  if (!user) {
    redirect('/login')
  }

  return { id: user.id, name: user.name }
}
```

`redirect()` 调用通过抛出异常中断渲染，而不是返回值，因此它们不会被缓存。只有成功解析的用户会被缓存。

> **补充说明：**`use cache: private` 支持 `cookies()`、`headers()` 和 `searchParams`，但不支持 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)。完整列表参见 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。

## 步骤 2：在不阻塞页面的情况下显示用户 {#step-2-show-the-user-without-blocking-the-page}

读取会话的组件必须位于 [`<Suspense>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 边界内部。使用缓存组件时，在边界之外读取 `cookies()` 会导致构建错误。这个边界也是让页面其余部分保持快速的关键。只要是静态内容或通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 包裹，并且自身不读取运行时数据，边界外的所有内容都可以预渲染到[静态外壳](/zh-doc-nextjs/docs/app/getting-started/caching/#prerendering)中并立即加载。只有边界内部的区域需要等待请求。

```tsx filename="app/page.tsx"
import { Suspense } from 'react'
import { getCurrentUser } from '@/lib/auth'
import { getAnnouncements } from '@/lib/data'

export default function Page() {
  return (
    <main>
      {/* Cached, so it prerenders into the static shell */}
      <Announcements />

      {/* Reads the session, so it streams in behind the boundary */}
      <Suspense fallback={<p>Loading your dashboard…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  )
}

async function Announcements() {
  'use cache'
  const announcements = await getAnnouncements()
  return (
    <ul>
      {announcements.map((announcement) => (
        <li key={announcement}>{announcement}</li>
      ))}
    </ul>
  )
}

async function Dashboard() {
  const user = await getCurrentUser()
  return <h1>Welcome, {user.name}</h1>
}
```

在布局顶层 `await` 等待会话会让整个路由段（包括 `{children}`）阻塞，等待该请求，所以应将其移至边界内的组件。参见[向下移动动态数据访问](/zh-doc-nextjs/docs/app/guides/streaming/#push-dynamic-access-down)。

> **补充说明：**`getCurrentUser` 读取并检查会话，返回字段精简的用户。将这些读取集中在一个函数中就是[数据访问层](/zh-doc-nextjs/docs/app/guides/authentication/#creating-a-data-access-layer-dal)模式。

## 步骤 3：在组件之间共享用户 {#step-3-share-the-user-across-components}

无需在每个需要用户的组件中重新读取会话。只读取一次，然后将其交给任意数量的服务端和客户端组件。

服务端组件可以直接调用 `getCurrentUser()`。要让数据到达客户端组件且避免逐层传递 props，可以创建一次 Promise，通过 context 传递，然后使用 [`use()`](https://react.dev/reference/react/use) 解析它。即使 `getCurrentUser()` 使用 `use cache: private`，也可以在布局的顶层创建 Promise。有关通用模式，参见[在 Context Provider 中使用 React 的 `use`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#using-reacts-use-within-a-context-provider)。

```tsx filename="app/user-provider.tsx"
'use client'

import { createContext, use } from 'react'
import type { ReactNode } from 'react'
import type { User } from '@/lib/auth'

const UserContext = createContext<Promise<User> | null>(null)

export function UserProvider({
  userPromise,
  children,
}: {
  userPromise: Promise<User>
  children: ReactNode
}) {
  return <UserContext value={userPromise}>{children}</UserContext>
}

export function useUser() {
  const userPromise = use(UserContext)
  if (!userPromise) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return use(userPromise)
}
```

服务端组件创建 Promise，直接将其交给 provider 而不等待。随后每个使用者在 `<Suspense>` 边界内部读取，因此布局其他部分可以不等待会话便渲染：

```tsx filename="app/page.tsx"
function Dashboard() {
  const userPromise = getCurrentUser()

  return (
    <UserProvider userPromise={userPromise}>
      <Suspense fallback={<span>Loading…</span>}>
        <UserBadge />
      </Suspense>
    </UserProvider>
  )
}
```

客户端组件调用 `useUser()` 获取当前用户。因为 `use()` 会挂起直至 Promise 兑现，所以应将组件保留在 `<Suspense>` 边界内部：

```tsx filename="app/user-badge.tsx"
'use client'

import { useUser } from './user-provider'

export function UserBadge() {
  const user = useUser()
  return <span>Signed in as {user.name}</span>
}
```

> **补充说明：**只向客户端暴露它需要的信息。`getCurrentUser` 辅助函数返回字段精简的 `{ id, name }`，而不是原始会话。若要阻止敏感字段到达客户端，参见 [`taintUniqueValue`](https://react.dev/reference/react/experimental_taintUniqueValue)。

## 步骤 4：缓存会话派生数据 {#step-4-cache-session-derived-data}

已经获取用户后，可以通过两种方式缓存为该用户获取的数据。将用户 ID 传入普通的 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 函数，使结果以 ID 为键保存在服务端（它成为[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)的一部分），这样以后可通过 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 使缓存失效。在 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 作用域内读取数据，会仅将其留在浏览器中，从不保留在服务端。当要求禁止服务端保存某些数据（即使是临时保存）时，这就很重要。示例选择传入 ID，因为这些笔记会添加标签，并在变更时刷新。

普通 `use cache` 作用域无法读取 `cookies()`，因此导出的函数解析用户，然后只将 ID 传给缓存函数：

```tsx filename="lib/data.ts"
import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getCurrentUser } from './auth'

export async function getNotes() {
  const user = await getCurrentUser()
  return getNotesByUserId(user.id)
}

async function getNotesByUserId(userId: string) {
  'use cache'
  cacheTag(`notes:${userId}`)
  cacheLife('minutes')

  return db.query.notes.findMany({
    where: (notes, { eq }) => eq(notes.userId, userId),
  })
}
```

不要导出 `getNotesByUserId`，这样调用者无法通过传入不同的 ID 请求其他用户的笔记。在导出的 getter 中解析用户，确保了操作安全。参见[数据安全](/zh-doc-nextjs/docs/app/guides/data-security/#data-access-layer)。

在渲染笔记的服务端组件中调用该函数。不需要传入用户 ID，getter 内的 `getCurrentUser()` 调用会命中私有缓存，因此不再读取会话：

```tsx filename="app/page.tsx"
async function Notes() {
  const notes = await getNotes()
  // ...
}
```

> **补充说明：缓存键和标签以明文存储。** 缓存函数的参数及捕获变量会序列化至缓存键，`cacheTag` 的值按原样保存。二者均不进行哈希处理：默认缓存以明文 map 键和标签列表的形式保存它们，[远程缓存](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)也以同样方式接收它们。请使用用户 ID 等稳定标识作为键及标签，并避免在参数和标签中包含密钥和敏感个人数据（令牌、密码、原始邮箱地址）。

在服务端，普通 `use cache` 会尽力将条目保存在内存中：内存压力下会被逐出，在 serverless 环境下无法跨实例保持。如果数据必须跨实例和跨请求保留，请选择 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)，使用持久化共享存储，其中[选择的缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#cache-key-considerations)会影响缓存命中率。

## 步骤 5：更新会话派生数据 {#step-5-update-session-derived-data}

当 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 修改用户数据时，使用相同的标签调用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 刷新缓存条目。在 action 内重新读取会话，使其自行进行授权，而非信任客户端。参见 [Server Actions 中的身份认证](/zh-doc-nextjs/docs/app/guides/authentication/#server-actions)了解这一点的重要性。

```ts filename="app/actions.ts"
'use server'
import { redirect } from 'next/navigation'
import { updateTag } from 'next/cache'
import { getSession } from '@/lib/session'
import { saveNote } from '@/lib/data'

export async function addNote(formData: FormData) {
  const { userId } = await getSession()
  if (!userId) {
    redirect('/login')
  }

  const note = String(formData.get('note') ?? '').trim()
  if (note) {
    await saveNote(userId, note)
    updateTag(`notes:${userId}`)
  }
}
```

## 步骤 6：让已认证的导航即时完成 {#step-6-make-authenticated-navigations-instant}

缓存读取已经具有有效期，所以这一过程基本自动发生。`use cache: private` 作用域使用 [`default` 配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#preset-cache-profiles)（五分钟的 `stale`），除非你自行指定；读取会话的路由会产生包含已认证内容的每会话独立的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)，按会话预取和缓存。此时导航已经能够即时完成。

以下两点可以保持这一状态：

- 若使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 调整有效期，请让 `stale` 保持在 30 秒或更长。低于这个值，该作用域会退出预取。参见 [`cacheLife` 客户端缓存行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#client-cache-behavior)。
- 同时还依赖 URL（`params` 或 `searchParams` 值）的路由，需要在指向它的链接上设置 [`<Link prefetch={true}>`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch)。这样可以选择启用[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，在点击之前解析各链接特有的数据。

```tsx filename="app/page.tsx"
<Link href={`/notes/${note.id}`} prefetch={true}>
  {note.text}
</Link>
```

为此，目标页面需要[局部预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。因此请启用 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 开关，或在路由段上设置 `prefetch = 'partial'`。在值得避免等待的位置添加该属性：这种预取的代价是每个链接触发一次服务端调用，因此包含 `/chat/[id]` 链接的侧边栏需要为每一项付出这一成本。

## 常见陷阱 {#common-pitfalls}

- **在普通 `use cache` 函数中读取 `cookies()` 或 `headers()`。** 这会抛出错误。应在外部读取请求并将值传入，或使用 `use cache: private`。
- **在缓存键或标签中放入密钥或个人数据。** 参数及 `cacheTag` 的值以明文存储。请使用稳定标识作为键和标签，而不是敏感输入。
- **信任客户端来进行授权。** UI 检查可以隐藏元素，但无法保护数据。在每个 Server Action 和[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中靠近数据的位置重新验证会话。参见[授权](/zh-doc-nextjs/docs/app/guides/authentication/#authorization)。

## 接下来 {#next-steps}

进一步了解 Next.js 中的身份验证、缓存和预取：

- [身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)
- [use cache: private](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)
