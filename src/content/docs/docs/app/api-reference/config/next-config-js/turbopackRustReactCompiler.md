---
title: "turbopackRustReactCompiler"
slug: "docs/app/api-reference/config/next-config-js/turbopackRustReactCompiler"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackRustReactCompiler"
sourceHash: "6e7af5b5eae7a336fd169d4cd89d208b4a111b24a958c2916dd7751f59a59670"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackRustReactCompiler` 选项启用 [React Compiler](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactCompiler/) 的原生 Rust 版本，使它直接在 Turbopack 内部作为原生代码运行，而非像标准 Babel 版本那样通过 Node.js 运行。这通常会带来明显的性能提升。

该选项作为实验功能发布，目的是在成为默认选项之前收集反馈。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable the React Compiler
  reactCompiler: true,
  experimental: {
    // Use the Rust port instead of the Babel transform
    turbopackRustReactCompiler: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable the React Compiler
  reactCompiler: true,
  experimental: {
    // Use the Rust port instead of the Babel transform
    turbopackRustReactCompiler: true,
  },
}

module.exports = nextConfig
```

## 提示 {#good-to-know}

> - 该选项要求启用 [`reactCompiler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactCompiler/)。它选择要运行的实现，而不是自行启用编译器。
> - 该选项仅在 Turbopack 中受支持。与 webpack 一起使用时会抛出错误。
> - 启用后，无需安装 `babel-plugin-react-compiler`。Rust 编译器在 Turbopack 内原生运行。

有关如何使用编译器的详细信息，请参阅 [`reactCompiler` 选项文档](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactCompiler/)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 引入原生 Rust React Compiler 的实验性 `turbopackRustReactCompiler` 选项。 |
