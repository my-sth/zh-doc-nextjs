---
title: "use cache"
slug: "docs/app/api-reference/directives/use-cache"
original: "https://nextjs.org/docs/app/api-reference/directives/use-cache"
sourceHash: "603e2c1ff29e1c263c7266d82472272dde094d618fecf18bf291e90232c40c13"
---

`use cache` 指令允许你将路由、React 组件或函数标记为可缓存。它可以放在文件顶部，表示应缓存该文件中的所有导出项；也可以直接放在函数或组件的开头，缓存其返回值。使用 `use cache` 的函数和组件必须是异步的。

> **提示：**
>
> - 如需使用 Cookie 或请求头，请在缓存作用域外读取，再将其值作为参数传入。这是首选模式。
> - 如果内存缓存不足以满足运行时数据的需求，[`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 允许平台提供专用缓存处理器，但检查缓存需要一次网络往返，通常也需要支付平台费用。
> - 如有合规要求，或无法通过重构将运行时数据作为参数传入 `use cache` 作用域，请参阅 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。

## 用法 {#usage}

`use cache` 属于缓存组件功能。要启用它，请将 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 选项添加到 `next.config.ts` 文件：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

然后，在函数、组件或文件级添加 `use cache`。被缓存的函数和组件必须是异步的：

```tsx
// Function level
export async function getData() {
  'use cache'
  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}

// Component level
export async function MyComponent() {
  'use cache'
  return <></>
}
```

在文件级使用时，每个导出函数都会成为缓存函数，也必须是异步的：

```tsx
// File level
'use cache'

export default async function Page() {
  // ...
}
```

## `use cache` 的工作原理 {#how-use-cache-works}

### 缓存键 {#cache-keys}

缓存条目的键使用其输入的序列化形式生成，包括：

1. **函数 ID**：对函数在代码库中的位置及签名计算的安全哈希值。
2. **可序列化的参数**：组件的 props 或函数参数。
3. **实现**：对缓存函数所在模块、该模块导入的模块以及 Next.js 版本计算的哈希值。编辑这些代码或升级 Next.js 会使该函数的缓存条目失效。
4. **运行时环境变量**：对缓存代码在运行时读取的环境变量的值计算的哈希值。
5. **HMR 刷新哈希值**（仅开发环境）：在热模块替换时使缓存失效。

Next.js 在使用 Turbopack 的生产构建中计算实现哈希值。在开发环境中、使用 webpack 时，或者缓存代码以无法静态分析的方式读取 `process.env` 时（例如 `process.env[key]`），缓存键包含构建 ID，而不是实现哈希值和环境变量，因此新的构建会使所有缓存条目失效。如果配置了 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/)，计算缓存键时将用它替代构建 ID。

当缓存函数引用外部作用域中的变量时，这些变量会被自动捕获并绑定为参数，从而成为缓存键的一部分。

```tsx filename="lib/data.ts"
async function Component({ userId }: { userId: string }) {
  const getData = async (filter: string) => {
    'use cache'
    // Cache key includes both userId (from closure) and filter (argument)
    const res = await fetch(
      `https://api.example.com/users/${userId}/data?filter=${filter}`
    )
    return res.json()
  }

  return getData('active')
}
```

在上述代码片段中，`userId` 从外部作用域捕获，而 `filter` 作为参数传入，因此两者都会成为 `getData` 函数缓存键的一部分。这意味着不同的用户和筛选条件组合将拥有各自的缓存条目。

> **提示：** 当缓存函数读取[根路由参数](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/)时，只有它实际读取的那些参数才会成为缓存键的一部分。

### 缓存输出 {#cache-output}

对于相同的输入，缓存函数会产生相同的输出。第一次使用给定输入调用函数时，会执行函数体并保存其输出。此后，只要缓存条目仍然有效，使用相同输入的每次调用都会复用这一输出，无论是在同一轮渲染中还是跨请求。

输出由[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)存储，默认存储在[内存中](#runtime-caching-considerations)，并持续有效，直到它们[重新验证](#revalidation)。

```tsx filename="lib/orders.ts"
import { cacheLife } from 'next/cache'

export async function getOrderSummary(accountId: string) {
  'use cache'
  cacheLife('hours')

  const orders = await getOrders(accountId)
  const totals = await getOrderTotals(accountId)

  return { orders, totals }
}

export async function getOrders(accountId: string) {
  'use cache'
  cacheLife('hours')

  return db.orders.findMany({ where: { accountId } })
}

export async function getOrderTotals(accountId: string) {
  return db.orders.aggregate({ where: { accountId }, _sum: { amount: true } })
}
```

在上面的示例中，每个 `accountId` 都有自己的 `getOrderSummary` 缓存条目，其中保存该函数返回的序列化 `{ orders, totals }` 对象。对 `getOrders` 的调用也有自己的条目，以相同的 `accountId` 为键。如果此前的一次调用（通过汇总函数或直接调用）已填充了相应条目，就不会执行 `db.orders.findMany`，这些订单会成为汇总函数输出的一部分。有关内部缓存的有效期如何影响包含它的缓存条目，请参阅[嵌套缓存行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#nested-caching-behavior)。

请注意，`getOrderTotals` 并未缓存。导出它是为了让应用的其他部分能够在非缓存作用域中读取最新的汇总数据。不过，在 `getOrderSummary` 内部，只有该函数按照其中设置的 `'hours'` 有效期执行时，才会运行汇总查询。

使用[缓存组件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)时，预渲染会填充条目并继续渲染，因此该输出会成为路由[静态外壳](/zh-doc-nextjs/docs/app/getting-started/caching/#prerendering)的一部分，也可以成为其[预取](/zh-doc-nextjs/docs/app/getting-started/caching/#prefetching)内容的一部分。如果缓存有效期过短，无法安全地存储，则会留下一个在请求时解析的空缺。有关阈值，请参阅[预渲染行为](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#prerendering-behavior)。

## 序列化 {#serialization}

缓存函数的参数和返回值必须是可序列化的。

完整参考请参阅：

- [可序列化的参数](https://react.dev/reference/rsc/use-server#serializable-parameters-and-return-values)：使用 **React 服务端组件**的序列化机制。
- [可序列化的返回值类型](https://react.dev/reference/rsc/use-client#serializable-types)：使用 **React 客户端组件**的序列化机制。

> **提示：** 参数和返回值采用不同的序列化系统。服务端组件的序列化（用于参数）比客户端组件的序列化（用于返回值）更严格。这意味着你可以返回 JSX 元素，但不能将它们作为参数接收，除非使用透传模式。

### 支持的类型 {#supported-types}

**参数：**

- 原始类型：`string`、`number`、`boolean`、`null`、`undefined`
- 普通对象：`{ key: value }`
- 数组：`[1, 2, 3]`
- Date、Map、Set、TypedArray、ArrayBuffer
- React 元素（仅允许透传）

**返回值：**

- 与参数支持的类型相同，另外还支持 JSX 元素。

### 不支持的类型 {#unsupported-types}

- 类实例
- 函数（透传除外）
- Symbol、WeakMap、WeakSet
- URL 实例

```tsx filename="app/components/user-card.tsx"
// Valid - primitives and plain objects
async function UserCard({
  id,
  config,
}: {
  id: string
  config: { theme: string }
}) {
  'use cache'
  return <div>{id}</div>
}

// Invalid - class instance
async function UserProfile({ user }: { user: UserClass }) {
  'use cache'
  // Error: Cannot serialize class instance
  return <div>{user.name}</div>
}
```

### 透传（不可序列化的参数） {#pass-through-non-serializable-arguments}

只要**不检查其中的内容**，你就可以接收不可序列化的值。这样便可以使用 `children` 和服务端操作（Server Actions）的组合模式：

```tsx filename="app/components/cached-wrapper.tsx"
async function CachedWrapper({ children }: { children: ReactNode }) {
  'use cache'
  // Don't read or modify children - just pass it through
  return (
    <div className="wrapper">
      <header>Cached Header</header>
      {children}
    </div>
  )
}

// Usage: children can be dynamic
export default function Page() {
  return (
    <CachedWrapper>
      <DynamicComponent /> {/* Not cached, passed through */}
    </CachedWrapper>
  )
}
```

也可以通过缓存组件透传服务端操作：

```tsx filename="app/components/cached-form.tsx"
async function CachedForm({ action }: { action: () => Promise<void> }) {
  'use cache'
  // Don't call action here - just pass it through
  return <form action={action}>{/* ... */}</form>
}
```

### 抛出的错误 {#thrown-errors}

在缓存函数内部抛出的错误会跨越一个序列化边界，即使是在服务端由另一个函数捕获也是如此。调用方收到的是重新构造的错误。自定义错误类及属性（如 `code` 或 `status`）不会保留，因此 `error instanceof CustomError` 这样的检查将失败。

在开发环境中，错误保留原始的 `name`、`message` 和堆栈，以供调试。在生产环境中，原始错误的名称和消息会被通用错误替换，并包含一个 `digest`，用于与服务端日志中的原始错误关联。

对于[预期内的失败](/zh-doc-nextjs/docs/app/getting-started/error-handling/#handling-expected-errors)，请返回一个可序列化的值，例如 `{ ok: false, code: 'NOT_FOUND' }`，然后在调用方根据返回值进行分支处理。

## 限制 {#constraints}

缓存函数在隔离的环境中执行。以下限制确保缓存行为可预测且安全。

### 请求时 API {#request-time-apis}

缓存函数和组件**不能**访问 `cookies()`、`headers()` 或 `searchParams` 等运行时 API，并且此限制会沿调用栈生效：如果缓存函数调用的辅助函数读取了其中任何一个 API，就会以相同的方式失败，并抛出 [`next-request-in-use-cache`](https://nextjs.org/docs/messages/next-request-in-use-cache) 错误。对于动态渲染的路由，这会在路由运行时显现，因此可能通过 `next build`，却在 `next start` 运行时失败。在缓存作用域之外读取这些值，再作为参数传入。

### 运行时缓存的注意事项 {#runtime-caching-considerations}

尽管 `use cache` 的主要设计目标是将非缓存数据纳入静态外壳，但它也可以通过内存中的 LRU（Least Recently Used，最近最少使用）存储在运行时缓存数据。

使用默认的内存处理器时，运行时缓存行为取决于你的托管环境：

| 环境 | 运行时缓存行为 |
| --- | --- |
| **Serverless（无服务器）** | 缓存条目通常不会在请求之间（每个请求可能由不同实例处理）或重新验证期间持久保留。构建时缓存正常工作。 |
| **自托管** | 缓存条目在请求之间持久保留。通过 [`cacheMaxMemorySize`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheMaxMemorySize/) 控制缓存大小。 |

例如，在 Serverless 环境中，两个页面共享的缓存函数会在每次静态外壳重新验证时执行；而在自托管或具有持久内存的环境中，只要缓存输出仍然新鲜，就会被复用。

有关在多个服务端实例之间使标签失效的问题，请参阅[分布式标签协调](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/#distributed-tag-coordination)。

托管服务商可以替换默认的缓存处理器，其中有些服务商不会在运行时存储 `use cache` 的输出。在预渲染期间计算出的值仍会被后续请求复用，但请求时计算出的值不会被复用。有关运行时缓存行为，请查看你的托管服务商的文档。

如果默认内存缓存不够用，或服务商不存储运行时输出，可以考虑 **[`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)**，它允许平台提供专用的缓存处理器（如 Redis 或 KV 数据库）。这样可以减少无法按你的总流量进行扩容的数据源所承受的访问请求，但会带来一定的成本（存储、网络延迟、平台费用）。

> [!NOTE]
> 使用默认内存处理器时，Serverless 实例是短暂存在的，因此缓存条目可能不会在请求之间得到复用，这一点与 `use cache: remote` 不同。新的部署也会丢失内存缓存条目，而持久化缓存处理器中的条目可以继续复用。请参阅[跨部署持久化](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#persistence-across-deploys)。

极少数情况下，出于合规要求或无法重构代码以将运行时数据作为参数传入 `use cache` 作用域，你可能需要使用 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。

### 草稿模式 {#draft-mode}

启用[草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)后，所有缓存函数和组件都会在每次请求时重新执行，并且结果不会保存到缓存。这样无需对缓存代码做任何修改，就可以确保草稿内容始终是最新的。

你可以在 `use cache` 作用域内从 [`draftMode()`](/zh-doc-nextjs/docs/app/api-reference/functions/draft-mode/) 读取 `isEnabled`；不过，即使草稿模式处于激活状态，也不允许使用 `cookies()` 和 `headers()` 等其他运行时 API。推荐模式请参阅[向缓存函数传递运行时值](/zh-doc-nextjs/docs/app/getting-started/caching/#passing-runtime-values-to-cached-functions)。

```tsx filename="app/components/content.tsx"
import { draftMode } from 'next/headers'

async function Content() {
  'use cache'

  const { isEnabled } = await draftMode()
  const url = isEnabled
    ? 'https://draft.example.com/content'
    : 'https://production.example.com/content'

  const data = await fetch(url)
  return <article>{/* ... */}</article>
}
```

在缓存指令作用域内调用 `enable()` 或 `disable()` 同样会抛出错误。草稿模式只能在[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)或[服务端操作](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)中切换。

### React.cache 的隔离 {#reactcache-isolation}

[`React.cache`](https://react.dev/reference/react/cache) 在 `use cache` 边界内的隔离作用域中运行。在 `use cache` 函数外部通过 `React.cache` 存储的值，在该函数内部不可见。

这意味着你不能使用 `React.cache` 向 `use cache` 作用域传递数据：

```tsx
import { cache } from 'react'

const store = cache(() => ({ current: null as string | null }))

function Parent() {
  const shared = store()
  shared.current = 'value from parent'
  return <Child />
}

async function Child() {
  'use cache'
  const shared = store()
  // shared.current is null, not 'value from parent'
  // use cache has its own isolated React.cache scope
  return <div>{shared.current}</div>
}
```

这种隔离确保缓存函数具有可预测、自包含的行为。如需向 `use cache` 作用域传递数据，请使用函数参数。

## 运行时的 `use cache` {#use-cache-at-runtime}

在**服务端**，缓存条目存储在内存中，并遵循 `cacheLife` 配置中的 `revalidate` 和 `expire` 时间。你可以在 `next.config.js` 文件中配置 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)，自定义缓存存储方式。

在**客户端**，来自服务端缓存的内容会在浏览器内存中保存 `stale` 时间所定义的时长。无论如何配置，客户端路由器都会强制执行**至少 30 秒的 stale 时间**。

`x-nextjs-stale-time` 响应头将缓存有效期从服务端告知客户端，以确保双方行为协调一致。

## 重新验证 {#revalidation}

缓存函数根据其 `cacheLife` 配置档中的 `revalidate` 和 `expire` 时间进行重新验证，或者通过标签进行按需重新验证。这两种方式并不互斥，并且经常搭配使用：

- **[基于时间](#time-based-revalidation)**：通过 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 在设定时长后自动刷新。
- **[按需](#on-demand-revalidation)**：通过 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 和 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 或 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)，在数据变更后使缓存失效。

例如，一篇博客文章仅在作者编辑后才会发生变化，可以使用 `max` 这样的较长 `cacheLife` 并设置 `cacheTag`，然后在保存文章时按需使缓存失效。而每天不断更新的近期文章列表，可以使用 `hours` 等更短的配置档自动刷新，无需手动使缓存失效。

### 基于时间的重新验证 {#time-based-revalidation}

在每个 `use cache` 作用域中使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 显式设置缓存有效期。这样，缓存行为在调用位置清晰可见，而不依赖 `default` 配置档或周围的缓存。

```tsx filename="lib/data.ts"
import { cacheLife } from 'next/cache'

async function getData() {
  'use cache'
  cacheLife('hours') // Use built-in 'hours' profile
  const res = await fetch('https://api.example.com/data')
  return res.json()
}
```

如果省略 `cacheLife`，就会应用 `default` 配置档，且缓存有效期在调用位置不再是显式的：

- **stale**：5 分钟（客户端）
- **revalidate**：15 分钟（服务端）
- **expire**：永远不会因时间而过期

```tsx filename="lib/data.ts"
async function getData() {
  'use cache'
  // Implicitly uses the 'default' profile
  const res = await fetch('https://api.example.com/data')
  return res.json()
}
```

将一个短期的 use cache 嵌套在没有显式 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 的缓存中，会导致构建在预渲染期间失败。有关规则及修复方法，请参阅[嵌套的短期缓存](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#nested-short-lived-caches)。

### 按需重新验证 {#on-demand-revalidation}

使用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)、[`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 进行按需缓存失效：

```tsx filename="lib/data.ts"
import { cacheTag } from 'next/cache'

async function getProducts() {
  'use cache'
  cacheTag('products')
  const res = await fetch('https://api.example.com/products')
  return res.json()
}
```

```tsx filename="app/actions.ts"
'use server'

import { updateTag } from 'next/cache'

export async function updateProduct() {
  await db.products.update(...)
  updateTag('products') // Invalidates all 'products' caches
}
```

`cacheLife` 和 `cacheTag` 均贯通了客户端和服务端的缓存层。这意味着，你在一个地方配置缓存语义，它们就会在各处生效。

## 示例 {#examples}

### 使用 `use cache` 缓存函数的输出 {#caching-function-output-with-use-cache}

你可以向任何异步函数添加 `use cache`，而不限于组件和路由。例如，你可能希望缓存网络请求、数据库查询或耗时的计算。

```tsx filename="app/actions.ts" highlight={2} switcher
export async function getData() {
  'use cache'

  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

```jsx filename="app/actions.js" highlight={2} switcher
export async function getData() {
  'use cache'

  const res = await fetch('https://api.example.com/data')
  const data = await res.json()
  return data
}
```

[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 不应用[指令转换](/zh-doc-nextjs/docs/app/api-reference/directives/)，因此 `use cache` 在 Proxy 中不起作用。在应用的其他位置定义的缓存函数，由 Proxy 导入时会作为普通函数运行。

如果在该函数中调用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 或 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)，则会抛出错误，因为 Proxy 不会创建缓存作用域。

### 使用 `use cache` 缓存组件的输出 {#caching-a-components-output-with-use-cache}

你可以在组件级使用 `use cache`，以缓存该组件内执行的任何数据获取或计算操作。只要序列化的 props 在每个实例中产生相同的值，就会复用相应缓存条目。

```tsx filename="app/components/bookings.tsx" highlight={2} switcher
export async function Bookings({ type = 'haircut' }: BookingsProps) {
  'use cache'
  async function getBookingsData() {
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    return data
  }
  return //...
}

interface BookingsProps {
  type: string
}
```

```jsx filename="app/components/bookings.js" highlight={2} switcher
export async function Bookings({ type = 'haircut' }) {
  'use cache'
  async function getBookingsData() {
    const response = await fetch(
      `https://api.example.com/bookings?type=${encodeURIComponent(type)}`
    )
    const data = await response.json()
    return data
  }
  return //...
}
```

### 交错嵌套 {#interleaving}

在 React 中，使用 `children` 或插槽进行组合是构建灵活组件的常用模式。使用 `use cache` 时，你依然可以按这种方式组合 UI。返回的 JSX 中作为 `children` 或其他用于组合的插槽包含的任何内容，都会直接透传缓存组件，而不影响该组件的缓存条目。

只要没有在可缓存函数自身的函数体中直接引用任何 JSX 插槽，它们在返回输出中的存在就不会影响缓存条目。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  const uncachedData = await getData()
  return (
    // Pass compositional slots as props, e.g. header and children
    <CacheComponent header={<h1>Home</h1>}>
      {/* DynamicComponent is provided as the children slot */}
      <DynamicComponent data={uncachedData} />
    </CacheComponent>
  )
}

async function CacheComponent({
  header, // header: a compositional slot, injected as a prop
  children, // children: another slot for nested composition
}: {
  header: ReactNode
  children: ReactNode
}) {
  'use cache'
  const res = await fetch('https://api.example.com/cached-data')
  const cachedData = await res.json()
  return (
    <div>
      {header}
      <PrerenderedComponent data={cachedData} />
      {children}
    </div>
  )
}
```

```jsx filename="app/page.js" switcher
export default async function Page() {
  const uncachedData = await getData()
  return (
    // Pass compositional slots as props, e.g. header and children
    <CacheComponent header={<h1>Home</h1>}>
      {/* DynamicComponent is provided as the children slot */}
      <DynamicComponent data={uncachedData} />
    </CacheComponent>
  )
}

async function CacheComponent({
  header, // header: a compositional slot, injected as a prop
  children, // children: another slot for nested composition
}) {
  'use cache'
  const res = await fetch('https://api.example.com/cached-data')
  const cachedData = await res.json()
  return (
    <div>
      {header}
      <PrerenderedComponent data={cachedData} />
      {children}
    </div>
  )
}
```

你还可以将服务端操作通过缓存组件透传给客户端组件，而无需在可缓存函数内部调用它们。

```tsx filename="app/page.tsx" switcher
import ClientComponent from './ClientComponent'

export default async function Page() {
  const performUpdate = async () => {
    'use server'
    // Perform some server-side update
    await db.update(...)
  }

  return <CachedComponent performUpdate={performUpdate} />
}

async function CachedComponent({
  performUpdate,
}: {
  performUpdate: () => Promise<void>
}) {
  'use cache'
  // Do not call performUpdate here
  return <ClientComponent action={performUpdate} />
}
```

```jsx filename="app/page.js" switcher
import ClientComponent from './ClientComponent'

export default async function Page() {
  const performUpdate = async () => {
    'use server'
    // Perform some server-side update
    await db.update(...)
  }

  return <CachedComponent performUpdate={performUpdate} />
}

async function CachedComponent({ performUpdate }) {
  'use cache'
  // Do not call performUpdate here
  return <ClientComponent action={performUpdate} />
}
```

```tsx filename="app/ClientComponent.tsx" switcher
'use client'

export default function ClientComponent({
  action,
}: {
  action: () => Promise<void>
}) {
  return <button onClick={action}>Update</button>
}
```

```jsx filename="app/ClientComponent.js" switcher
'use client'

export default function ClientComponent({ action }) {
  return <button onClick={action}>Update</button>
}
```

### 使用 `use cache` 缓存模块的导出项 {#caching-a-modules-exports-with-use-cache}

将指令放在文件顶部，可以覆盖每个导出项，而不必在每个导出项中重复声明。它所覆盖的每个导出函数必须是异步的。

```tsx filename="app/lib/reports.ts"
'use cache'

export async function getMonthlyTotals(accountId: string) {
  return db.orders.aggregate({ where: { accountId }, _sum: { amount: true } })
}

export async function getTopProducts() {
  return db.products.findMany({ orderBy: { sales: 'desc' }, take: 10 })
}
```

框架函数的导出项与其他导出项一样受到该指令的覆盖，因此在这样的文件中，[`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 和 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 必须是异步的。

> **提示：**
>
> - 当缓存指令（`use cache`、[`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 或 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)）位于文件顶部时，你可以将其导出的函数导入客户端组件并直接调用；它们在服务端运行并返回结果，类似于[服务端函数](/zh-doc-nextjs/docs/app/glossary/#server-function)。建议在服务端调用缓存函数，再通过 props 向下传递结果。
> - 仅有导出的函数可供客户端组件使用。其他导出项（如常量和对象）会从客户端所接收的内容中移除，因此导入它们会导致构建失败，并提示“export doesn't exist”（导出项不存在）。请将共享值移到没有该指令的单独文件中。

### 使用 `use cache` 缓存路由段的输出 {#caching-a-route-segments-output-with-use-cache}

`page` 或 `layout` 文件也是模块，因此其中的文件级指令遵循相同的规则。每个路由段都是独立的入口点，并独立缓存。若要预渲染整个路由，应在其渲染的每个路由段文件顶部添加 `use cache`：`page`、`layout`，以及任何[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)插槽。

```tsx filename="app/layout.tsx" switcher
'use cache'

export default async function Layout({ children }: { children: ReactNode }) {
  return <div>{children}</div>
}
```

```jsx filename="app/layout.js" switcher
'use cache'

export default async function Layout({ children }) {
  return <div>{children}</div>
}
```

缓存的 `layout` 不会缓存它渲染的 `children`，因为插槽会直接透传而不影响其缓存条目。请参阅[交错嵌套](#interleaving)。

```tsx filename="app/page.tsx" switcher
'use cache'

async function Users() {
  const res = await fetch('https://api.example.com/users')
  const users = await res.json()
  // loop through users
}

export default async function Page() {
  return (
    <main>
      <Users />
    </main>
  )
}
```

```jsx filename="app/page.js" switcher
'use cache'

async function Users() {
  const res = await fetch('https://api.example.com/users')
  const users = await res.json()
  // loop through users
}

export default async function Page() {
  return (
    <main>
      <Users />
    </main>
  )
}
```

## 故障排查 {#troubleshooting}

### 调试缓存行为 {#debugging-cache-behavior}

#### 详细日志 {#verbose-logging}

设置 `NEXT_PRIVATE_DEBUG_CACHE=1`，启用详细的缓存日志：

```bash
NEXT_PRIVATE_DEBUG_CACHE=1 npm run dev
# or for production
NEXT_PRIVATE_DEBUG_CACHE=1 npm run start
```

> **提示：** 此环境变量还会记录 ISR 及其他缓存机制的日志。有关更多详情，请参阅[验证正确的生产环境行为](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/#verifying-correct-production-behavior)。

#### 控制台日志重放 {#console-log-replays}

在开发环境中，来自缓存函数的控制台日志会带有 `Cache` 前缀。

### 构建卡住（缓存超时） {#build-hangs-cache-timeout}

如果构建卡住，说明你正在访问在 `use cache` 边界之外创建、解析为未缓存数据或运行时数据的 Promise。缓存函数正在等待无法在构建期间解析的数据，从而导致超时，默认在 54 秒后发生。

构建超时时，你将看到以下错误消息（表示函数在预渲染期间耗时过长，通常是因为传入了未解析的请求特定参数；应先解析数据，再只传入所需的值）：

> Error: Route "/blog/[slug]": A `"use cache"` function took too long during prerendering. The most common cause is passing unresolved request-specific arguments, such as `params` or `searchParams`, into the cached function. Resolve the data before calling the function and pass only the values you need.

常见原因包括：将这样的 Promise 作为 props 传入，通过闭包访问它们，或者从共享存储（Map）中取出它们。

> **提示：** 在 `use cache` 内部直接调用 `cookies()` 或 `headers()` 会立即抛出[另一种错误](https://nextjs.org/docs/messages/next-request-in-use-cache)，而不是超时。

**将运行时数据的 Promise 作为 props 传入：**

```tsx filename="app/page.tsx"
import { cookies } from 'next/headers'
import { Suspense } from 'react'

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Dynamic />
    </Suspense>
  )
}

async function Dynamic() {
  const cookieStore = cookies()
  return <Cached promise={cookieStore} /> // Build hangs
}

async function Cached({ promise }: { promise: Promise<unknown> }) {
  'use cache'
  const data = await promise // Waits for runtime data during build
  return <p>..</p>
}
```

在 `Dynamic` 组件中等待 `cookies` 存储就绪，然后将一个 Cookie 值传入 `Cached` 组件。

**共享去重存储：**

```tsx filename="app/page.tsx"
// Problem: Map stores dynamic Promises, accessed by cached code
import { Suspense } from 'react'

const cache = new Map<string, Promise<string>>()

export default function Page() {
  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <Dynamic id="data" />
      </Suspense>
      <Cached id="data" />
    </>
  )
}

async function Dynamic({ id }: { id: string }) {
  // Stores dynamic Promise in shared Map
  cache.set(
    id,
    fetch(`https://api.example.com/${id}`).then((r) => r.text())
  )
  return <p>Dynamic</p>
}

async function Cached({ id }: { id: string }) {
  'use cache'
  return <p>{await cache.get(id)}</p> // Build hangs - retrieves dynamic Promise
}
```

使用 Next.js 内置的 `fetch()` 去重机制，或为缓存与非缓存上下文分别使用独立的 Map。

## 平台支持 {#platform-support}

| 部署选项 | 是否支持 |
| --- | --- |
| [Node.js 服务端](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自托管 Next.js 时如何[配置缓存](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `"use cache"` 已稳定，并通过缓存组件功能启用。 |
| `v15.0.0` | `"use cache"` 作为实验性功能引入。 |

## 相关 {#related}

查看相关 API 参考。

- [use cache: private](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)：了解如何使用 “use cache: private” 指令缓存访问运行时请求 API 的函数。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/)：了解如何在 Next.js 中设置 cacheLife 配置。
- [cacheHandlers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)：为 Next.js 中的 use cache 指令配置自定义缓存处理器。
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)：了解如何使用 cacheTag 函数管理 Next.js 应用中的缓存失效。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)：了解如何使用 cacheLife 函数为缓存函数或组件设置缓存过期时间。
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：revalidateTag 函数的 API 参考。
