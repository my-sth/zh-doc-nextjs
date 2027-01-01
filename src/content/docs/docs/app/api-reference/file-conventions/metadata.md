---
title: "元数据文件 API 参考"
slug: "docs/app/api-reference/file-conventions/metadata"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata"
sourceHash: "6d42af0b08960193646007a21b39b6a1731edc9bbd2890902d1eeec3c1351672"
---

本节介绍**元数据文件约定**。在路由段中添加特殊的元数据文件，即可定义基于文件的元数据。

每种文件约定都可以使用静态文件（例如 `opengraph-image.jpg`），或使用代码生成文件的动态版本（例如 `opengraph-image.js`）。

定义文件后，Next.js 会自动提供该文件（生产环境中使用哈希以支持缓存），并用正确的元数据更新相关的 head 元素，例如资源的 URL、文件类型和图像尺寸。

> **提示**：
>
> - 页面显式设置的 `openGraph.images` 或 `twitter.images` 元数据会覆盖相应的基于文件的图像，包括同一路由段中的文件。参见[图像优先级](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#precedence-with-metadata-exports)。
> - 特殊路由处理程序（如 [`sitemap.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)、[`opengraph-image.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/) 和 [`icon.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)）以及其他[元数据文件](https://nextjs.org/docs/app/api-reference/file-conventions/metadata)默认都会缓存。
> - 如果与 [`proxy.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 一起使用，请[配置 matcher](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher)以排除元数据文件。

- [favicon、icon 和 apple-icon](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)：Favicon、Icon 和 Apple Icon 文件约定的 API 参考。
- [manifest.json](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/manifest/)：manifest.json 文件的 API 参考。
- [opengraph-image 和 twitter-image](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)：Open Graph 图像与 Twitter 图像文件约定的 API 参考。
- [robots.txt](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/)：robots.txt 文件的 API 参考。
- [sitemap.xml](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)：sitemap.xml 文件的 API 参考。
