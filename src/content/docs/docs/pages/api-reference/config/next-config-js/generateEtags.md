---
title: "generateEtags"
slug: "docs/pages/api-reference/config/next-config-js/generateEtags"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/generateEtags"
sourceHash: "2f0e57d8e7dfa85abedbc453f9cada6cf1b23db92b65be83bb7c6d27015e1472"
---

Next.js 默认会为每个页面生成 [ETag](https://en.wikipedia.org/wiki/HTTP_ETag)。根据缓存策略，你可能希望禁用 HTML 页面的 ETag 生成。

打开 `next.config.js` 并禁用 `generateEtags` 选项：

```js filename="next.config.js"
module.exports = {
  generateEtags: false,
}
```
