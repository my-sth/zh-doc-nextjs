---
title: "turbopackLazyDynamicImports"
slug: "docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports"
sourceHash: "844cbdeeecd2d1b4038cda7f9329f0cc727a96dbf1a8f39f07da9bd5bbf06309"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackLazyDynamicImports` 选项在 `next dev` 期间将客户端动态 `import()` 目标的编译推迟到浏览器首次请求它们时。

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackLazyDynamicImports: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackLazyDynamicImports: true,
  },
}

module.exports = nextConfig
```

## 工作原理 {#how-it-works}

启用 `turbopackLazyDynamicImports` 后，Turbopack 会等待浏览器请求客户端动态 `import()` 目标对应的 chunk，届时才进行编译。在开发会话期间，应用从未导入的代码保持未编译状态。

例如，该 Client Component 中的模块会在访问者选择按钮时编译：

```tsx filename="app/greeting-button.tsx" switcher
'use client'

import { useState } from 'react'

export function GreetingButton() {
  const [message, setMessage] = useState('')

  async function showGreeting() {
    const { getGreeting } = await import('./get-greeting')
    setMessage(getGreeting('Ada'))
  }

  return (
    <>
      <button onClick={showGreeting}>Show greeting</button>
      <p>{message}</p>
    </>
  )
}
```

```jsx filename="app/greeting-button.js" switcher
'use client'

import { useState } from 'react'

export function GreetingButton() {
  const [message, setMessage] = useState('')

  async function showGreeting() {
    const { getGreeting } = await import('./get-greeting')
    setMessage(getGreeting('Ada'))
  }

  return (
    <>
      <button onClick={showGreeting}>Show greeting</button>
      <p>{message}</p>
    </>
  )
}
```

> **提示：**
>
> - 该选项默认为 `false`，只影响 `next dev` 期间的 Turbopack，不改变生产构建。
> - 延迟编译模块中的错误会在 Turbopack 首次编译该模块时出现。
> - 某些 [`next/dynamic`](/zh-doc-nextjs/docs/app/guides/lazy-loading/#nextdynamic) 目标仍会立即编译。
> - 若要延迟服务端渲染 Client Components 时所触及的动态导入，请使用 [`turbopackLazyDynamicImportsSSR`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR/)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.4.0` | 新增 `experimental.turbopackLazyDynamicImports` 配置选项。 |

- [turbopackLazyDynamicImportsSSR](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR/)：在开发期间，当服务端渲染首次触及动态导入时才编译它们。
