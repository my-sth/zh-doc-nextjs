---
title: "after"
slug: "docs/app/api-reference/functions/after"
original: "https://nextjs.org/docs/app/api-reference/functions/after"
sourceHash: "a3d73253b2ae73e6774e273442f83a1171e2695e7d55db4968976b358a9dfaf0"
---

`after` 允许你安排在响应（或预渲染）结束后执行的工作。它适用于不应阻塞响应的任务及其他副作用，例如日志记录和数据分析。

可以在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)（包括 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)）、[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)、[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)以及 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中使用它。

该函数接收一个在响应（或预渲染）结束后执行的回调：

```tsx filename="app/layout.tsx" switcher
import { after } from 'next/server'
// Custom logging function
import { log } from '@/app/utils'

export default function Layout({ children }: { children: React.ReactNode }) {
  after(() => {
    // Execute after the layout is rendered and sent to the user
    log()
  })
  return <>{children}</>
}
```

```jsx filename="app/layout.jsx" switcher
import { after } from 'next/server'
// Custom logging function
import { log } from '@/app/utils'

export default function Layout({ children }) {
  after(() => {
    // Execute after the layout is rendered and sent to the user
    log()
  })
  return <>{children}</>
}
```

> **提示**：`after` 不是[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)，调用它不会使路由变为动态。如果在静态页面中使用，回调会在构建时或页面重新验证时执行。

## 参考 {#reference}

### 参数 {#parameters}

- 一个在响应（或预渲染）结束后执行的回调函数。

### 执行时长 {#duration}

`after` 的运行时长受所在路由的平台默认或已配置的最大执行时长限制。如果平台支持，可以使用 [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/) 路由段配置设置超时限制。

### 持久性 {#durability}

`after` 采用尽力而为的方式：回调在与请求相同的进程中运行，不会重试，并在请求达到 `maxDuration` 或服务器停止时终止。对于必须完成的工作（如发送邮件或处理支付），请使用[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)。

## 提示 {#good-to-know}

- 即使响应没有成功完成，`after` 也会执行，包括抛出错误或调用 `notFound`、`redirect` 的情况。
- 在服务端组件中，可以使用 React 的 [`cache`](https://react.dev/reference/react/cache) 对 `after` 内调用的函数去重。回调会复用渲染期间已经计算的值。参见[使用 React.cache 复用数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#reusing-data-with-reactcache)。
- `after` 可以嵌套在其他 `after` 调用中，例如可以创建包装 `after` 调用的辅助函数，添加额外功能。

## 示例 {#examples}

### 与请求 API 一起使用 {#with-request-apis}

能否在 `after` 内部使用 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 和 [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 等请求 API，取决于调用 `after` 的位置。

#### 在路由处理程序和服务端函数中 {#in-route-handlers-and-server-functions}

在[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)和[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)中使用 `after` 时，可以直接在回调内部调用 `cookies` 和 `headers`。这适合在数据变更或 API 请求后记录活动。例如：

```ts filename="app/api/route.ts" highlight={2,10-16} switcher
import { after } from 'next/server'
import { cookies, headers } from 'next/headers'
import { logUserAction } from '@/app/utils'

export async function POST(request: Request) {
  // Perform mutation
  // ...

  // Log user activity for analytics
  after(async () => {
    const userAgent = (await headers()).get('user-agent') || 'unknown'
    const sessionCookie =
      (await cookies()).get('session-id')?.value || 'anonymous'

    logUserAction({ sessionCookie, userAgent })
  })

  return new Response(JSON.stringify({ status: 'success' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
```

```js filename="app/api/route.js" highlight={2,10-16} switcher
import { after } from 'next/server'
import { cookies, headers } from 'next/headers'
import { logUserAction } from '@/app/utils'

export async function POST(request) {
  // Perform mutation
  // ...

  // Log user activity for analytics
  after(async () => {
    const userAgent = (await headers()).get('user-agent') || 'unknown'
    const sessionCookie =
      (await cookies()).get('session-id')?.value || 'anonymous'

    logUserAction({ sessionCookie, userAgent })
  })

  return new Response(JSON.stringify({ status: 'success' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
```

#### 在服务端组件（页面和布局）中 {#in-server-components-pages-and-layouts}

[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)（包括页面、布局和 `generateMetadata`）**不能**在 `after` 内部使用 `cookies`、`headers` 或其他请求时 API。这是因为 Next.js 需要知道组件树的哪个部分访问了请求数据，以支持[部分预渲染](/zh-doc-nextjs/docs/app/glossary/#partial-prerendering-ppr)和 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)，而 `after` 会在 React 渲染生命周期结束后运行。

如果服务端组件的 `after` 回调需要请求数据，请先读取，再将值传入：

```tsx filename="app/page.tsx" highlight={8-10,12} switcher
import { after } from 'next/server'
import { cookies, headers } from 'next/headers'
import { logUserAction } from '@/app/utils'

export default async function Page() {
  // Read request data before `after` — this is allowed
  // These calls will be read during the component's rendering lifecycle
  const userAgent = (await headers()).get('user-agent') || 'unknown'
  const sessionCookie =
    (await cookies()).get('session-id')?.value || 'anonymous'

  after(() => {
    // Use the values read above
    logUserAction({ sessionCookie, userAgent })
  })

  return <h1>My Page</h1>
}
```

```jsx filename="app/page.jsx" highlight={8-10,12} switcher
import { after } from 'next/server'
import { cookies, headers } from 'next/headers'
import { logUserAction } from '@/app/utils'

export default async function Page() {
  // Read request data before `after` — this is allowed
  // These calls will be read during the component's rendering lifecycle
  const userAgent = (await headers()).get('user-agent') || 'unknown'
  const sessionCookie =
    (await cookies()).get('session-id')?.value || 'anonymous'

  after(() => {
    // Use the values read above
    logUserAction({ sessionCookie, userAgent })
  })

  return <h1>My Page</h1>
}
```

在服务端组件的 `after` 回调中调用 `cookies()` 或 `headers()` 会抛出运行时错误。

#### 使用 Cache Components 时 {#with-cache-components}

使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，访问 `cookies` 或 `headers` 等请求数据的组件必须被 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹，以便页面其余部分能够预渲染为静态 Shell。

可以将此模式与 `after` 结合起来，在动态组件中读取请求数据并传入 `after`：

```tsx filename="app/page.tsx" highlight={18-19,22-24} switcher
import { Suspense } from 'react'
import { after } from 'next/server'
import { cookies } from 'next/headers'
import { logUserAction } from '@/app/utils'

export default function Page() {
  return (
    <>
      <h1>Part of the static shell</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <DynamicContent />
      </Suspense>
    </>
  )
}

async function DynamicContent() {
  const sessionCookie =
    (await cookies()).get('session-id')?.value || 'anonymous'

  // Schedule work after the response is sent
  after(() => {
    logUserAction({ sessionCookie })
  })

  return <p>Your session: {sessionCookie}</p>
}
```

```jsx filename="app/page.jsx" highlight={18-19,22-24} switcher
import { Suspense } from 'react'
import { after } from 'next/server'
import { cookies } from 'next/headers'
import { logUserAction } from '@/app/utils'

export default function Page() {
  return (
    <>
      <h1>Part of the static shell</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <DynamicContent />
      </Suspense>
    </>
  )
}

async function DynamicContent() {
  const sessionCookie =
    (await cookies()).get('session-id')?.value || 'anonymous'

  // Schedule work after the response is sent
  after(() => {
    logUserAction({ sessionCookie })
  })

  return <p>Your session: {sessionCookie}</p>
}
```

在此示例中，`<h1>` 和 `<Suspense>` 的 fallback 都包含在静态 Shell 中。`DynamicContent` 在渲染期间读取 Cookie，并通过闭包将其传入 `after`。由于 `cookies()` 是在 `after` 回调**外部**（组件渲染期间）调用的，因此可以正常工作。

## 平台支持 {#platform-support}

| 部署选项 | 支持情况 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自托管 Next.js 时如何[配置 `after`](/zh-doc-nextjs/docs/app/guides/self-hosting/#after)。

<div id="after-serverless"></div>

:::details[参考：在无服务器平台上支持 after]

在无服务器环境中使用 `after`，要求响应发出后仍等待异步任务完成。在 Next.js 和 Vercel 中，这通过一种名为 `waitUntil(promise)` 的原语实现，它会延长无服务器调用的生命周期，直到传给 [`waitUntil`](https://vercel.com/docs/functions/functions-api-reference#waituntil) 的所有 Promise 都已经敲定。

如果你希望用户能够运行 `after`，则必须提供一个具有类似行为的 `waitUntil` 实现。

调用 `after` 时，Next.js 会以如下方式访问 `waitUntil`：

```jsx
const RequestContext = globalThis[Symbol.for('@next/request-context')]
const contextValue = RequestContext?.get()
const waitUntil = contextValue?.waitUntil
```

这意味着 `globalThis[Symbol.for('@next/request-context')]` 应包含如下对象：

```tsx
type NextRequestContext = {
  get(): NextRequestContextValue | undefined
}

type NextRequestContextValue = {
  waitUntil?: (promise: Promise<any>) => void
}
```

以下是实现示例。

```tsx
import { AsyncLocalStorage } from 'node:async_hooks'

const RequestContextStorage = new AsyncLocalStorage<NextRequestContextValue>()

// Define and inject the accessor that next.js will use
const RequestContext: NextRequestContext = {
  get() {
    return RequestContextStorage.getStore()
  },
}
globalThis[Symbol.for('@next/request-context')] = RequestContext

const handler = (req, res) => {
  const contextValue = { waitUntil: YOUR_WAITUNTIL }
  // Provide the value
  return RequestContextStorage.run(contextValue, () => nextJsHandler(req, res))
}
```

:::

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.1.0` | `after` 成为稳定功能。 |
| `v15.0.0-rc` | 引入 `unstable_after`。 |
