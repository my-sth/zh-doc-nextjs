---
title: "服务端与客户端的边界"
slug: "docs/app/guides/server-and-client-boundary"
original: "https://nextjs.org/docs/app/guides/server-and-client-boundary"
sourceHash: "923b8c2e85612fc89fa024b2a47626fdb8d75ad50f4825bcb83fcfb3bc3c5e59"
---

React Server Components（RSC）将组件树划分到服务端和客户端的模块图中。这一边界决定组件代码在哪里运行，以及是否会将代码发送到浏览器。RSC 将 Server Components 限定在服务端运行，并保留 Client Components 用于交互式 UI。两者组合成同一棵树，由服务端将其渲染为 [RSC Payload](/zh-doc-nextjs/docs/app/glossary/#rsc-payload)：一种描述 UI 的序列化数据，其中包含对内部 Client Components 的引用。

在 RSC 出现之前，React 组件遵循的就是如今 RSC 所称的 Client Component 模型。React 可以在服务端将这些组件渲染成 HTML，但同一份代码也会发送到浏览器，用来[水合（hydrate）](https://react.dev/reference/react-dom/client/hydrateRoot#hydrating-server-rendered-html)这些 HTML。水合使初始 HTML 具有交互能力，并要求组件在服务端和浏览器中产生相同的输出。完全在客户端渲染的应用则可以从空壳开始，在浏览器中挂载组件树。

```txt
Server Component
├─ Server Component
└─ Client Component
   └─ Client Component
```

每个组件的模块都属于服务端[模块图](/zh-doc-nextjs/docs/app/glossary/#module-graph)、客户端模块图，或者同时属于二者。对于两个模块图都使用的模块，Next.js 会分别针对每种环境进行编译。

渲染过程中，服务端模块图生成 Client Components 的引用，并序列化传入这些组件的 props。客户端模块图不会导入服务端模块图，而是通过 RSC Payload 接收这些引用及序列化后的 props。

## 渲染环境 {#rendering-environments}

组件的名称似乎意味着服务端与浏览器之间存在明确的划分，但实际上两端都会进行渲染。在服务端，Server Component 树生成 RSC Payload。Next.js 利用该 Payload 和 Client Components，在构建时或处理请求时渲染 HTML。

判断组件在哪里运行时，既要考虑它的服务端渲染，也要考虑它的代码是否在浏览器中运行：

| | 服务端 | 浏览器 |
| --- | --- | --- |
| **Server Component** | 是 | 否 |
| **Client Component** | 是 | 是 |

“Client”一词表示 Client Component 除了在服务端渲染之外，还会在浏览器中运行。

直接访问页面时，下面的 Client Component 会在服务端渲染，然后在水合期间再次在浏览器中渲染。其日志会出现在终端和浏览器控制台中。在客户端导航时，服务端发送 RSC Payload，组件则直接在浏览器中渲染，不包含服务端渲染的 HTML。

```tsx filename="app/hello.tsx" switcher
'use client'

export default function Hello() {
  console.log('Hello rendered') // on a direct visit: server, then browser
  return <p>Hello</p>
}
```

```jsx filename="app/hello.js" switcher
'use client'

export default function Hello() {
  console.log('Hello rendered') // on a direct visit: server, then browser
  return <p>Hello</p>
}
```

在服务端渲染 Client Component 会生成 HTML，但组件依然是 Client Component。

将 Client Components 渲染成 HTML 的做法早于 RSC。根据路由的情况，Next.js 可以在以下时机生成或重新生成 HTML：

- 构建时，使用[静态站点生成（SSG）](/zh-doc-nextjs/docs/app/glossary/#prerendering)。
- 构建后，使用[增量静态再生成（ISR）](/zh-doc-nextjs/docs/app/glossary/#incremental-static-regeneration-isr)。
- 每次请求时，使用服务端渲染（SSR）。

RSC 是另一个独立的过程：它将 Server Component 的代码留在服务端，并输出 RSC Payload，而不是将这些代码发送到浏览器。“服务端渲染”描述的是 Next.js 如何生成 HTML；“Server Component”描述的是组件代码在哪里运行，以及代码是否会被发送到浏览器。

> **Server Components 与 SEO**
>
> 只读取 HTML 的爬虫只能看到首次响应，并不会运行你的 JavaScript。Server Components 和 Client Components 都会为该响应提供 HTML。
>
> SEO 取决于服务端渲染是否能渲染到相应内容。只有经过用户交互或事件才会显示的内容，不会出现在不执行 JavaScript 的爬虫能获取的 HTML 中。

关于组件何时渲染（构建时还是每次请求、静态还是动态）的详细说明，请参阅[渲染理念](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)。

## 数据如何进入组件树 {#how-data-enters-the-tree}

在 RSC 之前，Next.js 应用通常通过 `getStaticProps` 或 `getServerSideProps` 等函数获取服务端数据，再将数据作为 props 传给组件树。数据获取发生在组件树渲染之前，组件树接收数据，而不是在渲染期间自行获取。

```txt
Data
  ↓
Loader or API
  ↓
Props
  ↓
Component tree
```

Server Component 只在服务端运行，因此可以访问数据库、文件系统、内部服务或密钥等资源。组件可在自身渲染过程中读取这些资源，无需先通过 API 路由将数据暴露给客户端。

```tsx filename="app/page.tsx" switcher
import { PostList } from '@/app/ui/post-list'
import { getPosts } from '@/lib/data'

export default async function Page() {
  const posts = await getPosts() // runs on the server, during render
  return <PostList posts={posts} />
}
```

```jsx filename="app/page.js" switcher
import { PostList } from '@/app/ui/post-list'
import { getPosts } from '@/lib/data'

export default async function Page() {
  const posts = await getPosts() // runs on the server, during render
  return <PostList posts={posts} />
}
```

借助 RSC，Server Component 可以在渲染时获取数据。无需另设数据加载步骤，将初始 props 传给组件树。

> **须知：** 由于 Server Component 可以直接读取密钥和仅供服务端使用的数据，因此应谨慎选择传给 Client Components 的数据。
>
> Props 会被序列化并发送到浏览器。参阅[数据安全](/zh-doc-nextjs/docs/app/guides/data-security/#passing-data-from-server-to-client)。

Server Components 不必等待全部数据准备完毕后才返回 UI。要将服务端获取的数据以流式方式传给 Client Component，可以在 Server Component 中启动请求，并将尚未完成的 Promise 作为 prop 传递。

Client Component 使用 [`use`](https://react.dev/reference/react/use#streaming-data-from-server-to-client) 将 Promise 作为资源读取。在 Promise 尚未完成时，最近的 [Suspense](/zh-doc-nextjs/docs/app/glossary/#suspense-boundary) 边界会显示其备用内容。Promise 兑现后，Client Component 便会渲染。

请求在客户端运行之前就已经启动，因此 Client Component 无需在挂载后再次获取相同的数据。如果所需数据取决于仅存在于客户端的状态或用户交互，你仍可能需要在浏览器中发起请求。

相同的 `fetch` 请求会在[服务端渲染过程中被记忆化](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/#memoization)。借助 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)，可以缓存数据函数或组件，并独立于页面其余部分重新验证该缓存项。具体实现模式请参阅[获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)。

## 状态与交互 {#state-and-interactivity}

Server Component 的代码永远不会到达浏览器。当 Next.js 再次渲染路由时（例如导航、刷新或重新验证之后），组件可以再次渲染。

Client Component 的代码则会到达浏览器。React 会在初次加载时对组件进行水合，而客户端更新可以让它在浏览器中重新渲染。

> **须知：** 初次加载时，RSC Payload 与 HTML 一起发送。
>
> 直接修改 Server Component 的 DOM 节点可能导致 DOM 与 React 的组件树不同步。
>
> 要更新 Server Component 的输出，请在服务端重新渲染该组件。当浏览器接收到新的 RSC Payload 时，React 会协调组件树并更新 DOM。参阅[流式传输](/zh-doc-nextjs/docs/app/guides/streaming/#the-component-payload)。

`useState`、`useEffect` 和事件处理器都要求代码在浏览器中运行并响应更新。Server Component 的代码永远不会发送到浏览器，因此不能使用这些客户端 API。

浏览器和 HTML 内置的行为可以在不使用 Client Component 的情况下提供交互能力。例如：

- `<details>` 元素可以展开和收起。
- `<form>` 可以通过传给其 `action` prop 的 [Server Function](/zh-doc-nextjs/docs/app/guides/server-actions/) 提交表单。
- `<video controls>` 元素可以播放和暂停。

如果行为需要随时间变化的浏览器状态，例如受控输入框、实时筛选器或拖动手柄，则使用 Client Component。如果浏览器已经提供了按钮或表单所需的全部行为，就不必使用 Client Component。

对于每种环境适用场景的实用列表，参阅[何时使用 Server Components 和 Client Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#when-to-use-server-and-client-components)。

## 跨越边界 {#crossing-the-boundary}

在文件顶部、所有 import 语句之前添加 [`'use client'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/) 指令，即可将模块标记为客户端入口。该指令在模块图中划定边界，由两条规则决定哪些内容可以跨越该边界：

- **代码**通过 import 跨越边界。Client Component 导入的所有内容都会被纳入[客户端 bundle](/zh-doc-nextjs/docs/app/glossary/#client-bundles)。
- **数据**通过 props 跨越边界，并且必须[可序列化](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#passing-data-from-server-to-client-components)，因此事件处理器等函数不能跨越边界。

> **须知：**
>
> 将函数作为 prop 从 Server Component 传给 Client Component 会抛出错误。像 `onClick` 这样的事件处理器不能跨越边界。标记了 `'use server'` 的 [Server Function](/zh-doc-nextjs/docs/app/guides/server-actions/) 则会以引用的形式跨越边界。
>
> 无法仅根据类型区分 Server Function 和普通函数。当 Client Component 的函数类型 prop 命名为 `action` 或以 `Action` 结尾时，TypeScript 插件会允许它；其他函数类型的 props 会被插件标记。

已渲染的 React 元素可以跨越边界，因为它是可序列化的数据。将渲染后的输出作为 `children` 传递，可以让 Server Component 嵌套在 Client Component 中，而无需将 Server Component 的代码导入客户端模块图。

```tsx filename="app/page.tsx" switcher
import { Cart } from '@/app/ui/cart'
import { Modal } from '@/app/ui/modal'

// Page and Cart are Server Components. Modal is a Client Component
export default function Page() {
  return (
    <Modal title={<div>Your cart</div>}>
      <Cart />
    </Modal>
  )
}
```

```jsx filename="app/page.js" switcher
import { Cart } from '@/app/ui/cart'
import { Modal } from '@/app/ui/modal'

// Page and Cart are Server Components. Modal is a Client Component
export default function Page() {
  return (
    <Modal title={<div>Your cart</div>}>
      <Cart />
    </Modal>
  )
}
```

`children` prop 的行为与其他 prop 相同。`Modal` 接收序列化后的 React 元素作为 `title` 和 `children`，随后在其实现所定义的位置渲染它们。

```tsx filename="app/ui/modal.tsx" switcher
'use client'

import { useState, type ReactNode } from 'react'

export function Modal({
  title,
  children,
}: {
  title: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(true)
  if (!open) return null

  return (
    <div role="dialog">
      <header>
        {title}
        <button onClick={() => setOpen(false)}>Close</button>
      </header>
      {children}
    </div>
  )
}
```

```jsx filename="app/ui/modal.js" switcher
'use client'

import { useState } from 'react'

export function Modal({ title, children }) {
  const [open, setOpen] = useState(true)
  if (!open) return null

  return (
    <div role="dialog">
      <header>
        {title}
        <button onClick={() => setOpen(false)}>Close</button>
      </header>
      {children}
    </div>
  )
}
```

这里，`Cart` 在服务端运行，而 `Modal` 始终只能看到其输出，永远无法看到其代码。

:::details[Owner（拥有者）与 Parent（父组件）]

本例中，`Page` 展示了 React 区分的两种角色：

- **Owner（拥有者）**是源代码中包含子组件 JSX 的组件。`Page` 同时拥有 `Modal` 和 `Cart`。
- **Parent（父组件）**在渲染后的树中直接包含子组件。`Modal` 是 `Cart` 的父组件。

由于 `Cart` 的 Owner 是 Server Component，`Cart` 在服务端渲染。`Modal` 只是父组件，因此 `Modal` 接收的是需要放置的 `Cart` 输出，而不是需要执行的代码。正是这种区分，使 Client Component 能展示一个自己从未导入过的 Server Component。

:::

:::details[跨边界的复合组件]

复合组件可以将子组件暴露为静态属性，例如 `Menu.Item` 或 `Tabs.Panel`。当所有部分都是 Server Components 或都是 Client Components 时，此模式可在同一个模块图中正常工作。

但静态成员跨越边界时，这一模式就会失效。Server Component 导入 Client Component 时，收到的是客户端引用，而非函数本身。因此，`Menu.Item` 为 `undefined`，React 会抛出“Element type is invalid”错误。

请在另一个 Client Component 中使用复合型 Client Component。如果要在 Server Component 中使用其各个部分，请将子组件公开为具名导出，而不是静态属性。

:::

只需要在客户端子树的入口添加 `'use client'`，不必在内部的每个文件都添加。从该入口导入的所有模块都会成为客户端模块图的一部分。

要让共享组件保持不变，可以创建一个导入该组件的 Client Component 包装器，并将指令放在包装器中。包装器既能保持共享模块不变，又能让边界更靠近应用代码。同时可以避免给每个调用 `useState` 或 `useEffect` 的共享组件都添加指令。

如果客户端代码在没有边界的情况下进入服务端模块图，编译器会指出需要添加指令的位置。

更多模式参阅[交错组合 Server Components 和 Client Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#interleaving-server-and-client-components)。

关于 Next.js 中使用的其他指令，参阅[指令](/zh-doc-nextjs/docs/app/api-reference/directives/)文档。

## 后续步骤 {#next-steps}

了解如何应用这一模型，以及边界在哪里定义。

- [Server Components 和 Client Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)：了解如何使用 React Server Components 和 Client Components 在服务端或客户端渲染应用的不同部分。
- [use client](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/)：了解如何使用 use client 指令在客户端渲染组件。
- [获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)：了解如何获取数据，以及以流式方式传输依赖数据的内容。
- [渲染理念](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)：了解 Next.js 如何在组件层面将静态和动态渲染视为连续谱，以及这对部署意味着什么。
