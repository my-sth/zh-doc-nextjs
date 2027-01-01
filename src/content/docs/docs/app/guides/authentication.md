---
title: "在 Next.js 中实现身份验证"
slug: "docs/app/guides/authentication"
original: "https://nextjs.org/docs/app/guides/authentication"
sourceHash: "0199a049251624898420feca0df0b879bebb3e6ee9950cd3445fc8c8bfc37d19"
---

理解身份验证对于保护应用数据至关重要。本页指导你了解应使用 React 和 Next.js 的哪些功能实现身份认证。

开始之前，可以将流程拆分为三个概念：

1. **[身份验证（Authentication）](#authentication)**：验证用户是否就是其声称的身份。用户需要使用自己持有的信息（例如用户名和密码）证明身份。
2. **[会话管理（Session Management）](#session-management)**：在不同请求之间追踪用户的认证状态。
3. **[授权（Authorization）](#authorization)**：决定用户能够访问哪些路由和数据。

下面的图示展示了使用 React 和 Next.js 功能实现身份认证的流程：

:::info[原文图例]
展示使用 React 和 Next.js 功能实现的身份认证流程。[查看官网完整图例（含明暗主题）](https://nextjs.org/docs/app/guides/authentication)。
:::

出于教学目的，本页的示例逐步介绍基础的用户名和密码认证。虽然可以实现自定义认证方案，但为了提高安全性并简化实现，我们建议使用身份认证库。这些库提供内置的身份验证、会话管理和授权方案，以及额外功能，例如社交登录、多因素认证和基于角色的访问控制。可在[身份认证库](#auth-libraries)部分找到列表。

> **补充说明：**启用[缓存组件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)时，读取会话和缓存各用户的数据需要遵循特定规则。参见[使用缓存组件实现身份验证](/zh-doc-nextjs/docs/app/guides/authentication-with-cache-components/)。

## 身份验证 {#authentication}

### 注册和登录功能 {#sign-up-and-login-functionality}

可以将 [`<form>`](https://react.dev/reference/react-dom/components/form) 元素与 React 的 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 和 `useActionState` 结合使用，收集用户凭据、校验表单字段，并调用身份验证供应商的 API 或数据库。

由于 Server Actions 始终在服务端执行，因此为处理身份验证逻辑提供了安全的环境。

以下是实现注册/登录功能的步骤：

#### 1. 收集用户凭据 {#capture-user-credentials}

要收集用户凭据，创建一个在提交时调用 Server Action 的表单。例如，接受用户姓名、电子邮件和密码的注册表单：

```tsx filename="app/ui/signup-form.tsx" switcher
import { signup } from '@/app/actions/auth'

export function SignupForm() {
  return (
    <form action={signup}>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" placeholder="Name" />
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" placeholder="Email" />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
      </div>
      <button type="submit">Sign Up</button>
    </form>
  )
}
```

```jsx filename="app/ui/signup-form.js" switcher
import { signup } from '@/app/actions/auth'

export function SignupForm() {
  return (
    <form action={signup}>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" placeholder="Name" />
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" placeholder="Email" />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
      </div>
      <button type="submit">Sign Up</button>
    </form>
  )
}
```

```tsx filename="app/actions/auth.ts" switcher
export async function signup(formData: FormData) {}
```

```jsx filename="app/actions/auth.js" switcher
export async function signup(formData) {}
```

#### 2. 在服务端校验表单字段 {#validate-form-fields-on-the-server}

使用 Server Action 在服务端校验表单字段。如果身份验证供应商没有提供表单校验，可以使用 [Zod](https://zod.dev/)、[Valibot](https://valibot.dev/) 或 [Yup](https://github.com/jquense/yup) 等 schema 校验库。

以 Zod 为例，可以定义具有适当错误信息的表单 schema：

```ts filename="app/lib/definitions.ts" switcher
import * as z from 'zod'

export const SignupFormSchema = z.object({
  name: z
    .string()
    .min(2, { error: 'Name must be at least 2 characters long.' })
    .trim(),
  email: z.email({ error: 'Please enter a valid email.' }).trim(),
  password: z
    .string()
    .min(8, { error: 'Be at least 8 characters long' })
    .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
    .regex(/[0-9]/, { error: 'Contain at least one number.' })
    .regex(/[^a-zA-Z0-9]/, {
      error: 'Contain at least one special character.',
    })
    .trim(),
})

export type FormState =
  | {
      errors?: {
        name?: string[]
        email?: string[]
        password?: string[]
      }
      message?: string
    }
  | undefined
```

```js filename="app/lib/definitions.js" switcher
import * as z from 'zod'

export const SignupFormSchema = z.object({
  name: z
    .string()
    .min(2, { error: 'Name must be at least 2 characters long.' })
    .trim(),
  email: z.email({ error: 'Please enter a valid email.' }).trim(),
  password: z
    .string()
    .min(8, { error: 'Be at least 8 characters long' })
    .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
    .regex(/[0-9]/, { error: 'Contain at least one number.' })
    .regex(/[^a-zA-Z0-9]/, {
      error: 'Contain at least one special character.',
    })
    .trim(),
})
```

为避免不必要地调用身份验证供应商的 API 或数据库，如果任何表单字段不符合定义的 schema，可以在 Server Action 中提前 `return`。

```ts filename="app/actions/auth.ts" switcher
import { SignupFormSchema, FormState } from '@/app/lib/definitions'

export async function signup(state: FormState, formData: FormData) {
  // Validate form fields
  const validatedFields = SignupFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  // If any form fields are invalid, return early
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // Call the provider or db to create a user...
}
```

```js filename="app/actions/auth.js" switcher
import { SignupFormSchema } from '@/app/lib/definitions'

export async function signup(state, formData) {
  // Validate form fields
  const validatedFields = SignupFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  // If any form fields are invalid, return early
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // Call the provider or db to create a user...
}
```

回到 `<SignupForm />`，可以使用 React 的 `useActionState` Hook 在表单提交时显示校验错误：

```tsx filename="app/ui/signup-form.tsx" switcher highlight={7,15,21,27-36}
'use client'

import { signup } from '@/app/actions/auth'
import { useActionState } from 'react'

export default function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined)

  return (
    <form action={action}>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" placeholder="Name" />
      </div>
      {state?.errors?.name && <p>{state.errors.name}</p>}

      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" placeholder="Email" />
      </div>
      {state?.errors?.email && <p>{state.errors.email}</p>}

      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
      </div>
      {state?.errors?.password && (
        <div>
          <p>Password must:</p>
          <ul>
            {state.errors.password.map((error) => (
              <li key={error}>- {error}</li>
            ))}
          </ul>
        </div>
      )}
      <button disabled={pending} type="submit">
        Sign Up
      </button>
    </form>
  )
}
```

```jsx filename="app/ui/signup-form.js" switcher highlight={7,15,21,27-36}
'use client'

import { signup } from '@/app/actions/auth'
import { useActionState } from 'react'

export default function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined)

  return (
    <form action={action}>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" placeholder="Name" />
      </div>
      {state?.errors?.name && <p>{state.errors.name}</p>}

      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" placeholder="Email" />
      </div>
      {state?.errors?.email && <p>{state.errors.email}</p>}

      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
      </div>
      {state?.errors?.password && (
        <div>
          <p>Password must:</p>
          <ul>
            {state.errors.password.map((error) => (
              <li key={error}>- {error}</li>
            ))}
          </ul>
        </div>
      )}
      <button disabled={pending} type="submit">
        Sign Up
      </button>
    </form>
  )
}
```

> **补充说明：**
>
> - 在 React 19 中，`useFormStatus` 的返回对象包含 data、method 和 action 等额外字段。如果没有使用 React 19，则只有 `pending` 字段可用。
> - 修改数据之前，应始终确保用户也被授权执行相应操作。参见[身份验证和授权](#authorization)。

#### 3. 创建用户或校验用户凭据 {#create-a-user-or-check-user-credentials}

完成表单字段校验后，可以通过调用身份验证供应商的 API 或数据库创建新的用户账户，或者检查用户是否存在。

继续之前的示例：

```tsx filename="app/actions/auth.tsx" switcher
export async function signup(state: FormState, formData: FormData) {
  // 1. Validate form fields
  // ...

  // 2. Prepare data for insertion into database
  const { name, email, password } = validatedFields.data
  // e.g. Hash the user's password before storing it
  const hashedPassword = await bcrypt.hash(password, 10)

  // 3. Insert the user into the database or call an Auth Library's API
  const data = await db
    .insert(users)
    .values({
      name,
      email,
      password: hashedPassword,
    })
    .returning({ id: users.id })

  const user = data[0]

  if (!user) {
    return {
      message: 'An error occurred while creating your account.',
    }
  }

  // TODO:
  // 4. Create user session
  // 5. Redirect user
}
```

```jsx filename="app/actions/auth.js" switcher
export async function signup(state, formData) {
  // 1. Validate form fields
  // ...

  // 2. Prepare data for insertion into database
  const { name, email, password } = validatedFields.data
  // e.g. Hash the user's password before storing it
  const hashedPassword = await bcrypt.hash(password, 10)

  // 3. Insert the user into the database or call an Library API
  const data = await db
    .insert(users)
    .values({
      name,
      email,
      password: hashedPassword,
    })
    .returning({ id: users.id })

  const user = data[0]

  if (!user) {
    return {
      message: 'An error occurred while creating your account.',
    }
  }

  // TODO:
  // 4. Create user session
  // 5. Redirect user
}
```

成功创建用户账户或验证用户凭据后，可以创建会话来管理用户的认证状态。根据会话管理策略，可以将会话存储在 Cookie、数据库中，或同时使用两者。继续阅读[会话管理](#session-management)以了解更多。

> **提示：**
>
> - 上述示例比较冗长，因为它出于教学目的拆解了身份验证步骤。这说明实现自己的安全方案很快就会变得复杂。可以考虑使用[身份认证库](#auth-libraries)简化流程。
> - 为了改善用户体验，可以在注册流程中更早检查重复的邮箱或用户名。例如，在用户输入用户名或输入框失去焦点时检查。这有助于避免不必要的表单提交，并立即向用户提供反馈。可以使用 [use-debounce](https://www.npmjs.com/package/use-debounce) 等库对请求进行防抖，以管理检查频率。

## 会话管理 {#session-management}

会话管理确保用户的已认证状态可以跨请求保留。它包括创建、存储、刷新和删除会话或令牌。

有两种会话类型：

1. [**无状态会话**](#stateless-sessions)：会话数据（或令牌）存储在浏览器的 Cookie 中。Cookie 随每次请求发送，使会话能够在服务端验证。这一方式更简单，但如果实现不当，可能不够安全。
2. [**数据库会话**](#database-sessions)：会话数据存储在数据库中，用户的浏览器只收到加密后的会话 ID。这种方式更加安全，但可能比较复杂，并使用更多服务端资源。

> **补充说明：**虽然可以使用任意一种方式，也可以两种都用，但建议使用 [iron-session](https://github.com/vvo/iron-session) 或 [Jose](https://github.com/panva/jose) 等会话管理库。

### 无状态会话 {#stateless-sessions}

创建和管理无状态会话需要遵循几个步骤：

1. 生成密钥，用来签署会话，并将其存储为[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。
2. 使用会话管理库编写加密/解密会话数据的逻辑。
3. 通过 Next.js 的 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) API 管理 Cookie。

除了上述步骤，还可以考虑在用户返回应用时[更新（或刷新）](#updating-or-refreshing-sessions)会话，以及在用户退出登录时[删除](#deleting-the-session)会话。

> **补充说明：**检查你的[身份认证库](#auth-libraries)是否包含会话管理功能。

#### 1. 生成密钥 {#generating-a-secret-key}

有几种方法可以生成用于签署会话的密钥。例如，可以选择在终端中使用 `openssl` 命令：

```bash filename="terminal"
openssl rand -base64 32
```

此命令生成一个 32 字符的随机字符串，可用作密钥，并存储在[环境变量文件](/zh-doc-nextjs/docs/app/guides/environment-variables/)中：

```bash filename=".env"
SESSION_SECRET=your_secret_key
```

然后即可在会话管理逻辑中引用该密钥：

```js filename="app/lib/session.js"
const secretKey = process.env.SESSION_SECRET
```

#### 2. 加密和解密会话 {#encrypting-and-decrypting-sessions}

接下来，可以使用偏好的[会话管理库](#session-management-libraries)加密和解密会话。继续之前的示例，我们会使用 [Jose](https://www.npmjs.com/package/jose) 和 React 的 [`server-only`](https://www.npmjs.com/package/server-only) 包，确保会话管理逻辑仅在服务端执行。

```tsx filename="app/lib/session.ts" switcher
import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { SessionPayload } from '@/app/lib/definitions'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}

export async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (error) {
    console.log('Failed to verify session')
  }
}
```

```jsx filename="app/lib/session.js" switcher
import 'server-only'
import { SignJWT, jwtVerify } from 'jose'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

export async function encrypt(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}

export async function decrypt(session) {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (error) {
    console.log('Failed to verify session')
  }
}
```

> **提示：**
>
> - payload 应包含后续请求中需要使用的**最少量**、可唯一标识用户的数据，例如用户 ID、角色等。不应包含电话号码、电子邮件、信用卡信息等个人身份信息，或密码等敏感数据。

#### 3. 设置 Cookie（推荐选项） {#setting-cookies-recommended-options}

要将会话存储在 Cookie 中，请使用 Next.js 的 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) API。应在服务端设置 Cookie，并包含如下推荐选项：

- **HttpOnly**：阻止客户端 JavaScript 访问 Cookie。
- **Secure**：通过 HTTPS 发送 Cookie。
- **SameSite**：指定 Cookie 能否随跨站请求发送。
- **Max-Age 或 Expires**：在经过一定时间后删除 Cookie。
- **Path**：定义 Cookie 的 URL 路径。

关于每个选项的更多信息，请参阅 [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)。

```ts filename="app/lib/session.ts" switcher
import 'server-only'
import { cookies } from 'next/headers'

export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}
```

```js filename="app/lib/session.js" switcher
import 'server-only'
import { cookies } from 'next/headers'

export async function createSession(userId) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}
```

回到 Server Action，可以调用 `createSession()` 函数，并使用 [`redirect()`](/zh-doc-nextjs/docs/app/guides/redirecting/) API 将用户重定向至相应页面：

```ts filename="app/actions/auth.ts" switcher
import { createSession } from '@/app/lib/session'

export async function signup(state: FormState, formData: FormData) {
  // Previous steps:
  // 1. Validate form fields
  // 2. Prepare data for insertion into database
  // 3. Insert the user into the database or call an Library API

  // Current steps:
  // 4. Create user session
  await createSession(user.id)
  // 5. Redirect user
  redirect('/profile')
}
```

```js filename="app/actions/auth.js" switcher
import { createSession } from '@/app/lib/session'

export async function signup(state, formData) {
  // Previous steps:
  // 1. Validate form fields
  // 2. Prepare data for insertion into database
  // 3. Insert the user into the database or call an Library API

  // Current steps:
  // 4. Create user session
  await createSession(user.id)
  // 5. Redirect user
  redirect('/profile')
}
```

> **提示：**
>
> - **应在服务端设置 Cookie**，防止客户端篡改。
> - 🎥 视频：进一步了解 Next.js 无状态会话与身份验证 → [YouTube（11 分钟）](https://www.youtube.com/watch?v=DJvM2lSPn6w)。

#### 更新（或刷新）会话 {#updating-or-refreshing-sessions}

还可以延长会话的过期时间。这对于让用户再次访问应用后保持登录状态很有用。例如：

```ts filename="app/lib/session.ts" switcher
import 'server-only'
import { cookies } from 'next/headers'
import { decrypt } from '@/app/lib/session'

export async function updateSession() {
  const session = (await cookies()).get('session')?.value
  const payload = await decrypt(session)

  if (!session || !payload) {
    return null
  }

  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  const cookieStore = await cookies()
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}
```

```js filename="app/lib/session.js" switcher
import 'server-only'
import { cookies } from 'next/headers'
import { decrypt } from '@/app/lib/session'

export async function updateSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  const payload = await decrypt(session)

  if (!session || !payload) {
    return null
  }

  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}
```

> **提示：**检查身份认证库是否支持刷新令牌，它可用于延长用户会话。

#### 删除会话 {#deleting-the-session}

要删除会话，可以删除 Cookie：

```ts filename="app/lib/session.ts" switcher
import 'server-only'
import { cookies } from 'next/headers'

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
```

```js filename="app/lib/session.js" switcher
import 'server-only'
import { cookies } from 'next/headers'

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
```

然后即可在应用中复用 `deleteSession()` 函数，例如在用户退出登录时调用：

```ts filename="app/actions/auth.ts" switcher
import { cookies } from 'next/headers'
import { deleteSession } from '@/app/lib/session'

export async function logout() {
  await deleteSession()
  redirect('/login')
}
```

```js filename="app/actions/auth.js" switcher
import { cookies } from 'next/headers'
import { deleteSession } from '@/app/lib/session'

export async function logout() {
  await deleteSession()
  redirect('/login')
}
```

### 数据库会话 {#database-sessions}

创建及管理数据库会话需要遵循以下步骤：

1. 在数据库中创建一张表存储会话及其数据（或检查身份认证库是否处理了这一步）。
2. 实现插入、更新和删除会话的功能。
3. 在用户浏览器中保存会话 ID 之前对其进行加密，并确保数据库和 Cookie 保持同步（这一步可选，但推荐用于 [Proxy](#optimistic-checks-with-proxy-optional) 中的乐观认证检查）。

例如：

```ts filename="app/lib/session.ts" switcher
import { cookies } from 'next/headers'
import { db } from '@/app/lib/db'
import { encrypt } from '@/app/lib/session'

export async function createSession(id: number) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  // 1. Create a session in the database
  const data = await db
    .insert(sessions)
    .values({
      userId: id,
      expiresAt,
    })
    // Return the session ID
    .returning({ id: sessions.id })

  const sessionId = data[0].id

  // 2. Encrypt the session ID
  const session = await encrypt({ sessionId, expiresAt })

  // 3. Store the session in cookies for optimistic auth checks
  const cookieStore = await cookies()
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}
```

```js filename="app/lib/session.js" switcher
import { cookies } from 'next/headers'
import { db } from '@/app/lib/db'
import { encrypt } from '@/app/lib/session'

export async function createSession(id) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  // 1. Create a session in the database
  const data = await db
    .insert(sessions)
    .values({
      userId: id,
      expiresAt,
    })
    // Return the session ID
    .returning({ id: sessions.id })

  const sessionId = data[0].id

  // 2. Encrypt the session ID
  const session = await encrypt({ sessionId, expiresAt })

  // 3. Store the session in cookies for optimistic auth checks
  const cookieStore = await cookies()
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}
```

> **提示：**
>
> - 为了加快访问速度，可以考虑在会话的有效期内加入服务端缓存。也可以将会话数据保留在主数据库中，并合并数据请求，以减少查询次数。
> - 更高级的使用场景可以选用数据库会话，例如追踪用户上次登录时间或活跃设备数量，或使用户能够从所有设备退出登录。

实现会话管理后，需要添加授权逻辑以控制用户在应用中可以访问什么、可以做什么。继续阅读[授权](#authorization)了解更多。

## 授权 {#authorization}

用户通过身份验证且会话创建完成后，可以实现授权，控制用户可访问的应用内容和可执行的操作。

有两种主要的授权检查：

1. **乐观检查（Optimistic）**：使用存储在 Cookie 中的会话数据，检查是否授权用户访问路由或执行某个操作。这类检查适合快速操作，例如根据权限或角色显示/隐藏 UI 元素，或者重定向用户。
2. **安全检查（Secure）**：使用存储在数据库中的会话数据，检查是否授权用户访问路由或执行操作。这类检查更加安全，用于需要访问敏感数据或执行敏感操作的场景。

两种情况均建议：

- 创建[数据访问层（DAL）](#creating-a-data-access-layer-dal)，集中管理授权逻辑。
- 使用[数据传输对象（DTO）](#using-data-transfer-objects-dto)，仅返回必要数据。
- 可以选择使用 [Proxy](#optimistic-checks-with-proxy-optional) 执行乐观检查。

### 使用 Proxy 进行乐观检查（可选） {#optimistic-checks-with-proxy-optional}

以下情况可能需要使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 并根据权限重定向用户：

- 执行乐观检查。由于 Proxy 在每个路由上运行，因此适合集中管理重定向逻辑并预先过滤未获授权的用户。
- 保护在用户之间共享数据的静态路由（例如付费墙之后的内容）。

不过，因为 Proxy 在每个路由上运行，包括[预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)的路由，所以务必仅从 Cookie 读取会话（乐观检查），避免数据库检查，以防造成性能问题。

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

Proxy 虽然适用于初步检查，但不应该是保护数据的唯一防线。大部分安全检查应尽可能靠近数据源执行，详见[数据访问层](#creating-a-data-access-layer-dal)。

> **提示：**
>
> - 在 Proxy 中也可以使用 `req.cookies.get('session')?.value` 读取 Cookie。
> - Proxy 使用 Node.js 运行时，请检查身份认证库和会话管理库是否兼容。
> - 可以使用 Proxy 中的 `matcher` 属性指定在哪些路由上运行。不过对于身份认证，建议 Proxy 在所有路由上运行。

### 创建数据访问层（DAL） {#creating-a-data-access-layer-dal}

我们建议创建 DAL，集中管理数据请求和授权逻辑。

DAL 应包含一个函数，用于在用户与应用交互时验证用户会话。该函数至少应检查会话是否有效，然后重定向或返回后续请求所需的用户信息。

例如，创建一个独立的 DAL 文件，其中包含 `verifySession()` 函数。然后使用 React 的 [cache](https://react.dev/reference/react/cache) API，在一次 React 渲染过程中对该函数返回值进行记忆化：

```tsx filename="app/lib/dal.ts" switcher
import 'server-only'

import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { decrypt } from '@/app/lib/session'

export const verifySession = cache(async () => {
  const cookie = (await cookies()).get('session')?.value
  const session = await decrypt(cookie)

  if (!session?.userId) {
    redirect('/login')
  }

  return { isAuth: true, userId: session.userId }
})
```

```js filename="app/lib/dal.js" switcher
import 'server-only'

import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { decrypt } from '@/app/lib/session'

export const verifySession = cache(async () => {
  const cookie = (await cookies()).get('session')?.value
  const session = await decrypt(cookie)

  if (!session.userId) {
    redirect('/login')
  }

  return { isAuth: true, userId: session.userId }
})
```

随后可以在数据请求、Server Actions 和路由处理函数中调用 `verifySession()`：

> **补充说明**：React 的 [`cache`](https://react.dev/reference/react/cache) 在一次 React 渲染过程内去重。Server Actions 和路由处理函数不属于渲染过程，因此该包装函数不起作用，每次调用都会执行函数。

```tsx filename="app/lib/dal.ts" switcher
export const getUser = cache(async () => {
  const session = await verifySession()
  if (!session) return null

  try {
    const data = await db.query.users.findMany({
      where: eq(users.id, session.userId),
      // Explicitly return the columns you need rather than the whole user object
      columns: {
        id: true,
        name: true,
        email: true,
      },
    })

    const user = data[0]

    return user
  } catch (error) {
    console.log('Failed to fetch user')
    return null
  }
})
```

```jsx filename="app/lib/dal.js" switcher
export const getUser = cache(async () => {
  const session = await verifySession()
  if (!session) return null

  try {
    const data = await db.query.users.findMany({
      where: eq(users.id, session.userId),
      // Explicitly return the columns you need rather than the whole user object
      columns: {
        id: true,
        name: true,
        email: true,
      },
    })

    const user = data[0]

    return user
  } catch (error) {
    console.log('Failed to fetch user')
    return null
  }
})
```

> **提示：**
>
> - DAL 可以保护在请求时获取的数据。但是，对于在用户间共享数据的静态路由，数据在构建时而非请求时获取。使用 [Proxy](#optimistic-checks-with-proxy-optional) 保护静态路由。
> - 对于安全检查，可以通过将会话 ID 与数据库进行比较，验证会话是否有效。使用 React 的 [cache](https://react.dev/reference/react/cache) 函数，避免一次渲染过程中对数据库发起不必要的重复请求。
> - 也可以将相关数据请求整合到 JavaScript 类中，在任意方法执行之前运行 `verifySession()`。

### 使用数据传输对象（DTO） {#using-data-transfer-objects-dto}

获取数据时，建议仅返回应用将要使用的必要数据，而非整个对象。例如，获取用户数据时，可以只返回用户 ID 和名称，而不是可能包含密码和电话号码等信息的完整用户对象。

但是，如果你无法控制返回的数据结构，或希望团队避免将整个对象传给客户端，可以使用指定哪些字段能够安全暴露给客户端等策略。

```tsx filename="app/lib/dto.ts" switcher
import 'server-only'
import { getUser } from '@/app/lib/dal'

function canSeeUsername(viewer: User) {
  return true
}

function canSeePhoneNumber(viewer: User, team: string) {
  return viewer.isAdmin || team === viewer.team
}

export async function getProfileDTO(slug: string) {
  const data = await db.query.users.findMany({
    where: eq(users.slug, slug),
    // Return specific columns here
  })
  const user = data[0]

  const currentUser = await getUser(user.id)

  // Or return only what's specific to the query here
  return {
    username: canSeeUsername(currentUser) ? user.username : null,
    phonenumber: canSeePhoneNumber(currentUser, user.team)
      ? user.phonenumber
      : null,
  }
}
```

```js filename="app/lib/dto.js" switcher
import 'server-only'
import { getUser } from '@/app/lib/dal'

function canSeeUsername(viewer) {
  return true
}

function canSeePhoneNumber(viewer, team) {
  return viewer.isAdmin || team === viewer.team
}

export async function getProfileDTO(slug) {
  const data = await db.query.users.findMany({
    where: eq(users.slug, slug),
    // Return specific columns here
  })
  const user = data[0]

  const currentUser = await getUser(user.id)

  // Or return only what's specific to the query here
  return {
    username: canSeeUsername(currentUser) ? user.username : null,
    phonenumber: canSeePhoneNumber(currentUser, user.team)
      ? user.phonenumber
      : null,
  }
}
```

通过在 DAL 中集中管理数据请求和授权逻辑，并使用 DTO，可以确保所有数据请求安全且一致，便于应用扩展时维护、审计和调试。

> **补充说明：**
>
> - DTO 有多种定义方式，包括使用 `toJSON()`、上述示例中的独立函数，或 JavaScript 类。由于这些属于 JavaScript 模式，而非 React 或 Next.js 功能，因此建议研究一下，找出最适合应用的模式。
> - 在[Next.js 安全性文章](https://nextjs.org/blog/security-nextjs-server-components-actions)中了解更多安全最佳实践。

### 服务端组件 {#server-components}

在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中执行认证检查适用于基于角色的访问。例如，根据用户角色有条件地渲染组件：

```tsx filename="app/dashboard/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function Dashboard() {
  const session = await verifySession()
  const userRole = session?.role // Assuming 'role' is part of the session object

  if (userRole === 'admin') {
    return <AdminDashboard />
  } else if (userRole === 'user') {
    return <UserDashboard />
  } else {
    redirect('/login')
  }
}
```

```jsx filename="app/dashboard/page.jsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function Dashboard() {
  const session = await verifySession()
  const userRole = session?.role // Assuming 'role' is part of the session object

  if (userRole === 'admin') {
    return <AdminDashboard />
  } else if (userRole === 'user') {
    return <UserDashboard />
  } else {
    redirect('/login')
  }
}
```

在此示例中，我们使用 DAL 中的 `verifySession()` 函数检查 'admin'、'user' 及未获授权的角色。这一模式确保每个用户只与其角色相适应的组件交互。

### 布局与认证检查 {#layouts-and-auth-checks}

由于[局部渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，在[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)中进行检查时应格外谨慎，因为布局不会在导航时重新渲染，意味着并不会在每次路由变化时检查用户会话。

布局也不控制路由其余部分是否渲染。路由段和[并行路由插槽](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#conditional-routes)由路由器渲染，因此隐藏或替换它们的布局不能阻止它们运行或出现在 [RSC Payload](/zh-doc-nextjs/docs/app/glossary/#rsc-payload) 中。

应该改为靠近数据源或将被条件渲染的组件进行检查。

例如，考虑一个获取用户数据并在导航中显示用户头像的共享布局。不应在布局中执行认证检查，而应该在布局中获取用户数据（`getUser()`），并在 [DAL](#creating-a-data-access-layer-dal) 中执行认证检查。

这可以保证应用中无论何处调用 `getUser()`，都会执行认证检查，防止开发者忘记检查用户是否被授权访问数据。

#### 身份认证与流式传输 {#auth-and-streaming}

会话和用户数据通常出现在跨路由重复使用的外壳 UI（页头、导航）中。在布局顶层 `await` 等待 `cookies()`、`headers()` 或 DAL，会延迟该路由段的第一个流式数据块，并使 `{children}` 等待相关工作完成。

如果只有外壳中的一部分需要会话数据（例如用户菜单），请将 `await` 移入嵌套的服务端组件，并用 `<Suspense>` 包裹，使页面的其余部分优先流式传输。有关这一模式，参见[向下移动动态数据访问](/zh-doc-nextjs/docs/app/guides/streaming/#push-dynamic-access-down)。

客户端组件无法导入 DAL。在父级服务端组件中运行 `verifySession()`、`getUser()` 或类似函数，然后通过 props 或 context provider 将数据传给下层客户端组件。有关此模式，参见[在 Context Provider 中使用 React 的 `use`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#using-reacts-use-within-a-context-provider)，并使用 React 的 [`taintUniqueValue`](https://react.dev/reference/react/experimental_taintUniqueValue) API 防止敏感的会话字段到达客户端。

#### 在页面组件中执行认证检查 {#auth-checks-in-page-components}

例如，在仪表盘页面中，可以验证用户会话并获取用户数据：

```tsx filename="app/dashboard/page.tsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function DashboardPage() {
  const session = await verifySession()

  // Fetch user-specific data from your database or data source
  const user = await getUserData(session.userId)

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      {/* Dashboard content */}
    </div>
  )
}
```

```jsx filename="app/dashboard/page.jsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function DashboardPage() {
  const session = await verifySession()

  // Fetch user-specific data from your database or data source
  const user = await getUserData(session.userId)

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      {/* Dashboard content */}
    </div>
  )
}
```

#### 在叶子组件中执行认证检查 {#auth-checks-in-leaf-components}

也可以在根据用户权限条件渲染 UI 元素的叶子组件中执行认证检查。例如，显示仅管理员可执行操作的组件：

```tsx filename="app/ui/admin-actions.tsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function AdminActions() {
  const session = await verifySession()
  const userRole = session?.role

  if (userRole !== 'admin') {
    return null
  }

  return (
    <div>
      <button>Delete User</button>
      <button>Edit Settings</button>
    </div>
  )
}
```

```jsx filename="app/ui/admin-actions.jsx" switcher
import { verifySession } from '@/app/lib/dal'

export default async function AdminActions() {
  const session = await verifySession()
  const userRole = session?.role

  if (userRole !== 'admin') {
    return null
  }

  return (
    <div>
      <button>Delete User</button>
      <button>Edit Settings</button>
    </div>
  )
}
```

这一模式允许根据用户权限显示或隐藏 UI 元素，同时确保在各组件渲染时执行认证检查。

> **补充说明：**
>
> - SPA 中的常见模式是：如果用户未获授权，则在布局或顶层组件中 `return null`。**不推荐**这种模式，因为 Next.js 应用拥有多个入口点，它无法阻止访问嵌套路由段和 Server Actions。
> - 确保这些组件调用的任何 Server Actions 也执行各自的授权检查，因为仅依靠客户端 UI 限制不足以保证安全。

### Server Actions {#server-actions}

应以与公开 API 端点相同的安全措施对待 [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)，并验证用户是否允许执行数据修改操作。

在以下示例中，我们先检查用户角色，再允许操作继续：

```ts filename="app/lib/actions.ts" switcher
'use server'
import { verifySession } from '@/app/lib/dal'

export async function serverAction(formData: FormData) {
  const session = await verifySession()
  const userRole = session?.role

  // Return early if user is not authorized to perform the action
  if (userRole !== 'admin') {
    return null
  }

  // Proceed with the action for authorized users
}
```

```js filename="app/lib/actions.js" switcher
'use server'
import { verifySession } from '@/app/lib/dal'

export async function serverAction() {
  const session = await verifySession()
  const userRole = session?.role

  // Return early if user is not authorized to perform the action
  if (userRole !== 'admin') {
    return null
  }

  // Proceed with the action for authorized users
}
```

### 路由处理函数 {#route-handlers}

应以与公开 API 端点相同的安全措施对待[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，并验证用户是否可以访问该函数。

例如：

```ts filename="app/api/route.ts" switcher
import { verifySession } from '@/app/lib/dal'

export async function GET() {
  // User authentication and role verification
  const session = await verifySession()

  // Check if the user is authenticated
  if (!session) {
    // User is not authenticated
    return new Response(null, { status: 401 })
  }

  // Check if the user has the 'admin' role
  if (session?.role !== 'admin') {
    // User is authenticated but does not have the right permissions
    return new Response(null, { status: 403 })
  }

  // Continue for authorized users
}
```

```js filename="app/api/route.js" switcher
import { verifySession } from '@/app/lib/dal'

export async function GET() {
  // User authentication and role verification
  const session = await verifySession()

  // Check if the user is authenticated
  if (!session) {
    // User is not authenticated
    return new Response(null, { status: 401 })
  }

  // Check if the user has the 'admin' role
  if (session?.role !== 'admin') {
    // User is authenticated but does not have the right permissions
    return new Response(null, { status: 403 })
  }

  // Continue for authorized users
}
```

以上示例展示了具有两层安全检查的路由处理函数：首先检查是否存在活跃会话，然后验证已登录用户是否为 'admin'。

## 资源 {#resources}

现在，你已经了解 Next.js 中的身份验证，以下是一些兼容 Next.js 的库和资源，可帮助实现安全的身份验证与会话管理：

### 身份认证库 {#auth-libraries}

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

要继续学习身份验证与安全性，请查看以下资源：

- [如何思考 Next.js 中的安全性](https://nextjs.org/blog/security-nextjs-server-components-actions)
- [理解 XSS 攻击](https://vercel.com/guides/understanding-xss-attacks)
- [理解 CSRF 攻击](https://vercel.com/guides/understanding-csrf-attacks)
- [The Copenhagen Book](https://thecopenhagenbook.com/)
