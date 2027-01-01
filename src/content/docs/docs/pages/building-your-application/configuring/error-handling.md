---
title: "错误处理"
slug: "docs/pages/building-your-application/configuring/error-handling"
original: "https://nextjs.org/docs/pages/building-your-application/configuring/error-handling"
sourceHash: "93b115255a64c6abd1d112568d45e055a39bddb12b9aa3ef04e2404e1e2e1b2e"
---

本文档介绍如何处理开发阶段、服务端和客户端的错误。

## 处理开发期间的错误 {#handling-errors-in-development}

Next.js 应用开发阶段发生运行时错误时，你会看到一个**覆盖层（overlay）**。它是覆盖网页的模态弹窗。仅当通过 `pnpm dev`、`npm run dev`、`yarn dev` 或 `bun dev` 使用 `next dev` 运行开发服务器时才会显示，在生产环境中则不会出现。修复错误后，覆盖层会自动关闭。

## 处理服务端错误 {#handling-server-errors}

Next.js 默认提供静态 500 页面，用于处理应用中发生的服务端错误。还可以通过创建 `pages/500.js` 文件[自定义此页面](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#customizing-the-500-page)。

应用中提供 500 页面不会向应用用户展示具体的错误信息。

还可以使用 [404 页面](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#404-page) 处理 `file not found`（文件未找到）等特定运行时错误。

## 处理客户端错误 {#handling-client-errors}

React 的[错误边界（Error Boundaries）](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)是一种妥善处理客户端 JavaScript 错误的方式，让应用的其他部分能够继续工作。除了防止整个页面崩溃之外，还允许你提供自定义回退组件，甚至记录错误信息。

要在 Next.js 应用中使用错误边界，必须创建一个 `ErrorBoundary` 类组件，并在 `pages/_app.js` 文件中包裹 `Component` prop。该组件负责：

- 在抛出错误后渲染回退 UI。
- 提供重置应用状态的方式。
- 记录错误信息。

可以通过继承 `React.Component` 创建一个 `ErrorBoundary` 类组件。例如：

```jsx
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)

    // Define a state variable to track whether is an error or not
    this.state = { hasError: false }
  }
  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI

    return { hasError: true }
  }
  componentDidCatch(error, errorInfo) {
    // You can use your own error logging service here
    console.log({ error, errorInfo })
  }
  render() {
    // Check if the error is thrown
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div>
          <h2>Oops, there is an error!</h2>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again?
          </button>
        </div>
      )
    }

    // Return children components in case of no error

    return this.props.children
  }
}

export default ErrorBoundary
```

`ErrorBoundary` 组件追踪一个 `hasError` 状态，其状态变量的值为布尔值。当 `hasError` 为 `true` 时，`ErrorBoundary` 组件会渲染回退 UI。否则，它会渲染子组件。

创建 `ErrorBoundary` 组件后，在 `pages/_app.js` 文件中导入它，以包裹 Next.js 应用中的 `Component` prop。

```jsx
// Import the ErrorBoundary component
import ErrorBoundary from '../components/ErrorBoundary'

function MyApp({ Component, pageProps }) {
  return (
    // Wrap the Component prop with ErrorBoundary component
    <ErrorBoundary>
      <Component {...pageProps} />
    </ErrorBoundary>
  )
}

export default MyApp
```

可以在 React 文档中了解更多关于[错误边界](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)的信息。

### 报告错误 {#reporting-errors}

要监控客户端错误，可使用 [Sentry](https://github.com/vercel/next.js/tree/canary/examples/with-sentry)、Bugsnag 或 Datadog 等服务。
