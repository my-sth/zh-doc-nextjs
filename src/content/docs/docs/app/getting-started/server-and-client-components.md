---
title: "服务端与客户端组件"
slug: "docs/app/getting-started/server-and-client-components"
original: "https://nextjs.org/docs/app/getting-started/server-and-client-components"
sourceHash: "2b074314595ac96266fda18a5e44976bbe54f4dd3db743bd985939a4181be901"
---

默认情况下，布局和页面都是 [Server Component（服务端组件）](https://react.dev/reference/rsc/server-components)。因此可以在服务端获取数据并渲染部分 UI，按需缓存结果，并将内容流式传输至客户端。当需要交互或浏览器 API 时，可以使用 [Client Component（客户端组件）](https://react.dev/reference/rsc/use-client) 进一步添加功能。

本页介绍服务端组件与客户端组件在 Next.js 中的工作原理、使用时机，并通过示例说明如何在应用中将它们组合起来。

> **提示：** 想了解每类组件在哪个环境运行，以及边界如何运作，请参阅[服务端与客户端边界](/zh-doc-nextjs/docs/app/guides/server-and-client-boundary/)。

## 何时使用服务端组件与客户端组件？ {#when-to-use-server-and-client-components}

客户端与服务端环境提供不同的能力。通过服务端组件与客户端组件，你可以根据使用场景，让逻辑运行在各自适合的环境中。

需要以下能力时，请使用**客户端组件**：

- [State（状态）](https://react.dev/learn/managing-state)和[事件处理函数](https://react.dev/learn/responding-to-events)，例如 `onClick`、`onChange`。
- [生命周期逻辑](https://react.dev/learn/lifecycle-of-reactive-effects)，例如 `useEffect`。
- 仅浏览器提供的 API，例如 `localStorage`、`window`、`navigator.geolocation` 等。
- [自定义 Hook](https://react.dev/learn/reusing-logic-with-custom-hooks)。

需要以下能力时，请使用**服务端组件**：

- 在靠近数据源的位置，从数据库或 API 获取数据。
- 使用 API Key、token 和其他密钥，而不将其暴露到客户端。
- 减少发送给浏览器的 JavaScript 体积。
- 改善 [First Contentful Paint（FCP，首次内容绘制）](https://web.dev/fcp/)，并将内容逐步流式传输到客户端。

例如，`<Page>` 是一个服务端组件，它获取某篇文章的数据，并将数据作为 props 传递给负责客户端交互的 `<LikeButton>`。

```tsx filename="app/[id]/page.tsx" highlight={1,17} switcher
import LikeButton from '@/app/ui/like-button'
import { getPost } from '@/lib/data'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const post = await getPost(id)

  return (
    <div>
      <main>
        <h1>{post.title}</h1>
        {/* ... */}
        <LikeButton likes={post.likes} />
      </main>
    </div>
  )
}
```

```jsx filename="app/[id]/page.js" highlight={1,13} switcher
import LikeButton from '@/app/ui/like-button'
import { getPost } from '@/lib/data'

export default async function Page({ params }) {
  const { id } = await params
  const post = await getPost(id)

  return (
    <div>
      <main>
        <h1>{post.title}</h1>
        {/* ... */}
        <LikeButton likes={post.likes} />
      </main>
    </div>
  )
}
```

```tsx filename="app/ui/like-button.tsx" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function LikeButton({ likes }: { likes: number }) {
  // ...
}
```

```jsx filename="app/ui/like-button.js" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function LikeButton({ likes }) {
  // ...
}
```

## 服务端组件和客户端组件在 Next.js 中如何工作？ {#how-do-server-and-client-components-work-in-nextjs}

### 在服务端 {#on-the-server}

在服务端，Next.js 使用 React 的 API 进行渲染编排。渲染工作按照各个独立的路由片段（[布局和页面](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/)）拆分成多个块，也包括[并行路由插槽](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)，无论这些插槽是否显示：

- **服务端组件**渲染为一种称为 React Server Component Payload（RSC Payload）的特殊数据格式。
- **客户端组件**和 RSC Payload 用于[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering) HTML。

> **什么是 React Server Component Payload（RSC）？**
>
> RSC Payload 是渲染后的 React 服务端组件树的紧凑序列化表示。客户端 React 利用它更新浏览器的 DOM。RSC Payload 包含：
>
> - 服务端组件的渲染结果。
> - 标记客户端组件应在何处渲染的占位符，以及对应 JavaScript 文件的引用。
> - 从服务端组件传给客户端组件的所有 props。

### 在客户端（首次加载） {#on-the-client-first-load}

随后，在客户端：

1. 使用 **HTML** 立即向用户展示快速、不可交互的路由预览。
2. 使用 **RSC Payload** 协调客户端组件树与服务端组件树。
3. 使用 **JavaScript** 对客户端组件进行 hydration（激活），让应用具备交互能力。

> **什么是 hydration？**
>
> Hydration 是 React 向 DOM 附加[事件处理函数](https://react.dev/learn/responding-to-events)的过程，使静态 HTML 具备交互能力。

### 后续导航 {#subsequent-navigations}

在后续导航中：

- **RSC Payload** 会被预取和缓存，实现即时导航。
- **客户端组件**完全在客户端渲染，不再依赖服务端渲染的 HTML。

## 示例 {#examples}

### 使用客户端组件 {#using-client-components}

在文件顶部、import 语句之前添加 [`"use client"`](https://react.dev/reference/rsc/use-client) 指令，即可创建客户端组件。

```tsx filename="app/ui/counter.tsx" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>{count} likes</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  )
}
```

```jsx filename="app/ui/counter.js" highlight={1} switcher
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>{count} likes</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  )
}
```

`"use client"` 用于声明服务端模块图与客户端模块图（树）之间的**边界**。

一旦某个文件标记了 `"use client"`，**该文件的所有导入及其直接渲染的组件都会包含在客户端 bundle 中**。也就是说，不需要为每一个打算在客户端使用的组件都添加该指令。

这一行为适用于属于客户端组件[模块图](/zh-doc-nextjs/docs/app/glossary/#module-graph)的组件，包括它导入的模块和直接渲染的组件。不适用于作为 children 或其他 props 传入的服务端组件。这些组件并未被导入客户端组件的模块图，而是在服务端渲染后，将渲染结果传给客户端组件。

有关如何组合服务端组件和客户端组件，请参阅[交错使用服务端与客户端组件](#interleaving-server-and-client-components)。

### 减小 JavaScript 包体积 {#reducing-js-bundle-size}

为了减小客户端 JavaScript bundle 的体积，应在定义交互组件的文件顶部添加 `'use client'`，而不是将大量 UI 标记为客户端组件。

例如，`<Layout>` 组件中主要包含 Logo 和导航链接等静态元素，但也包括一个交互式搜索框。`<Search />` 需要作为客户端组件，而布局的其他部分可以保持为服务端组件。

```tsx filename="app/layout.tsx" highlight={12} switcher
// Client Component
import Search from './search'
// Server Component
import Logo from './logo'

// Layout is a Server Component by default
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav>
        <Logo />
        <Search />
      </nav>
      <main>{children}</main>
    </>
  )
}
```

```jsx filename="app/layout.js" highlight={12} switcher
// Client Component
import Search from './search'
// Server Component
import Logo from './logo'

// Layout is a Server Component by default
export default function Layout({ children }) {
  return (
    <>
      <nav>
        <Logo />
        <Search />
      </nav>
      <main>{children}</main>
    </>
  )
}
```

```tsx filename="app/ui/search.tsx" highlight={1} switcher
'use client'

export default function Search() {
  // ...
}
```

```jsx filename="app/ui/search.js" highlight={1} switcher
'use client'

export default function Search() {
  // ...
}
```

### 将数据从服务端组件传给客户端组件 {#passing-data-from-server-to-client-components}

你可以通过 props 将数据从服务端组件传给客户端组件。

```tsx filename="app/[id]/page.tsx" highlight={1,12} switcher
import LikeButton from '@/app/ui/like-button'
import { getPost } from '@/lib/data'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const post = await getPost(id)

  return <LikeButton likes={post.likes} />
}
```

```jsx filename="app/[id]/page.js" highlight={1,8} switcher
import LikeButton from '@/app/ui/like-button'
import { getPost } from '@/lib/data'

export default async function Page({ params }) {
  const { id } = await params
  const post = await getPost(id)

  return <LikeButton likes={post.likes} />
}
```

```tsx filename="app/ui/like-button.tsx" highlight={1} switcher
'use client'

export default function LikeButton({ likes }: { likes: number }) {
  // ...
}
```

```jsx filename="app/ui/like-button.js" highlight={1} switcher
'use client'

export default function LikeButton({ likes }) {
  // ...
}
```

Props 会被序列化到 [RSC Payload](/zh-doc-nextjs/docs/app/glossary/#rsc-payload) 中。首次加载时，RSC Payload 内联于页面 HTML 中；客户端导航时则会被获取。只向客户端组件传入它需要使用的字段，例如这个示例中的 `post.likes`，而不是整个 `post` 对象。

也可以通过 [`use` API](https://react.dev/reference/react/use)，从服务端组件向客户端组件流式传输数据。参阅[示例](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#streaming-data-with-the-use-api)。

> **提示：** 传给客户端组件的 props 必须可以被 React [序列化](https://react.dev/reference/react/use-server#serializable-parameters-and-return-values)。

### 交错使用服务端与客户端组件 {#interleaving-server-and-client-components}

你可以将服务端组件作为 prop 传给客户端组件。这样就能在视觉上将服务端渲染的 UI 嵌套在客户端组件中。

一种常见的模式是使用 `children`，在 `<ClientComponent>` 中创建一个*插槽*。比如，让在服务端获取数据的 `<Cart>` 组件位于通过客户端状态控制可见性的 `<Modal>` 组件内部。

```tsx filename="app/ui/modal.tsx" switcher
'use client'

export default function Modal({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}
```

```jsx filename="app/ui/modal.js" switcher
'use client'

export default function Modal({ children }) {
  return <div>{children}</div>
}
```

然后在父级服务端组件（例如 `<Page>`）中，将 `<Cart>` 作为 `<Modal>` 的子组件传入：

```tsx filename="app/page.tsx"  highlight={7} switcher
import Modal from './ui/modal'
import Cart from './ui/cart'

export default function Page() {
  return (
    <Modal>
      <Cart />
    </Modal>
  )
}
```

```jsx filename="app/page.js" highlight={7} switcher
import Modal from './ui/modal'
import Cart from './ui/cart'

export default function Page() {
  return (
    <Modal>
      <Cart />
    </Modal>
  )
}
```

在这种模式中，即使作为 props 传给客户端组件，服务端组件也会预先在服务端渲染。React Server Component Payload 包括这些服务端组件的渲染结果、标记客户端组件渲染位置的占位符，以及对应 JavaScript 文件的引用。

### Context Provider {#context-providers}

[React Context](https://react.dev/learn/passing-data-deeply-with-context) 常用于共享当前主题等全局状态。然而，服务端组件不支持 React Context。

要使用 Context，请创建一个接收 `children` 的客户端组件：

```tsx filename="app/theme-provider.tsx" switcher
'use client'

import { createContext } from 'react'

export const ThemeContext = createContext({})

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>
}
```

```jsx filename="app/theme-provider.js" switcher
'use client'

import { createContext } from 'react'

export const ThemeContext = createContext({})

export default function ThemeProvider({ children }) {
  return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>
}
```

然后将它导入服务端组件（例如 `layout`）：

```tsx filename="app/layout.tsx" switcher
import ThemeProvider from './theme-provider'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import ThemeProvider from './theme-provider'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
```

现在服务端组件就能直接渲染该 Provider，应用中的所有其他客户端组件也可以消费这个 Context。

> **提示：** 应尽可能在组件树的深处渲染 Provider。注意 `ThemeProvider` 仅包裹 `{children}`，而不是整个 `<html>` 文档。这让 Next.js 更容易优化服务端组件中的静态部分。

如果想通过 Context 传递服务端获取的数据，并在客户端组件中通过 `use()` 读取，请参阅[在 Context Provider 中使用 React 的 `use`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#using-reacts-use-within-a-context-provider)。

### 第三方组件 {#third-party-components}

使用依赖仅客户端特性的第三方组件时，可以将其包裹在客户端组件中，确保其按预期工作。

例如，可以从 `acme-carousel` 包导入 `<Carousel />`。该组件使用了 `useState`，但定义它的模块尚未添加 `"use client"` 指令。

如果在客户端组件中使用 `<Carousel />`，它就能按预期工作：

```tsx filename="app/gallery.tsx" switcher
'use client'

import { useState } from 'react'
import { Carousel } from 'acme-carousel'

export default function Gallery() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>View pictures</button>
      {/* Works, since Carousel is used within a Client Component */}
      {isOpen && <Carousel />}
    </div>
  )
}
```

```jsx filename="app/gallery.js" switcher
'use client'

import { useState } from 'react'
import { Carousel } from 'acme-carousel'

export default function Gallery() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>View pictures</button>
      {/*  Works, since Carousel is used within a Client Component */}
      {isOpen && <Carousel />}
    </div>
  )
}
```

不过，如果尝试在服务端组件中直接使用它，就会看到错误。这是因为 Next.js 不知道 `<Carousel />` 使用了仅客户端提供的特性。

解决方法是，将依赖客户端特性的第三方组件包裹在自己定义的客户端组件中：

```tsx filename="app/carousel.tsx" switcher
'use client'

import { Carousel } from 'acme-carousel'

export default Carousel
```

```jsx filename="app/carousel.js" switcher
'use client'

import { Carousel } from 'acme-carousel'

export default Carousel
```

现在，就能在服务端组件中直接使用 `<Carousel />`：

```tsx filename="app/page.tsx" switcher
import Carousel from './carousel'

export default function Page() {
  return (
    <div>
      <p>View pictures</p>
      {/*  Works, since Carousel is a Client Component */}
      <Carousel />
    </div>
  )
}
```

```jsx filename="app/page.js" switcher
import Carousel from './carousel'

export default function Page() {
  return (
    <div>
      <p>View pictures</p>
      {/*  Works, since Carousel is a Client Component */}
      <Carousel />
    </div>
  )
}
```

> **给组件库作者的建议**
>
> 如果正在构建组件库，请在依赖仅客户端特性的入口点上添加 `"use client"` 指令。这样用户在服务端组件中导入这些组件时，就无须额外创建包装组件。
>
> 值得注意的是，一些打包器可能会移除 `"use client"` 指令。可以查看 [React Wrap Balancer](https://github.com/shuding/react-wrap-balancer/blob/main/tsup.config.ts#L10-L13) 和 [Vercel Analytics](https://github.com/vercel/analytics/blob/main/packages/web/tsup.config.js#L26-L30) 仓库中配置 esbuild 保留 `"use client"` 指令的示例。

### 防止环境污染 {#preventing-environment-poisoning}

JavaScript 模块可以在服务端组件与客户端组件模块之间共享。这意味着仅服务端使用的代码可能意外导入客户端。例如，考虑以下函数：

```ts filename="lib/data.ts" switcher
export async function getData() {
  const res = await fetch('https://external-service.com/data', {
    headers: {
      authorization: process.env.API_KEY,
    },
  })

  return res.json()
}
```

```js filename="lib/data.js" switcher
export async function getData() {
  const res = await fetch('https://external-service.com/data', {
    headers: {
      authorization: process.env.API_KEY,
    },
  })

  return res.json()
}
```

该函数包含一个绝不应暴露给客户端的 `API_KEY`。

在 Next.js 中，仅有以 `NEXT_PUBLIC_` 为前缀的环境变量会被包含在客户端 bundle 中。如果变量不带此前缀，Next.js 会将它们替换为空字符串。

因此，即使 `getData()` 可以在客户端被导入和执行，它也不会按预期工作。

为防止客户端组件意外使用该函数，可以使用 [`server-only` 包](https://www.npmjs.com/package/server-only)。

然后在包含仅服务端代码的文件中导入这个包：

```js filename="lib/data.js"
import 'server-only'

export async function getData() {
  const res = await fetch('https://external-service.com/data', {
    headers: {
      authorization: process.env.API_KEY,
    },
  })

  return res.json()
}
```

现在，如果尝试将该模块导入客户端组件，就会在构建时出现错误。

相应的 [`client-only` 包](https://www.npmjs.com/package/client-only) 可以用来标记包含仅客户端逻辑的模块，例如访问 `window` 对象的代码。

在 Next.js 中，安装 `server-only` 或 `client-only` 是**可选的**。不过，如果你的代码检查规则会标记未声明的依赖，可以安装它们来避免问题。

```bash package="npm"
npm install server-only
```

```bash package="yarn"
yarn add server-only
```

```bash package="pnpm"
pnpm add server-only
```

```bash package="bun"
bun add server-only
```

Next.js 会在内部处理 `server-only` 和 `client-only` 的导入，在模块被用于错误的环境时提供更清晰的错误信息。Next.js 不会使用这些 NPM 包实际包含的内容。

当 TypeScript 配置启用了 [`noUncheckedSideEffectImports`](https://www.typescriptlang.org/tsconfig/#noUncheckedSideEffectImports) 时，Next.js 也会为 `server-only` 和 `client-only` 提供自己的类型声明。

## 后续步骤 {#next-steps}

进一步了解本页所提到的 API：

- [use client](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/)
- [服务端与客户端边界](/zh-doc-nextjs/docs/app/guides/server-and-client-boundary/)
