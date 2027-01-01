---
title: "preferredRegion（已弃用）"
slug: "docs/app/api-reference/file-conventions/route-segment-config/preferredRegion"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/preferredRegion"
sourceHash: "944333b75a245db3fe3a40644cb67500ac91dd45b9f01c8940211506178f4b81"
---

> **已弃用**：`preferredRegion` 路由段配置已弃用。请从路由文件中移除 `preferredRegion` 导出项。详情参见[弃用消息](https://nextjs.org/docs/messages/preferred-region-deprecated)。

`preferredRegion` 选项允许你指定路由段的首选部署区域。此值会传递给部署平台。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const preferredRegion = // string || string[]
```

```js filename="layout.js | page.js | route.js" switcher
export const preferredRegion = // string || string[]
```

- **`string`**：将路由部署到特定区域。可用的区域代码取决于平台。例如 `'iad1'`。
- **`string[]`**：将路由部署到多个指定区域。路由将部署到列出的**所有**区域，而不是从列表中选一个。例如 `['iad1', 'sfo1']`。

> **提示**：
>
> - 如果没有指定 `preferredRegion`，它将继承最近的父布局的选项。根布局默认为 `'auto'`。路由处理程序只使用自身的导出项。
> - 子路由段的值覆盖父路由段的值，不进行合并。
> - Next.js 将区域值原样传递给部署平台。具体行为及可用区域代码取决于平台。有关支持的值，请参阅部署平台的文档。

## Vercel {#vercel}

如果在 Vercel 部署 Next.js，以前只有使用 `export const runtime = 'edge'` 才支持设置区域，而该选项现已[弃用](https://nextjs.org/docs/messages/edge-runtime-deprecated)。可以传入以下选项：

- **`'auto'`**（默认值）：使用默认区域。
- **`'global'`**：优先将路由部署到所有可用区域。
- **`'home'`**：优先将路由部署到主区域。

如果传入不受支持的值，将抛出错误。
