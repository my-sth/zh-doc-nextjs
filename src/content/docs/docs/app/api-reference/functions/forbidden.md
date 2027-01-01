---
title: "forbidden"
slug: "docs/app/api-reference/functions/forbidden"
original: "https://nextjs.org/docs/app/api-reference/functions/forbidden"
sourceHash: "7a5ede41cdb1662318bb474ec166acb6f0c4f8459cd8f1ca422f3b19f6d5b753"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`forbidden` 函数会抛出错误以渲染 forbidden UI。它适用于处理应用中的授权错误。可以使用 [`forbidden.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/forbidden/)自定义 UI。

调用 `forbidden()` 会抛出 `NEXT_HTTP_ERROR_FALLBACK;403` 错误，并终止抛出错误所在路由段的渲染。Next.js 还会注入 `<meta name="robots" content="noindex" />` 标签，以避免页面被索引。由于它通过抛出错误来工作，请在渲染路径中调用它，即组件内部或组件通过 `await` 等待的函数内部。如果将调用留在未经等待的 Promise 中，抛出的错误不会被捕获，也不会渲染 forbidden UI。

要开始使用 `forbidden`，请在 `next.config.js` 文件中启用实验性 [`authInterrupts`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/) 配置选项：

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

可以在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)和[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中调用 `forbidden`。

```tsx filename="app/admin/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

export default async function AdminPage() {
  const session = await verifySession()

  // Check if the user has the 'admin' role
  if (session.role !== 'admin') {
    forbidden()
  }

  // Render the admin page for authorized users
  return <></>
}
```

```jsx filename="app/admin/page.js" switcher
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

export default async function AdminPage() {
  const session = await verifySession()

  // Check if the user has the 'admin' role
  if (session.role !== 'admin') {
    forbidden()
  }

  // Render the admin page for authorized users
  return <></>
}
```

## 提示 {#good-to-know}

- 不得在[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)中调用 `forbidden` 函数。
- 无需编写 `return forbidden()`。它会抛出错误（其 TypeScript 返回类型为 [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never)），因此执行会停止。在调用外部添加 `try/catch` 会抑制中断，导致 forbidden UI 不渲染。使用 [`unstable_rethrow`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_rethrow/) 让该错误继续传播。
- 如果将 `forbidden()` 留在未经等待的 Promise 中，抛出的错误不会被捕获，因此不会渲染 forbidden UI。开发环境中，服务器会记录 `⨯ unhandledRejection: NEXT_HTTP_ERROR_FALLBACK;403`。务必使用 `await` 等待可能调用它的函数。

## 示例 {#examples}

### 在流式传输开始后调用 `forbidden()` {#calling-forbidden-after-streaming-has-started}

为了在检查会话时让页面 Shell 和加载 UI 保持可见，应将角色检查放在加载数据的[数据访问层](/zh-doc-nextjs/docs/app/guides/authentication/#creating-a-data-access-layer-dal)函数中，并在由 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹的组件中渲染。检查在边界内部执行，因此会话解析期间 Shell 能够流式传输：

```tsx filename="app/projects/page.tsx" switcher highlight={8}
import { Suspense } from 'react'
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

async function getProjects() {
  const session = await verifySession()
  if (session?.role !== 'admin') {
    forbidden()
  }
  return db.projects.findMany()
}

async function Projects() {
  const projects = await getProjects()
  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>{project.name}</li>
      ))}
    </ul>
  )
}

export default function ProjectsPage() {
  return (
    <main>
      <h1>Projects</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Projects />
      </Suspense>
    </main>
  )
}
```

```jsx filename="app/projects/page.js" switcher highlight={8}
import { Suspense } from 'react'
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

async function getProjects() {
  const session = await verifySession()
  if (session?.role !== 'admin') {
    forbidden()
  }
  return db.projects.findMany()
}

async function Projects() {
  const projects = await getProjects()
  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>{project.name}</li>
      ))}
    </ul>
  )
}

export default function ProjectsPage() {
  return (
    <main>
      <h1>Projects</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Projects />
      </Suspense>
    </main>
  )
}
```

会话缺少访问权限时，`getProjects` 会调用 `forbidden()` 并抛出错误。由于此错误发生在渲染期间，异常会传播到最近的 [`forbidden`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/forbidden/) 边界；即使页面 Shell 已经发送，该边界仍会在原本流入的内容所在位置渲染。

在路由旁添加 `forbidden.tsx` 来定义该 UI：

```tsx filename="app/projects/forbidden.tsx" switcher
export default function Forbidden() {
  return (
    <main>
      <h1>403 - Forbidden</h1>
      <p>You don't have access to this page.</p>
    </main>
  )
}
```

```jsx filename="app/projects/forbidden.js" switcher
export default function Forbidden() {
  return (
    <main>
      <h1>403 - Forbidden</h1>
      <p>You don't have access to this page.</p>
    </main>
  )
}
```

响应在 `forbidden()` 运行之前就从 `<Suspense>` 边界开始流式传输，因此保留 `200` 状态码。Next.js 会添加 `noindex` 标签。

如果 `forbidden()` 在响应开始前执行，包括预渲染期间，则返回 `403`。参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

### 基于角色的路由保护 {#role-based-route-protection}

可以使用 `forbidden` 根据用户角色限制对特定路由的访问。这确保已通过身份验证但缺少必要权限的用户无法访问该路由。

```tsx filename="app/admin/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

export default async function AdminPage() {
  const session = await verifySession()

  // Check if the user has the 'admin' role
  if (session.role !== 'admin') {
    forbidden()
  }

  // Render the admin page for authorized users
  return (
    <main>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {session.user.name}!</p>
    </main>
  )
}
```

```jsx filename="app/admin/page.js" switcher
import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'

export default async function AdminPage() {
  const session = await verifySession()

  // Check if the user has the 'admin' role
  if (session.role !== 'admin') {
    forbidden()
  }

  // Render the admin page for authorized users
  return (
    <main>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {session.user.name}!</p>
    </main>
  )
}
```

### 使用 Server Actions 进行数据变更 {#mutations-with-server-actions}

在 Server Actions 中实现数据变更时，可以使用 `forbidden`，只允许拥有特定角色的用户更新敏感数据。

```ts filename="app/actions/update-role.ts" switcher
'use server'

import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'
import db from '@/app/lib/db'

export async function updateRole(formData: FormData) {
  const session = await verifySession()

  // Ensure only admins can update roles
  if (session.role !== 'admin') {
    forbidden()
  }

  // Perform the role update for authorized users
  // ...
}
```

```js filename="app/actions/update-role.js" switcher
'use server'

import { verifySession } from '@/app/lib/dal'
import { forbidden } from 'next/navigation'
import db from '@/app/lib/db'

export async function updateRole(formData) {
  const session = await verifySession()

  // Ensure only admins can update roles
  if (session.role !== 'admin') {
    forbidden()
  }

  // Perform the role update for authorized users
  // ...
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.1.0` | 引入 `forbidden`。 |

- [forbidden.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/forbidden/)：forbidden.js 特殊文件的 API 参考。
- [notFound](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)：notFound 函数的 API 参考。
- [unauthorized](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/)：unauthorized 函数的 API 参考。
- [authInterrupts](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/)：了解如何启用实验性 `authInterrupts` 配置选项，从而使用 `forbidden` 和 `unauthorized`。
