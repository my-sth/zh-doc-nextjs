---
title: "dynamicParams"
slug: "docs/app/api-reference/file-conventions/route-segment-config/dynamicParams"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams"
sourceHash: "2d2c5ba1e3bad344d98273f1cd84806b637d73faea8ff6c1ba6b117979450414"
---

`dynamicParams` 选项允许你控制访问未通过 [generateStaticParams](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 生成的动态路由段时的行为。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const dynamicParams = true // true | false
```

```js filename="layout.js | page.js | route.js" switcher
export const dynamicParams = true // true | false
```

- **`true`**（默认值）：未包含在 `generateStaticParams` 中的动态路由段会在请求时生成。
- **`false`**：未包含在 `generateStaticParams` 中的动态路由段将返回 404。

> **提示**：
>
> - 此选项替代了 `pages` 目录中的 `getStaticPaths` 的 `fallback: true | false | blocking` 选项。

## 使用 Cache Components 时 {#with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，`dynamicParams` 不可用。未由 `generateStaticParams` 返回的路径会在请求时处理。所请求的资源不存在时，请在页面中调用 [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)，以渲染未找到的 UI。有关流式传输对 HTTP 状态码的影响，请参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。
