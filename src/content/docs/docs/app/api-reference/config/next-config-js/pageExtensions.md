---
title: "pageExtensions"
slug: "docs/app/api-reference/config/next-config-js/pageExtensions"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/pageExtensions"
sourceHash: "15e330dd9e4fe22d9013b99dc78ecdf5e92965998fbf19d31d5c71594c4922c8"
---

默认情况下，Next.js 接受以下扩展名的文件：`.tsx`、`.ts`、`.jsx`、`.js`。可以修改此配置，以允许 Markdown（`.md`、`.mdx`）等其他扩展名。

```js filename="next.config.js"
const withMDX = require('@next/mdx')()

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
}

module.exports = withMDX(nextConfig)
```
