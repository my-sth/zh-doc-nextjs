---
title: "cacheLife"
slug: "docs/app/api-reference/config/next-config-js/cacheLife"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheLife"
sourceHash: "3ac2eaa3ce7cba04674df663ab0b037461947fea8b1ffa805ea34e0ed4b69d78"
---

在组件或函数内部、且处于 [`use cache` 指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)的作用域内使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 函数时，`cacheLife` 选项允许定义**自定义缓存配置档（cache profiles）**。

## 用法 {#usage}

要定义配置档，请启用 [`cacheComponents` 标志](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，并在 `next.config.js` 文件的 `cacheLife` 对象中添加缓存配置档。例如，一个 `blog` 配置档：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheLife: {
    blog: {
      stale: 3600, // 1 hour
      revalidate: 900, // 15 minutes
      expire: 86400, // 1 day
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  cacheComponents: true,
  cacheLife: {
    blog: {
      stale: 3600, // 1 hour
      revalidate: 900, // 15 minutes
      expire: 86400, // 1 day
    },
  },
}
```

现在可以按如下方式在组件或函数中使用这个自定义 `blog` 配置：

```tsx filename="app/actions.ts" highlight={4,5} switcher
import { cacheLife } from 'next/cache'

export async function getCachedData() {
  'use cache'
  cacheLife('blog')
  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

```jsx filename="app/actions.js" highlight={4,5} switcher
import { cacheLife } from 'next/cache'

export async function getCachedData() {
  'use cache'
  cacheLife('blog')
  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

还可以通过定义具有相同名称的配置档来覆盖内置配置档（`default`、`seconds`、`minutes`、`hours`、`days`、`weeks` 或 `max`）。参见[覆盖默认缓存配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#overriding-the-default-cache-profiles)。

## 参考 {#reference}

配置对象的键值具有以下格式：

| **属性** | **值** | **说明** | **要求** |
| --- | --- | --- | --- |
| `stale` | `number` | 客户端应当在不检查服务端的情况下缓存值的时长。 | 可选 |
| `revalidate` | `number` | 缓存应在服务端刷新的频率；重新验证期间可以提供陈旧值。 | 可选 |
| `expire` | `number` | 在切换为动态之前，一个值可以保持陈旧的最大时长。 | 可选，必须大于 `revalidate` |

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `cacheLife` 进入稳定阶段，从 `experimental.cacheLife` 移至顶层 `cacheLife` 选项。 |

## 相关内容 {#related}

查看相关 API 参考。

- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 `use cache` 指令缓存 Next.js 应用中的数据。
- [cacheHandlers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)：为 Next.js 中的 use cache 指令配置自定义缓存处理器。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)：了解如何使用 cacheLife 函数为已缓存的函数或组件设置缓存过期时间。
