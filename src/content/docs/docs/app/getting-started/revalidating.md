---
title: "重新验证缓存"
slug: "docs/app/getting-started/revalidating"
original: "https://nextjs.org/docs/app/getting-started/revalidating"
sourceHash: "a11722a05d1e37386a944e4b5628ff67be272ddffafafb39c7847efd814558b1"
---

> 本文介绍启用[缓存组件（Cache Components）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)时的重新验证机制。可在 `next.config.ts` 中设置 [`cacheComponents: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 启用。如果未使用缓存组件，请参阅[缓存与重新验证（旧模型）](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/)指南。

重新验证（revalidation）是更新缓存数据的过程。它让应用继续快速返回缓存响应，同时保证内容的新鲜度。主要有两种策略：

- **基于时间的重新验证**：使用 [`cacheLife`](#cachelife)，在设定时长之后自动刷新缓存的数据。
- **按需重新验证**：数据修改后，使用 [`revalidateTag`](#revalidatetag)、[`updateTag`](#updatetag) 或 [`revalidatePath`](#revalidatepath) 手动使缓存数据失效。

## cacheLife {#cachelife}

[`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 控制缓存数据保持有效的时长。在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域内使用它设置缓存生命周期。

```tsx filename="app/lib/data.ts" highlight={1,4,5}
import { cacheLife } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM products')
}
```

`cacheLife` 接受一个预设配置名称，或自定义配置对象：

| 预设配置 | `stale` | `revalidate` | `expire` |
| --- | --- | --- | --- |
| `default` | 5 分钟 | 15 分钟 | 永不过期 |
| `seconds` | 30 秒 | 1 秒 | 60 秒 |
| `minutes` | 5 分钟 | 1 分钟 | 1 小时 |
| `hours` | 5 分钟 | 1 小时 | 1 天 |
| `days` | 5 分钟 | 1 天 | 1 周 |
| `weeks` | 5 分钟 | 1 周 | 30 天 |
| `max` | 5 分钟 | 30 天 | 1 年 |

如需细粒度控制，请传入一个对象：

```tsx highlight={2-6}
'use cache'
cacheLife({
  stale: 3600, // 1 hour until considered stale
  revalidate: 7200, // 2 hours until revalidated
  expire: 86400, // 1 day until expired
})
```

:::info[补充说明]
当缓存使用 `seconds` 预设、`revalidate: 0` 或 `expire` 小于 5 分钟时，被视为“短期缓存”。短期缓存会自动排除在预渲染结果之外，成为动态区域。详见[预渲染行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)。
:::

所有预设及自定义配置选项见 [`cacheLife` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)。

## cacheTag {#cachetag}

[`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 为缓存数据添加标签，以便按需使之失效。请在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域中使用：

```tsx filename="app/lib/data.ts" switcher
import { cacheTag } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheTag('products')
  return db.query('SELECT * FROM products')
}
```

```jsx filename="app/lib/data.js" switcher
import { cacheTag } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheTag('products')
  return db.query('SELECT * FROM products')
}
```

添加标签后，使用 [`revalidateTag`](#revalidatetag) 或 [`updateTag`](#updatetag) 使缓存失效。

更多信息见 [`cacheTag` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)。

## revalidateTag {#revalidatetag}

使用推荐的 `'max'` 预设调用 `revalidateTag` 时，将依据标签和 stale-while-revalidate（返回旧内容并在后台重新验证）语义使缓存条目失效。旧内容会立即返回，新内容在后台加载。这尤其适合可以接受轻微更新延迟的内容，例如博客文章或商品目录。

```tsx filename="app/lib/actions.ts" highlight={1,5} switcher
import { revalidateTag } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidateTag('user', 'max') // Recommended: stale-while-revalidate
}
```

```jsx filename="app/lib/actions.js" highlight={1,5} switcher
import { revalidateTag } from 'next/cache'

export async function updateUser(id) {
  // Mutate data
  revalidateTag('user', 'max') // Recommended: stale-while-revalidate
}
```

可以在多个函数中复用同一标签，一次重新验证它们。请在 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 或 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 中调用 `revalidateTag`。

:::info[补充说明]
第二个参数设置在后台生成最新内容时，可以继续返回旧内容的时长。过期后，后续请求会阻塞，直到最新内容准备就绪。`'max'` 提供最长的旧内容可用时间窗口。
:::

更多信息见 [`revalidateTag` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

## updateTag {#updatetag}

`updateTag` 立即让缓存数据过期，适用于“读己之写”（read-your-own-writes）场景：用户立即看到自己刚做的修改，而不是旧内容。与 `revalidateTag` 不同，它只能在 [Server Action](/zh-doc-nextjs/docs/app/guides/server-actions/) 中使用。

:::info[补充说明]
`updateTag` 还会刷新调用它的路由，并使客户端缓存条目失效。受影响范围以及与 `revalidateTag` 的比较详见[客户端缓存行为](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#client-cache-behavior)。
:::

```tsx filename="app/lib/actions.ts" highlight={1,12} switcher
import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const post = await db.post.create({
    data: {
      title: formData.get('title'),
      content: formData.get('content'),
    },
  })

  updateTag('posts')
  redirect(`/posts/${post.id}`)
}
```

```jsx filename="app/lib/actions.js" highlight={1,12} switcher
import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData) {
  const post = await db.post.create({
    data: {
      title: formData.get('title'),
      content: formData.get('content'),
    },
  })

  updateTag('posts')
  redirect(`/posts/${post.id}`)
}
```

| | `updateTag` | `revalidateTag(tag, 'max')` |
| --- | --- | --- |
| **使用位置** | 仅 Server Actions | Server Actions 与 Route Handlers |
| **行为** | 立即使缓存过期 | stale-while-revalidate |
| **使用场景** | 读己之写（用户看到自己的修改） | 后台刷新（可接受轻微延迟） |

更多信息见 [`updateTag` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)。

## revalidatePath {#revalidatepath}

`revalidatePath` 会使指定路由路径的所有缓存数据失效。当需要重新验证某个路由，但不知道它关联了哪些标签时，使用此函数。

```tsx filename="app/lib/actions.ts" highlight={1,5} switcher
import { revalidatePath } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidatePath('/profile')
}
```

```jsx filename="app/lib/actions.js" highlight={1,5} switcher
import { revalidatePath } from 'next/cache'

export async function updateUser(id) {
  // Mutate data
  revalidatePath('/profile')
}
```

:::info[补充说明]
尽可能优先使用基于标签的重新验证（`revalidateTag` / `updateTag`），而非基于路径。标签能更精确地定位服务端缓存数据，避免过度失效。[客户端缓存失效](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#client-cache-behavior)的影响范围更广。
:::

更多信息见 [`revalidatePath` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)。

## 应该缓存什么？ {#what-should-i-cache}

缓存不依赖[运行时数据](/zh-doc-nextjs/docs/app/getting-started/caching/#working-with-runtime-apis)，且可接受在一段时间内从缓存返回的数据。使用 `use cache` 配合 `cacheLife` 描述这种行为。

如果内容不需要基于时间的重新验证，例如来自 CMS 的数据，则使用 [`cacheTag`](#cachetag) 及较长的 [`cacheLife`](#cachelife)（如 `max`），使其保留在静态外壳中。配置内容源，使其在内容变化时触发 Webhook 或其他通知，调用 [`revalidateTag`](#revalidatetag)。这样可以减少对未发生变化的内容进行不必要的定时重新验证。

:::info[补充说明]
在 Serverless 环境中，内存缓存条目可能无法跨重新验证持久保存。详见[运行时缓存注意事项](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#runtime-caching-considerations)。
:::

## API 参考 {#api-reference}

进一步了解本文涉及的 API：

- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)
- [updateTag](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)
- [revalidatePath](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)
