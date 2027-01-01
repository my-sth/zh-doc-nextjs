---
title: "enablePrerenderSourceMaps"
slug: "docs/app/api-reference/config/next-config-js/enablePrerenderSourceMaps"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/enablePrerenderSourceMaps"
sourceHash: "c25d864db3540af523205d6e483141aeaac9e476dfc0b7afb39523b5bc1e5758"
---

`enablePrerenderSourceMaps` 选项让 Node.js 在 `next build` 的预渲染阶段使用已有的 source map。存在 source map 时，错误堆栈跟踪会指向原始源代码。默认值为 `true`。

该选项本身不会生成 source map。Webpack 默认不会生成服务端 source map。排查预渲染错误时，要生成这些映射，请使用 [`next build --debug-prerender`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#debugging-prerender-errors)。

要禁用该功能，请将 `enablePrerenderSourceMaps` 设置为 `false`：

```ts filename="next.config.ts" switcher highlight={4}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  enablePrerenderSourceMaps: false,
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={3}
/** @type {import('next').NextConfig} */
const nextConfig = {
  enablePrerenderSourceMaps: false,
}

module.exports = nextConfig
```

## 参考 {#reference}

| 选项 | 类型 | 默认值 |
| --- | --- | --- |
| `enablePrerenderSourceMaps` | `boolean` | `true` |

禁用预渲染阶段的 source map 可以减少[构建内存占用](/zh-doc-nextjs/docs/app/guides/memory-usage/#disable-source-maps)，但会使预渲染错误更难调试。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 默认值改为 `true`，不论是否启用 `cacheComponents`。 |
| `v16.0.0` | `enablePrerenderSourceMaps` 从 `experimental.enablePrerenderSourceMaps` 移至顶层 `enablePrerenderSourceMaps` 选项。 |

- [内存使用](/zh-doc-nextjs/docs/app/guides/memory-usage/)：优化应用在开发和生产中的内存占用。
- [productionBrowserSourceMaps](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps/)：在生产构建期间启用浏览器 source map 的生成。
