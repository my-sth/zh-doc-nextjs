---
title: "assetPrefix"
slug: "docs/app/api-reference/config/next-config-js/assetPrefix"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/assetPrefix"
sourceHash: "c1783049c7f0ad57d87ad2efdf94d8c4a1050fef75bf989739ded02c4a3ffb25"
---

> **注意：** [部署到 Vercel](/zh-doc-nextjs/docs/app/getting-started/deploying/) 会自动为 Next.js 项目配置全球 CDN。无需手动设置资源前缀。

> **值得了解：** Next.js 9.5+ 添加了对自定义[基础路径（Base Path）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)的支持，更适合将应用托管在 `/docs` 等子路径下。不建议在此场景中使用自定义资源前缀。

## 设置 CDN {#set-up-a-cdn}

要设置 [CDN](https://en.wikipedia.org/wiki/Content_delivery_network)，可以设置资源前缀，并将 CDN 源站配置指向 Next.js 托管所在的域名。

打开 `next.config.mjs`，根据[阶段（phase）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/#async-configuration)添加 `assetPrefix` 配置：

```js filename="next.config.mjs"
// @ts-check
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

export default (phase) => {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER
  /**
   * @type {import('next').NextConfig}
   */
  const nextConfig = {
    assetPrefix: isDev ? undefined : 'https://cdn.mydomain.com',
  }
  return nextConfig
}
```

Next.js 会自动将资源前缀应用于从 `/_next/` 路径（`.next/static/` 文件夹）加载的 JavaScript 和 CSS 文件。例如，使用上述配置时，以下对 JS chunk 的请求：

```
/_next/static/chunks/4b9b41aaa062cbbfeff4add70f256968c51ece5d.4d708494b3aed70c04f0.js
```

会变为：

```
https://cdn.mydomain.com/_next/static/chunks/4b9b41aaa062cbbfeff4add70f256968c51ece5d.4d708494b3aed70c04f0.js
```

将文件上传至给定 CDN 的具体配置取决于所选 CDN。唯一需要托管在 CDN 上的文件夹是 `.next/static/` 中的内容，应按照上面 URL 请求所示上传为 `_next/static/`。**不要上传 `.next/` 文件夹的其余部分**，因为不应将服务端代码和其他配置公开暴露。

虽然 `assetPrefix` 覆盖对 `_next/static` 的请求，但不影响以下路径：

- [public](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) 文件夹中的文件；如果希望通过 CDN 提供这些资源，需要自行添加前缀。
