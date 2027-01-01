---
title: "unauthorized.js"
slug: "docs/app/api-reference/file-conventions/unauthorized"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/unauthorized"
sourceHash: "533b3edd6527e6ab66dc24020ce6039ea6a8023fb193dfcbc134f688bd024e19"
---

当调用 [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) 函数时，**unauthorized** 文件会渲染相应 UI。

在开始流式传输前，Next.js 返回 `401` 状态码。流式传输开始后，状态码保持 `200`，unauthorized UI 会在响应中渲染。在两种情况下，Next.js 都会注入 `<meta name="robots" content="noindex" />` 标签。详情请参阅[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

```tsx filename="app/unauthorized.tsx" switcher
import Login from '@/app/components/Login'

export default function Unauthorized() {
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

export default function Unauthorized() {
  return (
    <main>
      <h1>401 - Unauthorized</h1>
      <p>Please log in to access this page.</p>
      <Login />
    </main>
  )
}
```

## 参考 {#reference}

### Props {#props}

`unauthorized.js` 组件不接受任何 props。

:::info[须知]
即使从未调用 `unauthorized()`，Next.js 也会随所在路由段下的每条路由发送各 `unauthorized.js` 文件，并在这些页面上加载它导入的客户端组件。该文件应优先使用服务器组件及 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/)，而非交互式 UI。
:::

## 示例 {#examples}

### 向未经身份验证的用户展示登录 UI {#displaying-login-ui-to-unauthenticated-users}

你可以使用 [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) 函数来渲染带有登录 UI 的 `unauthorized.js` 文件。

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

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.1.0` | 引入 `unauthorized.js`。 |

**相关文档**

- [unauthorized](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/)
