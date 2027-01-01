---
title: "onDemandEntries"
slug: "docs/pages/api-reference/config/next-config-js/onDemandEntries"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/onDemandEntries"
sourceHash: "9e1c154654f6b2bf00a209216deb61485021e92d353c5eca41212627cac1df95"
---

Next.js 提供了一些选项，可让你控制开发环境下服务器如何清理已构建的页面，以及如何将它们保留在内存中。

要更改默认值，请打开 `next.config.js` 并添加 `onDemandEntries` 配置：

```js filename="next.config.js"
module.exports = {
  onDemandEntries: {
    // period (in ms) where the server will keep pages in the buffer
    maxInactiveAge: 25 * 1000,
    // number of pages that should be kept simultaneously without being disposed
    pagesBufferLength: 2,
  },
}
```
