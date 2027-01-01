---
title: "productionBrowserSourceMaps"
slug: "docs/pages/api-reference/config/next-config-js/productionBrowserSourceMaps"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/productionBrowserSourceMaps"
sourceHash: "e7d31dad5551d66b137033c425e5bb44e06edae4bda847f651a7d956b213744d"
---

开发期间默认启用 Source Map（源代码映射）。生产构建期间默认禁用，以免将源代码泄露给客户端，除非你通过配置标志显式启用。

Next.js 提供了一个配置标志，可在生产构建期间启用浏览器 Source Map 的生成：

```js filename="next.config.js"
module.exports = {
  productionBrowserSourceMaps: true,
}
```

启用 `productionBrowserSourceMaps` 选项时，Source Map 会输出到 JavaScript 文件所在的目录。Next.js 会在这些文件被请求时自动提供它们。

- 添加 Source Map 可能延长 `next build` 的耗时。
- 增加 `next build` 期间的内存占用。
