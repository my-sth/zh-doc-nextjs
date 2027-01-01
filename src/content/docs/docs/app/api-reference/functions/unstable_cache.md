---
title: "unstable_cache"
slug: "docs/app/api-reference/functions/unstable_cache"
original: "https://nextjs.org/docs/app/api-reference/functions/unstable_cache"
sourceHash: "66c1733b24e31326672ab98ef131c67ff1a54126731422cfe73b2b2769baff97"
---

> **说明：**
> 对大多数使用场景，Next.js 16 中的 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 取代了此 API。我们建议选择启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 并迁移到 `use cache` 指令。
>
> 对必须跨部署持久保存的非 `fetch` 数据，当 `use cache` 条目[不被复用](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#when-entries-are-not-reused)（例如 webpack 构建中）时，请继续使用 `unstable_cache`。在这些情况下，`use cache` 和 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 的缓存条目不会延续到新部署，因为其[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)包含构建 ID 或 `deploymentId`。

`unstable_cache` 允许缓存数据库查询等昂贵操作的结果，并在多个请求中复用。

```jsx
import { getUser } from './data';
import { unstable_cache } from 'next/cache';

const getCachedUser = unstable_cache(
  async (id) => getUser(id),
  ['my-app-user']
);

export default async function Component({ userID }) {
  const user = await getCachedUser(userID);
  ...
}
```

> **注意：**
>
> - 不支持在缓存作用域内访问 `headers` 或 `cookies` 等请求数据。请在缓存函数外读取数据，并将所需值作为参数传入。
> - 此 API 使用 Next.js 内置缓存，使结果跨请求和部署持久保存。参见[缓存和重新验证](/zh-doc-nextjs/docs/app/getting-started/caching/)。

## 不支持的操作 {#unsupported-operations}

传给 `unstable_cache` 的函数不能依赖传入请求。在调用缓存函数之前，从 `cookies()` 或 `headers()` 读取值，然后将这些值作为参数传入，使其成为缓存键的一部分。

缓存函数同样不能：

- 调用需要传入请求的 `connection()`。
- 启用或禁用草稿模式。
- 在缓存执行期间调用 `revalidateTag()`、`updateTag()` 或 `revalidatePath()`。
- 调用使用 `use cache: private` 指令的函数。

在调用缓存函数之前执行依赖请求的工作。之后从 Server Action 或路由处理器执行变更操作与重新验证。

## 参数 {#parameters}

```jsx
const data = unstable_cache(fetchData, keyParts, options)()
```

- `fetchData`：获取要缓存数据的异步函数。必须是返回 `Promise` 的函数。
- `keyParts`：进一步标识缓存的附加键数组。默认情况下，`unstable_cache` 已使用参数及函数的字符串表示作为缓存键。在大多数场景中，此项可省略；仅当使用外部变量且未将其作为参数传入时需要使用。不过，如果未将函数中使用的闭包捕获值作为参数传入，则将它们加入缓存键非常重要。
- `options`：控制缓存行为的对象，可包含以下属性：
  - `tags`：可用于控制缓存失效的标签数组。Next.js 不会用它唯一标识函数。
  - `revalidate`：缓存应在多少秒后重新验证。省略或传入 `false` 可无限期缓存，直到调用匹配的 `revalidateTag()` 或 `revalidatePath()` 方法。

## 返回值 {#returns}

`unstable_cache` 返回一个函数，调用它会返回解析为缓存数据的 Promise。如果数据不在缓存中，会调用提供的函数，缓存并返回其结果。

## 示例 {#example}

```tsx filename="app/page.tsx" switcher
import { unstable_cache } from 'next/cache'

export default async function Page({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params
  const getCachedUser = unstable_cache(
    async () => {
      return { id: userId }
    },
    [userId], // add the user ID to the cache key
    {
      tags: ['users'],
      revalidate: 60,
    }
  )

  //...
}
```

```jsx filename="app/page.jsx" switcher
import { unstable_cache } from 'next/cache'

export default async function Page({ params }) {
  const { userId } = await params
  const getCachedUser = unstable_cache(
    async () => {
      return { id: userId }
    },
    [userId], // add the user ID to the cache key
    {
      tags: ['users'],
      revalidate: 60,
    }
  )

  //...
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.0.0` | 引入 `unstable_cache`。 |
