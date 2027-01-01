---
title: "typedRoutes"
slug: "docs/app/api-reference/config/next-config-js/typedRoutes"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/typedRoutes"
sourceHash: "79729b1497363fbc8414fd8820ac76c7c9c7410f6ade87c5a0b670cbba1936df"
---

> **注意：** 此选项已被标记为稳定功能，因此应使用 `typedRoutes` 而非 `experimental.typedRoutes`。

支持[静态类型化链接](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#statically-typed-links)。此功能要求在项目中使用 TypeScript。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
}

module.exports = nextConfig
```
