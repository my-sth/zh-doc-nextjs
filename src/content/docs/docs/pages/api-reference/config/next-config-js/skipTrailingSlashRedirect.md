---
title: "skipTrailingSlashRedirect"
slug: "docs/pages/api-reference/config/next-config-js/skipTrailingSlashRedirect"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/skipTrailingSlashRedirect"
sourceHash: "5f330f45c68fcc8c899e7b78acdfd4cf143a7f7f369a10bf496f5a19e37fc0ac"
---

启用 `skipTrailingSlashRedirect` 会关闭自动添加或移除尾部斜杠的重定向。仍然需要的重定向可以自行在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中处理。

**大多数项目不需要此选项。** 它是[高级 Proxy 标志](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#advanced-proxy-flags)之一，用于特定路由场景和调试。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  skipTrailingSlashRedirect: true,
}

module.exports = nextConfig
```

## 参考 {#reference}

默认情况下，Next.js 会对每个请求进行重定向，使尾部斜杠与 [`trailingSlash`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/trailingSlash/) 设置一致。

| `trailingSlash` | 请求 | 默认响应 |
| --- | --- | --- |
| `false` | `/about` | `200` |
| `false` | `/about/` | `308` 重定向到 `/about` |
| `true` | `/about` | `308` 重定向到 `/about/` |
| `true` | `/about/` | `200` |

启用 `skipTrailingSlashRedirect` 会同时影响服务端响应和客户端导航：

- `/about` 和 `/about/` 均返回 `200`，两者都不会重定向到另一个。
- Next.js 停止在客户端导航期间改变尾部斜杠。[`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 和 router 的 URL 保留原样编写的路径。

`next.config.js` 中自定义的 `redirects` 和 `rewrites` 仍然生效。

### 包含点号的路径 {#paths-that-contain-a-dot}

如果最后一个路径片段含有点号，Next.js 会将该路径视为文件，并移除尾部斜杠，而不考虑 `trailingSlash` 设置。较早片段中的点号没有影响，但 `.well-known/` 下的路径除外；当 `trailingSlash` 为 `true` 时，这些路径不受默认重定向规则影响。

| 请求 | `trailingSlash: true` | `trailingSlash: false` | `skipTrailingSlashRedirect: true` |
| --- | --- | --- | --- |
| `/about` | `308` 重定向到 `/about/` | `200` | `200` |
| `/about/` | `200` | `308` 重定向到 `/about` | `200` |
| `/gcc.git/` | `308` 重定向到 `/gcc.git` | `308` 重定向到 `/gcc.git` | `200` |
| `/version/1.2.3/` | `308` 重定向到 `/version/1.2.3` | `308` 重定向到 `/version/1.2.3` | `200` |
| `/version/1.2.3/my-page/` | `200` | `308` 重定向到 `/version/1.2.3/my-page` | `200` |
| `/.well-known/x/` | `200` | `308` 重定向到 `/.well-known/x` | `200` |

启用 `skipTrailingSlashRedirect` 后，不会生成这些重定向，每个路径均按所请求的形式提供服务。

## 提示 {#good-to-know}

- 继续像以前一样设置 [`trailingSlash`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/trailingSlash/)。它仍控制 Next.js 生成的 URL 及 [`output: 'export'`](/zh-doc-nextjs/docs/app/guides/static-exports/) 的输出文件名。
- 对于 `output: 'export'`，这会保留 `href`，而不将 `/me` 解析成 `/me/`。参阅[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)。
- 同一个页面在 `/about` 和 `/about/` 都提供服务，会给搜索引擎提供两个 URL。请在元数据中设置[规范 URL（canonical URL）](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#alternates)，或在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中重定向。

## 示例 {#examples}

### 在 Proxy 中处理尾部斜杠 {#handling-trailing-slashes-in-proxy}

启用 `skipTrailingSlashRedirect` 后，Next.js 不再添加尾部斜杠，但 Proxy 仍可以有选择地添加。此示例在保留一组旧路径前缀不变的同时，为自己的路由添加尾部斜杠，从而让渐进式迁移更加容易。

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const legacyPrefixes = ['/docs', '/blog']

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (legacyPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next()
  }

  // Apply trailing slash handling, skipping files and `.well-known` paths
  if (
    !pathname.endsWith('/') &&
    !pathname.match(/((?!\.well-known(?:\/.*)?)(?:[^/]+\/)*[^/]+\.\w+)/)
  ) {
    return NextResponse.redirect(new URL(`${pathname}/`, request.nextUrl))
  }
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

const legacyPrefixes = ['/docs', '/blog']

export default function proxy(request) {
  const { pathname } = request.nextUrl

  if (legacyPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next()
  }

  // Apply trailing slash handling, skipping files and `.well-known` paths
  if (
    !pathname.endsWith('/') &&
    !pathname.match(/((?!\.well-known(?:\/.*)?)(?:[^/]+\/)*[^/]+\.\w+)/)
  ) {
    return NextResponse.redirect(new URL(`${pathname}/`, request.nextUrl))
  }
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v13.1.0` | 新增 `skipTrailingSlashRedirect`。 |
