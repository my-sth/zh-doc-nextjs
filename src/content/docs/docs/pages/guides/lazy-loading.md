---
title: "如何惰性加载客户端组件与库"
slug: "docs/pages/guides/lazy-loading"
original: "https://nextjs.org/docs/pages/guides/lazy-loading"
sourceHash: "991b9bb9db5d6f17c292af64d9f0e681d4d3f1be43dc7c5f51698520f648faf8"
---

Next.js 中的[惰性加载](https://developer.mozilla.org/docs/Web/Performance/Lazy_loading)通过减少渲染路由所需的 JavaScript，帮助改善应用的初始加载性能。

## `next/dynamic` {#nextdynamic}

`next/dynamic` 是 [`React.lazy()`](https://react.dev/reference/react/lazy) 与 [Suspense](https://react.dev/reference/react/Suspense) 的组合。它在 `app` 和 `pages` 目录中的行为一致，以支持渐进迁移。

在下例中，通过使用 `next/dynamic`，header 组件不会包含在页面的初始 JavaScript 包中。页面首先渲染 Suspense 的 `fallback`，然后在 `Suspense` 边界解析完成时渲染 `Header` 组件。

```jsx
import dynamic from 'next/dynamic'

const DynamicHeader = dynamic(() => import('../components/header'), {
  loading: () => <p>Loading...</p>,
})

export default function Home() {
  return <DynamicHeader />
}
```

> **须知**：在 `import('path/to/component')` 中，必须显式写出路径，不能使用模板字符串或变量。此外，`import()` 必须位于 `dynamic()` 调用内，以便 Next.js 能将 webpack 包或模块 ID 匹配到特定 `dynamic()` 调用，并在渲染前预加载它们。`dynamic()` 不能在 React 渲染期间使用，因为它需要在模块顶层标记才能使预加载生效，这与 `React.lazy` 类似。

## 示例 {#examples}

### 使用命名导出 {#with-named-exports}

要动态导入命名导出，可以从 [`import()`](https://github.com/tc39/proposal-dynamic-import#example) 返回的 [Promise](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Promise) 中返回该导出：

```jsx filename="components/hello.js"
export function Hello() {
  return <p>Hello!</p>
}

// pages/index.js
import dynamic from 'next/dynamic'

const DynamicComponent = dynamic(() =>
  import('../components/hello').then((mod) => mod.Hello)
)
```

### 禁用 SSR {#with-no-ssr}

要在客户端动态加载组件，可以使用 `ssr` 选项禁用服务端渲染。当外部依赖或组件依赖 `window` 等浏览器 API 时，这很有用。

```jsx
'use client'

import dynamic from 'next/dynamic'

const DynamicHeader = dynamic(() => import('../components/header'), {
  ssr: false,
})
```

### 使用外部库 {#with-external-libraries}

本示例使用外部库 `fuse.js` 进行模糊搜索。模块仅在用户在搜索输入框中输入内容后才在浏览器中加载。

```jsx
import { useState } from 'react'

const names = ['Tim', 'Joe', 'Bel', 'Lee']

export default function Page() {
  const [results, setResults] = useState()

  return (
    <div>
      <input
        type="text"
        placeholder="Search"
        onChange={async (e) => {
          const { value } = e.currentTarget
          // Dynamically load fuse.js
          const Fuse = (await import('fuse.js')).default
          const fuse = new Fuse(names)

          setResults(fuse.search(value))
        }}
      />
      <pre>Results: {JSON.stringify(results, null, 2)}</pre>
    </div>
  )
}
```
