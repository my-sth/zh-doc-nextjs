---
title: "permanentRedirect"
slug: "docs/app/api-reference/functions/permanentRedirect"
original: "https://nextjs.org/docs/app/api-reference/functions/permanentRedirect"
sourceHash: "fc8ea61831b3b39b46870def4c12124b0801c2775ee37afe3309f0eaa11512e2"
---

`permanentRedirect` 函数允许将用户重定向到另一个 URL。`permanentRedirect` 可用于服务器组件、客户端组件、[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)和[Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)。

在流式传输上下文中使用时，会插入 meta 标签以在客户端发出重定向。在 Server Action 中，如果 JavaScript 可用，`permanentRedirect` 执行客户端导航。对于渐进增强的表单提交，返回 HTTP 303 重定向响应。其他情况下，返回 HTTP 308（永久）重定向响应。

如果资源不存在，可以改用 [`notFound` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)。

## 参数 {#parameters}

`permanentRedirect` 函数接受两个参数：

```js
permanentRedirect(path, type)
```

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `path` | `string` | 重定向的目标 URL，可以是相对路径或绝对路径。 |
| `type` | `'replace'`（默认）或 `'push'`（Server Actions 中的默认值） | 执行的重定向类型。 |

默认情况下，`permanentRedirect` 在 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中使用 `push`（向浏览器历史栈添加新条目），而在其他所有地方使用 `replace`（替换浏览器历史栈中的当前 URL）。可以通过指定 `type` 参数覆盖此行为。

`RedirectType` 对象包含 `type` 参数的可用选项。

```ts
import { permanentRedirect, RedirectType } from 'next/navigation'

permanentRedirect('/redirect-to', RedirectType.replace)
// or
permanentRedirect('/redirect-to', RedirectType.push)
```

在服务器组件中使用时，`type` 参数不起作用。

## 返回值 {#returns}

`permanentRedirect` 不返回值。

## 行为 {#behavior}

- 在 Server Actions 和路由处理器中使用 `try/catch` 语句时，应在 `try` 块**外部**调用 `permanentRedirect`，因为它会抛出错误。
- 如果希望返回 HTTP 307（临时）重定向而不是 HTTP 308（永久）重定向，可以改用 [`redirect` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)。

## 示例 {#example}

调用 `permanentRedirect()` 函数会抛出 `NEXT_REDIRECT` 错误，并终止抛出错误的路由段的渲染。

```jsx filename="app/team/[id]/page.js"
import { permanentRedirect } from 'next/navigation'

async function fetchTeam(id) {
  const res = await fetch('https://...')
  if (!res.ok) return undefined
  return res.json()
}

export default async function Profile({ params }) {
  const { id } = await params
  const team = await fetchTeam(id)
  if (!team) {
    permanentRedirect('/login')
  }

  // ...
}
```

> **注意：** `permanentRedirect` 不要求使用 `return permanentRedirect()`，因为它使用 TypeScript [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never) 类型。

- [redirect](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)：redirect 函数的 API 参考。
