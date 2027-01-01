---
title: "instrumentation.js"
slug: "docs/app/api-reference/file-conventions/instrumentation"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation"
sourceHash: "f3f5d679d3c09ea6a4f269c094cb7275ffbe75bb116a34906f038a83966a1b20"
---

`instrumentation.js|ts` 文件用于将可观测性工具集成到应用中，让你能够跟踪性能和行为，并调试生产环境中的问题。

要使用此文件，请将其放在应用的**根目录**中；如果使用 [`src` 文件夹](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/)，则放在该文件夹内。

## 导出项 {#exports}

### `register`（可选） {#register-optional}

文件导出一个 `register` 函数，每当新的 Next.js 服务器实例初始化时**调用一次**，且必须在服务器准备好处理请求之前完成。`register` 可以是异步函数。

```ts filename="instrumentation.ts" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel('next-app')
}
```

```js filename="instrumentation.js" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel('next-app')
}
```

### `onRequestError`（可选） {#onrequesterror-optional}

可以选择导出 `onRequestError` 函数，将**服务器**错误记录到自定义可观测性供应商中。

- 如果在 `onRequestError` 中运行任何异步任务，请确保等待其完成。Next.js 服务器捕获错误时会触发 `onRequestError`。
- `error` 实例可能并不是最初抛出的错误实例，因为在服务器组件渲染期间遇到的错误可能已由 React 处理。如果发生这种情况，可以使用错误上的 `digest` 属性识别实际错误类型。

```ts filename="instrumentation.ts" switcher
import { type Instrumentation } from 'next'

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  const message = err instanceof Error ? err.message : String(err)
  const digest =
    typeof err === 'object' && err !== null && 'digest' in err
      ? String(err.digest)
      : undefined

  await fetch('https://.../report-error', {
    method: 'POST',
    body: JSON.stringify({
      message,
      digest,
      request,
      context,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
}
```

```js filename="instrumentation.js" switcher
export async function onRequestError(err, request, context) {
  const message = err instanceof Error ? err.message : String(err)
  const digest =
    typeof err === 'object' && err !== null && 'digest' in err
      ? String(err.digest)
      : undefined

  await fetch('https://.../report-error', {
    method: 'POST',
    body: JSON.stringify({
      message,
      digest,
      request,
      context,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
}
```

#### 参数 {#parameters}

该函数接收三个参数：`error`、`request` 和 `context`。

```ts filename="Types"
export function onRequestError(
  error: unknown,
  request: {
    path: string // resource path, e.g. /blog?name=foo
    method: string // request method. e.g. GET, POST, etc
    headers: { [key: string]: string | string[] }
  },
  context: {
    routerKind: 'Pages Router' | 'App Router' // the router type
    routePath: string // the route file path, e.g. /app/blog/[dynamic]
    routeType: 'render' | 'route' | 'action' | 'proxy' // the context in which the error occurred
    renderSource:
      | 'react-server-components'
      | 'react-server-components-payload'
      | 'server-rendering'
    revalidateReason: 'on-demand' | 'stale' | undefined // undefined is a normal request without revalidation
  }
): void | Promise<void>
```

- `error`：捕获到的值类型为 `unknown`。在读取 `message` 或 `digest` 等属性前，请先对其进行类型收窄。
- `request`：与该错误关联的只读请求信息。
- `context`：发生错误的上下文。可能包括路由器类型（App Router 或 Pages Router）和/或服务器组件（`'render'`）、Route Handler（`'route'`）、Server Action（`'action'`）或 Proxy（`'proxy'`）。

### 指定运行时 {#specifying-the-runtime}

`instrumentation.js` 文件在 Node.js 和 Edge 运行时中均可工作，但可以使用 `process.env.NEXT_RUNTIME` 指定特定的运行时。

```js filename="instrumentation.js"
export function register() {
  if (process.env.NEXT_RUNTIME === 'edge') {
    return require('./register.edge')
  } else {
    return require('./register.node')
  }
}

export function onRequestError() {
  if (process.env.NEXT_RUNTIME === 'edge') {
    return require('./on-request-error.edge')
  } else {
    return require('./on-request-error.node')
  }
}
```

## 另请参阅 {#see-also}

部署适配器和 `next.config.js` 插件可以通过 [`instrumentationInject`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/instrumentationInject/) 选项添加自身的服务器观测模块。注入模块的 `register` 导出会按数组顺序在此文件之前运行。应用代码应继续直接使用这一文件约定。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0` | 引入 `onRequestError`，`instrumentation` 已稳定。 |
| `v14.0.4` | Turbopack 支持 `instrumentation`。 |
| `v13.2.0` | `instrumentation` 作为实验性功能引入。 |

## 进一步了解观测集成 {#learn-more-about-instrumentation}

- [观测集成](/zh-doc-nextjs/docs/app/guides/instrumentation/)：了解如何利用 instrumentation 在 Next.js 应用服务器启动时运行代码。
