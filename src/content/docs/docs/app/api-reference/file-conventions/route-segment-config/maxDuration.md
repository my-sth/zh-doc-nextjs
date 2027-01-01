---
title: "maxDuration"
slug: "docs/app/api-reference/file-conventions/route-segment-config/maxDuration"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/maxDuration"
sourceHash: "44d43c43b5704ea6987036be8e72a7a8f4d52314a3c1022b7a17d1477f72fdb1"
---

`maxDuration` 选项允许你设置路由段中服务端逻辑的最长执行时间（单位为秒）。部署平台可以使用 Next.js 构建输出中的 `maxDuration` 来添加特定的执行限制。

```tsx filename="layout.tsx | page.tsx | route.ts" switcher
export const maxDuration = 5
```

```js filename="layout.js | page.js | route.js" switcher
export const maxDuration = 5
```

## Server Actions {#server-actions}

如果使用 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)，可以在页面级别设置 `maxDuration`，更改该页面上所有 Server Action 的默认超时时间。

## 长时间运行的工作 {#long-running-work}

`maxDuration` 限制单个请求。若需要运行耗时超过部署平台允许范围的工作，或需要在请求失败时也必须完成的工作，请使用后台任务，而不是提高 `maxDuration`。参见[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.4.10` | 引入 `maxDuration`。 |
