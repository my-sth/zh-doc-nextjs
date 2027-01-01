---
title: "动态路由"
slug: "docs/pages/building-your-application/routing/dynamic-routes"
original: "https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes"
sourceHash: "2d8e9a82d7eb0843065e7e96a1ce6ac5c177f574557942994852fadbf3be8ecc"
---

如果无法提前知道确切的路由段名称，并希望根据动态数据创建路由，可以使用动态路由段。它们可以在请求时填充，或在构建时[预渲染](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/)。

## 约定 {#convention}

将文件或文件夹名称包在方括号中即可创建动态路由段：`[segmentName]`。例如 `[id]` 或 `[slug]`。

动态路由段可以通过 [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 访问。

## 示例 {#example}

例如，博客可以包含以下路由 `pages/blog/[slug].js`，其中 `[slug]` 是博客文章的动态路由段。

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()
  return <p>Post: {router.query.slug}</p>
}
```

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `pages/blog/[slug].js` | `/blog/a` | `{ slug: 'a' }` |
| `pages/blog/[slug].js` | `/blog/b` | `{ slug: 'b' }` |
| `pages/blog/[slug].js` | `/blog/c` | `{ slug: 'c' }` |

## 捕获所有路由段 {#catch-all-segments}

在方括号中添加省略号 `[...segmentName]`，就可以扩展动态路由段，使其**捕获后续的所有路由段**。

例如，`pages/shop/[...slug].js` 不仅会匹配 `/shop/clothes`，也会匹配 `/shop/clothes/tops`、`/shop/clothes/tops/t-shirts` 等。

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `pages/shop/[...slug].js` | `/shop/a` | `{ slug: ['a'] }` |
| `pages/shop/[...slug].js` | `/shop/a/b` | `{ slug: ['a', 'b'] }` |
| `pages/shop/[...slug].js` | `/shop/a/b/c` | `{ slug: ['a', 'b', 'c'] }` |

## 可选的捕获所有路由段 {#optional-catch-all-segments}

将参数放在双层方括号中 `[[...segmentName]]`，可使捕获所有路由段成为**可选的**。

例如，`pages/shop/[[...slug]].js` 除了匹配 `/shop/clothes`、`/shop/clothes/tops`、`/shop/clothes/tops/t-shirts`，**还会**匹配 `/shop`。

**捕获所有路由段**与**可选的捕获所有路由段**之间的区别在于，可选形式也能匹配不含该参数的路由（上例中的 `/shop`）。

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `pages/shop/[[...slug]].js` | `/shop` | `{ slug: undefined }` |
| `pages/shop/[[...slug]].js` | `/shop/a` | `{ slug: ['a'] }` |
| `pages/shop/[[...slug]].js` | `/shop/a/b` | `{ slug: ['a', 'b'] }` |
| `pages/shop/[[...slug]].js` | `/shop/a/b/c` | `{ slug: ['a', 'b', 'c'] }` |

## 后续步骤 {#next-steps}

关于接下来要做的事，我们推荐以下章节：

- [链接与导航](/zh-doc-nextjs/docs/pages/building-your-application/routing/linking-and-navigating/)：了解 Next.js 的导航机制，以及 Link 组件和 `useRouter` Hook 的用法。
- [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)：进一步了解 Next.js 路由器的 API，以及如何通过 `useRouter` Hook 在页面内访问路由器实例。
