---
title: "usePathname"
slug: "docs/app/api-reference/functions/use-pathname"
original: "https://nextjs.org/docs/app/api-reference/functions/use-pathname"
sourceHash: "4ee41903bce2f6f87d70e45cd0cab72adf3917c51c630881c95b3cf4efc34738"
---

`usePathname` 是一个**客户端组件** Hook，用于读取当前 URL 的 **pathname（路径名）**。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { usePathname } from 'next/navigation'

export default function ExampleClientComponent() {
  const pathname = usePathname()
  return <p>Current pathname: {pathname}</p>
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { usePathname } from 'next/navigation'

export default function ExampleClientComponent() {
  const pathname = usePathname()
  return <p>Current pathname: {pathname}</p>
}
```

`usePathname` 有意要求在[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中使用。重要的是，客户端组件并不意味着性能退化，而是[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)架构不可或缺的一部分。

例如，使用 `usePathname` 的客户端组件在首次加载页面时会渲染成 HTML。导航到新的路由时无需重新获取这个组件。它只需下载一次（在客户端 JavaScript 的 bundle 中），随后根据当前状态重新渲染。

> **值得了解：**
>
> - 不支持从[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)读取当前 URL。这一设计是有意为之，以便在跨页面导航时保留布局的状态。
> - 如果页面正在静态预渲染，且应用在 `next.config` 中有[重写规则](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)或使用了 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 文件，则使用 `usePathname()` 读取路径名可能产生水合不匹配错误，因为初始值来自服务端，可能与路由处理后浏览器中的实际路径名不一致。参见[示例](#avoid-hydration-mismatch-with-rewrites)中的缓解方法。

<details>

<summary>与 Pages Router 的兼容性</summary>

如果使用 `usePathname` 的组件被导入到 Pages Router 内的路由中，请注意路由器尚未初始化时，`usePathname` 可能返回 `null`。例如 Pages Router 中的[后备路由](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)，或者[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)期间。

为了增强两套路由系统之间的兼容性，如果项目同时包含 `app` 和 `pages` 目录，Next.js 会自动调整 `usePathname` 的返回类型。

</details>

## 参数 {#parameters}

```tsx
const pathname = usePathname()
```

`usePathname` 不接收任何参数。

## 返回值 {#returns}

`usePathname` 返回当前 URL 的路径名字符串。例如：

| URL | 返回值 |
| --- | --- |
| `/` | `'/'` |
| `/dashboard` | `'/dashboard'` |
| `/dashboard?v=2` | `'/dashboard'` |
| `/blog/hello-world` | `'/blog/hello-world'` |

## 行为 {#behavior}

### Cache Components {#cache-components}

启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，`usePathname` 可能需要 [`Suspense`](https://react.dev/reference/react/Suspense) 边界。这取决于路径名能否在预渲染期间解析。

- **静态路由以及使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的路由**：包括动态参数在内的每个路由段在构建时都已知。路径名可在预渲染期间解析，因此 `usePathname` 在服务端解析，无需 `Suspense` 边界。
- **包含未被 `generateStaticParams` 覆盖的动态参数的路由**：该参数是直到请求时才可知的[后备参数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/#all-paths-at-build-time)。路径名无法在预渲染期间解析，因此 `usePathname` 会挂起。将组件或其父组件包裹在 `Suspense` 边界中，以便在预渲染期间渲染后备内容；否则构建失败。

即使调用 `usePathname` 的组件本身是静态的，也适用上述规则。例如，在布局中渲染带有当前活动链接的侧边栏，如果布局下的页面含有未知动态参数，侧边栏便会挂起。为了保持布局其余部分的预渲染状态，将调用 `usePathname` 的组件（或其父组件）包裹在带有后备内容的 `Suspense` 边界中。

参见 [Next.js 在 Suspense 外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)，了解完整的修复选项及其取舍。

## 示例 {#examples}

### 响应路由变化执行操作 {#do-something-in-response-to-a-route-change}

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function ExampleClientComponent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  useEffect(() => {
    // Do something here...
  }, [pathname, searchParams])
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function ExampleClientComponent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  useEffect(() => {
    // Do something here...
  }, [pathname, searchParams])
}
```

### 避免重写规则引起的水合不匹配 {#avoid-hydration-mismatch-with-rewrites}

当页面预渲染时，会针对它的路径生成 HTML，例如为 `app/blog/[slug]/page.tsx` 生成路径 `/blog/hello` 的 HTML。如果 `next.config` 或 `Proxy` 中的重写规则使页面在另一个 URL 下提供服务，浏览器保留其请求的 URL，客户端的 `usePathname()` 读取的是该浏览器 URL，而不是重写目标。

为避免水合不匹配，应将 UI 设计为仅有很小且隔离的部分依赖客户端路径名。在服务端渲染稳定的后备内容，在挂载后更新该部分。延后读取会使后备内容短暂出现，然后才展示真实路径名；有关消除可见闪烁的技巧，参见[避免水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)。

```tsx filename="app/example-client-component.tsx" switcher
'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function PathnameBadge() {
  const pathname = usePathname()
  const [clientPathname, setClientPathname] = useState('')

  useEffect(() => {
    setClientPathname(pathname)
  }, [pathname])

  return (
    <p>
      Current pathname: <span>{clientPathname}</span>
    </p>
  )
}
```

```jsx filename="app/example-client-component.js" switcher
'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function PathnameBadge() {
  const pathname = usePathname()
  const [clientPathname, setClientPathname] = useState('')

  useEffect(() => {
    setClientPathname(pathname)
  }, [pathname])

  return (
    <p>
      Current pathname: <span>{clientPathname}</span>
    </p>
  )
}
```

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `usePathname`。 |
