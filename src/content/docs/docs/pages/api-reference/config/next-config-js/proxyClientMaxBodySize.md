---
title: "experimental.proxyClientMaxBodySize"
slug: "docs/pages/api-reference/config/next-config-js/proxyClientMaxBodySize"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/proxyClientMaxBodySize"
sourceHash: "bd0b8c871d416386435c385a94bb5c875e07d1131193a769a4d799a3d52ddbf3"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

使用 proxy 时，Next.js 会自动克隆请求体并将其缓存到内存中，以便多次读取，包括在 proxy 和底层路由处理程序中读取。为防止内存占用过高，此配置选项为缓存的请求体设置大小限制。

默认请求体的最大大小为 **10MB**。如果请求体超过此限制，只会缓存到限制大小为止，并记录警告，指出哪个路由超出了限制。

## 选项 {#options}

### 字符串格式（推荐） {#string-format-recommended}

使用便于阅读的字符串格式指定大小：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    proxyClientMaxBodySize: '1mb',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    proxyClientMaxBodySize: '1mb',
  },
}

module.exports = nextConfig
```

支持的单位：`b`、`kb`、`mb`、`gb`

### 数字格式 {#number-format}

也可以使用数字指定以字节为单位的大小：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    proxyClientMaxBodySize: 1048576, // 1MB in bytes
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    proxyClientMaxBodySize: 1048576, // 1MB in bytes
  },
}

module.exports = nextConfig
```

## 行为 {#behavior}

当请求体超过配置的限制时：

1. Next.js 只会缓存前 N 个字节（不超过限制）。
2. 在控制台记录警告，指出超出限制的路由。
3. 请求将继续正常处理，但只能获得部分请求体。
4. 请求**不会**失败，也不会向客户端返回错误。

如果应用需要处理完整请求体，应采取以下两种方式之一：

- 增加 `proxyClientMaxBodySize` 限制。
- 在应用逻辑中妥善处理部分请求体。

## 示例 {#example}

```ts filename="proxy.ts"
import { NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  // Next.js automatically buffers the body with the configured size limit
  // You can read the body in proxy...
  const body = await request.text()

  // If the body exceeded the limit, only partial data will be available
  console.log('Body size:', body.length)

  return NextResponse.next()
}
```

```ts filename="app/api/upload/route.ts"
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  // ...and the body is still available in your route handler
  const body = await request.text()

  console.log('Body in route handler:', body.length)

  return NextResponse.json({ received: body.length })
}
```

## 提示 {#good-to-know}

- 此设置仅在应用使用 proxy 时生效。
- 默认 10MB 限制旨在平衡内存开销与典型使用场景。
- 限制针对每个请求，而非全局所有并发请求。
- 对于处理大型文件上传的应用，请考虑相应增大限制。
