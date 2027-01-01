---
title: "useParams"
slug: "docs/app/api-reference/functions/use-params"
original: "https://nextjs.org/docs/app/api-reference/functions/use-params"
sourceHash: "069e1cf28d2f8701efd6ee85e80396f182a956641720a4bb74765a0b79d0559f"
---

`useParams` 是一个**客户端组件** Hook，用于读取当前 URL 填充的路由[动态参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useParams } from 'next/navigation'

export default function ExampleClientComponent() {
  const params = useParams<{ tag: string; item: string }>()

  // Route -> /shop/[tag]/[item]
  // URL -> /shop/shoes/nike-air-max-97
  // `params` -> { tag: 'shoes', item: 'nike-air-max-97' }
  console.log(params)

  return '...'
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useParams } from 'next/navigation'

export default function ExampleClientComponent() {
  const params = useParams()

  // Route -> /shop/[tag]/[item]
  // URL -> /shop/shoes/nike-air-max-97
  // `params` -> { tag: 'shoes', item: 'nike-air-max-97' }
  console.log(params)

  return '...'
}
```

## 参数 {#parameters}

```tsx
const params = useParams()
```

`useParams` 不接收任何参数。

## 返回值 {#returns}

`useParams` 返回一个对象，其中包含当前路由已填充的[动态参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。

- 对象中的每个属性都对应一个当前生效的动态路由段。
- 属性名是该路由段的名称，属性值是为它填充的内容。
- 根据[动态路由段的类型](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)，属性值为 `string` 或 `string` 数组。
- 如果路由不包含动态参数，`useParams` 返回空对象。
- 在 Pages Router 中使用时，`useParams` 在首次渲染时返回 `null`，等待路由器就绪后再依据上述规则更新属性。

例如：

| 路由 | URL | `useParams()` |
| --- | --- | --- |
| `app/shop/page.js` | `/shop` | `{}` |
| `app/shop/[slug]/page.js` | `/shop/1` | `{ slug: '1' }` |
| `app/shop/[tag]/[item]/page.js` | `/shop/1/2` | `{ tag: '1', item: '2' }` |
| `app/shop/[...slug]/page.js` | `/shop/1/2` | `{ slug: ['1', '2'] }` |

## 行为 {#behavior}

### Cache Components {#cache-components}

启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，`useParams` 可能需要 [`Suspense`](https://react.dev/reference/react/Suspense) 边界。这取决于参数能否在预渲染期间解析。

- **静态路由以及使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的路由**：所有动态参数在构建时都已知。`useParams` 在服务端解析，无需 `Suspense` 边界。
- **包含未被 `generateStaticParams` 覆盖的动态参数的路由**：参数直到请求时才可知。`useParams` 会挂起。将组件或其父组件包裹在 `Suspense` 边界中，以便在预渲染期间渲染后备内容；否则构建失败。

参见 [Next.js 在 Suspense 外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)，了解完整的修复选项及其取舍。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.3.0` | 引入 `useParams`。 |
