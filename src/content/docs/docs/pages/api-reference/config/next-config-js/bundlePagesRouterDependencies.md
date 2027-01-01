---
title: "bundlePagesRouterDependencies"
slug: "docs/pages/api-reference/config/next-config-js/bundlePagesRouterDependencies"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/bundlePagesRouterDependencies"
sourceHash: "2d99a62aad421e6bf78306a2b4aa7d57c9cafeeab942ce6eb4bab63ecbf480b5"
---

为 Pages Router 应用启用自动服务端依赖打包，使其与 App Router 的自动依赖打包行为一致。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  bundlePagesRouterDependencies: true,
}

module.exports = nextConfig
```

使用 [`serverExternalPackages`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/serverExternalPackages/) 选项，可以显式排除某些包，不对它们进行打包。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0` | 从实验性功能转为稳定功能，由 `bundlePagesExternals` 更名为 `bundlePagesRouterDependencies`。 |
