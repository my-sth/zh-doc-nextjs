---
title: "修改数据"
slug: "docs/app/getting-started/mutating-data"
original: "https://nextjs.org/docs/app/getting-started/mutating-data"
sourceHash: "7175ac53d2b3bcaadc5dbf0b7985895ba37ddec1ef524ec7fe942d93788137c8"
---

在 Next.js 中，可以使用 [React Server Functions](https://react.dev/reference/rsc/server-functions) 修改数据。本文介绍如何[创建](#creating-server-functions)和[调用](#invoking-server-functions) Server Function。Next.js 特有的行为（单次往返返回响应、顺序分派、安全性及部署）见 [Server Actions 与数据修改](/zh-doc-nextjs/docs/app/guides/server-actions/)。

## 什么是 Server Function？ {#what-are-server-functions}

**Server Function（服务端函数）**是在服务端运行的异步函数。客户端可以通过网络请求调用它，因此它必须是异步的。

在 `action` 或数据修改（mutation）场景中，它也被称为 **Server Action（服务端动作）**。

按照惯例，Server Action 是与 [`startTransition`](https://react.dev/reference/react/startTransition) 一起使用的异步函数。当函数以以下方式使用时，这一过程会自动发生：

- 通过 `action` prop 传递给 `<form>`。
- 通过 `formAction` prop 传递给 `<button>`。

调用 Action 时，Next.js 可以在一次服务端往返中同时返回更新后的 UI 和新数据。

在底层，Action 使用 `POST` 方法，并且只能通过这一 HTTP 方法调用。

:::warning
Server Function 不仅能通过应用 UI 调用，也能通过直接发送 POST 请求访问。务必在每个 Server Function 内验证身份与授权。推荐的模式见[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/#authentication-and-authorization)。
:::

:::info[补充说明]
Server Action 是以特定方式使用的 Server Function（用于处理表单提交与数据修改）。Server Function 是更宽泛的概念。
:::

## 创建 Server Function {#creating-server-functions}

使用 [`use server`](https://react.dev/reference/rsc/use-server) 指令定义 Server Function。可以在**异步**函数的函数体顶部放置该指令，将其标记为 Server Function；也可在独立文件顶部放置指令，标记该文件的所有导出。

```ts filename="app/lib/actions.ts" switcher
import { auth } from '@/lib/auth'

export async function createPost(formData: FormData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title')
  const content = formData.get('content')

  // Mutate data
  // Revalidate cache
}

export async function deletePost(formData: FormData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const id = formData.get('id')

  // Verify the user owns this resource before deleting
  // Mutate data
  // Revalidate cache
}
```

```js filename="app/lib/actions.js" switcher
import { auth } from '@/lib/auth'

export async function createPost(formData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title')
  const content = formData.get('content')

  // Mutate data
  // Revalidate cache
}

export async function deletePost(formData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const id = formData.get('id')

  // Verify the user owns this resource before deleting
  // Mutate data
  // Revalidate cache
}
```

### 服务端组件 {#server-components}

可以在服务端组件中内联定义 Server Function，只需在函数体顶部添加 `"use server"` 指令：

```tsx filename="app/page.tsx" switcher
export default function Page() {
  // Server Action
  async function createPost(formData: FormData) {
    'use server'
    // ...
  }

  return <></>
}
```

```jsx filename="app/page.js" switcher
export default function Page() {
  // Server Action
  async function createPost(formData) {
    'use server'
    // ...
  }

  return <></>
}
```

:::info[补充说明]
服务端组件默认支持渐进增强：即使 JavaScript 尚未加载或已被禁用，调用 Server Action 的表单仍能提交。
:::

### 客户端组件 {#client-components}

不能在客户端组件中定义 Server Function。但是可以从顶部带有 `"use server"` 指令的文件导入它，然后在客户端组件中调用：

```ts filename="app/actions.ts" switcher
'use server'

export async function createPost() {}
```

```js filename="app/actions.js" switcher
'use server'

export async function createPost() {}
```

```tsx filename="app/ui/button.tsx" switcher
'use client'

import { createPost } from '@/app/actions'

export function Button() {
  return <button formAction={createPost}>Create</button>
}
```

```jsx filename="app/ui/button.js" switcher
'use client'

import { createPost } from '@/app/actions'

export function Button() {
  return <button formAction={createPost}>Create</button>
}
```

:::info[补充说明]
客户端组件中调用 Server Action 的表单，在 JavaScript 尚未加载时会将提交排队，并优先进行水合（hydration）。水合后，提交表单不会刷新浏览器页面。
:::

### 通过 props 传递 Action {#passing-actions-as-props}

也可以将 Action 作为 prop 传递给客户端组件：

```jsx
<ClientComponent updateItemAction={updateItem} />
```

```tsx filename="app/client-component.tsx" switcher
'use client'

export default function ClientComponent({
  updateItemAction,
}: {
  updateItemAction: (formData: FormData) => void
}) {
  return <form action={updateItemAction}>{/* ... */}</form>
}
```

```jsx filename="app/client-component.js" switcher
'use client'

export default function ClientComponent({ updateItemAction }) {
  return <form action={updateItemAction}>{/* ... */}</form>
}
```

## 调用 Server Function {#invoking-server-functions}

主要有两种方式调用 Server Function：

1. 服务端及客户端组件中的[表单](#forms)。
2. 客户端组件中的[事件处理函数](#event-handlers)以及 [useEffect](#useeffect)。

:::info[补充说明]
Server Function 面向服务端数据修改。客户端会逐个分派并等待完成。见[客户端的顺序分派](/zh-doc-nextjs/docs/app/guides/server-actions/#sequential-dispatch-on-the-client)。若需要并行获取数据，请在服务端组件中[获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#server-components)，或在单个 Server Function 或 [Route Handler](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#manipulating-data) 中并行处理。
:::

### 表单 {#forms}

React 扩展了 HTML [`<form>`](https://react.dev/reference/react-dom/components/form) 元素，使其支持通过 HTML 的 `action` prop 调用 Server Function。

通过表单调用时，函数会自动收到 [`FormData`](https://developer.mozilla.org/docs/Web/API/FormData/FormData) 对象。可以使用原生的 [`FormData` 方法](https://developer.mozilla.org/en-US/docs/Web/API/FormData#instance_methods)提取数据：

```tsx filename="app/ui/form.tsx" switcher
import { createPost } from '@/app/actions'

export function Form() {
  return (
    <form action={createPost}>
      <input type="text" name="title" />
      <input type="text" name="content" />
      <button type="submit">Create</button>
    </form>
  )
}
```

```jsx filename="app/ui/form.js" switcher
import { createPost } from '@/app/actions'

export function Form() {
  return (
    <form action={createPost}>
      <input type="text" name="title" />
      <input type="text" name="content" />
      <button type="submit">Create</button>
    </form>
  )
}
```

```ts filename="app/actions.ts" switcher
'use server'

import { auth } from '@/lib/auth'

export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title')
  const content = formData.get('content')

  // Mutate data
  // Revalidate cache
}
```

```js filename="app/actions.js" switcher
'use server'

import { auth } from '@/lib/auth'

export async function createPost(formData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title')
  const content = formData.get('content')

  // Mutate data
  // Revalidate cache
}
```

### 事件处理函数 {#event-handlers}

可以在客户端组件中通过 `onClick` 等事件处理函数调用 Server Function。

```tsx filename="app/like-button.tsx" switcher
'use client'

import { incrementLike } from './actions'
import { useState } from 'react'

export default function LikeButton({ initialLikes }: { initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <>
      <p>Total Likes: {likes}</p>
      <button
        onClick={async () => {
          const updatedLikes = await incrementLike()
          setLikes(updatedLikes)
        }}
      >
        Like
      </button>
    </>
  )
}
```

```jsx filename="app/like-button.js" switcher
'use client'

import { incrementLike } from './actions'
import { useState } from 'react'

export default function LikeButton({ initialLikes }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <>
      <p>Total Likes: {likes}</p>
      <button
        onClick={async () => {
          const updatedLikes = await incrementLike()
          setLikes(updatedLikes)
        }}
      >
        Like
      </button>
    </>
  )
}
```

## 示例 {#examples}

### 展示等待状态 {#showing-a-pending-state}

执行 Server Function 时，可以使用 React 的 [`useActionState`](https://react.dev/reference/react/useActionState) Hook 展示加载指示器。该 Hook 返回一个 `pending` 布尔值：

```tsx filename="app/ui/button.tsx" switcher
'use client'

import { useActionState, startTransition } from 'react'
import { createPost } from '@/app/actions'
import { LoadingSpinner } from '@/app/ui/loading-spinner'

export function Button() {
  const [state, action, pending] = useActionState(createPost, false)

  return (
    <button onClick={() => startTransition(action)}>
      {pending ? <LoadingSpinner /> : 'Create Post'}
    </button>
  )
}
```

```jsx filename="app/ui/button.js" switcher
'use client'

import { useActionState, startTransition } from 'react'
import { createPost } from '@/app/actions'
import { LoadingSpinner } from '@/app/ui/loading-spinner'

export function Button() {
  const [state, action, pending] = useActionState(createPost, false)

  return (
    <button onClick={() => startTransition(action)}>
      {pending ? <LoadingSpinner /> : 'Create Post'}
    </button>
  )
}
```

深入了解响应及时的交互（包括等待反馈、乐观 UI、过渡和错误处理），请阅读[构建交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)指南。

:::info[补充说明]
启用**实验性的** [`useOffline`](/zh-doc-nextjs/docs/app/guides/offline-support/) 配置后，若 Server Action 因网络连接中断而被打断，它会保持等待状态，并在网络恢复时完成。
:::

### 刷新数据 {#refresh-data}

修改数据后，可能需要刷新当前页面，展示最新数据。可以在 Server Action 中调用 `next/cache` 提供的 [`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)：

```ts filename="app/lib/actions.ts" switcher
'use server'

import { auth } from '@/lib/auth'
import { refresh } from 'next/cache'

export async function updatePost(formData: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...

  refresh()
}
```

```js filename="app/lib/actions.js" switcher
'use server'

import { auth } from '@/lib/auth'
import { refresh } from 'next/cache'

export async function updatePost(formData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...

  refresh()
}
```

这样会刷新客户端路由器，确保 UI 反映最新状态。`refresh()` 函数不会重新验证带标签的数据；若需重新验证带标签的数据，请改用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

### 重新验证数据 {#revalidate-data}

执行修改操作后，可以在 Server Function 内调用 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)，重新验证 Next.js 缓存并展示最新数据：

```ts filename="app/lib/actions.ts" switcher
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createPost(formData: FormData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...

  revalidatePath('/posts')
}
```

```js filename="app/lib/actions.js" switcher
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createPost(formData) {
  'use server'
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...
  revalidatePath('/posts')
}
```

### 修改后重定向 {#redirect-after-a-mutation}

修改数据后，可能需要将用户重定向到另一个页面。可以在 Server Function 中调用 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)。

```ts filename="app/lib/actions.ts" switcher
'use server'

import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...

  revalidatePath('/posts')
  redirect('/posts')
}
```

```js filename="app/lib/actions.js" switcher
'use server'

import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  // Mutate data
  // ...

  revalidatePath('/posts')
  redirect('/posts')
}
```

调用 `redirect` 会[抛出](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/#behavior)一个由框架处理的控制流异常，其后的代码不会执行。如果需要最新数据，请先调用 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

### Cookie {#cookies}

使用 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) API 可以在 Server Action 内 `get`、`set` 和 `delete` Cookie。

当在 Server Action 中[设置或删除](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/#understanding-cookie-behavior-in-server-functions) Cookie 时，Next.js 会在服务端重新渲染当前页面及其布局，使 **UI 反映新的 Cookie 值**。

:::info[补充说明]
服务端更新应用于当前 React 树，按需重新渲染、挂载或卸载组件。重新渲染的组件会保留客户端状态，如果 Effect 的依赖发生变化，Effect 会重新执行。
:::

```ts filename="app/actions.ts" switcher
'use server'

import { cookies } from 'next/headers'

export async function exampleAction() {
  const cookieStore = await cookies()

  // Get cookie
  cookieStore.get('name')?.value

  // Set cookie
  cookieStore.set('name', 'Delba')

  // Delete cookie
  cookieStore.delete('name')
}
```

```js filename="app/actions.js" switcher
'use server'

import { cookies } from 'next/headers'

export async function exampleAction() {
  // Get cookie
  const cookieStore = await cookies()

  // Get cookie
  cookieStore.get('name')?.value

  // Set cookie
  cookieStore.set('name', 'Delba')

  // Delete cookie
  cookieStore.delete('name')
}
```

### useEffect {#useeffect}

可以使用 React 的 [`useEffect`](https://react.dev/reference/react/useEffect) Hook，在组件挂载或依赖发生变化时调用 Server Action。这适用于依赖全局事件或需要自动触发的数据修改操作。例如，应用快捷键的 `onKeyDown`、无限滚动的交叉观察器 Hook，或在组件挂载时更新浏览次数：

```tsx filename="app/view-count.tsx" switcher
'use client'

import { incrementViews } from './actions'
import { useState, useEffect, useTransition } from 'react'

export default function ViewCount({ initialViews }: { initialViews: number }) {
  const [views, setViews] = useState(initialViews)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      const updatedViews = await incrementViews()
      setViews(updatedViews)
    })
  }, [])

  // You can use `isPending` to give users feedback
  return <p>Total Views: {views}</p>
}
```

```jsx filename="app/view-count.js" switcher
'use client'

import { incrementViews } from './actions'
import { useState, useEffect, useTransition } from 'react'

export default function ViewCount({ initialViews }) {
  const [views, setViews] = useState(initialViews)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      const updatedViews = await incrementViews()
      setViews(updatedViews)
    })
  }, [])

  // You can use `isPending` to give users feedback
  return <p>Total Views: {views}</p>
}
```

## 后续步骤 {#next-steps}

进一步了解 Server Actions 以及本文提及的 API：

- [Server Actions 与数据修改](/zh-doc-nextjs/docs/app/guides/server-actions/)
- [revalidatePath](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)
- [redirect](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)
