---
title: "unauthorized"
slug: "docs/app/api-reference/functions/unauthorized"
original: "https://nextjs.org/docs/app/api-reference/functions/unauthorized"
sourceHash: "a2753c0c7b9292dcb4c116fe00eca491c971e64f95b9196cad4ebe0c461e350f"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`unauthorized` 函数抛出错误并渲染 unauthorized UI，适合在请求未登录时处理身份验证错误。可以使用 [`unauthorized.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/unauthorized/)自定义 UI。

调用 `unauthorized()` 会抛出 `NEXT_HTTP_ERROR_FALLBACK;401` 错误，并终止抛出该错误的路由段渲染。Next.js 还会注入 `<meta name="robots" content="noindex" />` 标签，使页面不被索引。由于它通过抛出错误工作，请在渲染路径中调用它：在组件内，或组件通过 `await` 等待的函数内。如果在未等待的 Promise 中调用它，错误将在没有捕获者的地方抛出，且不会渲染 unauthorized UI。

若要开始使用 `unauthorized`，请在 `next.config.js` 文件中启用实验性的 [`authInterrupts`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/) 配置选项：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    authInterrupts: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  experimental: {
    authInterrupts: true,
  },
}
```

`unauthorized` 可在[服务器组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)和[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中调用。

```tsx filename="app/dashboard/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export default async function DashboardPage() {
  const session = await verifySession()

  if (!session) {
    unauthorized()
  }

  // Render the dashboard for authenticated users
  return (
    <main>
      <h1>Welcome to the Dashboard</h1>
      <p>Hi, {session.user.name}.</p>
    </main>
  )
}
```

```jsx filename="app/dashboard/page.js" switcher
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export default async function DashboardPage() {
  const session = await verifySession()

  if (!session) {
    unauthorized()
  }

  // Render the dashboard for authenticated users
  return (
    <main>
      <h1>Welcome to the Dashboard</h1>
      <p>Hi, {session.user.name}.</p>
    </main>
  )
}
```

## 注意事项 {#good-to-know}

- 不能在[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)中调用 `unauthorized` 函数。
- 无需编写 `return unauthorized()`。它会抛出错误（其 TypeScript 返回类型为 [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never)），所以执行会停止。在调用外包裹 `try/catch` 会抑制该中断，使 unauthorized UI 无法渲染。使用 [`unstable_rethrow`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_rethrow/) 让中断信号继续传播。
- 在未等待的 Promise 中调用 `unauthorized()` 会在没有捕获者的地方抛出错误，因此不会渲染 unauthorized UI。在开发环境中，服务器会记录 `⨯ unhandledRejection: NEXT_HTTP_ERROR_FALLBACK;401`。始终使用 `await` 等待可能调用它的函数。

## 示例 {#examples}

### 在流式传输开始后调用 `unauthorized()` {#calling-unauthorized-after-streaming-has-started}

为了在验证会话时保持页面外壳和加载 UI 可见，请将身份验证检查放在加载数据的[数据访问层（DAL）](/zh-doc-nextjs/docs/app/guides/authentication/#creating-a-data-access-layer-dal)函数中，并在包裹于 [`<Suspense>`](https://react.dev/reference/react/Suspense) 的组件中渲染。检查在边界内部运行，因此在解析会话期间，外壳仍会流式传输：

```tsx filename="app/account/page.tsx" switcher highlight={8}
import { Suspense } from 'react'
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

async function getAccount() {
  const session = await verifySession()
  if (!session) {
    unauthorized()
  }
  return db.accounts.findByUserId(session.userId)
}

async function AccountDetails() {
  const account = await getAccount()
  return <p>Signed in as {account.email}</p>
}

export default function AccountPage() {
  return (
    <main>
      <h1>Account</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  )
}
```

```jsx filename="app/account/page.js" switcher highlight={8}
import { Suspense } from 'react'
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

async function getAccount() {
  const session = await verifySession()
  if (!session) {
    unauthorized()
  }
  return db.accounts.findByUserId(session.userId)
}

async function AccountDetails() {
  const account = await getAccount()
  return <p>Signed in as {account.email}</p>
}

export default function AccountPage() {
  return (
    <main>
      <h1>Account</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  )
}
```

当请求未登录时，`getAccount` 会调用 `unauthorized()`，从而抛出错误。由于发生在渲染期间，异常会传播到最近的 [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/unauthorized/) 边界，该边界会渲染以替代流式传入的内容，即使页面外壳已经发送也是如此。

在路由旁添加 `unauthorized.tsx` 以定义该 UI：

```tsx filename="app/account/unauthorized.tsx" switcher
import Link from 'next/link'

export default function Unauthorized() {
  return (
    <main>
      <h1>401 - Unauthorized</h1>
      <p>
        Please <Link href="/login">sign in</Link> to view your account.
      </p>
    </main>
  )
}
```

```jsx filename="app/account/unauthorized.js" switcher
import Link from 'next/link'

export default function Unauthorized() {
  return (
    <main>
      <h1>401 - Unauthorized</h1>
      <p>
        Please <Link href="/login">sign in</Link> to view your account.
      </p>
    </main>
  )
}
```

响应会在 `unauthorized()` 运行前从 `<Suspense>` 边界开始流式传输，因此保持 `200` 状态。Next.js 会添加 `noindex` 标签。

如果 `unauthorized()` 在响应开始之前（包括预渲染期间）运行，则返回 `401`。参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

### 向未通过身份验证的用户显示登录 UI {#displaying-login-ui-to-unauthenticated-users}

可以使用 `unauthorized` 函数呈现带有登录 UI 的 `unauthorized.js` 文件。

```tsx filename="app/dashboard/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export default async function DashboardPage() {
  const session = await verifySession()

  if (!session) {
    unauthorized()
  }

  return <div>Dashboard</div>
}
```

```jsx filename="app/dashboard/page.js" switcher
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export default async function DashboardPage() {
  const session = await verifySession()

  if (!session) {
    unauthorized()
  }

  return <div>Dashboard</div>
}
```

```tsx filename="app/unauthorized.tsx" switcher
import Login from '@/app/components/Login'

export default function UnauthorizedPage() {
  return (
    <main>
      <h1>401 - Unauthorized</h1>
      <p>Please log in to access this page.</p>
      <Login />
    </main>
  )
}
```

```jsx filename="app/unauthorized.js" switcher
import Login from '@/app/components/Login'

export default function UnauthorizedPage() {
  return (
    <main>
      <h1>401 - Unauthorized</h1>
      <p>Please log in to access this page.</p>
      <Login />
    </main>
  )
}
```

### 使用 Server Actions 执行变更操作 {#mutations-with-server-actions}

可以在 Server Actions 中调用 `unauthorized`，确保只有通过身份验证的用户才能执行特定的变更操作。

```ts filename="app/actions/update-profile.ts" switcher
'use server'

import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'
import db from '@/app/lib/db'

export async function updateProfile(data: FormData) {
  const session = await verifySession()

  // If unauthenticated, render the nearest unauthorized boundary
  if (!session) {
    unauthorized()
  }

  // Proceed with mutation
  // ...
}
```

```js filename="app/actions/update-profile.js" switcher
'use server'

import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'
import db from '@/app/lib/db'

export async function updateProfile(data) {
  const session = await verifySession()

  // If unauthenticated, render the nearest unauthorized boundary
  if (!session) {
    unauthorized()
  }

  // Proceed with mutation
  // ...
}
```

### 使用路由处理器获取数据 {#fetching-data-with-route-handlers}

可以在路由处理器中使用 `unauthorized`，确保只有通过身份验证的用户才能访问该端点。

```tsx filename="app/api/profile/route.ts" switcher
import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export async function GET(req: NextRequest): Promise<NextResponse> {
  // Verify the user's session
  const session = await verifySession()

  // If no session exists, return an empty 401 response
  if (!session) {
    unauthorized()
  }

  // Fetch data
  // ...
}
```

```jsx filename="app/api/profile/route.js" switcher
import { verifySession } from '@/app/lib/dal'
import { unauthorized } from 'next/navigation'

export async function GET() {
  const session = await verifySession()

  // If the user is not authenticated, return an empty 401 response
  if (!session) {
    unauthorized()
  }

  // Fetch data
  // ...
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.1.0` | 引入 `unauthorized`。 |

- [unauthorized.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/unauthorized/)：unauthorized.js 特殊文件的 API 参考。
- [notFound](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)：notFound 函数的 API 参考。
- [forbidden](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)：forbidden 函数的 API 参考。
- [authInterrupts](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/)：了解如何启用实验性 `authInterrupts` 配置选项，以使用 `forbidden` 和 `unauthorized`。
