---
title: "draftMode"
slug: "docs/app/api-reference/functions/draft-mode"
original: "https://nextjs.org/docs/app/api-reference/functions/draft-mode"
sourceHash: "7c010ac38068a7d900e3ce1334e0db054b68efb9ab1b22e71559e0c68af0e532"
---

`draftMode` 是一个**异步**函数，允许你启用或禁用[草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)，以及在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中检查草稿模式是否已经启用。

```tsx filename="app/page.tsx" switcher
import { draftMode } from 'next/headers'

export default async function Page() {
  const { isEnabled } = await draftMode()
}
```

```jsx filename="app/page.js" switcher
import { draftMode } from 'next/headers'

export default async function Page() {
  const { isEnabled } = await draftMode()
}
```

## 参考 {#reference}

可以使用以下方法和属性：

| 方法 | 说明 |
| --- | --- |
| `isEnabled` | 指示草稿模式是否已启用的布尔值。 |
| `enable()` | 通过设置 Cookie（`__prerender_bypass`），在路由处理程序中启用草稿模式。 |
| `disable()` | 通过删除 Cookie，在路由处理程序中禁用草稿模式。 |

## 提示 {#good-to-know}

- `draftMode` 是返回 Promise 的**异步**函数。必须使用 `async/await` 或 React 的 [`use`](https://react.dev/reference/react/use) 函数。
  - 在第 14 版及更早版本中，`draftMode` 是同步函数。为帮助实现向后兼容，在 Next.js 15 中仍可以同步访问它，但未来会弃用这种行为。
- 每次运行 `next build` 时都会生成新的绕过缓存的 Cookie 值。这确保该 Cookie 不会被猜中。
- 要通过 HTTP 在本地测试草稿模式，浏览器需要允许第三方 Cookie 和本地存储访问。
- [`isEnabled`](#checking-if-draft-mode-is-enabled) 可在[缓存指令](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)作用域内读取。即使草稿模式已启用，`cookies()` 和 `headers()` 等其他运行时 API 也不允许在缓存指令作用域内使用。
- 在缓存指令作用域内调用 `enable()` 或 `disable()` 会抛出错误。
- 启用草稿模式后，缓存指令作用域内的所有函数和组件都会在每次请求时重新执行，结果不会保存到缓存中。这确保草稿内容始终是最新的。

## 示例 {#examples}

### 启用草稿模式 {#enabling-draft-mode}

要启用草稿模式，请创建一个新的[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)并调用 `enable()` 方法：

```tsx filename="app/draft/route.ts" switcher
import { draftMode } from 'next/headers'

export async function GET(request: Request) {
  const draft = await draftMode()
  draft.enable()
  return new Response('Draft mode is enabled')
}
```

```js filename="app/draft/route.js" switcher
import { draftMode } from 'next/headers'

export async function GET(request) {
  const draft = await draftMode()
  draft.enable()
  return new Response('Draft mode is enabled')
}
```

### 禁用草稿模式 {#disabling-draft-mode}

默认情况下，关闭浏览器后草稿模式会话结束。

若要手动禁用草稿模式，请在[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中调用 `disable()` 方法：

```tsx filename="app/draft/route.ts" switcher
import { draftMode } from 'next/headers'

export async function GET(request: Request) {
  const draft = await draftMode()
  draft.disable()
  return new Response('Draft mode is disabled')
}
```

```js filename="app/draft/route.js" switcher
import { draftMode } from 'next/headers'

export async function GET(request) {
  const draft = await draftMode()
  draft.disable()
  return new Response('Draft mode is disabled')
}
```

然后，发送请求来调用路由处理程序。若使用 [`<Link>` 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)调用该路由，必须传入 `prefetch={false}`，防止在预取时意外删除 Cookie。

### 检查草稿模式是否启用 {#checking-if-draft-mode-is-enabled}

可以通过 `isEnabled` 属性在服务端组件中检查草稿模式是否启用：

```tsx filename="app/page.tsx" switcher
import { draftMode } from 'next/headers'

export default async function Page() {
  const { isEnabled } = await draftMode()
  return (
    <main>
      <h1>My Blog Post</h1>
      <p>Draft Mode is currently {isEnabled ? 'Enabled' : 'Disabled'}</p>
    </main>
  )
}
```

```jsx filename="app/page.js" switcher
import { draftMode } from 'next/headers'

export default async function Page() {
  const { isEnabled } = await draftMode()
  return (
    <main>
      <h1>My Blog Post</h1>
      <p>Draft Mode is currently {isEnabled ? 'Enabled' : 'Disabled'}</p>
    </main>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `draftMode` 现在是异步函数。提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150)。 |
| `v13.4.0` | 引入 `draftMode`。 |

## 后续步骤 {#next-steps}

通过此分步指南了解如何使用草稿模式。

- [草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)：针对单次请求绕过 Next.js 缓存，使编辑人员可以预览 Headless CMS 中尚未发布的内容。
