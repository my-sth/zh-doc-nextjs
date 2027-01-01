---
title: "refresh"
slug: "docs/app/api-reference/functions/refresh"
original: "https://nextjs.org/docs/app/api-reference/functions/refresh"
sourceHash: "ab603621488d8a12c7fd40bca82f161b2d51f95aa80be81c677562b216a2d3c7"
---

`refresh` 从 [Server Action](/zh-doc-nextjs/docs/app/guides/server-actions/) 重新运行当前路由的动态工作，而不使服务器端缓存数据失效。

## 用法 {#usage}

`refresh` **只能**从 Server Actions 调用。在客户端组件中使用 [`router.refresh()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/#routerrefresh)。它不能用于路由处理器或其他上下文。

## 客户端缓存行为 {#client-cache-behavior}

调用 `refresh` 会清除保留用于前进/后退导航的页面，但不会使其他已预取的路由失效。在 Server Action 之前预取的路由可以复用，直到其 stale 时间到期。

如果变更操作修改了其他路由所使用的缓存数据，请从 Server Action 调用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 或 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)。这些函数使服务器端缓存数据失效，目前还会从客户端缓存清除已预取的路由。

## 参数 {#parameters}

```tsx
refresh(): void;
```

## 返回值 {#returns}

`refresh` 不返回值。

## 示例 {#examples}

```ts filename="app/actions.ts" switcher
'use server'

import { refresh } from 'next/cache'

export async function createPost(formData: FormData) {
  const title = formData.get('title')
  const content = formData.get('content')

  // Create the post in your database
  const post = await db.post.create({
    data: { title, content },
  })

  refresh()
}
```

```js filename="app/actions.js" switcher
'use server'

import { refresh } from 'next/cache'

export async function createPost(formData) {
  const title = formData.get('title')
  const content = formData.get('content')

  // Create the post in your database
  const post = await db.post.create({
    data: { title, content },
  })

  refresh()
}
```

### 在 Server Actions 之外使用时的错误 {#error-when-used-outside-server-actions}

```ts filename="app/api/posts/route.ts" switcher
import { refresh } from 'next/cache'

export async function POST() {
  // This will throw an error
  refresh()
}
```

- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：Next.js 中 Server Actions 的工作原理，包括单次往返响应模型、顺序派发、安全和缓存集成。
