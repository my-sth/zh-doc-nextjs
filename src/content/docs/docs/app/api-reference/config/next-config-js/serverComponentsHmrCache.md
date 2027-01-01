---
title: "serverComponentsHmrCache"
slug: "docs/app/api-reference/config/next-config-js/serverComponentsHmrCache"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache"
sourceHash: "9bcae25f83fc345915936731f4e246f84cc868b6c04d3a8db3da71086b4f08a9"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

实验性 `serverComponentsHmrCache` 选项允许在本地开发期间，跨热模块替换（HMR）刷新缓存 Server Components 中的 `fetch` 响应。这可以加快响应速度，并降低按调用计费的 API 成本。

默认情况下，HMR 缓存适用于所有 `fetch` 请求，包括带有 `cache: 'no-store'` 选项的请求。这意味着不缓存的请求在 HMR 刷新之间也不会显示最新数据。不过，导航或完整页面重新加载时会清空缓存。

可以在 `next.config.js` 文件中将 `serverComponentsHmrCache` 设置为 `false`，禁用 HMR 缓存：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsHmrCache: false, // defaults to true
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsHmrCache: false, // defaults to true
  },
}

module.exports = nextConfig
```

> **提示：** 为获得更好的可观测性，建议使用 [`logging.fetches`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/) 选项，它会在开发期间将 fetch 缓存命中与未命中记录到控制台。
