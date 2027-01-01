---
title: "catchError"
slug: "docs/app/api-reference/functions/catchError"
original: "https://nextjs.org/docs/app/api-reference/functions/catchError"
sourceHash: "3d6f8b57131b13372a93e6414075ff3e708c7390cc1912de75cfc61d85c51e69"
---

`catchError` 函数创建一个使用错误边界包裹其子元素的组件。它是 [`error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) 文件约定的编程式替代方案，使你能够在组件树的任意位置进行组件级错误恢复。

与自定义 React 错误边界相比，`catchError` 专为与 Next.js 开箱即用而设计：

- **内置错误恢复**：[`retry()`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/#retry) 会在 [Transition](https://react.dev/reference/react/startTransition) 中重新渲染页面，并保留错误边界外的客户端组件状态。
- **感知框架的集成**：`redirect()` 和 `notFound()` 等 API 在底层通过抛出特殊错误来工作。`catchError` 会无缝处理这些错误，使其不会被你的错误边界意外捕获。
- **客户端导航处理**：通过客户端导航前往不同路由时，错误状态自动清除。

可以从[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)调用 `catchError`。

```tsx filename="app/custom-error-boundary.tsx" switcher
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

```jsx filename="app/custom-error-boundary.js" switcher
'use client'

import { catchError } from 'next/error'

function ErrorFallback(props, { error, retry }) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

## 参考 {#reference}

### 参数 {#parameters}

`catchError` 接收一个参数：

```ts
const ErrorWrapper = catchError(fallback)
```

#### `fallback` {#fallback}

捕获错误后渲染错误 UI 的函数。它接收两个参数：

- `props`：传给包装组件的 props（不含 `children`）。
- `errorInfo`：包含错误信息的对象：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `error` | `unknown` | 被抛出的值。在读取 `message` 等属性之前，请先收窄其类型，例如使用 `instanceof Error`。 |
| `retry` | `() => void` | 重新获取错误边界子元素的数据并重新渲染。成功后，fallback 会被重新渲染的结果替换。 |
| `reset` | `() => void` | 重置错误状态并重新渲染，不重新获取数据。大多数情况下使用 [`retry()`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/#retry)。 |

`fallback` 函数必须是客户端组件（或定义于 `'use client'` 模块中）。

### 返回值 {#returns}

`catchError` 返回一个 React 组件，其行为如下：

- 接收与 fallback 第一个参数相同的 props，另外还接收 `children`。
- 使用错误边界包裹 `children`。
- 捕获 `children` 中的错误时，渲染 `fallback`。

## 示例 {#examples}

### 基本用法 {#basic-usage}

定义 fallback，并使用返回的组件包裹 UI 的部分内容：

```tsx filename="app/some-component.tsx" switcher
import ErrorWrapper from '../custom-error-boundary'

export default function Component({ children }: { children: React.ReactNode }) {
  return <ErrorWrapper title="Dashboard Error">{children}</ErrorWrapper>
}
```

```jsx filename="app/some-component.js" switcher
import ErrorWrapper from '../custom-error-boundary'

export default function Component({ children }) {
  return <ErrorWrapper title="Dashboard Error">{children}</ErrorWrapper>
}
```

### 从错误中恢复 {#recovering-from-errors}

使用 `retry()` 提示用户从错误中恢复。调用时，该函数会重新获取错误边界子元素的数据并重新渲染。成功后，fallback 会被重新渲染后的结果替换。

大多数情况下，应使用 `retry()` 而不是 `reset()`。`reset()` 函数只会清除错误状态并重新渲染，不重新获取数据，这意味着它无法从服务端组件错误中恢复。

```tsx filename="app/custom-error-boundary.tsx" switcher
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: {}, { error, retry, reset }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
      <button onClick={() => reset()}>Reset</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

```jsx filename="app/custom-error-boundary.js" switcher
'use client'

import { catchError } from 'next/error'

function ErrorFallback(props, { error, retry, reset }) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
      <button onClick={() => reset()}>Reset</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

### 服务端渲染的错误 fallback {#server-rendered-error-fallback}

可以将服务端渲染的内容作为 prop 传入，以显示由数据驱动的 fallback UI。实现方式是将服务端组件渲染为 `React.ReactNode` 类型的 prop，并在捕获错误时由 fallback 显示它。

> **提示**：此模式会在每次页面渲染时主动渲染 fallback，即使没有发生错误。对于大多数使用场景，更简单的客户端 fallback 就已经足够。

```tsx filename="app/error-boundary.tsx" switcher
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(
  props: { fallback: React.ReactNode },
  errorInfo: ErrorInfo
) {
  return props.fallback
}

export default catchError(ErrorFallback)
```

```jsx filename="app/error-boundary.js" switcher
'use client'

import { catchError } from 'next/error'

function ErrorFallback(props, errorInfo) {
  return props.fallback
}

export default catchError(ErrorFallback)
```

```tsx filename="app/some-component.tsx" switcher
import ErrorBoundary from '../error-boundary'

async function ErrorFallback() {
  const data = await getData()
  return <div>{data.message}</div>
}

export default function Component({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary fallback={<ErrorFallback />}>{children}</ErrorBoundary>
}
```

```jsx filename="app/some-component.js" switcher
import ErrorBoundary from '../error-boundary'

async function ErrorFallback() {
  const data = await getData()
  return <div>{data.message}</div>
}

export default function Component({ children }) {
  return <ErrorBoundary fallback={<ErrorFallback />}>{children}</ErrorBoundary>
}
```

> **提示**：
>
> - 与作用范围限定于路由段的 `error.js` 文件约定不同，`catchError` 可以包裹组件树中的任意部分，以进行组件级错误恢复。
> - 传给包装组件的 props 会转发给 fallback 函数，从而方便地创建具有不同配置的可复用错误 UI。
> - 无需使用 `catchError` 包裹 `error.js` 的默认导出项。[`error.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) 文件约定已经在 Next.js 提供的内置错误边界内渲染。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | `catchError` 成为稳定功能。 |
| `v16.2.0` | 引入 `unstable_catchError`。 |

## 了解更多错误处理 {#learn-more-about-error-handling}

- [错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/)：了解如何显示预期错误并处理未捕获异常。
- [error.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/)：error.js 特殊文件的 API 参考。
