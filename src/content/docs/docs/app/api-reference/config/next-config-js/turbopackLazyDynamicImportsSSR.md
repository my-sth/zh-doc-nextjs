---
title: "turbopackLazyDynamicImportsSSR"
slug: "docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR"
sourceHash: "72e61925c33154a4ce2078484cdd0fd1ea78581466f2ff8e9dbce3c36f8783bb"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackLazyDynamicImportsSSR` 选项在 `next dev` 期间将动态导入的编译推迟到服务端渲染首次触及它们时。

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackLazyDynamicImportsSSR: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackLazyDynamicImportsSSR: true,
  },
}

module.exports = nextConfig
```

## 工作原理 {#how-it-works}

Client Components 可以使用 [`lazy`](https://react.dev/reference/react/lazy) 动态加载组件。启用 `turbopackLazyDynamicImportsSSR` 时，Turbopack 会在一次服务端渲染首次触及导入的组件时编译它。未被渲染的目标保持未编译状态。

以下示例中，当服务端渲染期间 `showPreview` 为 `true` 时，Turbopack 会编译 `Preview`：

```tsx filename="app/preview.tsx" switcher
'use client'

import { lazy } from 'react'

const Preview = lazy(() => import('./preview-panel'))

export function MaybePreview({ showPreview }: { showPreview: boolean }) {
  return showPreview ? <Preview /> : null
}
```

```jsx filename="app/preview.js" switcher
'use client'

import { lazy } from 'react'

const Preview = lazy(() => import('./preview-panel'))

export function MaybePreview({ showPreview }) {
  return showPreview ? <Preview /> : null
}
```

该选项也适用于 Server Components、Route Handlers，以及 Pages Router 页面和 API Routes 中的 `import()` 调用。[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 和 [instrumentation](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/) 文件中的动态导入会在启动时进行编译。

> **提示：**
>
> - 该选项默认为 `false`，仅影响 `next dev` 期间与 Turbopack 配合使用的 Node.js 运行时，不改变生产构建。
> - 若要将客户端动态导入延迟到浏览器请求时，请使用 [`turbopackLazyDynamicImports`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports/)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.4.0` | 新增 `experimental.turbopackLazyDynamicImportsSSR` 配置选项。 |

- [turbopackLazyDynamicImports](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports/)：在开发期间，客户端动态导入首次被请求时才编译它们。
