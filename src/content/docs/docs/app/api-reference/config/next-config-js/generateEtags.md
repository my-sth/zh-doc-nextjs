---
title: "generateEtags"
slug: "docs/app/api-reference/config/next-config-js/generateEtags"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/generateEtags"
sourceHash: "8b3c18bf2a54944ba94499f4c30f64818b5aaa7c410fef55f6dc6abef7553d7a"
---

Next.js 默认会为每个页面生成 [ETag](https://en.wikipedia.org/wiki/HTTP_ETag)。根据缓存策略，你可能希望禁用 HTML 页面的 ETag 生成。

打开 `next.config.js` 并禁用 `generateEtags` 选项：

```js filename="next.config.js"
module.exports = {
  generateEtags: false,
}
```
