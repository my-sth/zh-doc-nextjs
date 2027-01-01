---
title: "poweredByHeader"
slug: "docs/app/api-reference/config/next-config-js/poweredByHeader"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/poweredByHeader"
sourceHash: "8c556a9e3fbef27e678eff1294a91f06815b40eca82cef9e2baf271dc2ef14c0"
---

默认情况下，Next.js 会添加 `x-powered-by` 响应头。若要关闭该行为，请打开 `next.config.js` 并禁用 `poweredByHeader` 配置：

```js filename="next.config.js"
module.exports = {
  poweredByHeader: false,
}
```
