---
title: "forbidden.js"
slug: "docs/app/api-reference/file-conventions/forbidden"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/forbidden"
sourceHash: "696b83cfe55f659877030d91e0ef9f561347fb10043f7eda695c09fb147d0d5d"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

**forbidden** 文件在调用 [`forbidden`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/) 函数时渲染界面。

流式传输开始之前，Next.js 返回 `403` 状态码。开始流式传输之后，状态码保持为 `200`，并在响应中渲染 forbidden 界面。两种情况下，Next.js 都会注入 `<meta name="robots" content="noindex" />` 标签。详情参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

```tsx filename="app/forbidden.tsx" switcher
import Link from 'next/link'

export default function Forbidden() {
  return (
    <div>
      <h2>Forbidden</h2>
      <p>You are not authorized to access this resource.</p>
      <Link href="/">Return Home</Link>
    </div>
  )
}
```

```jsx filename="app/forbidden.jsx" switcher
import Link from 'next/link'

export default function Forbidden() {
  return (
    <div>
      <h2>Forbidden</h2>
      <p>You are not authorized to access this resource.</p>
      <Link href="/">Return Home</Link>
    </div>
  )
}
```

## API 参考 {#reference}

### Props {#props}

`forbidden.js` 组件不接受任何 props。

> **了解一下：** Next.js 会随该路由段下的每个路由发送对应的 `forbidden.js` 文件，即使从未调用 `forbidden()`，也会在这些页面上加载它导入的客户端组件。因此，在其中应优先选用服务器组件和 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/)，而不是交互式界面。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.1.0` | 引入 `forbidden.js`。 |

- [forbidden](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)：forbidden 函数的 API 参考。
