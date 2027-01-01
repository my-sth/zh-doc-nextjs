---
title: "mdxRs"
slug: "docs/app/api-reference/config/next-config-js/mdxRs"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/mdxRs"
sourceHash: "10df4d1bf13a879a4a9c0e196eccc592d258d14baf1a51b330b0b73f4e362d2b"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

供 `@next/mdx` 实验性使用。利用新的 Rust 编译器编译 MDX 文件。

```js filename="next.config.js"
const withMDX = require('@next/mdx')()

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  experimental: {
    mdxRs: true,
  },
}

module.exports = withMDX(nextConfig)
```
