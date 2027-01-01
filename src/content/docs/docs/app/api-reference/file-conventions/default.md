---
title: "default.js"
slug: "docs/app/api-reference/file-conventions/default"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/default"
sourceHash: "74aa92d7bdef88a035de8dd73028918effdd476f673924532d846d02f5ceddbd"
---

完整页面加载后，如果 Next.js 无法恢复某个[插槽（slot）](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#slots)的激活状态，则使用 `default.js` 文件在[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)中渲染后备界面。

进行[软导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)时，Next.js 会记录每个插槽当前激活的*状态*（子页面）。然而，对于硬导航（完整页面加载），Next.js 无法恢复激活状态。在这种情况下，可以为不匹配当前 URL 的子页面渲染 `default.js` 文件。

考虑如下文件夹结构。`@team` 插槽具有 `settings` 页面，而 `@analytics` 没有。

:::info[原文图例]
并行路由中的未匹配路由。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/default)。
:::

导航到 `/settings` 时，`@team` 插槽将渲染 `settings` 页面，同时 `@analytics` 插槽保持当前激活的页面。

刷新时，Next.js 会为 `@analytics` 渲染 `default.js`。如果 `default.js` 不存在，命名插槽（`@team`、`@analytics` 等）将返回错误，并要求你定义 `default.js` 才能继续。如果希望保留此前在此类情况下返回 404 的行为，可以创建包含以下内容的 `default.js`：

```jsx filename="app/@team/default.js"
import { notFound } from 'next/navigation'

export default function Default() {
  notFound()
}
```

此外，由于 `children` 是隐式插槽，当 Next.js 无法恢复父页面的激活状态时，你还需要创建 `default.js` 文件，以渲染 `children` 插槽的后备界面。如果没有为 `children` 插槽创建 `default.js`，将返回该路由的 404 页面。

## API 参考 {#reference}

### `params`（可选） {#params-optional}

一个 Promise，兑现为包含从根路由片段直到插槽子页面的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。例如：

```tsx filename="app/[artist]/@sidebar/default.tsx" switcher
export default async function Default({
  params,
}: {
  params: Promise<{ artist: string }>
}) {
  const { artist } = await params
}
```

```jsx filename="app/[artist]/@sidebar/default.js" switcher
export default async function Default({ params }) {
  const { artist } = await params
}
```

| 示例 | URL | `params` |
| --- | --- | --- |
| `app/[artist]/@sidebar/default.js` | `/zack` | `Promise<{ artist: 'zack' }>` |
| `app/[artist]/[album]/@sidebar/default.js` | `/zack/next` | `Promise<{ artist: 'zack', album: 'next' }>` |

- 由于 `params` prop 是 Promise，必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数访问其值。
  - 在版本 14 及更早版本中，`params` 是同步 prop。为向后兼容，Next.js 15 中仍可同步访问它，但此行为将在未来弃用。

## 进一步了解并行路由 {#learn-more-about-parallel-routes}

- [并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)：在同一视图中同时渲染一个或多个可独立导航的页面，适合高度动态化的应用。
