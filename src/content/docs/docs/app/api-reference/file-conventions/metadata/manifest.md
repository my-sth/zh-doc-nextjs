---
title: "manifest.json"
slug: "docs/app/api-reference/file-conventions/metadata/manifest"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest"
sourceHash: "a4842e4d553204ebda72bd025fc279cc2d5882795d6e73168ccb91a0e13a6e95"
---

在 `app` 目录的**根目录**中添加或生成符合 [Web Manifest 规范](https://developer.mozilla.org/docs/Web/Manifest)的 `manifest.(json|webmanifest)` 文件，为浏览器提供 Web 应用的信息。

## 静态 Manifest 文件 {#static-manifest-file}

```json filename="app/manifest.json | app/manifest.webmanifest"
{
  "name": "My Next.js Application",
  "short_name": "Next.js App",
  "description": "An application built with Next.js",
  "start_url": "/"
  // ...
}
```

## 生成 Manifest 文件 {#generate-a-manifest-file}

添加一个返回 [`Manifest` 对象](#manifest-object)的 `manifest.js` 或 `manifest.ts` 文件。

> **提示**：`manifest.js` 是特殊的路由处理程序，默认会缓存，除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或[动态配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)选项。

```ts filename="app/manifest.ts" switcher
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Next.js App',
    short_name: 'Next.js App',
    description: 'Next.js App',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff',
    theme_color: '#fff',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
```

```js filename="app/manifest.js" switcher
export default function manifest() {
  return {
    name: 'Next.js App',
    short_name: 'Next.js App',
    description: 'Next.js App',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff',
    theme_color: '#fff',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
```

### Manifest 对象 {#manifest-object}

Manifest 对象包含大量选项，可能会随新的 Web 标准而更新。有关当前所有选项的信息，如果使用 [TypeScript](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#ide-plugin)，请在代码编辑器中参考 `MetadataRoute.Manifest` 类型，或查阅 [MDN](https://developer.mozilla.org/docs/Web/Manifest) 文档。
