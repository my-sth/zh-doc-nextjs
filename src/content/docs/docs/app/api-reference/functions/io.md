---
title: "io"
slug: "docs/app/api-reference/functions/io"
original: "https://nextjs.org/docs/app/api-reference/functions/io"
sourceHash: "f17c8ad43897695159cf1f939370f183b279912d6cd03c2e4626e14765da674f"
---

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，Next.js 需要你决定：像 `new Date()` 或 `Math.random()` 这样的同步值是捕获一次并为每位访问者复用，还是针对每次请求重新生成。

若要在[静态外壳](/zh-doc-nextjs/docs/app/glossary/#static-shell)中捕获该值，请将其包裹在 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 中。若要将值排除在静态外壳之外，请使用 `await io()`，它会在预渲染期间挂起。

在请求期间、缓存作用域内、浏览器中，以及未使用 Cache Components 的应用（包括 Pages Router）中，调用 `io()` 会立即解析完成。

## 用法 {#usage}

调用 `io()` 告知 Next.js，接下来会执行 IO 操作。

在服务器组件中，读取 `new Date()`、`Math.random()`、`crypto.randomUUID()` 等值，或使用 [`node:sqlite`](https://nodejs.org/api/sqlite.html) 等同步数据库驱动之前，请调用 `await io()`：

```tsx filename="app/page.tsx" highlight={13} switcher
import { Suspense } from 'react'
import { io } from 'next/cache'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CurrentTime />
    </Suspense>
  )
}

async function CurrentTime() {
  await io()
  return <p>{new Date().toISOString()}</p>
}
```

```jsx filename="app/page.js" highlight={13} switcher
import { Suspense } from 'react'
import { io } from 'next/cache'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CurrentTime />
    </Suspense>
  )
}

async function CurrentTime() {
  await io()
  return <p>{new Date().toISOString()}</p>
}
```

此路由中，`CurrentTime` 包裹在 `<Suspense>` 边界中；预渲染期间，`await io()` 会挂起，fallback 会随静态外壳一起发送。如果 `CurrentTime` 改为在 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域内渲染，`io()` 将不执行任何操作，值会被捕获到静态外壳中，也无需 `<Suspense>` 边界。

在客户端组件中，在读取 `Date.now()` 等同步数据源之前，请结合 React 的 [`use`](https://react.dev/reference/react/use) Hook 调用 `io()`。客户端组件在 SSR 期间会在服务器上预渲染；否则该读取操作的结果会被包含在静态外壳中：

```tsx filename="app/components.tsx" highlight={6} switcher
'use client'
import { use } from 'react'
import { io } from 'next/cache'

export function CurrentTime() {
  use(io())
  // Runs at request time after `io()`
  // eslint-disable-next-line react-hooks/purity
  return <div>{Date.now()}</div>
}
```

```jsx filename="app/components.js" highlight={6} switcher
'use client'
import { use } from 'react'
import { io } from 'next/cache'

export function CurrentTime() {
  use(io())
  // Runs at request time after `io()`
  // eslint-disable-next-line react-hooks/purity
  return <div>{Date.now()}</div>
}
```

## 何时不需要 `io()` {#when-you-dont-need-io}

如果操作本身已经会挂起预渲染，例如 `<Suspense>` 内的未缓存 `fetch` 或异步数据库查询，就不需要在其之前额外调用 `io()`。

### 在请求数据之后进行同步 IO {#synchronous-io-after-request-data}

构建时预渲染期间，等待 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 或 [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 会在后续代码执行前挂起。使用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/) 时，这些 API 可在运行时预渲染期间解析完成。在调用这些 API 后未缓存地读取时间或随机数，即使位于 `<Suspense>` 内也仍可能触发预渲染错误。

请在同步读取之前或调用执行该读取的辅助函数之前调用 `await io()`。若希望辅助函数仍可参与运行时预取，则[在 `use cache` 作用域之外读取所需的请求值，并将它们作为参数传入](/zh-doc-nextjs/docs/app/getting-started/caching/#passing-runtime-values-to-cached-functions)。将同步读取包含在缓存作用域内。

## `io()` 与 `connection()` 的区别 {#how-io-differs-from-connection}

与 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 不同，`io()` 也适用于 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域，在其中会立即解析完成，因此调用它的函数既可运行在缓存代码中，也可运行在未缓存代码中。在缓存作用域内调用 `connection()` 会抛出错误。在缓存作用域之外，二者行为相同：后续代码被排除在所有预渲染之外，无论预渲染发生在构建时还是用于[预取](/zh-doc-nextjs/docs/app/guides/prefetching/)。优先使用 `io()`，仅在需要等待真实用户请求时使用 `connection()`。

## 参考 {#reference}

### 类型 {#type}

```ts
function io(): Promise<void>
```

### 参数 {#parameters}

- 函数不接受参数。

### 返回值 {#returns}

返回 `Promise<void>`。启用 Cache Components 后，等待该 Promise 会停止预渲染，从而将后续代码排除在预渲染输出之外。在其他所有上下文（真实请求、缓存作用域、[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)、浏览器及未使用 Cache Components 的路由）中，它都会立即解析完成。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | 添加 `io`。 |
