---
title: "懒加载客户端组件和库"
slug: "docs/app/guides/lazy-loading"
original: "https://nextjs.org/docs/app/guides/lazy-loading"
sourceHash: "4a369bb1351083b015a4c9d3dd791809b966eaaeca3c13ecb3e80cff76b966ce"
---

Next.js 中的[懒加载（Lazy loading）](https://developer.mozilla.org/docs/Web/Performance/Lazy_loading)通过减少渲染路由所需的 JavaScript，帮助改善应用初次加载的性能。

它允许你延迟加载**客户端组件**和导入的库，只在需要时才将它们纳入客户端 bundle。例如，你可能希望在用户点击打开模态弹窗之前，都不加载这个弹窗。

在 Next.js 中有两种实现懒加载的方式：

1. 使用 `next/dynamic` 进行[动态导入](#nextdynamic)。
2. 将 [`React.lazy()`](https://react.dev/reference/react/lazy) 与 [Suspense](https://react.dev/reference/react/Suspense) 配合使用。

默认情况下，服务端组件会自动进行[代码分割](https://developer.mozilla.org/docs/Glossary/Code_splitting)，你可以利用[流式渲染](/zh-doc-nextjs/docs/app/guides/streaming/)，将 UI 的各个部分逐步从服务端发送到客户端。懒加载适用于客户端组件。

## `next/dynamic` {#nextdynamic}

`next/dynamic` 结合了 [`React.lazy()`](https://react.dev/reference/react/lazy) 和 [Suspense](https://react.dev/reference/react/Suspense)。它在 `app` 与 `pages` 目录中的行为相同，以支持增量迁移。

## 选择哪些内容进行懒加载 {#choosing-what-to-lazy-load}

Next.js 已经按路由拆分客户端组件代码，因此一条路由会加载它所渲染组件的代码。懒加载则是在路由内部进行代码分割。对于初次加载页面时尚未出现在屏幕上的 UI（比如点击后才打开的模态弹窗），可以采用懒加载，使其代码与路由其余部分分开请求。

每个懒加载组件都会额外产生一次网络请求，即使文件很小，请求本身也有开销。因此应懒加载体积较大或只有少数访客需要的代码，小型组件则正常导入。关于 Next.js 如何在请求数量与下载体积之间取得平衡，请参阅 [Turbopack 如何对 JavaScript 分块](https://nextjs.org/blog/turbopack-chunking)。

| 组件的特点 | 实现方式 |
| --- | --- |
| 页面加载时可见 | 正常导入，以便随页面一起预渲染 |
| 页面加载时可见，但只能在浏览器中渲染 | 在 `<Suspense>` 内使用 [`use(browser())`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser) |
| 很可能被打开，例如回复框或下一个标签页 | [在交互前预加载](#preloading-before-interaction) |
| 只有少数访客会打开，例如模态弹窗或聊天框 | [在交互时加载](#loading-on-interaction) |
| 页面加载时可见，且依赖一个在导入时就读取 `window` 或 `document` 的模块 | [使用 `ssr: false` 的 `next/dynamic`](#skipping-ssr) |

是否值得预加载取决于访客打开组件的频率。请根据分析数据进行判断。

> **提示**：
>
> - 仅在交互发生后渲染，或根据只存在于浏览器中的状态渲染的组件，不属于预渲染内容。无需使用 `use(browser())` 或 `ssr: false`，它也不会参与服务端渲染。
> - 不论组件通过什么条件控制是否渲染，如果要确保组件仅在浏览器中渲染，请参阅[仅在浏览器中渲染组件](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)。
> - 使用 `loading` 或 `ssr: false` 时，`next/dynamic` 会在组件外部渲染自己的 `<Suspense>` 边界，并以 `loading` 作为后备内容，因此无需自行添加边界。React 会在下一批挂起内容准备好时揭示后备内容背后的内容，所以当你确实想显示占位内容时再设置这些选项。

## 示例 {#examples}

### 导入客户端组件 {#importing-client-components}

```jsx filename="app/page.js"
'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'

// Client Components:
const ComponentA = dynamic(() => import('../components/A'))
const ComponentB = dynamic(() => import('../components/B'))
const ComponentC = dynamic(() => import('../components/C'), { ssr: false })

export default function ClientComponentExample() {
  const [showMore, setShowMore] = useState(false)

  return (
    <div>
      {/* Load immediately, but in a separate client bundle */}
      <ComponentA />

      {/* Load on demand, only when/if the condition is met */}
      {showMore && <ComponentB />}
      <button onClick={() => setShowMore(!showMore)}>Toggle</button>

      {/* Load only on the client side */}
      <ComponentC />
    </div>
  )
}
```

> **注意**：当服务端组件动态导入客户端组件时，目前**不支持**自动[代码分割](https://developer.mozilla.org/docs/Glossary/Code_splitting)。

### 跳过 SSR {#skipping-ssr}

在使用 `React.lazy()` 和 Suspense 时，客户端组件默认会进行[预渲染](https://github.com/reactwg/server-components/discussions/4)（SSR）。

> **注意**：`ssr: false` 选项只对客户端组件有效，请将它放入客户端组件，以确保客户端代码分割可以正常工作。

要懒加载客户端组件并跳过它的预渲染，请将 `ssr` 选项设置为 `false`。Next.js 随后会将组件模块排除在服务端渲染之外，这适用于在被导入时就读取 `window` 或 `document` 的库：

```jsx
const ComponentC = dynamic(() => import('../components/C'), { ssr: false })
```

如需让组件只在浏览器中渲染，但不懒加载其代码，请参阅[仅在浏览器中渲染组件](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)。

### 导入服务端组件 {#importing-server-components}

如果动态导入一个服务端组件，仅其子级中的客户端组件会被懒加载，服务端组件自身不会被懒加载。
在服务端组件中使用动态导入也有助于预加载 CSS 等静态资源。

```jsx filename="app/page.js"
import dynamic from 'next/dynamic'

// Server Component:
const ServerComponent = dynamic(() => import('../components/ServerComponent'))

export default function ServerComponentExample() {
  return (
    <div>
      <ServerComponent />
    </div>
  )
}
```

> **注意**：服务端组件不支持 `ssr: false` 选项。尝试在服务端组件中使用它会引发错误。
> 服务端组件中的 `next/dynamic` 不允许设置 `ssr: false`。请将其移入客户端组件。

### 加载外部库 {#loading-external-libraries}

可以使用 [`import()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/import) 函数按需加载外部库。这个示例使用外部库 `fuse.js` 实现模糊搜索。只有当用户在搜索输入框中输入内容之后，模块才会在客户端加载。

```jsx filename="app/page.js"
'use client'

import { useState } from 'react'

const names = ['Tim', 'Joe', 'Bel', 'Lee']

export default function Page() {
  const [results, setResults] = useState()

  return (
    <div>
      <input
        type="text"
        placeholder="Search"
        onChange={async (e) => {
          const { value } = e.currentTarget
          // Dynamically load fuse.js
          const Fuse = (await import('fuse.js')).default
          const fuse = new Fuse(names)

          setResults(fuse.search(value))
        }}
      />
      <pre>Results: {JSON.stringify(results, null, 2)}</pre>
    </div>
  )
}
```

### 添加自定义加载组件 {#adding-a-custom-loading-component}

```jsx filename="app/page.js"
'use client'

import dynamic from 'next/dynamic'

const WithCustomLoading = dynamic(
  () => import('../components/WithCustomLoading'),
  {
    loading: () => <p>Loading...</p>,
  }
)

export default function Page() {
  return (
    <div>
      {/* The loading component will be rendered while  <WithCustomLoading/> is loading */}
      <WithCustomLoading />
    </div>
  )
}
```

### 在交互时加载 {#loading-on-interaction}

一个根据条件渲染的组件会在首次渲染时加载其代码，例如用户打开聊天框时。通过 `next/dynamic` 加载组件，并在[过渡（Transition）](https://react.dev/reference/react/useTransition)中更新状态。React 会将当前 UI 保留在屏幕上，直到组件准备就绪；`isPending` 则可以让你反馈点击操作已经被接收：

```jsx filename="app/page.js"
'use client'

import { useState, useTransition } from 'react'
import dynamic from 'next/dynamic'

const ChatBox = dynamic(() => import('../components/chat-box'))

export default function Page() {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  return (
    <div>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => setOpen(true))}
      >
        {isPending ? 'Opening…' : 'Open chat'}
      </button>
      {open && <ChatBox />}
    </div>
  )
}
```

如果没有过渡，组件上方最近的 `<Suspense>` 边界会在代码加载期间显示后备内容。

> **提示**：即使当前组件上方没有边界，也应使用过渡。否则，如果将来在树的更高位置添加 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件或 `<Suspense>` 边界，用户打开组件时，其包裹的 UI 会被后备内容替换。

示例没有设置 `loading` 和 `ssr: false` 中的任何一个。设置其中任一选项，`next/dynamic` 都会在组件外部渲染自己的 `<Suspense>` 边界，并使用 `loading` 作为后备内容。React 会立即显示该后备内容，并在下一批挂起内容准备好时显示组件。React 会拉开这些显示时机的间隔，以免内容零碎地出现。这意味着组件可能在代码已经加载完毕之后才显示。关于显示时机，请参阅 [Suspense 注意事项](https://react.dev/reference/react/Suspense#caveats)。

只在交互后才首次渲染的组件不参与服务端渲染，因此无需 `ssr: false`，即使它依赖的模块在导入时会读取 `window` 或 `document`。但是，如果控制其渲染的条件在预渲染时就可能满足，它仍会和其他组件一样在服务端渲染。要不论条件是否满足都将其排除在服务端渲染之外，请参阅[仅在浏览器中渲染组件](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)。

### 在交互前预加载 {#preloading-before-interaction}

如果组件很可能会被打开，可以在交互之前加载它的代码，使其无需等待即可出现。

将组件渲染在隐藏的 [`<Activity>`](https://react.dev/reference/react/Activity) 内。React 会在后台准备隐藏的内容，从而加载代码，并在 `mode` 变为 `visible` 时显示组件：

```jsx filename="app/page.js"
'use client'

import { Activity, useState } from 'react'
import dynamic from 'next/dynamic'

const ReplyBox = dynamic(() => import('../components/reply-box'))

export default function Page() {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button onClick={() => setOpen(true)}>Reply</button>
      <Activity mode={open ? 'visible' : 'hidden'}>
        <ReplyBox />
      </Activity>
    </div>
  )
}
```

每次访问时，代码都会在页面水合（Hydration）完成不久后下载，而不论用户最终是否打开组件。

如果只想在用户表现出操作意图时下载代码，可以在触发元素被悬停或获得焦点时启动下载。预加载和 `next/dynamic` 共享一个加载函数：

```jsx filename="app/page.js"
'use client'

import { startTransition, useState } from 'react'
import dynamic from 'next/dynamic'

const loadReplyBox = () => import('../components/reply-box')
const ReplyBox = dynamic(loadReplyBox)

export default function Page() {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        onMouseEnter={loadReplyBox}
        onFocus={loadReplyBox}
        onClick={() => startTransition(() => setOpen(true))}
      >
        Reply
      </button>
      {open && <ReplyBox />}
    </div>
  )
}
```

同一个加载函数也可以在其他时机运行，例如页面加载完成后不久。可以从 `setTimeout` 中调用它，或在支持的浏览器中使用 [`requestIdleCallback`](https://developer.mozilla.org/docs/Web/API/Window/requestIdleCallback)。

### 导入具名导出 {#importing-named-exports}

要动态导入具名导出，可以从 [`import()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/import) 函数返回的 Promise 中返回该导出：

```jsx filename="components/hello.js"
'use client'

export function Hello() {
  return <p>Hello!</p>
}
```

```jsx filename="app/page.js"
import dynamic from 'next/dynamic'

const ClientComponent = dynamic(() =>
  import('../components/hello').then((mod) => mod.Hello)
)
```

## 魔法注释（Magic Comments） {#magic-comments}

Next.js 支持使用魔法注释控制打包器处理动态导入的方式。这些注释适用于动态 `import()`、`require()`、`require.resolve()`、`new Worker()` 和 `new URL()` 表达式。

> **提示**：魔法注释不适用于静态 `import` 语句（`import x from 'y'`），仅适用于动态表达式。

### `webpackIgnore` / `turbopackIgnore` {#webpackignore--turbopackignore}

使用这些注释跳过对动态导入的打包。输出中的导入表达式将保持原样，这对于仅在运行时使用的模块很有用：

```js
// Skip bundling - import happens at runtime
const runtime = await import(/* webpackIgnore: true */ 'runtime-module')

// Turbopack-specific variant
const plugin = await import(/* turbopackIgnore: true */ pluginPath)

// Also works with require
const mod = require(/* webpackIgnore: true */ 'runtime-module')
```

### `turbopackOptional`（仅 Turbopack） {#turbopackoptional-turbopack-only}

当模块可能不存在时，可以使用此注释抑制构建错误。如果模块缺失，导入仍会在运行时抛出异常：

```js
// No build error if './optional-feature' doesn't exist
// Runtime will throw MODULE_NOT_FOUND if executed
const feature = await import(/* turbopackOptional: true */ './optional-feature')

// Also works with require
const mod = require(/* turbopackOptional: true */ './optional-module')
```

它适用于：

- 可能未安装的条件功能。
- 模块可选的插件系统。
- 部分文件可能尚不存在的渐进式迁移。

> **提示**：不支持 `webpackOptional`。使用 Turbopack 时，请改用 `turbopackOptional`。

### `new URL()` 和 `new Worker()` {#new-url-and-new-worker}

Turbopack 将 `new URL('./file', import.meta.url)` 视为对项目中文件的引用。它会把该文件包含在构建产物中，并重写 URL 以指向该文件。对于 `new Worker(new URL(...))`，它还会打包 Worker 脚本。

若要让单个表达式脱离上述处理，请在第一个参数前添加魔法注释。使用 `turbopackIgnore` 时，Turbopack 会保留表达式的原样，不会将文件纳入输出，也不会在构建时检查文件。使用 `turbopackOptional` 时，无法解析的文件不会导致构建错误。如果路径只有在运行时才知道，或文件不属于源码，这会很有用：

```js
// Resolved at runtime, the file is not included in the build output
const url = new URL(/* turbopackIgnore: true */ './data.txt', import.meta.url)

// No build error if './maybe-missing.txt' doesn't exist
const optional = new URL(
  /* turbopackOptional: true */ './maybe-missing.txt',
  import.meta.url
)

// The worker script is not bundled
const worker = new Worker(
  /* turbopackIgnore: true */ new URL('./worker.js', import.meta.url)
)
```

`new Worker()` 上的注释仅作用于 Worker。嵌套的 `new URL()` 仍会将 `./worker.js` 作为资源包含进去，除非它有自己的注释。
