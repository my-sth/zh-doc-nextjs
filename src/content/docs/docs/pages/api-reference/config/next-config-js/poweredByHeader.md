---
title: "poweredByHeader"
slug: "docs/pages/api-reference/config/next-config-js/poweredByHeader"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/poweredByHeader"
sourceHash: "4de3cfde741bffe1bd633dfc2748b72f549f790b5ad77f5ce1f5aa1f4277c262"
---

默认情况下，Next.js 会添加 `x-powered-by` 响应头。若要关闭该行为，请打开 `next.config.js` 并禁用 `poweredByHeader` 配置：

```js filename="next.config.js"
module.exports = {
  poweredByHeader: false,
}
```
