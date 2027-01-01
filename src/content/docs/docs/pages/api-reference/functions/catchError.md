---
title: "catchError"
slug: "docs/pages/api-reference/functions/catchError"
original: "https://nextjs.org/docs/pages/api-reference/functions/catchError"
sourceHash: "d457bcee8f880669c369a68aab9410205da57fe252f8f3e6e955a8d119c88271"
---

`catchError` 函数创建一个将其子元素包裹在错误边界中的组件。它提供了一种以编程方式替代编写[自定义 React 错误边界类](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)的方案，能够在组件树中的任意位置实现组件级错误恢复。

与自定义 React 错误边界相比，`catchError` 开箱即用地与 Next.js 配合工作：

- **内置错误恢复**：`reset()` 会重新渲染错误边界的子元素，让用户无需完整刷新页面即可从错误中恢复。
- **客户端导航处理**：当执行客户端导航到其他路由时，错误状态会自动清除。

```tsx filename="components/custom-error-boundary.tsx" switcher
import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: { title: string }, { error, reset }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

```jsx filename="components/custom-error-boundary.js" switcher
import { catchError } from 'next/error'

function ErrorFallback(props, { error, reset }) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => reset()}>Try again</button>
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

捕获错误时用于渲染错误 UI 的函数，接收两个参数：

- `props`：传递给包装组件的 props（不包括 `children`）。
- `errorInfo`：包含错误相关信息的对象：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `error` | `unknown` | 抛出的值。在读取 `message` 等属性前，请先进行类型收窄，例如通过 `instanceof Error`。 |
| `reset` | `() => void` | 重置错误状态并重新渲染错误边界的子元素。 |

### 返回值 {#returns}

`catchError` 返回一个 React 组件，该组件：

- 接收与 fallback 第一个参数相同的 props，以及 `children`。
- 将 `children` 包裹在错误边界中。
- 捕获 `children` 中的错误时渲染 `fallback`。

## 示例 {#examples}

### 基本用法 {#basic-usage}

定义一个 fallback，并使用返回的组件包裹 UI 的相应部分：

```tsx filename="components/some-component.tsx" switcher
import ErrorWrapper from './custom-error-boundary'

export default function Component({ children }: { children: React.ReactNode }) {
  return <ErrorWrapper title="Dashboard Error">{children}</ErrorWrapper>
}
```

```jsx filename="components/some-component.js" switcher
import ErrorWrapper from './custom-error-boundary'

export default function Component({ children }) {
  return <ErrorWrapper title="Dashboard Error">{children}</ErrorWrapper>
}
```

### 从错误中恢复 {#recovering-from-errors}

使用 `reset()` 提示用户从错误中恢复。调用时，该函数会清除错误状态并重新渲染错误边界的子元素。

```tsx filename="components/custom-error-boundary.tsx" switcher
import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: {}, { error, reset }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <p>{message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

```jsx filename="components/custom-error-boundary.js" switcher
import { catchError } from 'next/error'

function ErrorFallback(props, { error, reset }) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <p>{message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

> **提示**：传递给包装组件的 props 会转发至 fallback 函数，从而便于创建采用不同配置的可复用错误 UI。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | `catchError` 已稳定。 |
| `v16.2.0` | 引入 `unstable_catchError`。 |
