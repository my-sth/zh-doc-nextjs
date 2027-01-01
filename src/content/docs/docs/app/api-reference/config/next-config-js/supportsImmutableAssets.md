---
title: "supportsImmutableAssets"
slug: "docs/app/api-reference/config/next-config-js/supportsImmutableAssets"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/supportsImmutableAssets"
sourceHash: "688097b0049ccf6ce1bb0da4eab42f4da549fbc96b1e0acbdad791d22748a447"
---

> **注意：** 此选项主要面向[适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/)作者。
> 应用开发者只有在排查特定于适配器的问题时才应设置它。
>
> **如果供应商或适配器不支持此功能，却启用了它，可能导致部署损坏。**

启用版本偏差保护时，静态资源请求会包含特定于部署的查询参数，例如：

```plain
GET https://foo.com/_next/static/chunks/0d_ks0ow7ur6m.js?dpl=<unique-deployment-id>
```

这样做的一个缺点是，每次新部署之后，浏览器都必须重新下载静态资源，即使这些资源并未变化。

对于保证不可变、且文件名采用内容寻址的静态资源，不可变静态资源（Immutable Static Assets）允许省略 `?dpl` 查询参数。这让浏览器可以无限期缓存这些资源，并允许在后续部署上传文件时跳过未变化的静态资源：

```plain
GET https://foo.com/_next/static/immutable/chunks/0d_ks0ow7ur6m.js
```

如果适配器启用了对不可变静态资源的支持，可以使用此配置选项退出该功能。如果适配器没有启用此功能，则此选项不起作用：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  supportsImmutableAssets: false,
}

module.exports = nextConfig
```

有关如何在适配器中支持此功能的更多信息，请参阅[支持不可变静态资源](/zh-doc-nextjs/docs/app/api-reference/adapters/immutable-static-assets/)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 新增不可变静态资源支持。 |
