---
title: "use client"
slug: "docs/app/api-reference/directives/use-client"
original: "https://nextjs.org/docs/app/api-reference/directives/use-client"
sourceHash: "12eb4f6e112bff41a0518717bbe107e10587f27d12a7d56da56d10976018b793"
---

`'use client'` 指令为将在**客户端**渲染的组件声明一个入口点。在创建需要客户端 JavaScript 能力的交互式用户界面（UI）时，例如状态管理、事件处理和访问浏览器 API，应使用此指令。这是 React 的一项功能。

> **提示：**
>
> 无需向每个包含客户端组件的文件添加 `'use client'` 指令。只需向那些包含希望直接在服务端组件中渲染的组件的文件添加即可。`'use client'` 指令定义了[服务端和客户端的边界](/zh-doc-nextjs/docs/app/guides/server-and-client-boundary/)，而从此类文件导出的组件则是客户端的入口点。

## 用法 {#usage}

要声明客户端组件的入口点，请将 `'use client'` 指令添加到**文件顶部**、所有导入语句之前。该指令对整个模块生效，并且不能放在组件或函数内部：

```tsx filename="app/components/counter.tsx" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  )
}
```

```jsx filename="app/components/counter.js" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  )
}
```

使用 `'use client'` 指令时，客户端组件的 props 必须是[可序列化的](https://react.dev/reference/rsc/use-client#serializable-types)。这意味着这些 props 必须采用 React 在将数据从服务端发送到客户端时可以序列化的格式。

```tsx filename="app/components/counter.tsx" highlight={4} switcher
'use client'

export default function Counter({
  onClick /* ❌ Function is not serializable */,
}) {
  return (
    <div>
      <button onClick={onClick}>Increment</button>
    </div>
  )
}
```

```jsx filename="app/components/counter.js" highlight={4} switcher
'use client'

export default function Counter({
  onClick /* ❌ Function is not serializable */,
}) {
  return (
    <div>
      <button onClick={onClick}>Increment</button>
    </div>
  )
}
```

## 在服务端组件中嵌套客户端组件 {#nesting-client-components-within-server-components}

结合服务端组件和客户端组件，可以构建兼具高性能与交互性的应用：

1. **服务端组件**：用于静态内容、数据获取和有利于搜索引擎优化（SEO）的元素。
2. **客户端组件**：用于需要状态、Effect 或浏览器 API 的交互式元素。
3. **组件组合**：根据需要在服务端组件中嵌套客户端组件，以明确分离服务端和客户端逻辑。

在下列示例中：

- `Header` 是一个处理静态内容的服务端组件。
- `Counter` 是一个在页面中实现交互功能的客户端组件。

```tsx filename="app/page.tsx" highlight={2,8} switcher
import Header from './header'
import Counter from './counter' // This is a Client Component

export default function Page() {
  return (
    <div>
      <Header />
      <Counter />
    </div>
  )
}
```

```jsx filename="app/page.js" highlight={2,8} switcher
import Header from './header'
import Counter from './counter' // This is a Client Component

export default function Page() {
  return (
    <div>
      <Header />
      <Counter />
    </div>
  )
}
```

## 参考 {#reference}

有关 `'use client'` 的更多信息，请参阅 [React 文档](https://react.dev/reference/rsc/use-client)。
