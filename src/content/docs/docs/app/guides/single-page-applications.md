---
title: "使用 Next.js 构建单页应用"
slug: "docs/app/guides/single-page-applications"
original: "https://nextjs.org/docs/app/guides/single-page-applications"
sourceHash: "141a113600f4af4289d03d8bb6ca1d210e8fa6fe6b563a3e6dc84899f57cdfa4"
---

构建具有客户端导航和数据获取能力的单页应用（SPA）。Next.js 支持在同一个应用中组合客户端模式和服务端模式，现有 SPA 也无需完全重写即可迁移。

## 什么是单页应用？ {#what-is-a-single-page-application}

SPA 的定义各不相同。我们将“严格意义上的 SPA”定义为：

- **客户端渲染（CSR）**：应用由一个 HTML 文件（例如 `index.html`）提供服务。每条路由、页面切换和数据获取均由浏览器中的 JavaScript 处理。
- **不进行整页重新加载**：客户端 JavaScript 不会为每条路由请求新的文档，而是操作当前页面的 DOM，并按需获取数据。

严格意义上的 SPA 通常需要先加载大量 JavaScript，页面才能进行交互。此外，客户端的数据请求瀑布流也可能难以管理。使用 Next.js 构建 SPA 可以解决这些问题。

## 为什么使用 Next.js 构建 SPA？ {#why-use-nextjs-for-spas}

Next.js 可以自动对 JavaScript bundle 进行代码分割，并为不同路由生成多个 HTML 入口。这可以避免在客户端加载不必要的 JavaScript 代码，减小 bundle 体积，从而加快页面加载速度。

[`next/link`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 组件会自动[预取](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch)路由，让你获得与严格意义上的 SPA 一样快速的页面切换体验，同时还具备将应用路由状态保留在 URL 中的优势，方便创建链接和分享。

Next.js 可以从静态站点甚至所有内容都在客户端渲染的严格 SPA 起步。随着项目发展，可以根据需要逐步添加更多服务端功能，例如 [React Server Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/) 等。

## 构建常见 SPA 模式 {#build-common-spa-patterns}

以下示例涵盖了使用 Next.js 构建 SPA 的常见模式。配套的[演示](https://next-spa-patterns.labs.vercel.dev)（[源代码](https://github.com/nextjs/next-spa-patterns)）展示了每种模式的实际效果。

### 在 Context Provider 中使用 React 的 use {#using-reacts-use-within-a-context-provider}

可以使用 React 的 [`use` API](https://react.dev/reference/react/use) 将数据从服务端流式传输到 Client Component。在 Server Component（父组件或布局）中获取数据，并向下传递 Promise。Client Component 通过 `use()` 读取其值，因为它无法在渲染期间使用 `await`。

在应用其余部分开始渲染之前，就在服务端启动请求，可以让响应立即开始流式传输，并避免客户端请求瀑布流。

你可以将单个 Promise 作为 prop 传递，并使用 `use()` 读取；也可以配合 React Context Provider，使任意 Client Component 都可以通过自定义 Hook 读取其值。

当 Client Component 需要在获得焦点时重新验证、轮询、变更数据或请求去重时，可以使用 SWR 或 TanStack Query 等库。阅读[客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)，了解如何直接在浏览器中获取数据、从 Server Component 提供初始数据，以及如何协调库缓存与 Next.js 服务端和客户端缓存。

在 Server Component（这里是根布局）中启动请求，不等待它完成，并将 Promise 传给 Provider：

```tsx filename="app/layout.tsx" switcher
import { UserProvider } from './user-provider'
import { getUser } from './user' // some server-side function

export default function RootLayout({ children }: LayoutProps<'/'>) {
  let userPromise = getUser() // do NOT await

  return (
    <html lang="en">
      <body>
        <UserProvider userPromise={userPromise}>{children}</UserProvider>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { UserProvider } from './user-provider'
import { getUser } from './user' // some server-side function

export default function RootLayout({ children }) {
  let userPromise = getUser() // do NOT await

  return (
    <html lang="en">
      <body>
        <UserProvider userPromise={userPromise}>{children}</UserProvider>
      </body>
    </html>
  )
}
```

> **须知：** 重新获取树中较高层设置的 Promise，会让设置该 Promise 的 Server Component 再次运行。因此，对于只有应用某一部分需要的数据，请将 Provider 放在相应子树上，而不是根布局中。参阅 React 关于[从 Context 读取 Promise 的注意事项](https://react.dev/reference/react/use#reading-a-promise-from-context)。

如果一次请求中有多个组件读取相同的数据，可以用 React 的 [`cache`](https://react.dev/reference/react/cache) 包装 `getUser`，让它们共享一次调用。关于这种模式的更多信息，参阅[使用 React.cache 复用数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#reusing-data-with-reactcache)。

Provider 通过 Context 向下传递 Promise：

```tsx filename="app/user-provider.tsx" switcher
'use client'

import { createContext, useContext } from 'react'

type User = { id: string; name: string }

const UserContext = createContext<Promise<User> | null>(null)

export function useUser() {
  const userPromise = useContext(UserContext)
  if (!userPromise) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return userPromise
}

export function UserProvider({
  children,
  userPromise,
}: {
  children: React.ReactNode
  userPromise: Promise<User>
}) {
  return (
    <UserContext.Provider value={userPromise}>{children}</UserContext.Provider>
  )
}
```

```jsx filename="app/user-provider.js" switcher
'use client'

import { createContext, useContext } from 'react'

const UserContext = createContext(null)

export function useUser() {
  const userPromise = useContext(UserContext)
  if (!userPromise) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return userPromise
}

export function UserProvider({ children, userPromise }) {
  return (
    <UserContext.Provider value={userPromise}>{children}</UserContext.Provider>
  )
}
```

最后，在任意 Client Component 中调用 `useUser()` Hook，通过 `use()` 读取 Promise 的值。这会让组件挂起，直到数据准备就绪：

```tsx filename="app/profile.tsx" switcher
'use client'

import { use } from 'react'
import { useUser } from './user-provider'

export function Profile() {
  const userPromise = useUser()
  const user = use(userPromise)

  return <p>{user.name}</p>
}
```

```jsx filename="app/profile.js" switcher
'use client'

import { use } from 'react'
import { useUser } from './user-provider'

export function Profile() {
  const userPromise = useUser()
  const user = use(userPromise)

  return <p>{user.name}</p>
}
```

将 Consumer 包裹在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界中，以便在 Promise 兑现之前显示备用内容：

```tsx filename="app/page.tsx" switcher
import { Suspense } from 'react'
import { Profile } from './profile'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Profile />
    </Suspense>
  )
}
```

```jsx filename="app/page.js" switcher
import { Suspense } from 'react'
import { Profile } from './profile'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Profile />
    </Suspense>
  )
}
```

读取 Promise 的组件（例如上面的 `Profile`）会在 Promise 兑现前挂起，因此在 JavaScript 完成加载之前，你就能看到流式传输的预渲染 HTML。

参阅[在线演示](https://next-spa-patterns.labs.vercel.dev/use-context)及其[源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/use-context)。

### 只在浏览器中渲染组件 {#rendering-components-only-in-the-browser}

Client Components 可以在[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)和请求时渲染期间在服务端渲染。如果希望禁用某个 Client Component 的预渲染，只在浏览器中渲染它，可以在组件中调用 `use(browser())`，并将该组件包裹在 `<Suspense>` 边界中。

要使用哪个 API，取决于组件的其他需求：

| 你希望跳过预渲染，并且 | 使用 |
| --- | --- |
| 组件代码可以与路由的其他部分一起加载 | 在 `<Suspense>` 中使用 `use(browser())` |
| 组件导入的某个模块在导入时读取 `window` 或 `document` | `next/dynamic` 配合 `ssr: false` |
| 组件代码应在组件渲染时单独加载 | `next/dynamic` 配合 `ssr: false` |

仅在发生交互之后才渲染的组件，本身已经被排除在预渲染之外。如果组件本来会被预渲染，或无论如何控制其显示都必须只在浏览器中渲染，就可以使用这些 API。

如何判断组件代码是否应当单独加载，参阅[选择需要懒加载的内容](/zh-doc-nextjs/docs/app/guides/lazy-loading/#choosing-what-to-lazy-load)。

React 19.3 包含 [`browser`](https://react.dev/reference/react-dom/browser) API。只有当 Client Component 在浏览器中的首次渲染无法与服务端渲染的 HTML 保持一致时，才使用 `use(browser())`。仅有 `<Suspense>` 边界不足以禁用服务端渲染；`use(browser())` 会使组件在服务端挂起。

预渲染期间，`use(browser())` 会挂起到最近的 `<Suspense>` 边界。备用内容成为组件的初始 HTML，因此不执行 JavaScript 的爬虫看到的是备用内容，而非组件本身。应将需要被索引的内容放在仅浏览器渲染的边界之外。如果客户端特有的值需要在 React 加载之前可见，参阅[防止水合前的闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)。

例如，下面的编辑器从 `localStorage` 读取已保存的草稿：

```jsx filename="app/browser-only-editor.jsx"
'use client'

import { use, useState } from 'react'
import { browser } from 'react-dom'

export default function BrowserOnlyEditor() {
  use(browser('The saved draft is stored in localStorage.'))

  const [draft, setDraft] = useState(() => localStorage.getItem('draft') ?? '')

  function handleChange(event) {
    const nextDraft = event.target.value
    setDraft(nextDraft)
    localStorage.setItem('draft', nextDraft)
  }

  return <textarea value={draft} onChange={handleChange} />
}
```

然后将其包裹在 Suspense 边界中：

```jsx filename="app/page.jsx"
import { Suspense } from 'react'
import BrowserOnlyEditor from './browser-only-editor'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading editor…</p>}>
      <BrowserOnlyEditor />
    </Suspense>
  )
}
```

在浏览器中，`browser()` 返回 `undefined`，编辑器会利用已保存的草稿进行渲染，替换掉备用内容。

调用 `use(browser())` 保护的是组件的渲染过程。预渲染期间仍会导入组件的模块。因此，如果代码在模块顶层读取 `window` 或 `document`（某些第三方库就会这样做），它会在组件渲染之前抛出错误。

要让模块不参与预渲染，或者懒加载组件的 JavaScript，请使用 [`next/dynamic`](/zh-doc-nextjs/docs/app/guides/lazy-loading/#nextdynamic) 并设置 `ssr: false`。它会将传入的动态 `import()` 与 `React.lazy` 配合使用，因此浏览器只会在组件渲染时下载 JavaScript。设置 `ssr: false` 后，服务端既不会渲染组件，也不会导入其模块：

```jsx
import dynamic from 'next/dynamic'

const ClientOnlyComponent = dynamic(() => import('./component'), {
  ssr: false,
  loading: () => <p>Loading…</p>,
})
```

`loading` 组件作为占位内容包含在初始 HTML 中。如果未提供该组件，`next/dynamic` 在组件加载之前不会渲染任何内容。

浏览器下载 JavaScript 后，该组件会出现。React 会分批显示挂起的内容，因此在相近时间准备就绪的组件会一次性显示，而不是逐个出现。参阅 [Suspense 的注意事项](https://react.dev/reference/react/Suspense#caveats)。

如果组件很可能是页面的[最大内容绘制（LCP）](https://web.dev/articles/lcp)元素，请尽可能对其预渲染。移除 `ssr: false` 和 `loading` 选项，使初始 HTML 包含该组件。如果仍然希望只在浏览器中渲染组件，请提供与最终内容相似的 `loading` 组件。

在[在线演示](https://next-spa-patterns.labs.vercel.dev/browser-only)中查看两种方法。[演示源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/browser-only)包含完整示例。

### 在客户端使用浅层路由 {#shallow-routing-on-the-client}

如果正从 [Create React App](/zh-doc-nextjs/docs/app/guides/migrating/from-create-react-app/) 或 [Vite](/zh-doc-nextjs/docs/app/guides/migrating/from-vite/) 等严格 SPA 迁移，你的代码可能已经使用浅层路由更新 URL 状态。当你希望在**不使用** Next.js 默认文件系统路由的情况下，手动在应用的不同视图之间切换时，这非常有用。

Next.js 允许使用原生的 [`window.history.pushState`](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState) 和 [`window.history.replaceState`](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) 方法，在不重新加载页面的情况下更新浏览器的历史记录栈。

Next.js 将 `pushState` 和 `replaceState` 调用集成到了路由器中，因此 URL 发生变化时，使用 [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/) 或 [`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) 进行渲染的组件也会更新。当组件仅在事件处理器中需要 URL 时，可以直接在该处理器中读取 `window.location`，而不是调用 `usePathname` 或 `useSearchParams`。这两个 Hook 都会影响[预渲染](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#prerendering)。

```tsx filename="app/ui/sort-products.tsx" switcher
'use client'

export default function SortProducts() {
  function updateSorting(sortOrder: string) {
    const urlSearchParams = new URLSearchParams(window.location.search)
    urlSearchParams.set('sort', sortOrder)
    window.history.pushState(null, '', `?${urlSearchParams.toString()}`)
  }

  return (
    <>
      <button onClick={() => updateSorting('asc')}>Sort Ascending</button>
      <button onClick={() => updateSorting('desc')}>Sort Descending</button>
    </>
  )
}
```

```jsx filename="app/ui/sort-products.js" switcher
'use client'

export default function SortProducts() {
  function updateSorting(sortOrder) {
    const urlSearchParams = new URLSearchParams(window.location.search)
    urlSearchParams.set('sort', sortOrder)
    window.history.pushState(null, '', `?${urlSearchParams.toString()}`)
  }

  return (
    <>
      <button onClick={() => updateSorting('asc')}>Sort Ascending</button>
      <button onClick={() => updateSorting('desc')}>Sort Descending</button>
    </>
  )
}
```

进一步了解 Next.js 中[路由与导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#how-navigation-works)的工作原理。

参阅[在线演示](https://next-spa-patterns.labs.vercel.dev/shallow-routing)及其[源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/shallow-routing)。

### 使用 Server Actions 变更数据 {#mutating-data-with-server-actions}

交互经常需要写入数据。Client Component 可以调用 [Server Action](/zh-doc-nextjs/docs/app/guides/server-actions/)，在服务端执行变更。客户端数据获取库可以围绕同一个 Server Action 协调浏览器中的乐观更新，如[客户端数据获取指南](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/#coordinate-mutations)所示。本节的其余内容介绍如何使用 React 内置的状态 API 来协调 Server Action。

Server Action 执行需要时间，也可能失败。React 提供了实用工具，使 UI 在其运行期间保持响应，让数据变更像客户端渲染的 SPA 中一样即时：[transition](https://react.dev/reference/react/useTransition)、[`useOptimistic`](https://react.dev/reference/react/useOptimistic)、[`useActionState`](https://react.dev/reference/react/useActionState) 与 [`useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus)。

最简单的方式是，Client Component 在 transition 中调用 Server Action，并使用 pending 状态提供反馈：

```tsx filename="app/delete-post.tsx" switcher
'use client'

import { useTransition } from 'react'
import { deletePost } from './actions'

export function DeletePost({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => startTransition(() => deletePost(id))}
    >
      {isPending ? 'Deleting…' : 'Delete'}
    </button>
  )
}
```

```jsx filename="app/delete-post.js" switcher
'use client'

import { useTransition } from 'react'
import { deletePost } from './actions'

export function DeletePost({ id }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => startTransition(() => deletePost(id))}
    >
      {isPending ? 'Deleting…' : 'Delete'}
    </button>
  )
}
```

对于列表之类的、每次变更都应立即显示的状态，可以将 `useActionState` 与 `useOptimistic` 组合使用。下面的示例是一个待办列表：纯 reducer 定义每个 action 如何改变列表，使客户端和服务端共享同一份逻辑。

```ts filename="app/todos-reducer.ts" switcher
export type Todo = { id: string; text: string; done: boolean }

export type TodoAction =
  | { type: 'add'; id: string; text: string }
  | { type: 'toggle'; id: string }
  | { type: 'edit'; id: string; text: string }
  | { type: 'delete'; id: string }

export function todosReducer(todos: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add':
      return [...todos, { id: action.id, text: action.text, done: false }]
    case 'toggle':
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo
      )
    case 'edit':
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, text: action.text } : todo
      )
    case 'delete':
      return todos.filter((todo) => todo.id !== action.id)
    default:
      return todos
  }
}
```

```js filename="app/todos-reducer.js" switcher
export function todosReducer(todos, action) {
  switch (action.type) {
    case 'add':
      return [...todos, { id: action.id, text: action.text, done: false }]
    case 'toggle':
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo
      )
    case 'edit':
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, text: action.text } : todo
      )
    case 'delete':
      return todos.filter((todo) => todo.id !== action.id)
    default:
      return todos
  }
}
```

Server Action 应用 reducer，持久化结果，并返回新的列表：

```ts filename="app/actions.ts" switcher
'use server'

import { db } from './db'
import { todosReducer, type Todo, type TodoAction } from './todos-reducer'

export async function saveTodos(
  todos: Todo[],
  action: TodoAction
): Promise<Todo[]> {
  const next = todosReducer(todos, action)
  await db.saveTodos(next)
  return next
}
```

```js filename="app/actions.js" switcher
'use server'

import { db } from './db'
import { todosReducer } from './todos-reducer'

export async function saveTodos(todos, action) {
  const next = todosReducer(todos, action)
  await db.saveTodos(next)
  return next
}
```

客户端将同一个 reducer 传给 `useOptimistic`，使乐观更新和服务端以相同方式计算下一个状态。辅助函数 `runAction` 在同一个 transition 中应用乐观变更并派发 Server Action，因此每一次变更都会立即显示：

```tsx filename="app/todo-list.tsx" switcher
'use client'

import { useActionState, useOptimistic, startTransition } from 'react'
import { saveTodos } from './actions'
import { todosReducer, type Todo, type TodoAction } from './todos-reducer'

export function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, dispatch, isPending] = useActionState(saveTodos, initialTodos)
  const [optimisticTodos, addOptimistic] = useOptimistic(todos, todosReducer)

  function runAction(action: TodoAction) {
    startTransition(() => {
      addOptimistic(action)
      dispatch(action)
    })
  }

  return (
    <>
      <form
        action={(formData) =>
          runAction({
            type: 'add',
            id: crypto.randomUUID(),
            text: String(formData.get('text')),
          })
        }
      >
        <input name="text" />
        <button>Add</button>
      </form>
      <ul>
        {optimisticTodos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => runAction({ type: 'toggle', id: todo.id })}
            />
            <span
              style={{ textDecoration: todo.done ? 'line-through' : 'none' }}
            >
              {todo.text}
            </span>
            <button onClick={() => runAction({ type: 'delete', id: todo.id })}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {isPending && <p>Syncing to server…</p>}
    </>
  )
}
```

```jsx filename="app/todo-list.js" switcher
'use client'

import { useActionState, useOptimistic, startTransition } from 'react'
import { saveTodos } from './actions'
import { todosReducer } from './todos-reducer'

export function TodoList({ initialTodos }) {
  const [todos, dispatch, isPending] = useActionState(saveTodos, initialTodos)
  const [optimisticTodos, addOptimistic] = useOptimistic(todos, todosReducer)

  function runAction(action) {
    startTransition(() => {
      addOptimistic(action)
      dispatch(action)
    })
  }

  return (
    <>
      <form
        action={(formData) =>
          runAction({
            type: 'add',
            id: crypto.randomUUID(),
            text: String(formData.get('text')),
          })
        }
      >
        <input name="text" />
        <button>Add</button>
      </form>
      <ul>
        {optimisticTodos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => runAction({ type: 'toggle', id: todo.id })}
            />
            <span
              style={{ textDecoration: todo.done ? 'line-through' : 'none' }}
            >
              {todo.text}
            </span>
            <button onClick={() => runAction({ type: 'delete', id: todo.id })}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {isPending && <p>Syncing to server…</p>}
    </>
  )
}
```

乐观更新会即时显示；与此同时，`useActionState` 的 pending 标志使你可以显示轻量提示（例如 `Syncing to server…`），直到 Server Action 完成。

参阅[在线演示](https://next-spa-patterns.labs.vercel.dev/mutations)及其[源代码](https://github.com/nextjs/next-spa-patterns/tree/main/app/mutations)。

要进一步了解如何在服务端渲染的应用上添加交互，让它们的体验像 SPA 一样，参阅[构建交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)指南及其可运行演示。

## 静态导出（可选） {#static-export-optional}

Next.js 也支持生成完全[静态的站点](/zh-doc-nextjs/docs/app/guides/static-exports/)。与严格意义上的 SPA 相比，它具有一些优势：

- **自动代码分割**：Next.js 不再只发送一个 `index.html`，而是为每条路由生成 HTML 文件，因此访问者无需等待客户端 JavaScript bundle 就能更快获得内容。
- **更好的用户体验**：不再为所有路由提供最小页面骨架，而是为每条路由提供完整渲染的页面。当用户进行客户端导航时，切换仍然即时且与 SPA 相似。

要启用静态导出，请更新配置：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
}

export default nextConfig
```

运行 `next build` 后，Next.js 将创建一个 `out` 文件夹，其中包含应用的 HTML/CSS/JS 资源。

> **注意：** 静态导出不支持 Next.js 的服务端功能。[了解更多](/zh-doc-nextjs/docs/app/guides/static-exports/#unsupported-features)。

## 将现有项目迁移到 Next.js {#migrating-existing-projects-to-nextjs}

你可以按照以下指南逐步迁移到 Next.js：

- [从 Create React App 迁移](/zh-doc-nextjs/docs/app/guides/migrating/from-create-react-app/)
- [从 Vite 迁移](/zh-doc-nextjs/docs/app/guides/migrating/from-vite/)

如果已经在 Pages Router 中使用 SPA，可以了解如何[逐步采用 App Router](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/)。

相关指南与参考：

- [客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)：在 Client Components 中使用数据获取库获取数据，可选择由 Server Component 提供初始数据，并协调服务端和客户端缓存。
- [交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)：了解如何利用 Server Functions、transition、乐观 UI 和 pending 反馈构建响应迅速的交互。
- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：介绍 Server Actions 在 Next.js 中的工作方式，包括单次往返响应模型、顺序派发、安全性以及缓存集成。
- [表单](/zh-doc-nextjs/docs/app/guides/forms/)：了解如何使用 React Server Actions 在 Next.js 中创建表单。
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)：了解 Next.js 中流式传输的工作方式，以及如何在数据准备就绪时逐步渲染 UI。
- [静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)：Next.js 支持从静态站点或单页应用（SPA）起步，然后根据需要升级使用必须依赖服务端的功能。
