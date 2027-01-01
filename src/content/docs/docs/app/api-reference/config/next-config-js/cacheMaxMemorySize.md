---
title: "cacheMaxMemorySize"
slug: "docs/app/api-reference/config/next-config-js/cacheMaxMemorySize"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheMaxMemorySize"
sourceHash: "0d03d347d1e9ffb0430581a57b74ed939fbb4ac73502cefa90aa289432dc312b"
---

`cacheMaxMemorySize` 设置每个 Next.js 服务端实例保留的内存缓存大小，单位为字节，默认值为 50 MB。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheMaxMemorySize: 50 * 1024 * 1024, // 50 MB, the default
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheMaxMemorySize: 50 * 1024 * 1024, // 50 MB, the default
}

module.exports = nextConfig
```

此选项为两个独立的缓存设置大小：

- 存储预渲染页面、路由处理函数响应和优化后图像的服务端缓存。采用[自定义 `cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/) 时，请将其设置为 `0`，使读取请求访问你的存储，而非每个实例各自的副本。
- [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 背后的内置处理器。如果通过 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/) 注册自己的处理器，该处理器会管理自身的内存，此选项不再适用。

设置 `cacheMaxMemorySize: 0` 会禁用这两种内存缓存。这也是模拟 `use cache` 在无服务器环境中行为的一种方式，因为在这种环境中，条目很少能在不同请求之间保留下来。

> **值得了解：** 无论此选项如何设置，`next dev` 都会保留自己的内存缓存，使重新加载保持快速。生产环境严格遵循所配置的值。
