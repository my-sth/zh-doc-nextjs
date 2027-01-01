---
title: "error.js"
slug: "docs/app/api-reference/file-conventions/error"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/error"
sourceHash: "c3d3493c85b2a34354add83092933a5978d5b663b8bf062c3201221383fff73a"
---

**error** 文件允许处理意外的运行时错误并展示后备界面。

:::info[原文图例]
error.js 特殊文件。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/error)。
:::

```tsx filename="app/dashboard/error.tsx" switcher
'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'

export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by re-fetching and re-rendering the segment
          () => retry()
        }
      >
        Try again
      </button>
    </div>
  )
}
```

```jsx filename="app/dashboard/error.js" switcher
'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'

export default function Error({ error, retry }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by re-fetching and re-rendering the segment
          () => retry()
        }
      >
        Try again
      </button>
    </div>
  )
}
```

`error.js` 将路由段及其嵌套子组件包裹在 [React 错误边界（Error Boundary）](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)中。边界内抛出错误时，`error` 组件会显示为后备界面。

:::info[原文图例]
error.js 的工作原理。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/error)。
:::

> **了解一下：**
>
> - [React DevTools](https://react.dev/learn/react-developer-tools) 允许切换错误边界，以测试错误状态。
> - 如果希望错误向上冒泡到父错误边界，可以在渲染 `error` 组件时 `throw`。
> - 如果要执行不像 [`error.js`](https://nextjs.org/docs/app/api-reference/file-conventions/error) 那样绑定到路由段的组件级错误恢复，请使用 [`catchError`](/zh-doc-nextjs/docs/app/api-reference/functions/catchError/) 函数。

在[组件层级](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`error.js` 将 `loading.js`、`not-found.js`、`page.js` 和嵌套的 `layout.js` 文件包裹在 React 错误边界中。它**不会**包裹同一路由段中位于其上方的 `layout.js` 或 `template.js`。要处理根布局中的错误，请使用 [`global-error.js`](https://nextjs.org/docs/app/api-reference/file-conventions/error#global-error)。

## API 参考 {#reference}

### Props {#props}

#### `error` {#error}

被抛出的值，会被转发给 `error.js` 客户端组件。来自服务器组件的错误会以 [`Error`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Error) 实例的形式到达，而客户端组件抛出的值会原样传递，可能并不是 `Error`。在读取 `message` 或 `digest` 等属性前，应先对其进行类型收窄，例如使用 `instanceof Error`。

> **了解一下：** 开发期间，转发给客户端的 `Error` 对象会被序列化，并包含原始错误的 `message`，以便调试。然而，为避免将错误中可能敏感的细节泄露给客户端，**生产环境中的行为不同**。

#### `error.message` {#errormessage}

- 从客户端组件转发的错误会显示原始 `Error` 消息。
- 从服务器组件转发的错误会显示通用消息和一个标识符，以避免泄露敏感细节。可以使用 `error.digest` 下的标识符匹配对应的服务器日志。

#### `error.digest` {#errordigest}

自动生成的被抛出错误的哈希值，可用于匹配服务器日志中的相应错误。

#### `retry` {#retry}

错误的原因有时是暂时性的。在这种情况下，再试一次可能解决问题。

错误组件可使用 `retry()` 函数，提示用户尝试从错误中恢复。函数执行时会尝试重新获取并重新渲染错误边界的子组件。如果成功，将用重新渲染的结果替换后备错误组件。

```tsx filename="app/dashboard/error.tsx" switcher
'use client' // Error boundaries must be Client Components

export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}
```

```jsx filename="app/dashboard/error.js" switcher
'use client' // Error boundaries must be Client Components

export default function Error({ error, retry }) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}
```

#### `reset` {#reset}

大多数情况下，应改用 [`retry()`](#retry)。不过，如果有特定原因需要清除错误状态，并在不重新获取内容的情况下重新渲染错误边界的子组件，可以使用 `reset()` 函数。

## 示例 {#examples}

### 全局错误 {#global-error}

虽然不太常见，但可以使用位于根 app 目录的 `global-error.jsx` 处理根布局或模板中的错误，即使应用采用[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)也适用。全局错误界面必须自行定义 `<html>` 和 `<body>` 标签、全局样式、字体或错误页面需要的其他依赖。激活时，该文件将替换根布局或模板。

> **了解一下：** `global-error` 和内置的 500 页面会渲染各自的文档，**不会**包含你的全局样式，因此应用级主题切换器（class 或 `data-theme` 属性）无法对它们生效。默认界面遵循操作系统的颜色方案。要匹配应用的主题，请在自定义 `global-error` 组件内部应用主题。

> **了解一下：** 错误边界必须是[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#using-client-components)，这意味着 `global-error.jsx` 不支持 [`metadata` 和 `generateMetadata`](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/) 导出。作为替代，可使用 React [`<title>`](https://react.dev/reference/react-dom/components/title) 组件。

```tsx filename="app/global-error.tsx" switcher
'use client' // Error boundaries must be Client Components

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    // global-error must include html and body tags
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  )
}
```

```jsx filename="app/global-error.js" switcher
'use client' // Error boundaries must be Client Components

export default function GlobalError({ error, retry }) {
  return (
    // global-error must include html and body tags
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  )
}
```

### 使用自定义错误边界优雅地恢复错误 {#graceful-error-recovery-with-a-custom-error-boundary}

客户端渲染失败时，显示最后已知的服务器渲染界面可能有助于提供更好的用户体验。

`GracefullyDegradingErrorBoundary` 是一个自定义错误边界的示例，它在错误发生前捕获并保留当前 HTML。如果发生渲染错误，它会重新渲染捕获的 HTML，并显示一个持续存在的通知栏来告知用户。

```tsx filename="app/dashboard/error.tsx" switcher
'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class GracefullyDegradingErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private contentRef: React.RefObject<HTMLDivElement | null>

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
    this.contentRef = React.createRef()
  }

  static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  render() {
    if (this.state.hasError) {
      // Render the current HTML content without hydration
      return (
        <>
          <div
            ref={this.contentRef}
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: this.contentRef.current?.innerHTML || '',
            }}
          />
          <div className="fixed bottom-0 left-0 right-0 bg-red-600 text-white py-4 px-6 text-center">
            <p className="font-semibold">
              An error occurred during page rendering
            </p>
          </div>
        </>
      )
    }

    return <div ref={this.contentRef}>{this.props.children}</div>
  }
}

export default GracefullyDegradingErrorBoundary
```

```jsx filename="app/dashboard/error.js" switcher
'use client'

import React, { Component, createRef } from 'react'

class GracefullyDegradingErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
    this.contentRef = createRef()
  }

  static getDerivedStateFromError(_) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  render() {
    if (this.state.hasError) {
      // Render the current HTML content without hydration
      return (
        <>
          <div
            ref={this.contentRef}
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: this.contentRef.current?.innerHTML || '',
            }}
          />
          <div className="fixed bottom-0 left-0 right-0 bg-red-600 text-white py-4 px-6 text-center">
            <p className="font-semibold">
              An error occurred during page rendering
            </p>
          </div>
        </>
      )
    }

    return <div ref={this.contentRef}>{this.props.children}</div>
  }
}

export default GracefullyDegradingErrorBoundary
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | `retry` prop 稳定。 |
| `v16.2.0` | 新增 `unstable_retry` prop。 |
| `v15.2.0` | 开发环境中也显示 `global-error`。 |
| `v13.1.0` | 引入 `global-error`。 |
| `v13.0.0` | 引入 `error`。 |

## 进一步了解错误处理 {#learn-more-about-error-handling}

- [错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/)：了解如何显示预期错误并处理未捕获的异常。
