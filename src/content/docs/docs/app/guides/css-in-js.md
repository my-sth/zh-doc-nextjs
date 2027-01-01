---
title: "如何使用 CSS-in-JS 库"
slug: "docs/app/guides/css-in-js"
original: "https://nextjs.org/docs/app/guides/css-in-js"
sourceHash: "1c5511bfc9e03787e7592077e96ad4509f0a3cc80c073b46b9fb4239d1c87cb1"
---

> **警告：** 要在 Server Components、流式传输等较新的 React 特性中使用 CSS-in-JS，库的作者必须支持最新版本的 React，包括[并发渲染](https://react.dev/blog/2022/03/29/react-v18#what-is-concurrent-react)。

以下库支持在 `app` 目录的 Client Components 中使用（按字母顺序排列）：

- [`ant-design`](https://ant.design/docs/react/use-with-next#using-app-router)
- [`chakra-ui`](https://chakra-ui.com/getting-started/nextjs-app-guide)
- [`@fluentui/react-components`](https://react.fluentui.dev/?path=/docs/concepts-developer-server-side-rendering-next-js-appdir-setup--page)
- [`kuma-ui`](https://kuma-ui.com)
- [`@mui/material`](https://mui.com/material-ui/guides/next-js-app-router/)
- [`@mui/joy`](https://mui.com/joy-ui/integrations/next-js-app-router/)
- [`pandacss`](https://panda-css.com)
- [`styled-jsx`](#styled-jsx)
- [`styled-components`](#styled-components)
- [`stylex`](https://stylexjs.com)
- [`tamagui`](https://tamagui.dev/docs/guides/next-js#server-components)
- [`tss-react`](https://tss-react.dev/)
- [`vanilla-extract`](https://vanilla-extract.style)

以下库目前正在开发相关支持：

- [`emotion`](https://github.com/emotion-js/emotion/issues/2928)

> **提示：** 我们正在测试不同的 CSS-in-JS 库，并将为支持 React 18 特性和／或 `app` 目录的库添加更多示例。

## 在 `app` 中配置 CSS-in-JS {#configuring-css-in-js-in-app}

启用 CSS-in-JS 需要三个步骤：

1. 一个**样式注册表**，用于收集一次渲染过程中的所有 CSS 规则。
2. [`useServerInsertedHTML`](/zh-doc-nextjs/docs/app/api-reference/functions/use-server-inserted-html/) Hook，用于在任何可能使用这些规则的内容之前注入规则。
3. 一个 Client Component，在首次服务端渲染时使用样式注册表包裹应用。

完成注册表配置后，CSS 规则将成为服务端渲染 HTML 的一部分，从而避免页面加载时出现[无样式内容闪烁（FOUC）](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/#css-in-js)。

### `styled-jsx` {#styled-jsx}

在 Client Components 中使用 `styled-jsx` 需要版本 `v5.1.0`。首先创建一个新注册表：

```tsx filename="app/registry.tsx" switcher
'use client'

import React, { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { StyleRegistry, createStyleRegistry } from 'styled-jsx'

export default function StyledJsxRegistry({
  children,
}: {
  children: React.ReactNode
}) {
  // Only create stylesheet once with lazy initial state
  // x-ref: https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
  const [jsxStyleRegistry] = useState(() => createStyleRegistry())

  useServerInsertedHTML(() => {
    const styles = jsxStyleRegistry.styles()
    jsxStyleRegistry.flush()
    return <>{styles}</>
  })

  return <StyleRegistry registry={jsxStyleRegistry}>{children}</StyleRegistry>
}
```

```jsx filename="app/registry.js" switcher
'use client'

import React, { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { StyleRegistry, createStyleRegistry } from 'styled-jsx'

export default function StyledJsxRegistry({ children }) {
  // Only create stylesheet once with lazy initial state
  // x-ref: https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
  const [jsxStyleRegistry] = useState(() => createStyleRegistry())

  useServerInsertedHTML(() => {
    const styles = jsxStyleRegistry.styles()
    jsxStyleRegistry.flush()
    return <>{styles}</>
  })

  return <StyleRegistry registry={jsxStyleRegistry}>{children}</StyleRegistry>
}
```

然后使用注册表包裹[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)：

```tsx filename="app/layout.tsx" switcher
import StyledJsxRegistry from './registry'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>
        <StyledJsxRegistry>{children}</StyledJsxRegistry>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import StyledJsxRegistry from './registry'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <StyledJsxRegistry>{children}</StyledJsxRegistry>
      </body>
    </html>
  )
}
```

[查看示例](https://github.com/vercel/next.js/tree/canary/examples/with-styled-jsx)。

### Styled Components {#styled-components}

以下示例演示如何配置 `styled-components@6` 或更高版本：

首先，在 `next.config.js` 中启用 styled-components。

```js filename="next.config.js"
module.exports = {
  compiler: {
    styledComponents: true,
  },
}
```

然后，使用 `styled-components` API 创建一个全局注册表组件，用于收集一次渲染期间生成的所有 CSS 样式规则，同时创建一个返回这些规则的函数。接着使用 `useServerInsertedHTML` Hook 将注册表收集的样式注入根布局的 HTML `<head>` 标签。

```tsx filename="lib/registry.tsx" switcher
'use client'

import React, { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { ServerStyleSheet, StyleSheetManager } from 'styled-components'

export default function StyledComponentsRegistry({
  children,
}: {
  children: React.ReactNode
}) {
  // Only create stylesheet once with lazy initial state
  // x-ref: https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
  const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet())

  useServerInsertedHTML(() => {
    const styles = styledComponentsStyleSheet.getStyleElement()
    styledComponentsStyleSheet.instance.clearTag()
    return <>{styles}</>
  })

  if (typeof window !== 'undefined') return <>{children}</>

  return (
    <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>
      {children}
    </StyleSheetManager>
  )
}
```

```jsx filename="lib/registry.js" switcher
'use client'

import React, { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { ServerStyleSheet, StyleSheetManager } from 'styled-components'

export default function StyledComponentsRegistry({ children }) {
  // Only create stylesheet once with lazy initial state
  // x-ref: https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
  const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet())

  useServerInsertedHTML(() => {
    const styles = styledComponentsStyleSheet.getStyleElement()
    styledComponentsStyleSheet.instance.clearTag()
    return <>{styles}</>
  })

  if (typeof window !== 'undefined') return <>{children}</>

  return (
    <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>
      {children}
    </StyleSheetManager>
  )
}
```

使用样式注册表组件包裹根布局的 `children`：

```tsx filename="app/layout.tsx" switcher
import StyledComponentsRegistry from './lib/registry'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import StyledComponentsRegistry from './lib/registry'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  )
}
```

[查看示例](https://github.com/vercel/next.js/tree/canary/examples/with-styled-components)。

> **提示：**
>
> - 服务端渲染期间，样式会被提取到全局注册表，并刷入 HTML 的 `<head>`。这确保样式规则位于任何可能使用它们的内容之前。未来，我们可能会利用 React 即将推出的特性决定在何处注入样式。
> - 流式传输期间，每个数据块中的样式都会被收集并追加到现有样式。完成客户端水合后，`styled-components` 将照常接管，并注入后续的动态样式。
> - 我们特地将样式注册表写为组件树顶层的 Client Component，因为以这种方式提取 CSS 规则效率更高。它既能避免后续服务端渲染重新生成样式，也能防止将样式发送到 Server Component payload 中。
> - 如果在高级使用场景中需要配置 styled-components 编译过程中的各项属性，可参阅 [Next.js styled-components API 参考](/zh-doc-nextjs/docs/architecture/nextjs-compiler/#styled-components)。
