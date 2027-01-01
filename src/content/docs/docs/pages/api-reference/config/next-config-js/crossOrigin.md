---
title: "crossOrigin"
slug: "docs/pages/api-reference/config/next-config-js/crossOrigin"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/crossOrigin"
sourceHash: "2b7bb7793dbba74f65345175906f3f98b7fc010d4009f7ae8d89786cf455193b"
---

使用 `crossOrigin` 选项，可以为 [`next/script`](/zh-doc-nextjs/docs/pages/guides/scripts/) 和 [`next/head`](/zh-doc-nextjs/docs/pages/api-reference/components/head/) 组件生成的所有 `<script>` 标签添加 [`crossOrigin` 属性](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，并定义如何处理跨源请求。

```js filename="next.config.js"
module.exports = {
  crossOrigin: 'anonymous',
}
```

## 选项 {#options}

- `'anonymous'`：添加 [`crossOrigin="anonymous"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin#anonymous) 属性。
- `'use-credentials'`：添加 [`crossOrigin="use-credentials"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin#use-credentials) 属性。
