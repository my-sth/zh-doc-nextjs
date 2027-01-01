---
title: "runtime"
slug: "docs/app/api-reference/file-conventions/route-segment-config/runtime"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime"
sourceHash: "9112003193848f622f3b1d490e0a0b018f676ae317c2c716d98073b2d829b268"
---

`runtime` 选项允许你选择用于渲染路由的 JavaScript 运行时。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const runtime = 'nodejs'
// 'nodejs'
```

```js filename="layout.js | page.js | route.js" switcher
export const runtime = 'nodejs'
// 'nodejs'
```

- **`'nodejs'`**（默认值）
- **`'edge'`**（已弃用）

> **提示**：
>
> - Edge Runtime 已弃用。请从路由文件中移除 `runtime` 导出项。参见 [Edge Runtime 已弃用](https://nextjs.org/docs/messages/edge-runtime-deprecated)。
> - 启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，请移除 `runtime` 导出项，包括 `runtime = 'nodejs'`。Cache Components 使用默认的 Node.js 运行时，不支持 `runtime` 路由段配置。参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#runtime--edge)。
> - 此选项不能用于 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。
