---
title: "use server"
slug: "docs/app/api-reference/directives/use-server"
original: "https://nextjs.org/docs/app/api-reference/directives/use-server"
sourceHash: "24ff167bfcb04ab2c3d0969d2877837257f787259effce57b1af5d1905add61e"
---

`use server` 指令用于指定一个函数或文件在**服务端**执行。可以在文件顶部使用它，表示该文件中的所有函数都在服务端执行；也可以将其直接用于函数体的开头，将该函数标记为[服务端函数（Server Function）](https://19.react.dev/reference/rsc/server-functions)。这是 React 的一项功能。

有关 Next.js 特有的服务端操作（Server Action）行为（响应模型、安全性、配置、部署），请参阅[服务端操作和数据变更](/zh-doc-nextjs/docs/app/guides/server-actions/)。

> **提示：** [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 不应用[指令转换](/zh-doc-nextjs/docs/app/api-reference/directives/)，因此 `use server` 在 Proxy 中不起作用。应用其他位置的服务端函数在由 Proxy 导入时，会作为普通函数运行。

## 在文件顶部使用 `use server` {#using-use-server-at-the-top-of-a-file}

以下示例展示了一个在顶部使用 `use server` 指令的文件。该文件中的所有函数都在服务端执行。

```tsx filename="app/actions.ts" highlight={1} switcher
'use server'
import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth'

export async function createUser(data: { name: string; email: string }) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const user = await db.user.create({ data })
  return { id: user.id, name: user.name }
}
```

```jsx filename="app/actions.js" highlight={1} switcher
'use server'
import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth'

export async function createUser(data) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const user = await db.user.create({ data })
  return { id: user.id, name: user.name }
}
```

> **提示：** 在顶部使用 `use server` 的文件在运行时只能导出异步函数。导出其他值会导致 [Invalid "use server" Value（无效的 "use server" 值）](https://nextjs.org/docs/messages/invalid-use-server-value)错误。TypeScript 的 `export type` 导出和重新导出，例如 `export type { ActionResult } from './types'`，在编译期间会被擦除，因此是允许的。

### 在客户端组件中使用服务端函数 {#using-server-functions-in-a-client-component}

要在客户端组件中使用服务端函数，需要在专门的文件中创建服务端函数，并在文件顶部使用 `use server` 指令。然后即可将这些服务端函数导入客户端组件和服务端组件，并执行它们。

假设 `actions.ts` 中有一个 `fetchUsers` 服务端函数：

```tsx filename="app/actions.ts" highlight={1} switcher
'use server'
import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth'

export async function fetchUsers() {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const users = await db.user.findMany({
    select: { id: true, name: true, email: true },
  })
  return users
}
```

```jsx filename="app/actions.js" highlight={1} switcher
'use server'
import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth'

export async function fetchUsers() {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const users = await db.user.findMany({
    select: { id: true, name: true, email: true },
  })
  return users
}
```

然后，你可以将 `fetchUsers` 服务端函数导入客户端组件，并在客户端发起执行。

```tsx filename="app/components/my-button.tsx" highlight={1,2,5} switcher
'use client'
import { fetchUsers } from '../actions'

export default function MyButton() {
  return <button onClick={() => fetchUsers()}>Fetch Users</button>
}
```

```jsx filename="app/components/my-button.js" highlight={1,2,5} switcher
'use client'
import { fetchUsers } from '../actions'

export default function MyButton() {
  return <button onClick={() => fetchUsers()}>Fetch Users</button>
}
```

## 在函数内部使用 `use server` {#using-use-server-inline}

在下列示例中，`use server` 直接用于函数体的开头，将该函数标记为[服务端函数](https://19.react.dev/reference/rsc/server-functions)：

```tsx filename="app/posts/[id]/page.tsx" switcher highlight={9}
import { EditPost } from './edit-post'
import { revalidatePath } from 'next/cache'

export default async function PostPage({ params }: PageProps<'/posts/[id]'>) {
  const { id } = await params
  const post = await getPost(id)

  async function updatePost(formData: FormData) {
    'use server'
    // Verify auth before saving (e.g. inside savePost)
    await savePost(id, formData)
    revalidatePath(`/posts/${id}`)
  }

  return <EditPost updatePostAction={updatePost} post={post} />
}
```

```jsx filename="app/posts/[id]/page.js" switcher highlight={9}
import { EditPost } from './edit-post'
import { revalidatePath } from 'next/cache'

export default async function PostPage({ params }) {
  const { id } = await params
  const post = await getPost(id)

  async function updatePost(formData) {
    'use server'
    // Verify auth before saving (e.g. inside savePost)
    await savePost(id, formData)
    revalidatePath(`/posts/${id}`)
  }

  return <EditPost updatePostAction={updatePost} post={post} />
}
```

## 安全注意事项 {#security-considerations}

应将数据访问函数设计为安全的基础操作：验证输入，检查身份验证和授权，并将返回类型限制为调用方实际需要的数据。当服务端函数委托给[数据访问层（Data Access Layer）](/zh-doc-nextjs/docs/app/guides/data-security/#using-a-data-access-layer-for-mutations)时，这些安全保障会集中在同一处，并得到一致的应用。

### 身份验证和授权 {#authentication-and-authorization}

在执行敏感的服务端操作之前，务必对用户进行身份验证和授权。应从 Cookie 或请求头中读取身份验证信息，而不是将令牌作为函数参数接收。

```tsx filename="app/actions.ts" highlight={1,7,8,9,10} switcher
'use server'

import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth' // Your authentication library

export async function createUser(data: { name: string; email: string }) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  const newUser = await db.user.create({ data })
  return { id: newUser.id, name: newUser.name }
}
```

```jsx filename="app/actions.js" highlight={1,7,8,9,10} switcher
'use server'

import { db } from '@/lib/db' // Your database client
import { auth } from '@/lib/auth' // Your authentication library

export async function createUser(data) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  const newUser = await db.user.create({ data })
  return { id: newUser.id, name: newUser.name }
}
```

### 返回值 {#return-values}

服务端函数的返回值会被序列化并发送给客户端。仅返回 UI 所需的数据，而不是原始数据库记录。有关更多详情，请参阅[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/#controlling-return-values)。

## 参考 {#reference}

有关 `use server` 的更多信息，请参阅 [React 文档](https://react.dev/reference/rsc/use-server)。
