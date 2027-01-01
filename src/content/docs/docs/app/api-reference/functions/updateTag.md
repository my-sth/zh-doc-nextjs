---
title: "updateTag"
slug: "docs/app/api-reference/functions/updateTag"
original: "https://nextjs.org/docs/app/api-reference/functions/updateTag"
sourceHash: "45df437c2fa2d37d4cd8447206acaa82349bf1a905823aad8a35b01ab8aa2bc1"
---

`updateTag` 允许在 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中针对指定缓存标签按需更新缓存数据。

此函数专为**读己之写（read-your-own-writes）**场景设计，即用户进行变更（例如创建文章）后，UI 立即显示该变更，而非陈旧数据。

## 用法 {#usage}

`updateTag` **只能**在 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 内调用，不能用于路由处理器、客户端组件或任何其他上下文。

若需要在路由处理器或其他上下文中使缓存标签失效，请改用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

> **注意：** `updateTag` 会立即使指定标签的缓存数据过期。下一次请求会等待获取最新数据，而非从缓存提供陈旧内容，确保用户立即看到其变更。

## 客户端缓存行为 {#client-cache-behavior}

Server Action 调用 `updateTag` 时，无论当前路由是否使用该标签，Next.js 都会重新渲染当前路由，并在 action 响应中发送更新后的 UI。未缓存数据重新获取，不带该标签的服务器端缓存数据则被复用。

客户端使用 action 响应重新渲染当前路由，并清除所有预取路由以及保留用于前进/后退导航的路由数据，而不只是使用该标签的路由。因此，符合条件的可见链接可能再次触发预取。由 [Activity](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/#navigation-with-activity) 保留的页面仍保持挂载并保留 React 状态。重新导航到这些页面时，服务器数据会刷新。

当 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 的 profile 解析为 `expire: 0` 时，在 Server Action 中具有相同效果，包括 `{ expire: 0 }`、带 `expire: 0` 的命名 profile、以及已弃用的单参数形式。对于非零 `expire` 值，例如 `'max'`，它会将带标签的数据标记为陈旧，并跳过重新渲染和客户端缓存清除。action 中的其他调用（如 [`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)）仍然可以触发重新渲染。

## 参数 {#parameters}

```tsx
updateTag(tag: string): void;
```

- `tag`：表示要更新的数据关联缓存标签的字符串。不得超过 256 个字符。此值区分大小写。

必须先将标签分配给缓存数据。可以通过两种方式做到：

- 缓存外部 API 请求时，在 `fetch` 中使用 [`next.tags`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 选项：

```tsx
fetch(url, { next: { tags: ['posts'] } })
```

- 在带有 `'use cache'` 指令的缓存函数或组件内部使用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)：

```tsx
import { cacheTag } from 'next/cache'

async function getData() {
  'use cache'
  cacheTag('posts')
  // ...
}
```

## 返回值 {#returns}

`updateTag` 不返回值。

## 与 revalidateTag 的区别 {#differences-from-revalidatetag}

虽然 `updateTag` 和 `revalidateTag` 都使缓存数据失效，但用途不同：

- **`updateTag`**：
  - 只能在 Server Actions 中使用。
  - 下一次请求等待最新数据（不提供陈旧内容）。
  - 专为读己之写场景设计。

- **`revalidateTag`**：
  - 可在 Server Actions 和路由处理器中使用。
  - 使用 `profile="max"`（推荐）：提供缓存数据，同时在后台获取最新数据（stale-while-revalidate）。
  - 使用自定义 profile：高级场景中可配置任意缓存生命周期 profile。
  - 不带 profile：等同于 `updateTag` 的旧版行为。

## 示例 {#examples}

### 支持读己之写的 Server Action {#server-action-with-read-your-own-writes}

```ts filename="app/actions.ts" switcher
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const title = formData.get('title')
  const content = formData.get('content')

  // Create the post in your database
  const post = await db.post.create({
    data: { title, content },
  })

  // Invalidate cache tags so the new post is immediately visible
  // 'posts' tag: affects any page that displays a list of posts
  updateTag('posts')
  // 'post-{id}' tag: affects the individual post detail page
  updateTag(`post-${post.id}`)

  // Redirect to the new post - user will see fresh data, not cached
  redirect(`/posts/${post.id}`)
}
```

```js filename="app/actions.js" switcher
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData) {
  const title = formData.get('title')
  const content = formData.get('content')

  // Create the post in your database
  const post = await db.post.create({
    data: { title, content },
  })

  // Invalidate cache tags so the new post is immediately visible
  // 'posts' tag: affects any page that displays a list of posts
  updateTag('posts')
  // 'post-{id}' tag: affects the individual post detail page
  updateTag(`post-${post.id}`)

  // Redirect to the new post - user will see fresh data, not cached
  redirect(`/posts/${post.id}`)
}
```

### 在 Server Actions 之外使用时的错误 {#error-when-used-outside-server-actions}

```ts filename="app/api/posts/route.ts" switcher
import { revalidateTag, updateTag } from 'next/cache'

export async function POST() {
  // This will throw an error
  updateTag('posts')
  // Error: updateTag can only be called from within a Server Action

  // Use revalidateTag instead in Route Handlers
  revalidateTag('posts', 'max')
}
```

## 何时使用 updateTag {#when-to-use-updatetag}

在以下情况下使用 `updateTag`：

- 位于 Server Action 内。
- 为读己之写而需要立即使缓存失效。
- 希望确保下一次请求能看到更新后的数据。

在以下情况下改用 `revalidateTag`：

- 位于路由处理器或其他非 action 上下文。
- 希望采用 stale-while-revalidate 语义。
- 正在构建用于使缓存失效的 webhook 或 API 端点。

## 相关内容 {#related}

- [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：用于在路由处理器中使标签失效。
- [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)：用于使特定路径失效。
