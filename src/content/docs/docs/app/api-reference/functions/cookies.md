---
title: "cookies"
slug: "docs/app/api-reference/functions/cookies"
original: "https://nextjs.org/docs/app/api-reference/functions/cookies"
sourceHash: "74c0f7ee6c644cc01e0c3206af6cf871600348c97a80d77221f33bc787013e10"
---

`cookies` 是一个**异步**函数，允许你在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中读取 HTTP 传入请求的 Cookie，并在[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中读写传出请求的 Cookie。

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

```js filename="app/page.js" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

## 参考 {#reference}

### 方法 {#methods}

可以使用以下方法：

| 方法 | 返回类型 | 说明 |
| --- | --- | --- |
| `get('name')` | 对象 | 接收 Cookie 名称，返回包含名称和值的对象。 |
| `getAll()` | 对象数组 | 返回所有名称匹配的 Cookie 的列表。 |
| `has('name')` | 布尔值 | 接收 Cookie 名称，根据 Cookie 是否存在返回布尔值。 |
| `set(name, value, options)` | - | 接收 Cookie 名称、值和选项，并设置传出请求的 Cookie。 |
| `delete(name)` | - | 接收 Cookie 名称并删除该 Cookie。 |
| `toString()` | 字符串 | 返回 Cookie 的字符串表示。 |

### 选项 {#options}

设置 Cookie 时，支持 `options` 对象的以下属性：

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `name` | 字符串 | 指定 Cookie 的名称。 |
| `value` | 字符串 | 指定要存储在 Cookie 中的值。 |
| `expires` | Date | 定义 Cookie 过期的确切日期。 |
| `maxAge` | 数字 | 设置 Cookie 的生命周期（单位为秒）。 |
| `domain` | 字符串 | 指定 Cookie 可用的域。 |
| `path` | 字符串，默认值：`'/'` | 将 Cookie 的作用范围限制为域内的特定路径。 |
| `secure` | 布尔值 | 确保 Cookie 只通过 HTTPS 连接发送，以提高安全性。 |
| `httpOnly` | 布尔值 | 将 Cookie 限制于 HTTP 请求，防止客户端访问。 |
| `sameSite` | 布尔值、`'lax'`、`'strict'`、`'none'` | 控制 Cookie 的跨站请求行为。 |
| `priority` | 字符串（`"low"`、`"medium"`、`"high"`） | 指定 Cookie 的优先级。 |
| `partitioned` | 布尔值 | 指示 Cookie 是否为[分区 Cookie](https://github.com/privacycg/CHIPS)。 |

唯一拥有默认值的选项是 `path`。

有关这些选项的更多信息，请参阅 [MDN 文档](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)。

## 提示 {#good-to-know}

- `cookies` 是返回 Promise 的**异步**函数。必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数来访问 Cookie。
  - 在第 14 版及更早版本中，`cookies` 是同步函数。为帮助实现向后兼容，在 Next.js 15 中仍可以同步访问它，但未来会弃用这种行为。
- `cookies` 是一种[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)，其返回值无法预先知道。
- 使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界内调用 `cookies()` 将仅在请求时流式传输该子树，路由的其余部分则进行预渲染。在边界之外调用它会阻止路由预渲染。有关修复方式，参见 [Next.js 在预渲染期间遇到运行时数据](https://nextjs.org/docs/messages/blocking-prerender-runtime)。
- 未启用 Cache Components 时，在布局或页面中使用 `cookies` 会使路由进入[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)。
- `.delete` 方法只能在以下条件下调用：
  - 在[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中。
  - Cookie 必须属于调用 `.set` 时的同一个域。对于通配符域，具体子域必须完全匹配。此外，代码必须在与要删除的 Cookie 相同的协议（HTTP 或 HTTPS）上执行。
- HTTP 不允许在流式传输开始后设置 Cookie，因此必须在[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中使用 `.set`。

## 理解服务端组件中的 Cookie 行为 {#understanding-cookie-behavior-in-server-components}

在服务端组件中使用 Cookie 时，需要理解 Cookie 本质上是一种客户端存储机制：

- **读取 Cookie** 可以在服务端组件中工作，因为你访问的是客户端浏览器通过 HTTP 请求头发送给服务器的 Cookie 数据。
- **设置 Cookie** 在服务端组件渲染期间不受支持。要修改 Cookie，请从客户端调用服务端函数，或使用路由处理程序。

服务器只能通过 `Set-Cookie` 响应头发送指令，告诉浏览器存储 Cookie，真正的存储发生在客户端。这就是为什么会修改状态的 Cookie 操作（`.set`、`.delete`）必须在服务端函数或路由处理程序中执行，以便正确设置响应头。

## 理解服务端函数中的 Cookie 行为 {#understanding-cookie-behavior-in-server-functions}

在服务端函数中设置或删除 Cookie 后，当该函数被用作 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/#what-are-server-functions)（例如传给表单的 `action` prop）时，Next.js 可以在一次服务端往返中同时返回更新后的 UI 和新数据。参见[缓存和重新验证](/zh-doc-nextjs/docs/app/getting-started/caching/)。

UI 不会被卸载，但依赖来自服务端的数据的 Effect 会重新运行。

如果还需要刷新缓存数据，请在函数内调用 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)。

## 示例 {#examples}

### 获取一个 Cookie {#getting-a-cookie}

可以使用 `(await cookies()).get('name')` 方法获取单个 Cookie：

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')
  return '...'
}
```

### 获取所有 Cookie {#getting-all-cookies}

可以使用 `(await cookies()).getAll()` 方法获取名称匹配的所有 Cookie。如果未指定 `name`，则返回所有可用的 Cookie。

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  return cookieStore.getAll().map((cookie) => (
    <div key={cookie.name}>
      <p>Name: {cookie.name}</p>
      <p>Value: {cookie.value}</p>
    </div>
  ))
}
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  return cookieStore.getAll().map((cookie) => (
    <div key={cookie.name}>
      <p>Name: {cookie.name}</p>
      <p>Value: {cookie.value}</p>
    </div>
  ))
}
```

### 设置 Cookie {#setting-a-cookie}

可以在[服务端函数](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)或[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中使用 `(await cookies()).set(name, value, options)` 方法设置 Cookie。[ `options` 对象](#options)是可选的。

```tsx filename="app/actions.ts" switcher
'use server'

import { cookies } from 'next/headers'

export async function create(data) {
  const cookieStore = await cookies()

  cookieStore.set('name', 'lee')
  // or
  cookieStore.set('name', 'lee', { secure: true })
  // or
  cookieStore.set({
    name: 'name',
    value: 'lee',
    httpOnly: true,
    path: '/',
  })
}
```

```js filename="app/actions.js" switcher
'use server'

import { cookies } from 'next/headers'

export async function create(data) {
  const cookieStore = await cookies()

  cookieStore.set('name', 'lee')
  // or
  cookieStore.set('name', 'lee', { secure: true })
  // or
  cookieStore.set({
    name: 'name',
    value: 'lee',
    httpOnly: true,
    path: '/',
  })
}
```

### 检查 Cookie 是否存在 {#checking-if-a-cookie-exists}

可以使用 `(await cookies()).has(name)` 方法检查 Cookie 是否存在：

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const hasCookie = cookieStore.has('theme')
  return '...'
}
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const hasCookie = cookieStore.has('theme')
  return '...'
}
```

### 删除 Cookie {#deleting-cookies}

可以通过三种方式删除 Cookie。

使用 `delete()` 方法：

```tsx filename="app/actions.ts" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.delete('name')
}
```

```js filename="app/actions.js" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.delete('name')
}
```

设置名称相同且值为空的新 Cookie：

```tsx filename="app/actions.ts" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.set('name', '')
}
```

```js filename="app/actions.js" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.set('name', '')
}
```

将 `maxAge` 设置为 0 会使 Cookie 立即过期。`maxAge` 接收以秒为单位的值。

```tsx filename="app/actions.ts" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.set('name', 'value', { maxAge: 0 })
}
```

```js filename="app/actions.js" switcher
'use server'

import { cookies } from 'next/headers'

export async function deleteCookie(data) {
  const cookieStore = await cookies()
  cookieStore.set('name', 'value', { maxAge: 0 })
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `cookies` 现在是异步函数。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150)。 |
| `v13.0.0` | 引入 `cookies`。 |
