---
title: "cacheTag"
slug: "docs/app/api-reference/functions/cacheTag"
original: "https://nextjs.org/docs/app/api-reference/functions/cacheTag"
sourceHash: "c60ff6593d7e0621737fde8f93d57f8813761e3deb6bc77a28247c6e2de0bba8"
---

`cacheTag` 函数允许你为已缓存的数据添加标签，以便按需使其失效。通过将标签与缓存条目关联，可以有选择地清除或重新验证特定缓存条目，而不影响其他缓存数据。

## 用法 {#usage}

要使用 `cacheTag`，请在 `next.config.js` 文件中启用 [`cacheComponents` 标志](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

`cacheTag` 函数接收一个或多个字符串值。

```tsx filename="app/data.ts" switcher
import { cacheTag } from 'next/cache'

export async function getData() {
  'use cache'
  cacheTag('my-data')
  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

```jsx filename="app/data.js" switcher
import { cacheTag } from 'next/cache'

export async function getData() {
  'use cache'
  cacheTag('my-data')
  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

随后可以在[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中按需清除缓存：

- 对于读到自身写入结果的场景，例如表单及其他用户触发的数据变更，在用户做出更改后，下一次读取应立即获取最新数据，此时使用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)。`updateTag` 只能在服务端函数内部使用。
- 当可以接受在后台重新验证期间提供过时的数据时，或需要从[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)及其他上下文重新验证时，请使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

例如，以下服务端函数新增一篇文章，然后清除所有标记为 `'my-data'` 的缓存条目，使下一次读取反映此次变更：

```tsx filename="app/action.ts" switcher
'use server'

import { updateTag } from 'next/cache'

export default async function submit() {
  await addPost()
  updateTag('my-data')
}
```

```jsx filename="app/action.js" switcher
'use server'

import { updateTag } from 'next/cache'

export default async function submit() {
  await addPost()
  updateTag('my-data')
}
```

对于存在多个服务器实例的部署，参见[分布式标签协调](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/#distributed-tag-coordination)。

## 提示 {#good-to-know}

- **标签的幂等性**：多次应用同一标签不会产生额外效果。
- **多个标签**：向 `cacheTag` 传入多个字符串值，可为同一缓存条目分配多个标签。

```tsx
cacheTag('tag-one', 'tag-two')
```

- **限制**：单次 `cacheTag()` 调用最多接受 128 个标签，每个标签最长 256 个字符。超过 256 个字符的标签会被跳过；同一次调用中的第 128 个之后的标签也会被丢弃。这两种情况均会记录控制台警告。

## 示例 {#examples}

### 为组件或函数添加标签 {#tagging-components-or-functions}

在已缓存的函数或组件中调用 `cacheTag`，为已缓存的数据添加标签：

```tsx filename="app/components/bookings.tsx" switcher
import { cacheTag } from 'next/cache'

interface BookingsProps {
  type: string
}

export async function Bookings({ type = 'haircut' }: BookingsProps) {
  'use cache'
  cacheTag('bookings-data')

  async function getBookingsData() {
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    return data
  }

  return //...
}
```

```jsx filename="app/components/bookings.js" switcher
import { cacheTag } from 'next/cache'

export async function Bookings({ type = 'haircut' }) {
  'use cache'
  cacheTag('bookings-data')

  async function getBookingsData() {
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    return data
  }

  return //...
}
```

### 根据外部数据创建标签 {#creating-tags-from-external-data}

可以利用异步函数返回的数据为缓存条目添加标签。

```tsx filename="app/components/bookings.tsx" switcher
import { cacheTag } from 'next/cache'

interface BookingsProps {
  type: string
}

export async function Bookings({ type = 'haircut' }: BookingsProps) {
  async function getBookingsData() {
    'use cache'
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    cacheTag('bookings-data', data.id)
    return data
  }
  return //...
}
```

```jsx filename="app/components/bookings.js" switcher
import { cacheTag } from 'next/cache'

export async function Bookings({ type = 'haircut' }) {
  async function getBookingsData() {
    'use cache'
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    cacheTag('bookings-data', data.id)
    return data
  }
  return //...
}
```

### 使带标签的缓存失效 {#invalidating-tagged-cache}

使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)，可以根据需要使指定标签的缓存失效：

```tsx filename="app/actions.ts" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function updateBookings() {
  await updateBookingData()
  revalidateTag('bookings-data', 'max')
}
```

```jsx filename="app/actions.js" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function updateBookings() {
  await updateBookingData()
  revalidateTag('bookings-data', 'max')
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `cacheTag` 成为稳定功能。`unstable_cacheTag` 已弃用。 |

参见 [Next.js 16 升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/#cachelife-and-cachetag)，将导入从 `unstable_cacheTag` 更新为 `cacheTag`。

## 相关内容 {#related}

查看相关 API 参考。

- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 "use cache" 指令缓存 Next.js 应用中的数据。
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：revalidateTag 函数的 API 参考。
- [updateTag](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)：updateTag 函数的 API 参考。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)：了解如何使用 cacheLife 函数设置已缓存函数或组件的缓存过期时间。
