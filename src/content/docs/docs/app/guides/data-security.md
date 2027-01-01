---
title: "如何理解 Next.js 中的数据安全"
slug: "docs/app/guides/data-security"
original: "https://nextjs.org/docs/app/guides/data-security"
sourceHash: "8ca862407475929825823c1c028d9395aca698de586616153abafab18de33287"
---

[React Server Components](https://react.dev/reference/rsc/server-components) 能提高性能并简化数据获取，但也改变了数据访问的位置与方式，从而改变前端应用处理数据时的一些传统安全假设。

本指南将帮助你理解 Next.js 中的数据安全，并介绍如何实施最佳实践。

## 数据获取方式 {#data-fetching-approaches}

根据项目的规模和开发阶段，我们推荐在 Next.js 中采用以下三种主要数据获取方式：

- [HTTP API](#external-http-apis)：适合已有的大型应用和组织。
- [数据访问层](#data-access-layer)：适合新项目。
- [组件级数据访问](#component-level-data-access)：适合原型和学习。

建议选择其中一种数据获取方式，避免混用。这样，代码库的开发人员和安全审计人员都能清楚地知道应当预期什么。

### 外部 HTTP API {#external-http-apis}

在现有项目中采用 Server Components 时，应该遵循**零信任（Zero Trust）** 模型。与在 Client Components 中一样，你可以在 Server Components 中使用 [`fetch`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 继续调用已有的 API 端点，如 REST 或 GraphQL。

```tsx filename="app/page.tsx"
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const token = cookieStore.get('AUTH_TOKEN')?.value

  const res = await fetch('https://api.example.com/profile', {
    headers: {
      Cookie: `AUTH_TOKEN=${token}`,
      // Other headers
    },
  })

  // ....
}
```

这种方式适用于以下情况：

- 已经建立了完善的安全实践。
- 独立的后端团队使用其他语言，或独立地管理 API。

### 数据访问层 {#data-access-layer}

对于新项目，我们建议创建专门的**数据访问层（Data Access Layer，DAL）**。这是一个内部库，用于控制获取数据的方式、时机，以及哪些数据会传递给渲染上下文。

数据访问层应该：

- 只在服务端运行。
- 执行授权检查。
- 返回安全、最小化的**数据传输对象（Data Transfer Object，DTO）**。

这种方式集中管理所有数据访问逻辑，使一致的数据访问控制更容易实施，并降低授权 bug 的风险。此外，同一次请求的不同部分还可以共享内存中的缓存。

```ts filename="data/auth.ts"
import { cache } from 'react'
import { cookies } from 'next/headers'

// Cached helper methods makes it easy to get the same value in many places
// without manually passing it around. This discourages passing it from Server
// Component to Server Component which minimizes risk of passing it to a Client
// Component.
export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies()
  const token = cookieStore.get('AUTH_TOKEN')
  const decodedToken = await decryptAndValidate(token)
  // Don't include secret tokens or private information as public fields.
  // Use classes to avoid accidentally passing the whole object to the client.
  return new User(decodedToken.id)
})
```

```tsx filename="data/user-dto.tsx"
import 'server-only'
import { getCurrentUser } from './auth'

function canSeeUsername(viewer: User) {
  // Public info for now, but can change
  return true
}

function canSeePhoneNumber(viewer: User, team: string) {
  // Privacy rules
  return viewer.isAdmin || team === viewer.team
}

export async function getProfileDTO(slug: string) {
  // Don't pass values, read back cached values, also solves context and easier to make it lazy

  // use a database API that supports safe templating of queries
  const [rows] = await sql`SELECT * FROM user WHERE slug = ${slug}`
  const userData = rows[0]

  const currentUser = await getCurrentUser()

  // only return the data relevant for this query and not everything
  // <https://www.w3.org/2001/tag/doc/APIMinimization>
  return {
    username: canSeeUsername(currentUser) ? userData.username : null,
    phonenumber: canSeePhoneNumber(currentUser, userData.team)
      ? userData.phonenumber
      : null,
  }
}
```

```tsx filename="app/page.tsx"
import { getProfileDTO } from '../../data/user-dto'

export default async function Page({ params }) {
  const { slug } = await params
  // This page can now safely pass around this profile knowing
  // that it shouldn't contain anything sensitive.
  const profile = await getProfileDTO(slug)
  ...
}
```

> **提示：** 密钥应存储在环境变量中，但只有数据访问层才应该访问 `process.env`。这样可以防止密钥暴露给应用的其他部分。

### 组件级数据访问 {#component-level-data-access}

如果需要快速制作原型和迭代，可以直接在 Server Components 中放置数据库查询。

然而，这种方式更容易意外地将私有数据暴露给客户端，例如：

```tsx filename="app/page.tsx"
import Profile from './components/profile.tsx'

export default async function Page({ params }) {
  const { slug } = await params
  const [rows] = await sql`SELECT * FROM user WHERE slug = ${slug}`
  const userData = rows[0]
  // EXPOSED: This exposes all the fields in userData to the client because
  // we are passing the data from the Server Component to the Client.
  return <Profile user={userData} />
}
```

```tsx filename="app/ui/profile.tsx"
'use client'

// BAD: This is a bad props interface because it accepts way more data than the
// Client Component needs and it encourages server components to pass all that
// data down. A better solution would be to accept a limited object with just
// the fields necessary for rendering the profile.
export default async function Profile({ user }: { user: User }) {
  return (
    <div>
      <h1>{user.name}</h1>
      ...
    </div>
  )
}
```

应该在将数据传给 Client Component 之前对其进行清理，只保留可安全公开的数据：

```ts filename="data/user.ts"
import { sql } from './db'

export async function getUser(slug: string) {
  const [rows] = await sql`SELECT * FROM user WHERE slug = ${slug}`
  const user = rows[0]

  // Return only the public fields
  return {
    name: user.name,
  }
}
```

```tsx filename="app/page.tsx"
import { getUser } from '../data/user'
import Profile from './ui/profile'

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const publicProfile = await getUser(slug)
  return <Profile user={publicProfile} />
}
```

## 读取数据 {#reading-data}

### 将数据从服务端传递到客户端 {#passing-data-from-server-to-client}

首次加载时，Server Components 和 Client Components 都会在服务端运行以生成 HTML，但它们在相互隔离的模块系统中执行。这保证 Server Components 可以访问私有数据和 API，而 Client Components 则无法访问。

**Server Components：**

- 仅在服务端运行。
- 可以安全地访问环境变量、密钥、数据库和内部 API。

**Client Components：**

- 在预渲染期间运行于服务端，但必须遵循与浏览器运行代码相同的安全假设。
- 不得访问特权数据或仅限服务端的模块。

这确保应用默认具备安全性，但数据的获取方式或向组件传递数据的方式仍有可能意外泄露私有数据。

### 污点标记（Tainting） {#tainting}

为防止私有数据被意外暴露给客户端，可以使用 React Taint API：

- [`experimental_taintObjectReference`](https://react.dev/reference/react/experimental_taintObjectReference) 用于数据对象。
- [`experimental_taintUniqueValue`](https://react.dev/reference/react/experimental_taintUniqueValue) 用于特定值。

可以在 `next.config.js` 中通过 [`experimental.taint`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/taint/) 选项在 Next.js 应用中启用该功能：

```js filename="next.config.js"
module.exports = {
  experimental: {
    taint: true,
  },
}
```

这样可以防止被标记的对象或值传给客户端。但是，这仅仅是一层额外的保护；在把数据传递给 React 渲染上下文之前，你仍应在 [DAL](#data-access-layer) 中过滤和清理数据。

> **提示：**
>
> - 默认情况下，环境变量仅在服务端可用。Next.js 会将任何以 `NEXT_PUBLIC_` 开头的环境变量暴露给客户端。[了解更多](/zh-doc-nextjs/docs/app/guides/environment-variables/)。
> - 默认情况下，函数和类已被禁止传递给 Client Components。

### 防止仅限服务端的代码在客户端执行 {#preventing-client-side-execution-of-server-only-code}

为了防止仅限服务端的代码在客户端执行，可以借助 [`server-only`](https://www.npmjs.com/package/server-only) 包标记模块：

```ts filename="lib/data.ts"
import 'server-only'

//...
```

如果该模块在客户端环境中被导入，就会引发构建错误，从而确保专有代码或内部业务逻辑留在服务端。

Next.js 在内部处理 `server-only` 导入，并不使用 NPM 中这些包的内容。但是，如果静态检查规则会标记未声明的依赖项，可以安装这些包以避免问题。

```bash package="npm"
npm install server-only
```

```bash package="yarn"
yarn add server-only
```

```bash package="pnpm"
pnpm add server-only
```

```bash package="bun"
bun add server-only
```

参见[防止环境污染](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#preventing-environment-poisoning)一节，进一步了解 `server-only`。

## 修改数据 {#mutating-data}

Next.js 使用 [Server Actions](https://react.dev/reference/rsc/server-functions) 处理数据变更。

### 内置的 Server Actions 安全特性 {#built-in-server-actions-security-features}

默认情况下，一旦创建并导出 Server Action，就可以通过直接的 POST 请求访问它，而不仅限于通过应用 UI。这意味着即使某个 Server Action 或工具函数没有在代码的其他位置被导入，仍可能从外部调用。

为提高安全性，Next.js 内置了以下特性：

- **安全的 Action ID：** Next.js 创建经过加密、非确定性的 ID，以便客户端引用和调用 Server Action。为增强安全性，这些 ID 会定期在构建之间重新计算。
- **消除死代码：** 未使用的 Server Actions（通过其 ID 引用）会从客户端 bundle 中移除，以避免公开访问。

> **提示：**
>
> ID 在编译时创建，最长缓存 14 天。当启动新构建或构建缓存失效时，会重新生成。
> 这一安全改进降低了缺失身份验证层时的风险。不过，仍应将 Server Actions 视为可以通过直接 POST 请求访问的端点，并在每个 Action 内验证身份和授权。

```jsx
// app/actions.js
'use server'

// If this action **is** used in our application, Next.js
// will create a secure ID to allow the client to reference
// and call the Server Action.
export async function updateUserAction(formData) {}

// If this action **is not** used in our application, Next.js
// will automatically remove this code during `next build`
// and will not create a public endpoint.
export async function deleteUserAction(formData) {}
```

### 校验客户端输入 {#validating-client-input}

客户端输入很容易被修改，因此应该始终校验这些输入，例如表单数据、URL 参数、标头和 searchParams：

```tsx filename="app/page.tsx"
// BAD: Trusting searchParams directly
export default async function Page({ searchParams }) {
  const isAdmin = (await searchParams).isAdmin
  if (isAdmin === 'true') {
    // Vulnerable: relies on untrusted client data
    return <AdminPanel />
  }
}

// GOOD: Re-verify every time
import { cookies } from 'next/headers'
import { verifyAdmin } from './auth'

export default async function Page() {
  const cookieStore = await cookies()
  const token = cookieStore.get('AUTH_TOKEN')
  const isAdmin = await verifyAdmin(token)

  if (isAdmin) {
    return <AdminPanel />
  }
}
```

### 身份验证和授权 {#authentication-and-authorization}

页面级身份验证检查不会自动覆盖在页面内部定义的 Server Actions。务必在 Action 内重新验证：

```tsx filename="app/admin/page.tsx" highlight={13,14,15,16}
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const session = await auth()
  if (!session?.user?.isAdmin) {
    redirect('/login')
  }

  return (
    <form
      action={async () => {
        'use server'
        const session = await auth()
        if (!session?.user?.isAdmin) {
          throw new Error('Unauthorized')
        }
        await db.record.deleteMany()
      }}
    >
      <button>Delete Records</button>
    </form>
  )
}
```

Action 内高亮的 `auth()` 检查至关重要。第 6 行页面级的重定向控制渲染哪个 UI，但 Server Action 是独立的入口，必须自行验证调用者。

除了身份验证（用户是否已登录？），还需检查**授权**（该用户是否有权限对这一特定资源执行操作？）。这样可以防止[不安全的直接对象引用（IDOR）](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)漏洞：

```tsx filename="app/actions.ts"
'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function deletePost(postId: string) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const post = await db.post.findUnique({ where: { id: postId } })

  // Check that the user owns this resource
  if (post.authorId !== session.user.id) {
    throw new Error('Forbidden')
  }

  await db.post.delete({ where: { id: postId } })
}
```

了解 Next.js 中的[身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)。

### 使用数据访问层处理数据变更 {#using-a-data-access-layer-for-mutations}

我们推荐使用[数据访问层](#data-access-layer)读取数据，同样的模式也可以用于数据变更。这让身份验证、授权和数据库逻辑都保留在专门的 `server-only` 模块中，同时使 `"use server"` Action 保持精简。

```ts filename="data/posts.ts"
import 'server-only'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function deletePost(postId: string) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const post = await db.post.findUnique({ where: { id: postId } })

  if (post.authorId !== session.user.id) {
    throw new Error('Forbidden')
  }

  await db.post.delete({ where: { id: postId } })
}
```

随后，`"use server"` Action 将工作委托给 DAL：

```ts filename="app/actions.ts"
'use server'

import { deletePost } from '@/data/posts'
import { revalidatePath } from 'next/cache'

export async function deletePostAction(postId: string) {
  await deletePost(postId) // Auth + authz happen inside the DAL
  revalidatePath('/posts')
}
```

> **提示：** 数据访问层和 `"use server"` 文件本身都可以使用 `import 'server-only'`。当 Action 被导入 Client Component 时（例如将其传给 `useActionState`），两者仍然可以工作，因为 `"use server"` 模块在仅限服务端的 webpack 层中解析。

### 控制返回值 {#controlling-return-values}

Server Action 的返回值会被序列化并发送给客户端。仅返回 UI 所需的数据，而不是原始数据库记录。

```tsx filename="app/actions.ts"
'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

// BAD: Returns the full database record, which may include
// internal fields the client should not see.
export async function updateUser(data: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return db.user.update({
    where: { id: session.user.id },
    data: { name: data.get('name') as string },
  })
}

// GOOD: Returns only what the client needs.
export async function updateUserSafe(data: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  await db.user.update({
    where: { id: session.user.id },
    data: { name: data.get('name') as string },
  })
  return { success: true }
}
```
### 限流 {#rate-limiting}

对于开销较高的操作（例如发送邮件、写入数据库），可考虑添加限流以防止滥用。参见 Backend for Frontend 指南中的[限流](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#rate-limiting)示例。

### 闭包与加密 {#closures-and-encryption}

在组件内部定义 Server Action 会创建一个[闭包](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)，其中的 Action 可以访问外层函数的作用域。例如，`publish` Action 可以访问 `publishVersion` 变量：

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  const publishVersion = await getLatestVersion();

  async function publish() {
    "use server";
    if (publishVersion !== await getLatestVersion()) {
      throw new Error('The version has changed since pressing publish');
    }
    ...
  }

  return (
    <form>
      <button formAction={publish}>Publish</button>
    </form>
  );
}
```

```jsx filename="app/page.js" switcher
export default async function Page() {
  const publishVersion = await getLatestVersion();

  async function publish() {
    "use server";
    if (publishVersion !== await getLatestVersion()) {
      throw new Error('The version has changed since pressing publish');
    }
    ...
  }

  return (
    <form>
      <button formAction={publish}>Publish</button>
    </form>
  );
}
```

如果需要捕获渲染时的数据*快照*（如 `publishVersion`），以便以后调用 Action 时使用，闭包就十分有用。

然而，要实现这一点，捕获的变量必须发送给客户端，并在调用 Action 时传回服务端。为防止敏感数据暴露给客户端，Next.js 会自动加密闭包捕获的变量。每次构建 Next.js 应用时，都会为每个 Action 生成新的私钥。这意味着 Action 只能针对特定构建调用。

> **提示：** 不建议仅依赖加密来防止敏感值暴露给客户端。

### 覆盖加密密钥（高级） {#overwriting-encryption-keys-advanced}

在多台服务器上**自行托管** Next.js 应用时，各服务器实例可能最终使用不同的加密密钥，导致潜在的不一致。

为缓解这个问题，可以通过 `process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` 环境变量覆盖加密密钥。指定此变量可确保加密密钥在各次构建间保持不变，并且所有服务器实例均使用同一密钥。

密钥必须是 Base64 编码的值，解码后长度必须符合有效的 AES 密钥大小（16、24 或 32 字节）。Next.js 默认生成 32 字节密钥。可以使用平台的密码学工具生成兼容密钥，例如：

```bash
openssl rand -base64 32
```

这属于高级使用场景，适用于跨多个部署的一致加密行为对应用至关重要的情况。请遵循密钥轮换、签名等标准安全实践。与部署相关的注意事项参见[自行托管指南](/zh-doc-nextjs/docs/app/guides/self-hosting/#server-functions-encryption-key)。

### 允许的源（高级） {#allowed-origins-advanced}

由于 Server Actions 可以在 `<form>` 元素中调用，因此也面临[跨站请求伪造（CSRF）攻击](https://developer.mozilla.org/en-US/docs/Glossary/CSRF)的风险。

Server Actions 底层使用 `POST` 方法，且只允许使用这一 HTTP 方法调用。在现代浏览器中，这可以防止大部分 CSRF 漏洞，尤其是在 [SameSite Cookie](https://web.dev/articles/samesite-cookies-explained) 已成为默认行为的情况下。

作为额外保护，Next.js 中的 Server Actions 还会将 [Origin 标头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Origin)与 [Host 标头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Host)（或 `X-Forwarded-Host`）进行比较。如果两者不匹配，请求就会中止。换句话说，Server Actions 只能在与托管该 Action 的页面相同的主机上调用。

对于使用反向代理或多层后端架构的大型应用（服务器 API 与生产域名不同），建议使用 [`experimental.serverActions.allowedOrigins`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/) 选项指定额外的可信主机。此选项接受字符串数组。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
module.exports = {
  experimental: {
    serverActions: {
      allowedOrigins: ['my-proxy.com', '*.my-proxy.com'],
    },
  },
}
```

进一步了解[安全性与 Server Actions](https://nextjs.org/blog/security-nextjs-server-components-actions)。

### 避免在渲染期间产生副作用 {#avoiding-side-effects-during-rendering}

无论在 Server Components 还是 Client Components 中，都不应将数据变更（如注销用户、更新数据库、使缓存失效）作为渲染的副作用。为避免意外副作用，Next.js 明确禁止在渲染方法中设置 Cookie 或触发缓存重新验证。

```tsx filename="app/page.tsx"
// BAD: Triggering a mutation during rendering
export default async function Page({ searchParams }) {
  if ((await searchParams).logout) {
    const cookieStore = await cookies()
    cookieStore.delete('AUTH_TOKEN')
  }

  return <UserProfile />
}
```

应改用 Server Actions 处理数据变更。

```tsx filename="app/page.tsx"
// GOOD: Using Server Actions to handle mutations
import { logout } from './actions'

export default function Page() {
  return (
    <>
      <UserProfile />
      <form action={logout}>
        <button type="submit">Logout</button>
      </form>
    </>
  )
}
```

> **提示：** Next.js 使用 `POST` 请求处理数据变更。这样可以防止 GET 请求意外产生副作用，降低跨站请求伪造（CSRF）风险。

## 审计 {#auditing}

在审计 Next.js 项目时，我们建议额外关注以下几个方面：

- **数据访问层：** 是否建立了隔离数据访问层的实践？确认没有在数据访问层外导入数据库相关包和环境变量。
- **`"use client"` 文件：** 组件 props 是否要求接收私有数据？类型签名是否过于宽泛？
- **`"use server"` 文件：** 是否在 Action 或数据访问层内校验了 Action 参数？是否在 Action 内重新检查用户授权？Action 是否检查了资源所有权（授权，而非仅仅身份验证）？返回值是否经过过滤，仅包含客户端所需的数据？数据库访问是否委托给 `server-only` 数据访问层？
- **`/[param]/.`** 方括号目录代表用户输入。是否校验了参数？
- **`proxy.ts` 和 `route.ts`：** 具有很大的权力。请额外投入时间使用传统技术审计这些文件。定期进行渗透测试或漏洞扫描，或者按照团队的软件开发生命周期安排进行。

## 接下来 {#next-steps}

了解本指南中涉及的更多主题：

- [身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)
- [内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)
- [表单](/zh-doc-nextjs/docs/app/guides/forms/)
- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)
