---
title: "crossOrigin"
slug: "docs/app/api-reference/config/next-config-js/crossOrigin"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/crossOrigin"
sourceHash: "606000d080435d174962a4bfcee5a38a3e023b43a77ba2f59f481500f29339f7"
---

使用 `crossOrigin` 选项，可以为 [`next/script`](/zh-doc-nextjs/docs/app/guides/scripts/) 组件生成的所有 `<script>` 标签添加 [`crossOrigin` 属性](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，并定义如何处理跨源请求。

```js filename="next.config.js"
module.exports = {
  crossOrigin: 'anonymous',
}
```

## 选项 {#options}

- `'anonymous'`：添加 [`crossOrigin="anonymous"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin#anonymous) 属性。
- `'use-credentials'`：添加 [`crossOrigin="use-credentials"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin#use-credentials) 属性。
