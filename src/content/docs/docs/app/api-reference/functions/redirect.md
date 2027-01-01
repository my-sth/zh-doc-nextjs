---
title: "redirect"
slug: "docs/app/api-reference/functions/redirect"
original: "https://nextjs.org/docs/app/api-reference/functions/redirect"
sourceHash: "02f3e597f18660993cb3c27968789c2c379a72a5d1029508a0e4ea1b11453ecc"
---

`redirect` 函数允许将用户重定向到另一个 URL。可以在渲染[服务器组件和客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)时使用 `redirect`，也可在[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)和 [Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中使用。

在[流式传输上下文](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#streaming)中使用时，会插入 meta 标签以在客户端发出重定向。在 Server Action 中，如果 JavaScript 可用，`redirect` 会执行客户端导航。对于渐进增强的表单提交，返回 HTTP 303 重定向响应。其他情况下，返回 HTTP 307 重定向响应。

如果资源不存在，可以改用 [`notFound` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)。

## 参考 {#reference}

### 参数 {#parameters}

`redirect` 函数接受两个参数：

```js
redirect(path, type)
```

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `path` | `string` | 重定向的目标 URL，可以是相对路径或绝对路径。 |
| `type` | `'replace'`（默认）或 `'push'`（Server Actions 中的默认值） | 执行的重定向类型。 |

默认情况下，`redirect` 在 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中使用 `push`（向浏览器历史栈添加新条目），而在其他所有地方使用 `replace`（替换浏览器历史栈中的当前 URL）。可以通过指定 `type` 参数覆盖此行为。

`RedirectType` 对象包含 `type` 参数的可用选项。

```ts
import { redirect, RedirectType } from 'next/navigation'

redirect('/redirect-to', RedirectType.replace)
// or
redirect('/redirect-to', RedirectType.push)
```

在服务器组件中使用时，`type` 参数不起作用。

### 返回值 {#returns}

`redirect` 不返回值。

## 行为 {#behavior}

- 在 Server Actions 和路由处理器中使用 `try/catch` 语句时，应在 `try` 块**外部**调用 redirect。
- 如果希望返回 HTTP 308（永久）重定向而不是 HTTP 307（临时）重定向，可以改用 [`permanentRedirect` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/permanentRedirect/)。
- `redirect` 会抛出错误，因此使用 `try/catch` 语句时应在 `try` 块**外部**调用它。
- 在客户端组件的渲染过程中可以调用 `redirect`，但不能在事件处理函数中调用。可改用 [`useRouter` Hook](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。
- `redirect` 也接受绝对 URL，可用于重定向到外部链接。
- 若要在渲染过程开始之前重定向，请使用 [`next.config.js`](/zh-doc-nextjs/docs/app/guides/redirecting/#redirects-in-nextconfigjs) 或 [Proxy](/zh-doc-nextjs/docs/app/guides/redirecting/#nextresponseredirect-in-proxy)。

## 示例 {#example}

### 服务器组件 {#server-component}

调用 `redirect()` 函数会抛出 `NEXT_REDIRECT` 错误，并终止抛出该错误的路由段的渲染。

```tsx filename="app/team/[id]/page.tsx" switcher
import { redirect } from 'next/navigation'

async function fetchTeam(id: string) {
  const res = await fetch('https://...')
  if (!res.ok) return undefined
  return res.json()
}

export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const team = await fetchTeam(id)

  if (!team) {
    redirect('/login')
  }

  // ...
}
```

```jsx filename="app/team/[id]/page.js" switcher
import { redirect } from 'next/navigation'

async function fetchTeam(id) {
  const res = await fetch('https://...')
  if (!res.ok) return undefined
  return res.json()
}

export default async function Profile({ params }) {
  const { id } = await params
  const team = await fetchTeam(id)

  if (!team) {
    redirect('/login')
  }

  // ...
}
```

> **注意：** `redirect` 不要求使用 `return redirect()`，因为它使用 TypeScript 的 [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never) 类型。

### 客户端组件 {#client-component}

可以直接在客户端组件中使用 `redirect`。

```tsx filename="components/client-redirect.tsx" switcher
'use client'

import { redirect, usePathname } from 'next/navigation'

export function ClientRedirect() {
  const pathname = usePathname()

  if (pathname.startsWith('/admin') && !pathname.includes('/login')) {
    redirect('/admin/login')
  }

  return <div>Login Page</div>
}
```

```jsx filename="components/client-redirect.jsx" switcher
'use client'

import { redirect, usePathname } from 'next/navigation'

export function ClientRedirect() {
  const pathname = usePathname()

  if (pathname.startsWith('/admin') && !pathname.includes('/login')) {
    redirect('/admin/login')
  }

  return <div>Login Page</div>
}
```

> **注意：** 页面初次加载的服务器端渲染（SSR）过程中，如果在客户端组件中使用 `redirect`，将执行服务器端重定向。

可以通过 Server Action 在客户端组件中使用 `redirect`。若需在事件处理函数中将用户重定向，可使用 [`useRouter`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/) Hook。

```tsx filename="app/client-redirect.tsx" switcher
'use client'

import { navigate } from './actions'

export function ClientRedirect() {
  return (
    <form action={navigate}>
      <input type="text" name="id" />
      <button>Submit</button>
    </form>
  )
}
```

```jsx filename="app/client-redirect.jsx" switcher
'use client'

import { navigate } from './actions'

export function ClientRedirect() {
  return (
    <form action={navigate}>
      <input type="text" name="id" />
      <button>Submit</button>
    </form>
  )
}
```

```ts filename="app/actions.ts" switcher
'use server'

import { redirect } from 'next/navigation'

export async function navigate(data: FormData) {
  redirect(`/posts/${data.get('id')}`)
}
```

```js filename="app/actions.js" switcher
'use server'

import { redirect } from 'next/navigation'

export async function navigate(data) {
  redirect(`/posts/${data.get('id')}`)
}
```

## 常见问题 {#faq}

### 为什么 `redirect` 使用 307 和 308？ {#why-does-redirect-use-307-and-308}

使用 `redirect()` 时，可能会注意到临时重定向使用状态码 `307`，永久重定向使用 `308`。传统上临时重定向使用 `302`，永久重定向使用 `301`，但许多浏览器在收到 `302` 时会将重定向请求的方法从 `POST` 改成 `GET`，而不考虑原始请求方法。

例如，从 `/users` 重定向到 `/people`。如果向 `/users` 发出 `POST` 请求来创建新用户，而采用 `302` 临时重定向，则请求方法会从 `POST` 改为 `GET`。这没有意义，因为创建新用户应向 `/people` 发出 `POST` 请求，而非 `GET` 请求。

引入 `307` 状态码意味着保留 `POST` 请求方法。

- `302`：临时重定向，会将请求方法从 `POST` 改为 `GET`。
- `307`：临时重定向，会保留 `POST` 请求方法。

`redirect()` 方法默认使用 `307` 而不是 `302` 临时重定向，因此保留请求方法。Server Action 表单提交是例外：它们使用 `303` 响应，使浏览器通过 `GET` 请求跟随重定向。JavaScript 可用时，Server Actions 执行客户端导航，而不是 HTTP 重定向。

[了解更多](https://developer.mozilla.org/docs/Web/HTTP/Redirections) HTTP 重定向。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `redirect`。 |

- [permanentRedirect](/zh-doc-nextjs/docs/app/api-reference/functions/permanentRedirect/)：permanentRedirect 函数的 API 参考。
- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：Next.js 中 Server Actions 的工作原理，包括单次往返响应模型、顺序派发、安全和缓存集成。
