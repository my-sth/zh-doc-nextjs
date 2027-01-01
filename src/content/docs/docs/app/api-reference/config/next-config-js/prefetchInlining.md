---
title: "prefetchInlining"
slug: "docs/app/api-reference/config/next-config-js/prefetchInlining"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/prefetchInlining"
sourceHash: "53d03df55948aa02e28b0961705af50f7fb0d9e363a70d008574bf0dfcfba2ab"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

App Router 预取路由时，可以将较小的路由片段响应合并到单个响应中，而非分别请求每一个。这可以减少预取请求量，代价是在不同路由中重复部分共享的片段数据。默认开启此行为，大多数应用应保持默认设置。

`experimental.prefetchInlining` 选项允许你覆盖这一行为，或者在调试导航问题、测量请求量时禁用内联。对大多数应用而言，无需更改默认行为。

> **提示：** 内联行为是 App Router 的永久功能。只有 `experimental.prefetchInlining` 配置处于实验阶段，因此其选项仍可能变化。

## 用法 {#usage}

要关闭预取内联，请将 `experimental.prefetchInlining` 设置为 `false`：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    prefetchInlining: false,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    prefetchInlining: false,
  },
}

module.exports = nextConfig
```

若要覆盖阈值而非禁用内联，请传入一个对象。省略的值保留默认值：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    prefetchInlining: {
      maxSize: 2048,
      maxBundleSize: 10240,
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    prefetchInlining: {
      maxSize: 2048,
      maxBundleSize: 10240,
    },
  },
}

module.exports = nextConfig
```

## 参考 {#reference}

| 值 | 说明 |
| --- | --- |
| `true` | 按默认阈值内联预取响应。此为默认值。 |
| `false` | 禁用预取内联。每个片段独立发起预取请求。 |
| `object` | 使用你设置的 `maxSize` 或 `maxBundleSize` 内联预取响应。 |

传入对象时，以下选项控制阈值。两者均以 gzip 压缩后的片段响应字节数计量：

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxSize` | `number` | `2048` | 单个片段响应仍符合内联条件的最大大小。 |
| `maxBundleSize` | `number` | `10240` | 沿某条路径合并进单个预取响应的最大总大小。 |

较低的阈值会保留更多按片段去重的机会；较高的阈值会内联更多数据，进一步减少请求数。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| 16.3.0 | 默认启用 `experimental.prefetchInlining`。 |
| 16.2.0 | 新增 `experimental.prefetchInlining`。 |

## 相关内容 {#related}

查看相关 API 参考和指南。

- [Link 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)：通过内置 `next/link` 组件实现快速客户端导航。
- [预取](/zh-doc-nextjs/docs/app/guides/prefetching/)：了解如何在 Next.js 中配置预取。
