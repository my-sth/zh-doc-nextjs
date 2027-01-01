---
title: "connection"
slug: "docs/app/api-reference/functions/connection"
original: "https://nextjs.org/docs/app/api-reference/functions/connection"
sourceHash: "33066dd0264bd7966ec5de6327b9e56a41e9590003279b6966b473ff3206c769"
---

`connection()` 函数允许你指明渲染应等待收到用户请求后再继续。

当某个组件不使用 `cookies`、`headers` 等[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)，但仍需要针对每次请求产生不同输出时（例如 `Math.random()` 或 `new Date()`），此函数非常有用。

```tsx filename="app/page.tsx" switcher
import { connection } from 'next/server'

export default async function Page() {
  const rand = await getRandomValue()
  return <span>{rand}</span>
}

async function getRandomValue() {
  await connection() // prerendering stops here
  return Math.random()
}
```

```jsx filename="app/page.js" switcher
import { connection } from 'next/server'

export default async function Page() {
  const rand = await getRandomValue()
  return <span>{rand}</span>
}

async function getRandomValue() {
  await connection() // prerendering stops here
  return Math.random()
}
```

## 示例 {#examples}

### 同步数据库驱动 {#synchronous-database-drivers}

`better-sqlite3` 等同步数据库驱动执行的查询会在预渲染期间完成。请在查询之前调用 `connection()`，等待收到请求后再运行查询：

```ts filename="app/lib/data.ts" switcher
import { connection } from 'next/server'
import Database from 'better-sqlite3'

const db = new Database('app.db')

export async function getVisitorCount() {
  await connection()
  return db.prepare('SELECT value FROM counters WHERE name = ?').get('visitors')
}
```

```js filename="app/lib/data.js" switcher
import { connection } from 'next/server'
import Database from 'better-sqlite3'

const db = new Database('app.db')

export async function getVisitorCount() {
  await connection()
  return db.prepare('SELECT value FROM counters WHERE name = ?').get('visitors')
}
```

现在，调用 `getVisitorCount()` 的任何组件及其余输出都会被排除在预渲染之外。

## 参考 {#reference}

### 类型 {#type}

```ts
function connection(): Promise<void>
```

### 参数 {#parameters}

- 此函数不接收任何参数。

### 返回值 {#returns}

- 此函数返回一个 `void` Promise。其返回值并不用于消费。

## 提示 {#good-to-know}

- `connection` 替代了 [`unstable_noStore`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_noStore/)，以更好地符合 Next.js 的未来发展方向。
- 只有当需要动态渲染且未使用常见的请求时 API 时，才有必要使用此函数。
- 使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，请将调用 `connection()` 的组件置于 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界内，可以直接包裹，也可以通过祖先边界（例如 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件）实现。最近边界的 fallback 会预渲染到[静态 Shell](/zh-doc-nextjs/docs/app/glossary/#static-shell) 中，而 `connection()` 之后的代码会在请求时运行。如果没有边界，前往该路由的导航[会阻塞，而不是即时完成](https://nextjs.org/docs/messages/blocking-prerender-dynamic)。
- 使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，优先使用 [`io()`](/zh-doc-nextjs/docs/app/api-reference/functions/io/) 将内容从静态 Shell 中排除。其工作方式相同，而且还可以在 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域中调用，此时它会立即兑现。只有渲染必须等待真实用户请求时才应使用 `connection()`。

### 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0` | `connection` 成为稳定功能。 |
| `v15.0.0-RC` | 引入 `connection`。 |
