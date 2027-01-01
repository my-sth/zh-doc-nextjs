---
title: "如何在 Next.js 中实现身份验证"
slug: "docs/pages/guides/authentication"
original: "https://nextjs.org/docs/pages/guides/authentication"
sourceHash: "3e066b5aaa39c7cc3c2b886e853e231b5559b7dc50c83b3a2d14c12a16ee4334"
---

理解身份验证对于保护应用数据至关重要。本文介绍如何利用 React 和 Next.js 的功能实现身份验证。

开始之前，可以先将这个流程分为三个概念：

1. **[身份验证](#authentication)**：验证用户是否确实是其声称的身份。需要用户通过拥有的信息（例如用户名和密码）证明自己的身份。
2. **[会话管理](#session-management)**：在各次请求之间追踪用户的身份验证状态。
3. **[授权](#authorization)**：确定用户可以访问哪些路由及数据。

下图展示使用 React 和 Next.js 功能实现身份验证的流程：

> **图示：** 使用 React 和 Next.js 功能实现身份验证的流程图（1600×1383，明暗主题图）。[查看官方原图](https://nextjs.org/docs/pages/guides/authentication)。

本文示例以教学为目的，逐步演示基本的用户名和密码身份验证。虽然可以实现自定义身份验证方案，但为了提高安全性、降低复杂度，我们建议使用身份验证库。这些库提供内置的身份验证、会话管理和授权解决方案，以及社交账号登录、多因素身份验证和基于角色的访问控制等额外功能。可以在[身份验证库](#auth-libraries)一节找到列表。

> **须知：** 启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，读取会话和缓存用户级数据需要遵循特定规则。参见[搭配 Cache Components 的身份验证](/zh-doc-nextjs/docs/app/guides/authentication-with-cache-components/)。

## 身份验证 {#authentication}

实现注册和/或登录表单的步骤如下：

1. 用户通过表单提交凭据。
2. 表单发送请求，由 API 路由处理。
3. 验证成功后流程结束，表示用户身份验证成功。
4. 如果验证失败，则显示错误消息。

考虑一个允许用户输入凭据的登录表单：

```tsx filename="pages/login.tsx" switcher
import type { SubmitEvent } from 'react'
import { useRouter } from 'next/router'

export default function LoginPage() {
  const router = useRouter()

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email')
    const password = formData.get('password')

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (response.ok) {
      router.push('/profile')
    } else {
      // Handle errors
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" name="email" placeholder="Email" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
  )
}
```

```jsx filename="pages/login.jsx" switcher
import { useRouter } from 'next/router'

export default function LoginPage() {
  const router = useRouter()

  async function handleSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email')
    const password = formData.get('password')

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (response.ok) {
      router.push('/profile')
    } else {
      // Handle errors
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" name="email" placeholder="Email" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
  )
}
```

上述表单有两个输入字段，用于获取用户的电子邮件地址与密码。提交时，它会触发一个向 API 路由（`/api/auth/login`）发送 POST 请求的函数。

然后可以在 API 路由中调用身份验证供应商的 API 来处理身份验证：

```ts filename="pages/api/auth/login.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'
import { signIn } from '@/auth'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const { email, password } = req.body
    await signIn('credentials', { email, password })

    res.status(200).json({ success: true })
  } catch (error) {
    if (error.type === 'CredentialsSignin') {
      res.status(401).json({ error: 'Invalid credentials.' })
    } else {
      res.status(500).json({ error: 'Something went wrong.' })
    }
  }
}
```

```js filename="pages/api/auth/login.js" switcher
import { signIn } from '@/auth'

export default async function handler(req, res) {
  try {
    const { email, password } = req.body
    await signIn('credentials', { email, password })

    res.status(200).json({ success: true })
  } catch (error) {
    if (error.type === 'CredentialsSignin') {
      res.status(401).json({ error: 'Invalid credentials.' })
    } else {
      res.status(500).json({ error: 'Something went wrong.' })
    }
  }
}
```

## 会话管理 {#session-management}

会话管理确保用户的已验证身份状态在不同请求之间得以保留。它涉及创建、存储、刷新及删除会话或令牌。

会话分为两种类型：

1. [**无状态会话**](#stateless-sessions)：会话数据（或令牌）存储在浏览器的 Cookie 中。每次请求都会发送 Cookie，使服务器能够验证会话。这种方式更简单，但实现不当可能降低安全性。
2. [**数据库会话**](#database-sessions)：会话数据存储在数据库中，用户的浏览器仅接收加密后的会话 ID。这种方式更安全，但可能比较复杂，并消耗更多服务器资源。

> **须知：** 虽然可以任选一种方式，也可以同时使用两种方式，但建议使用 [iron-session](https://github.com/vvo/iron-session) 或 [Jose](https://github.com/panva/jose) 等会话管理库。

### 无状态会话 {#stateless-sessions}

#### 设置和删除 Cookie {#setting-and-deleting-cookies}

可以使用 [API 路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)在服务端将会话设置为 Cookie：

```ts filename="pages/api/login.ts" switcher
import { serialize } from 'cookie'
import type { NextApiRequest, NextApiResponse } from 'next'
import { encrypt } from '@/app/lib/session'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const sessionData = req.body
  const encryptedSessionData = encrypt(sessionData)

  const cookie = serialize('session', encryptedSessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  })
  res.setHeader('Set-Cookie', cookie)
  res.status(200).json({ message: 'Successfully set cookie!' })
}
```

```js filename="pages/api/login.js" switcher
import { serialize } from 'cookie'
import { encrypt } from '@/app/lib/session'

export default function handler(req, res) {
  const sessionData = req.body
  const encryptedSessionData = encrypt(sessionData)

  const cookie = serialize('session', encryptedSessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  })
  res.setHeader('Set-Cookie', cookie)
  res.status(200).json({ message: 'Successfully set cookie!' })
}
```

### 数据库会话 {#database-sessions}

要创建和管理数据库会话，需要遵循以下步骤：

1. 在数据库中创建一个存储会话及数据的表（或检查身份验证库是否已经处理此事）。
2. 实现插入、更新和删除会话的功能。
3. 将会话 ID 存储到用户浏览器之前先加密，并确保数据库与 Cookie 保持同步（此步骤可选，但建议用于 [Proxy](#optimistic-checks-with-proxy-optional) 中的乐观身份验证检查）。

**在服务器上创建会话**：

```ts filename="pages/api/create-session.ts" switcher
import db from '../../lib/db'
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const user = req.body
    const sessionId = generateSessionId()
    await db.insertSession({
      sessionId,
      userId: user.id,
      createdAt: new Date(),
    })

    res.status(200).json({ sessionId })
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' })
  }
}
```

```js filename="pages/api/create-session.js" switcher
import db from '../../lib/db'

export default async function handler(req, res) {
  try {
    const user = req.body
    const sessionId = generateSessionId()
    await db.insertSession({
      sessionId,
      userId: user.id,
      createdAt: new Date(),
    })

    res.status(200).json({ sessionId })
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' })
  }
}
```

## 授权 {#authorization}

用户完成身份验证并创建会话之后，可以实现授权，控制用户在应用中可以访问哪些资源以及执行哪些操作。

主要有两种授权检查：

1. **乐观检查**：使用存储在 Cookie 中的会话数据检查用户是否有权访问某个路由或执行某项操作。这些检查适合快速操作，例如根据权限或角色显示/隐藏 UI 元素或重定向用户。
2. **安全检查**：使用存储在数据库中的会话数据检查用户是否有权访问路由或执行操作。此类检查更安全，用于需要访问敏感数据或执行敏感操作的情况。

无论哪种情况，我们都建议：

- 创建[数据访问层](#creating-a-data-access-layer-dal)，集中管理授权逻辑。
- 使用[数据传输对象（DTO）](/zh-doc-nextjs/docs/app/guides/authentication/#using-data-transfer-objects-dto)，仅返回必要数据。
- 可选地使用 [Proxy](#optimistic-checks-with-proxy-optional) 执行乐观检查。

### 使用 Proxy 进行乐观检查（可选） {#optimistic-checks-with-proxy-optional}

某些情况下，你可能希望使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)，并依据权限重定向用户：

- 执行乐观检查。因为 Proxy 会在每个路由上运行，它是集中管理重定向逻辑并预先过滤未获授权用户的好方法。
- 保护在用户之间共享数据的静态路由（例如付费墙后的内容）。

但由于 Proxy 在每个路由上运行，包括[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)路由，因此应只从 Cookie 中读取会话（乐观检查），避免查询数据库，防止性能问题。

例如：

```tsx filename="proxy.ts" switcher
import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/app/lib/session'
import { cookies } from 'next/headers'

// 1. Specify protected and public routes
const protectedRoutes = ['/dashboard']
const publicRoutes = ['/login', '/signup', '/']

export default async function proxy(req: NextRequest) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.includes(path)
  const isPublicRoute = publicRoutes.includes(path)

  // 3. Decrypt the session from the cookie
  const cookie = (await cookies()).get('session')?.value
  const session = await decrypt(cookie)

  // 4. Redirect to /login if the user is not authenticated
  if (isProtectedRoute && !session?.userId) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  // 5. Redirect to /dashboard if the user is authenticated
  if (
    isPublicRoute &&
    session?.userId &&
    !req.nextUrl.pathname.startsWith('/dashboard')
  ) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }

  return NextResponse.next()
}

// Routes Proxy should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'
import { decrypt } from '@/app/lib/session'
import { cookies } from 'next/headers'

// 1. Specify protected and public routes
const protectedRoutes = ['/dashboard']
const publicRoutes = ['/login', '/signup', '/']

export default async function proxy(req) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.includes(path)
  const isPublicRoute = publicRoutes.includes(path)

  // 3. Decrypt the session from the cookie
  const cookie = (await cookies()).get('session')?.value
  const session = await decrypt(cookie)

  // 5. Redirect to /login if the user is not authenticated
  if (isProtectedRoute && !session?.userId) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  // 6. Redirect to /dashboard if the user is authenticated
  if (
    isPublicRoute &&
    session?.userId &&
    !req.nextUrl.pathname.startsWith('/dashboard')
  ) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }

  return NextResponse.next()
}

// Routes Proxy should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
```

虽然 Proxy 可用于初步检查，但不应成为保护数据的唯一防线。大部分安全检查应尽可能靠近数据源执行，更多信息见[数据访问层](#creating-a-data-access-layer-dal)。

> **提示**：
>
> - 在 Proxy 中，也可以通过 `req.cookies.get('session')?.value` 读取 Cookie。
> - Proxy 使用 Node.js 运行时，请检查身份验证库及会话管理库是否兼容。
> - 可以通过 Proxy 的 `matcher` 属性指定在哪些路由上运行 Proxy。但对于身份验证，建议在所有路由上运行 Proxy。

### 创建数据访问层（DAL） {#creating-a-data-access-layer-dal}

#### 保护 API 路由 {#protecting-api-routes}

Next.js 中的 API 路由对于处理服务端逻辑和数据管理至关重要。必须保护这些路由，确保只有获授权的用户可以访问特定功能。这通常涉及验证用户的身份验证状态及其基于角色的权限。

下面是保护 API 路由的示例：

```ts filename="pages/api/route.ts" switcher
import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession(req)

  // Check if the user is authenticated
  if (!session) {
    res.status(401).json({
      error: 'User is not authenticated',
    })
    return
  }

  // Check if the user has the 'admin' role
  if (session.user.role !== 'admin') {
    res.status(401).json({
      error: 'Unauthorized access: User does not have admin privileges.',
    })
    return
  }

  // Proceed with the route for authorized users
  // ... implementation of the API Route
}
```

```js filename="pages/api/route.js" switcher
export default async function handler(req, res) {
  const session = await getSession(req)

  // Check if the user is authenticated
  if (!session) {
    res.status(401).json({
      error: 'User is not authenticated',
    })
    return
  }

  // Check if the user has the 'admin' role
  if (session.user.role !== 'admin') {
    res.status(401).json({
      error: 'Unauthorized access: User does not have admin privileges.',
    })
    return
  }

  // Proceed with the route for authorized users
  // ... implementation of the API Route
}
```

该示例演示一个使用两级安全检查来执行身份验证与授权的 API 路由。它先检查是否存在有效会话，再验证登录用户是否具有 'admin' 角色。这种方法确保只有完成身份验证且获授权的用户可以访问，从而维护请求处理的安全性。

## 资源 {#resources}

现在你已经了解 Next.js 中的身份验证，下面是一些与 Next.js 兼容的库和资源，可帮助实现安全的身份验证和会话管理：

### 身份验证库 {#auth-libraries}

- [Auth0](https://auth0.com/docs/quickstart/webapp/nextjs)
- [Better Auth](https://www.better-auth.com/docs/integrations/next)
- [Clerk](https://clerk.com/docs/quickstarts/nextjs)
- [Descope](https://docs.descope.com/getting-started/nextjs)
- [Kinde](https://kinde.com/docs/developer-tools/nextjs-sdk)
- [Logto](https://docs.logto.io/quick-starts/next-app-router)
- [NextAuth.js](https://authjs.dev/getting-started/installation?framework=next.js)
- [Ory](https://www.ory.sh/docs/getting-started/integrate-auth/nextjs)
- [Stack Auth](https://docs.stack-auth.com/getting-started/setup)
- [Supabase](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Stytch](https://stytch.com/docs/guides/quickstarts/nextjs)
- [WorkOS](https://workos.com/docs/user-management/nextjs)

### 会话管理库 {#session-management-libraries}

- [Iron Session](https://github.com/vvo/iron-session)
- [Jose](https://github.com/panva/jose)

## 延伸阅读 {#further-reading}

要继续学习身份验证和安全知识，可查看以下资源：

- [如何思考 Next.js 中的安全性](https://nextjs.org/blog/security-nextjs-server-components-actions)
- [了解 XSS 攻击](https://vercel.com/guides/understanding-xss-attacks)
- [了解 CSRF 攻击](https://vercel.com/guides/understanding-csrf-attacks)
- [The Copenhagen Book](https://thecopenhagenbook.com/)
