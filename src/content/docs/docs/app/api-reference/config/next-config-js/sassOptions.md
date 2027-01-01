---
title: "sassOptions"
slug: "docs/app/api-reference/config/next-config-js/sassOptions"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/sassOptions"
sourceHash: "f85317efcf08051e12f9cfc096fd6e6d2baa2982c2463666c40638c54498aaf7"
---

`sassOptions` 允许配置 Sass 编译器。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const sassOptions = {
  additionalData: `
    $var: red;
  `,
}

const nextConfig: NextConfig = {
  sassOptions: {
    ...sassOptions,
    implementation: 'sass-embedded',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */

const sassOptions = {
  additionalData: `
    $var: red;
  `,
}

const nextConfig = {
  sassOptions: {
    ...sassOptions,
    implementation: 'sass-embedded',
  },
}

module.exports = nextConfig
```

> **提示：**
>
> - 除 `implementation` 外，`sassOptions` 的其他选项并未提供类型定义，因为 Next.js 不维护其他可能的属性。
> - 用于定义自定义 Sass 函数的 `functions` 属性仅在 webpack 中受支持。使用 Turbopack 时，自定义 Sass 函数不可用，因为基于 Rust 的 Turbopack 架构无法直接执行通过此选项传递的 JavaScript 函数。
