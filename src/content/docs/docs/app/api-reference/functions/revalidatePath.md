---
title: "revalidatePath"
slug: "docs/app/api-reference/functions/revalidatePath"
original: "https://nextjs.org/docs/app/api-reference/functions/revalidatePath"
sourceHash: "01a74c244561ad6c98a8e1babf9d7f8df067072222a95507c386c1f8c5d0f25e"
---

`revalidatePath` 允许针对特定路径按需使[缓存数据](/zh-doc-nextjs/docs/app/getting-started/caching/)失效。

## 用法 {#usage}

`revalidatePath` 可在 Server Functions 和路由处理器中调用。

`revalidatePath` 不能在客户端组件或 Proxy 中调用，因为它仅在服务器环境中工作。

> **注意：**
>
> - **Server Functions**：如果正在查看受影响的路径，会立即更新 UI。目前，所有之前访问过的页面在再次导航到它们时也会刷新。此行为是临时性的，将来会更新为仅适用于指定路径。
> - **路由处理器**：标记需要重新验证的路径。重新验证在下一次访问指定路径时完成。也就是说，针对动态路由段调用 `revalidatePath` 不会立即同时触发大量重新验证。失效只在下次访问该路径时发生。

## 参数 {#parameters}

```tsx
revalidatePath(path: string, type?: 'page' | 'layout'): void;
```

### `path` {#path}

最多 1024 个字符的字符串。区分大小写，不论 [`trailingSlash`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/trailingSlash/) 配置如何，末尾斜杠均可省略。

`path` 指代的内容取决于是否传入 [`type`](#type)：

- **不带 `type`**：URL 的字面路径，如 `/product/123`，用于刷新[单个页面](#revalidating-a-specific-path)。省略[路由组](#using-revalidatepath-with-route-groups)，因为它们不属于 URL。使用[重写](#using-revalidatepath-with-rewrites)时，应使用目标路径。
- **带有 `type`**：目标页面或布局在 `app` 中的路由文件路径，如 `/product/[slug]`，用于刷新[全部匹配的页面](#revalidating-a-page-path)。包含任何动态路由段和[路由组](#using-revalidatepath-with-route-groups)，例如 `/(shop)/product/[slug]`。不要追加 `/page` 或 `/layout`。

### `type` {#type}

可选。`'page'` 或 `'layout'`，表示 `path` 指向的路由文件：

- **`'page'`**：`path` 处的页面，其下方的页面不会失效。
- **`'layout'`**：`path` 处的布局，以及其下方的所有嵌套布局和页面。

当 `path` 包含动态路由段时（如 `/product/[slug]`），必须提供 `type`，否则调用无效。若要刷新单个 URL 字面路径，请省略 `type`。

## 返回值 {#returns}

`revalidatePath` 不返回值。

## 哪些内容可以失效 {#what-can-be-invalidated}

path 参数可以指向页面、布局或路由处理器：

- **页面**：使指定页面失效。
- **布局**：使布局（该路由段的 `layout.tsx`）、其下方的所有嵌套布局以及所有页面失效。
- **路由处理器**：使路由处理器内部访问的缓存数据失效。例如，`revalidatePath("/api/data")` 会使以下 GET 处理器失效：

```ts filename="app/api/data/route.ts"
export async function GET() {
  const data = await fetch('https://api.vercel.app/blog', {
    cache: 'force-cache',
  })

  return Response.json(await data.json())
}
```

## 将 `revalidatePath` 与重写一起使用 {#using-revalidatepath-with-rewrites}

使用[重写](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)时，必须传入**目标**路径（实际路由文件位置），而非显示在浏览器地址栏中的源路径。

例如，存在从 `/blog` 到 `/news` 的重写：

```js filename="next.config.js"
module.exports = {
  async rewrites() {
    return [
      {
        source: '/blog',
        destination: '/news',
      },
    ]
  },
}
```

若要重新验证此页面，请使用目标路径：

```ts
// Correct: use the destination path
revalidatePath('/news')

// Incorrect: the source path won't match the cache entry
revalidatePath('/blog')
```

这是因为 `revalidatePath` 针对路由文件结构操作，而非用户可见的 URL。缓存条目根据渲染它们的路由文件进行标记。

## 将 `revalidatePath` 与路由组一起使用 {#using-revalidatepath-with-route-groups}

[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)不会出现在 URL 中，但属于路由文件结构。传入 `type` 时，`path` 指目标页面或布局在 `app` 中的文件路径（不包含文件名），因此应在路径中包含所有路由组。若省略某个组，就不会使相应页面或布局失效。

例如，给定以下文件结构：

```txt
app
└── (shop)
    └── product
        └── [slug]
            ├── layout.tsx
            ├── page.tsx
            └── reviews
                └── page.tsx
```

```ts
// Correct: include the route group when passing `type`
revalidatePath('/(shop)/product/[slug]', 'layout')
revalidatePath('/(shop)/product/[slug]', 'page')

// Incorrect: without the route group, these don't invalidate the layout or page above
revalidatePath('/product/[slug]', 'layout')
revalidatePath('/product/[slug]', 'page')

// Correct: a literal path without `type` is matched against the URL,
// so it does not include the route group
revalidatePath('/product/shoes')
```

## 与 `revalidateTag` 和 `updateTag` 的关系 {#relationship-with-revalidatetag-and-updatetag}

`revalidatePath`、[`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 和 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 有不同的用途：

- **`revalidatePath`**：使特定页面或布局路径失效。
- **`revalidateTag`**：将具有特定标签的数据标记为**陈旧（stale）**。适用于使用这些标签的所有页面。
- **`updateTag`**：使具有特定标签的数据过期。适用于使用这些标签的所有页面。

调用 `revalidatePath` 时，只有指定路径在下一次访问时获取最新数据。使用相同数据标签的其他页面会继续提供缓存数据，直到这些特定标签也被重新验证：

```tsx
// Page A: /blog
const posts = await fetch('https://api.vercel.app/blog', {
  next: { tags: ['posts'] },
})

// Page B: /dashboard
const recentPosts = await fetch('https://api.vercel.app/blog?limit=5', {
  next: { tags: ['posts'] },
})
```

调用 `revalidatePath('/blog')` 后：

- **页面 A (/blog)**：显示最新数据（页面重新渲染）。
- **页面 B (/dashboard)**：仍显示陈旧数据（缓存标签 'posts' 未失效）。

了解 [`revalidateTag` 和 `updateTag` 之间的区别](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#differences-from-revalidatetag)。

### 构建重新验证辅助函数 {#building-revalidation-utilities}

`revalidatePath` 和 `updateTag` 是互补的基础操作，常在辅助函数中一起使用，以确保整个应用的数据一致性：

```ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'

export async function updatePost() {
  await updatePostInDatabase()

  revalidatePath('/blog') // Refresh the blog page
  updateTag('posts') // Refresh all pages using 'posts' tag
}
```

这种模式能够保证指定页面与其他使用相同数据的页面都保持一致。

## 示例 {#examples}

### 重新验证指定路径 {#revalidating-a-specific-path}

```ts
import { revalidatePath } from 'next/cache'
revalidatePath('/blog/post-1')
```

这样会使指定路径失效，在下一次访问页面时重新验证。

### 重新验证页面路径 {#revalidating-a-page-path}

```ts
import { revalidatePath } from 'next/cache'
revalidatePath('/blog/[slug]', 'page')
// if the page is inside a route group, the group must be included
revalidatePath('/(main)/blog/[slug]', 'page')
```

这样会使与提供的 `page` 文件匹配的任何路径失效，在下一次访问页面时重新验证。**不会**使指定页面下方的页面失效。例如，`/blog/[slug]` 不会使 `/blog/[slug]/[author]` 失效。

### 重新验证布局路径 {#revalidating-a-layout-path}

```ts
import { revalidatePath } from 'next/cache'
revalidatePath('/blog/[slug]', 'layout')
// if the layout is inside a route group, the group must be included
revalidatePath('/(main)/blog/[slug]', 'layout')
```

这样会使与提供的 `layout` 文件匹配的任何路径失效，在下一次访问页面时重新验证。这会使下方采用同一布局的页面失效，并在下一次访问时重新验证。例如在上述场景中，`/blog/[slug]/[another]` 也会失效并在下次访问时重新验证。

### 重新验证所有数据 {#revalidating-all-data}

```ts
import { revalidatePath } from 'next/cache'

revalidatePath('/', 'layout')
```

这样会清除[客户端缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache)，并使所有缓存数据失效，以便在下一次页面访问时重新验证。

### Server Function {#server-function}

```ts filename="app/actions.ts" switcher
'use server'

import { revalidatePath } from 'next/cache'

export default async function submit() {
  await submitForm()
  revalidatePath('/')
}
```

### 路由处理器 {#route-handler}

```ts filename="app/api/revalidate/route.ts" switcher
import { revalidatePath } from 'next/cache'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path')

  if (path) {
    revalidatePath(path)
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing path to revalidate',
  })
}
```

```js filename="app/api/revalidate/route.js" switcher
import { revalidatePath } from 'next/cache'

export async function GET(request) {
  const path = request.nextUrl.searchParams.get('path')

  if (path) {
    revalidatePath(path)
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing path to revalidate',
  })
}
```

- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：Next.js 中 Server Actions 的工作原理，包括单次往返响应模型、顺序派发、安全和缓存集成。
