---
title: "headers"
slug: "docs/app/api-reference/functions/headers"
original: "https://nextjs.org/docs/app/api-reference/functions/headers"
sourceHash: "2512b0ee174877876c8e2a8d9fd8fb71e2afb82957e1ddd8267b506ee68df8c7"
---

`headers` 是一个**异步**函数，允许在[服务器组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中**读取**传入的 HTTP 请求标头。

```tsx filename="app/page.tsx" switcher
import { headers } from 'next/headers'

export default async function Page() {
  const headersList = await headers()
  const userAgent = headersList.get('user-agent')
}
```

```jsx filename="app/page.js" switcher
import { headers } from 'next/headers'

export default async function Page() {
  const headersList = await headers()
  const userAgent = headersList.get('user-agent')
}
```

## 参考 {#reference}

### 参数 {#parameters}

`headers` 不接受任何参数。

### 返回值 {#returns}

`headers` 返回一个**只读**的 [Web Headers](https://developer.mozilla.org/docs/Web/API/Headers) 对象。

- [`Headers.entries()`](https://developer.mozilla.org/docs/Web/API/Headers/entries)：返回[迭代器](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Iteration_protocols)，可遍历此对象包含的所有键值对。
- [`Headers.forEach()`](https://developer.mozilla.org/docs/Web/API/Headers/forEach)：对 `Headers` 对象中每个键值对执行一次提供的函数。
- [`Headers.get()`](https://developer.mozilla.org/docs/Web/API/Headers/get)：返回 `Headers` 对象中指定名称的标头的所有值组成的 [`String`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String) 序列。
- [`Headers.has()`](https://developer.mozilla.org/docs/Web/API/Headers/has)：返回布尔值，表示 `Headers` 对象是否包含指定标头。
- [`Headers.keys()`](https://developer.mozilla.org/docs/Web/API/Headers/keys)：返回[迭代器](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Iteration_protocols)，可遍历此对象中键值对的所有键。
- [`Headers.values()`](https://developer.mozilla.org/docs/Web/API/Headers/values)：返回[迭代器](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Iteration_protocols)，可遍历此对象中键值对的所有值。

## 注意事项 {#good-to-know}

- `headers` 是返回 Promise 的**异步**函数。必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数。
  - 在 14 及更早版本中，`headers` 是同步函数。为了向后兼容，Next.js 15 仍可同步访问它，但将来会弃用此行为。
- 由于 `headers` 是只读的，无法对传出的请求标头执行 `set` 或 `delete`。
- `headers` 是[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)，其返回值无法提前得知。使用它会使路由采用**[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)**。
- 使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界之外调用 `headers()` 会阻止路由预渲染。修复选项见 [Next.js 在预渲染期间遇到运行时数据](https://nextjs.org/docs/messages/blocking-prerender-runtime)。

## 示例 {#examples}

### 使用 Authorization 标头 {#using-the-authorization-header}

```jsx filename="app/page.js"
import { headers } from 'next/headers'

export default async function Page() {
  const authorization = (await headers()).get('authorization')
  const res = await fetch('...', {
    headers: { authorization }, // Forward the authorization header
  })
  const user = await res.json()

  return <h1>{user.name}</h1>
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `headers` 现在是异步函数。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150)。 |
| `v13.0.0` | 引入 `headers`。 |
