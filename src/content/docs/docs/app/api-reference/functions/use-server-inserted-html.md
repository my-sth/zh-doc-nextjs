---
title: "useServerInsertedHTML"
slug: "docs/app/api-reference/functions/use-server-inserted-html"
original: "https://nextjs.org/docs/app/api-reference/functions/use-server-inserted-html"
sourceHash: "9d1a72de4c57ffb8533b182c41afeebeed2efca57577c47524e87a70b504a0b7"
---

`useServerInsertedHTML` Hook 允许**客户端组件**从组件树中的任何位置向 Next.js 生成的 HTML 文档中注入标记。它仅适用于 App Router，在 Pages Router 中调用不会产生任何效果。

返回的节点会与页面分开渲染，在 Next.js 生成 HTML 时插入其中。此 Hook 为 CSS-in-JS 样式注册表而设计：注册表收集渲染过程中产生的 CSS 规则，并在使用这些规则的标记之前将其刷新输出到文档中。

```tsx filename="app/registry.tsx" switcher
'use client'

import { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { StyleRegistry, createStyleRegistry } from 'styled-jsx'

export default function StyledJsxRegistry({
  children,
}: {
  children: React.ReactNode
}) {
  const [registry] = useState(() => createStyleRegistry())

  useServerInsertedHTML(() => {
    const styles = registry.styles()
    registry.flush()
    return <>{styles}</>
  })

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>
}
```

```jsx filename="app/registry.js" switcher
'use client'

import { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { StyleRegistry, createStyleRegistry } from 'styled-jsx'

export default function StyledJsxRegistry({ children }) {
  const [registry] = useState(() => createStyleRegistry())

  useServerInsertedHTML(() => {
    const styles = registry.styles()
    registry.flush()
    return <>{styles}</>
  })

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>
}
```

包括 `styled-components` 在内的完整设置过程，参见[如何使用 CSS-in-JS 库](/zh-doc-nextjs/docs/app/guides/css-in-js/)。

## 参数 {#parameters}

```tsx
useServerInsertedHTML(callback: () => React.ReactNode)
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `() => React.ReactNode` | 返回要插入生成的 HTML 文档中的节点。 |

## 返回值 {#returns}

该 Hook 不返回值。

## 行为 {#behavior}

### 每次刷新输出时执行一次回调 {#the-callback-runs-once-per-flush}

Next.js 会随着组件树挂起和解析完成，分块刷新输出文档。每个已注册的回调在每次刷新输出时都会执行，而不是每次渲染只执行一次。因此，同一个组件的回调可能被调用多次，应避免在回调中产生副作用。

只要 Next.js 生成 HTML 文档，回调就会执行，包括直接导航和任何预渲染期间。

在 `<head>` 发送之前插入的内容会进入 `<head>`，之后插入的内容则进入 `<body>`。在这个例子中，`Header` 和 `Feed` 都使用 CSS-in-JS 库设置样式，因此样式注册表会在它们渲染时收集 CSS 规则。

```tsx filename="app/page.tsx"
import { Suspense } from 'react'
import { Header } from './header'
import { Feed } from './feed'

export default function Page() {
  return (
    <>
      {/* Renders before the head closes, so its CSS rules go into <head>. */}
      <Header />
      <Suspense fallback={<p>Loading feed</p>}>
        {/* Resolves after the head is closed, so its CSS rules go into <body>. */}
        <Feed />
      </Suspense>
    </>
  )
}
```

这假设 `Header` 上方没有任何内容挂起。如果有内容挂起，`Header` 会在 head 关闭后渲染，其 CSS 规则也会进入 `<body>`。

在上面的样式注册表模式中，`styled-jsx` 随着组件树渲染收集遇到的 CSS 规则。每次刷新输出时，回调返回截至当时收集的规则并清空注册表，从而下一次只携带此后发现的规则。如果改为每次返回相同的节点，那么每次刷新输出都会为文档增加一份这些节点的副本。

样式注册表能够正常工作，是因为 `<style>` 标签无论位于文档中的哪个位置，都会作用于整个文档。

进行客户端导航时，该 Hook 不会产生任何效果。CSS-in-JS 库会在浏览器中自行注入规则，因此样式仍然适用于页面切换后渲染的组件。

### 内联脚本应优先选择其他方案 {#prefer-other-options-for-inline-scripts}

优先在 React 服务端组件中声明内联脚本，如[避免水合前的闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)所示。该 Hook 用于支持当前渲染组件树的节点，例如 CSS-in-JS 注册表在渲染过程中收集的 `<style>` 标签。

只有脚本上方没有内容挂起时，它才会被包含在 `<head>` 中，因此组件树的变更可能在不报错的情况下使它移入 `<body>`。

如果使用该 Hook，请使用 `useRef` 标志保护回调，确保脚本只插入一次，而不是每次刷新输出都插入。无论是 Hook 返回的脚本，还是写在 JSX 中的内联脚本，在客户端导航过程中都不会执行，因此两者仅适用于避免无样式内容闪烁或其他一次性副作用。React 在开发环境中会针对写在 JSX 中的脚本记录警告，而此 Hook 则会静默跳过它。

Next.js 不会为你返回的脚本添加 [nonce](/zh-doc-nextjs/docs/app/guides/content-security-policy/)。如果 `script-src` 策略要求 nonce，浏览器就会阻止该脚本。

## 后续步骤 {#next-steps}

阅读 API 参考文档，进一步了解本页提及的功能。

- [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)：在 Next.js 中使用 CSS-in-JS 库。
- [服务端和客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)：了解如何使用 React 服务端和客户端组件，在服务端或客户端渲染应用中的不同部分。
- [服务端和客户端边界](/zh-doc-nextjs/docs/app/guides/server-and-client-boundary/)：了解在 App Router 中服务端和客户端组件分别在哪里运行，以及它们之间的边界如何工作。
