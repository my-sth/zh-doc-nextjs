---
title: "revalidateTag"
slug: "docs/app/api-reference/functions/revalidateTag"
original: "https://nextjs.org/docs/app/api-reference/functions/revalidateTag"
sourceHash: "9b9c50131b483653494c7724471a99cd83edbec3b531bf6380bfd4cbaae71206"
---

`revalidateTag` 允许针对特定缓存标签按需使缓存数据失效。

此函数非常适合能够接受轻微更新延迟的内容，例如博客文章、商品目录或文档。使用推荐的 `max` 配置档案（profile）时，用户会收到陈旧内容，同时后台加载最新数据。

## 用法 {#usage}

`revalidateTag` 可在 Server Functions 和路由处理器中调用。

`revalidateTag` 不能在客户端组件或 Proxy 中调用，因为它仅在服务器环境中工作。

### 重新验证行为 {#revalidation-behavior}

调用 `revalidateTag` 会将带有标签的数据标记为陈旧。下一次请求该数据时启动重新验证，并在重新验证期间提供陈旧内容，采用 stale-while-revalidate 语义。第二个参数设置可提供陈旧内容的时长。超出时长后，请求会阻塞直至重新验证完成。

- **`profile="max"`（推荐）**：一年的时间窗口，足够长，确保重新验证运行时请求始终收到陈旧内容。
- **其他 profile 或对象**：需要不同的时间窗口时，使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/) 中定义的其他默认或自定义 profile，或带有 `expire` 属性的对象。
- **`{ expire: 0 }`**：绝不提供陈旧内容，因此下次请求变为阻塞式重新验证/缓存未命中。当调用方需要立即清除数据且无法使用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 时使用。
- **不提供第二个参数（已弃用）**：行为类似 `{ expire: 0 }`。在 Server Actions 中迁移到 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)，或使用 `profile="max"`。

profile 设置一个时间点，超过该点后，数据正确性比速度更重要。

> **注意：** 重新验证由请求触发，而不是由 `revalidateTag` 调用本身触发。因此使用此标签的页面会在被访问时重新验证，而不是全部同时进行。

对于部署多个服务器实例的情况，请参阅[分布式标签协调](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/#distributed-tag-coordination)。

### 客户端缓存行为 {#client-cache-behavior}

在 Server Action 中，解析为 `expire: 0` 的 profile 还会触发 [`updateTag` 的客户端刷新和缓存失效](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#client-cache-behavior)。非零 `expire` 值（如 `'max'`）不会触发这些客户端效果。

路由处理器中的调用会使服务器端缓存数据失效，但不会立即刷新已打开页面的客户端缓存。

## 参数 {#parameters}

```ts
revalidateTag(tag: string, profile: string | { expire?: number }): void;
```

- `tag`：表示要重新验证的数据关联缓存标签的字符串。标签区分大小写且不得超过 256 个字符。超出限制的标签永远不会分配给缓存数据，因此重新验证该标签不会产生任何效果。
- `profile`：允许提供陈旧内容的时长，参见[重新验证行为](#revalidation-behavior)。推荐值为 `"max"`。也接受 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/) 中定义的任何其他默认或自定义 profile，仅会读取其 `expire`。还可传入带 `expire` 属性的对象，其单位为秒。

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

> **注意：** 单参数形式 `revalidateTag(tag)` 已弃用。目前抑制 TypeScript 错误后仍可使用，但未来版本可能移除此行为。请更新为双参数签名。

## 返回值 {#returns}

`revalidateTag` 不返回值。

## 与 `revalidatePath` 的关系 {#relationship-with-revalidatepath}

`revalidateTag` 使使用特定标签的所有页面中带有这些标签的数据失效，而 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 使特定页面或布局路径失效。

> **注意：** 这些函数有不同用途，可能需要一起使用才能保证全面的数据一致性。有关详细示例和注意事项，请参阅[与 revalidateTag 和 updateTag 的关系](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/#relationship-with-revalidatetag-and-updatetag)。

## 示例 {#examples}

以下示例展示如何在不同上下文中使用 `revalidateTag`。两种情况都使用 `profile="max"` 将数据标记为陈旧，并采用 stale-while-revalidate 语义，这是大多数使用场景的推荐方式。

### Server Action {#server-action}

```ts filename="app/actions.ts" switcher
'use server'

import { revalidateTag } from 'next/cache'

export default async function submit() {
  await addPost()
  revalidateTag('posts', 'max')
}
```

```js filename="app/actions.js" switcher
'use server'

import { revalidateTag } from 'next/cache'

export default async function submit() {
  await addPost()
  revalidateTag('posts', 'max')
}
```

### 路由处理器 {#route-handler}

```ts filename="app/api/revalidate/route.ts" switcher
import type { NextRequest } from 'next/server'
import { revalidateTag } from 'next/cache'

export async function GET(request: NextRequest) {
  const tag = request.nextUrl.searchParams.get('tag')

  if (tag) {
    revalidateTag(tag, 'max')
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing tag to revalidate',
  })
}
```

```js filename="app/api/revalidate/route.js" switcher
import { revalidateTag } from 'next/cache'

export async function GET(request) {
  const tag = request.nextUrl.searchParams.get('tag')

  if (tag) {
    revalidateTag(tag, 'max')
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing tag to revalidate',
  })
}
```

当失效操作来自 Server Action 之外时，例如 webhook 或其他服务调用路由处理器，[`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 不可用。请传入 `{ expire: 0 }` 立即使数据过期：

```ts
revalidateTag(tag, { expire: 0 })
```

- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：Next.js 中 Server Actions 的工作原理，包括单次往返响应模型、顺序派发、安全和缓存集成。
