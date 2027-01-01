---
title: "指令"
slug: "docs/app/api-reference/directives"
original: "https://nextjs.org/docs/app/api-reference/directives"
sourceHash: "b51aecee0b8d3e745396aba664ddc98166ad8b3ccd91a52bca160af445125dc7"
---

指令是字符串字面量，用来告诉编译器和打包器如何处理它们所处位置周围的代码。指令本身看起来只是普通字符串，但 Next.js 和 React 会将其读取为用于转换所涵盖代码的指示。指令可以创建客户端入口点或服务端函数，也可以缓存函数或组件的输出。

| 指令 | 定义者 | 作用 |
| --- | --- | --- |
| [`'use client'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/) | React | 从服务端组件中创建客户端入口点 |
| [`'use server'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/) | React | 将服务端的函数暴露为服务端函数 |
| [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) | Next.js | 根据代码的输入缓存并复用输出 |

`'use cache'` 指令还有 [`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 和 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 两种变体。配置自定义[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)，可以控制缓存条目的存储位置。

> **提示：** Next.js 在开发环境和生产环境中都会在编译期间应用指令。
>
> 错误覆盖层、指示器和堆栈跟踪指向你的源文件及对应行，而不是生成的代码。

## 将指令放在何处 {#where-to-place-a-directive}

`'use client'` 指令必须位于文件顶部、所有导入语句之前。它适用于整个模块，并定义了整个文件的边界，因为该模块会被打包并发送到浏览器。你不能在函数内使用 `'use client'`。

将 `'use server'` 或 `'use cache'` 放在文件顶部，可将指令应用于每个导出项。将任一指令放在函数体的开头，则只将其应用于该函数。

```ts filename="app/data.ts" switcher
// File-level: applies to every export
'use cache'

export async function getUser(id: string) {
  return { id }
}
```

```js filename="app/data.js" switcher
// File-level: applies to every export
'use cache'

export async function getUser(id) {
  return { id }
}
```

```tsx filename="app/user.tsx" switcher
// Function-level: applies to this function only
export async function User() {
  'use cache'
  return <p>User</p>
}
```

```jsx filename="app/user.js" switcher
// Function-level: applies to this function only
export async function User() {
  'use cache'
  return <p>User</p>
}
```

在服务端模块中声明 `'use server'` 和 `'use cache'`，而不是在 `'use client'` 模块中声明。

若要将 `'use server'` 或 `'use cache'` 函数导入客户端组件，请将指令放在服务端模块的顶部。客户端组件收到的是一个能在服务端调用该函数的引用。

如果指令只应应用于特定函数或组件，请将指令放在该函数内部。如果它应当应用于多个导出的函数，请将其放在文件顶部，而不必重复声明。

文件级的 `'use server'` 或 `'use cache'` 指令所涵盖的每个导出函数都必须是 `async`。

## 各指令的要求 {#what-each-directive-requires}

指令对其所涵盖的代码施加以下规则：

- **`'use client'`** 将其导出项标记为服务端和客户端之间的边界。跨越此边界的客户端组件 props 必须是[可序列化的](https://react.dev/reference/rsc/use-client#serializable-types)。普通函数（例如事件处理函数）不能跨越边界，但服务端函数可以作为引用跨越。
- **`'use server'`** 将其所涵盖的函数标记为[服务端函数](/zh-doc-nextjs/docs/app/glossary/#server-function)。服务端函数必须是 `async`。当从客户端组件调用它们时，参数和返回值在网络上传输时会被序列化。客户端组件收到的是能在服务端调用该函数的引用，而不是函数的代码。
- **`'use cache'`** 根据其所涵盖的函数或组件的输入缓存输出。被缓存的函数和组件必须是 `async`，其参数和返回值必须可序列化，但缓存代码直接透传而不检查的不可序列化值除外。缓存代码不能直接读取 `cookies()`、`headers()` 或 `searchParams` 等请求时 API。

当 `'use cache'` 位于 page 或 layout 文件顶部时，`generateMetadata` 和 `generateStaticParams` 等导出函数必须是 `async`。

## 指令的位置决定缓存什么 {#placement-decides-what-you-cache}

对于 `'use cache'`，其放置位置决定缓存条目的范围。位于页面顶部的指令会缓存该页面及其导入组件的输出。同一指令如果放在数据函数内部，则仅缓存该函数的结果。如果开销较大的操作集中在某一个数据请求上，应缓存该函数，而不是整个页面。

使用 [`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 时，远程缓存处理器负责存储缓存条目。较大的缓存条目可能增加存储和网络成本。
