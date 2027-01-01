---
title: "skipProxyUrlNormalize"
slug: "docs/app/api-reference/config/next-config-js/skipProxyUrlNormalize"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/skipProxyUrlNormalize"
sourceHash: "cabc11a28192220cf7375f0cfc1707fff31a1fcff1362986e202d414c096ddda"
---

启用 `skipProxyUrlNormalize` 后，[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 可以看到原始请求，而非 Next.js 规范化后的版本。这包括客户端导航期间使用的内部 URL、查询参数和请求头。

**大多数项目不需要此选项。** 它是[高级 Proxy 标志](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#advanced-proxy-flags)之一，用于特定路由场景和调试。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  skipProxyUrlNormalize: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  skipProxyUrlNormalize: true,
}

module.exports = nextConfig
```

## 参考 {#reference}

在客户端导航期间，Next.js 使用内部请求，而不是将目标 URL 作为完整文档加载。默认情况下，Next.js 会在请求到达 Proxy 之前将其规范化，因此客户端导航和完整页面加载时，Proxy 看到的目标 URL 相同。

Next.js 也会规范化 Proxy 的返回结果，因此重写或重定向的 URL 会被相应改写。

启用 `skipProxyUrlNormalize: true` 后，这两种规范化均不会执行。Proxy 接收到按原样发送的请求，它所重写或重定向的目标也会按原样发送：

| 默认行为 | 启用 `skipProxyUrlNormalize: true` 时的行为 |
| --- | --- |
| `request.nextUrl` 将内部数据 URL 还原为路由路径，并提取区域语言 | 保留发送请求时的 pathname |
| `request.url` 为规范化后的 URL | 为原始请求 URL |
| 移除内部 `_rsc` 查询参数 | 保留 |
| 从 `request.headers` 中移除 Next.js 内部导航请求头（`rsc`、`next-router-state-tree`、`next-router-prefetch`、`next-router-segment-prefetch`、`next-hmr-refresh`） | 保留 |
| `NextResponse.rewrite()` 的目标使用构建 ID 重新序列化 | 按原样发送 |
| `NextResponse.redirect()` 的 `Location` 改写成相对 URL | 按原样发送，保留尾部斜杠 |
| 启用 [`trailingSlash: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/trailingSlash/) 时，在 Proxy 运行前追加尾部斜杠 | pathname 原样传递 |

### 已弃用的别名 {#deprecated-alias}

此选项的旧名称是 `skipMiddlewareUrlNormalize`，来自 Proxy 以前称为 Middleware 时的命名。它仍然有效，但会记录弃用警告。同时设置这两个选项会抛出错误：

```bash filename="Terminal"
Config options `skipProxyUrlNormalize` and `skipMiddlewareUrlNormalize` cannot be set at the same time. Please use `skipProxyUrlNormalize` instead.
```

[版本 16 的 codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#160) 会为你完成重命名。

## 提示 {#good-to-know}

- 避免使用内部导航请求头，为客户端导航和完整页面加载返回不同内容。
- 不需要通过此选项限制 Proxy 运行的路由。无论是否启用该选项，[`matcher`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher) 配置仍然匹配目标 URL。
- 仅改变 Proxy 看到的请求和响应。`next.config.js` 的文件系统路由、`redirects` 和 `rewrites` 行为不变。

## 示例 {#examples}

### 读取客户端发送的原始 URL {#reading-the-url-as-the-client-sent-it}

在客户端导航期间，Next.js 会向请求添加 `_rsc` 查询参数及其内部导航请求头。启用此选项后，Proxy 可以读取这两者。

```ts filename="proxy.ts" switcher
import type { NextRequest } from 'next/server'

export default function proxy(request: NextRequest) {
  console.log(request.nextUrl.searchParams.get('_rsc'))
  // Enabled: the value Next.js added to the request
  // Disabled: null

  console.log(request.headers.get('rsc'))
  // Enabled: '1' during client-side navigation
  // Disabled: null
}
```

```js filename="proxy.js" switcher
export default function proxy(request) {
  console.log(request.nextUrl.searchParams.get('_rsc'))
  // Enabled: the value Next.js added to the request
  // Disabled: null

  console.log(request.headers.get('rsc'))
  // Enabled: '1' during client-side navigation
  // Disabled: null
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.0.0` | 从 `skipMiddlewareUrlNormalize` 更名为 `skipProxyUrlNormalize`。 |
| `v13.1.0` | 新增 `skipMiddlewareUrlNormalize`。 |
