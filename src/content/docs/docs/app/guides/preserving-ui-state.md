---
title: "使用 Activity 保留 UI 状态"
slug: "docs/app/guides/preserving-ui-state"
original: "https://nextjs.org/docs/app/guides/preserving-ui-state"
sourceHash: "773aace421fadd707b5c92a399a6c1eb111eb0668e93d52ceb36e18ee563e7e8"
---

:::info[提示]
本指南假设已启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)。在 Next 配置文件中设置 [`cacheComponents: true`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 即可启用。
:::

在 Cache Components 出现之前，要跨导航保留页面级状态，需要采用诸如将状态提升到[共享布局](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/#nesting-layouts)或使用外部状态存储等变通方案。借助 Cache Components，Next.js 开箱即用地保留状态和 DOM。

Next.js 不再在导航时卸载页面，而是使用 React 的 [`<Activity>`](https://react.dev/reference/react/Activity) 组件隐藏页面。Activity 将 DOM 保留在文档中（通过 `display: none` 隐藏），因此 React 状态与 DOM 状态都能得到保留：表单草稿、滚动位置、展开的 `<details>` 元素、视频播放进度等。

Next.js 最多保留 3 个路由。超出后，最旧的路由会被淘汰，再次访问时重新渲染。

:::info[提示]
将 [`useRouter().bfcacheId`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/#bfcacheid) 用作 [React `key`](https://react.dev/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key)：单个 `<Fragment key={bfcacheId}>` 可在 push 或 replace 导航（含 `<Link>` 点击及 `router.push` / `router.replace`）时重置整个子树，同时在浏览器后退/前进时恢复状态。`bfcacheId` 主要用于迁移。新代码优先使用下面针对不同场景的重置模式。
:::

## 选择要保留的状态 {#choosing-what-to-preserve}

Activity 默认保留所有组件状态和 DOM 状态。是否保留或重置某部分状态，取决于用户如何使用界面。以下示例展示可应用于具有相同状态或清理需求的其他组件的模式。

### 可展开的 UI（下拉菜单、手风琴、面板） {#expandable-ui-dropdowns-accordions-panels}

用户导航离开再返回时，Activity 会保留可展开元素的展开/收起状态。

**何时保留：** 展开了部分小节的侧栏、常见问题手风琴或筛选面板。用户主动设置了自己的视图，恢复状态可以避免重复操作。

**何时重置：** 点击按钮触发的下拉菜单或 Popover。这些是临时交互，而不是持久的视图状态。返回页面时下拉菜单已经打开，并不友好。

当 React 状态应在隐藏时重置，请在 `useLayoutEffect` 的清理函数中更新它。例如，下面的下拉菜单会在 Activity 隐藏组件时关闭：

```tsx highlight={8-10}
'use client'

import { useLayoutEffect, useState } from 'react'

function SettingsDropdown() {
  const [isOpen, setIsOpen] = useState(false)

  useLayoutEffect(() => {
    return () => setIsOpen(false)
  }, [])

  return (
    <div>
      <button onClick={() => setIsOpen((open) => !open)}>Options</button>
      {isOpen && (
        <ul>
          <li>
            <button>Edit Profile</button>
          </li>
          <li>
            <button>Change Password</button>
          </li>
        </ul>
      )}
    </div>
  )
}
```

清理函数在 Activity 隐藏组件前重置 `isOpen`，因此用户返回时下拉菜单处于关闭状态。

也可以使用 `Link` 的 [`onNavigate`](/zh-doc-nextjs/docs/app/api-reference/components/link/#onnavigate) 回调，在点击导航链接时立即关闭下拉菜单。

#### 原生 Popover {#native-popovers}

原生 Popover 在 DOM 中保留打开状态。在本例中，`useLayoutEffect` 的清理函数调用 [`hidePopover()`](https://developer.mozilla.org/docs/Web/API/HTMLElement/hidePopover)，在 Activity 隐藏组件时关闭 Popover。

```tsx highlight={9-12}
'use client'

import { useId, useLayoutEffect, useRef } from 'react'

function SettingsPopover() {
  const popoverId = useId()
  const popoverRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const popover = popoverRef.current
    return () => popover?.hidePopover()
  }, [])

  return (
    <>
      <button popoverTarget={popoverId}>Options</button>
      <div id={popoverId} ref={popoverRef} popover="auto">
        <button>Edit Profile</button>
        <button>Change Password</button>
      </div>
    </>
  )
}
```

由于隐藏的页面仍然保留在 DOM 中，跨页面复用硬编码 ID 可能将按钮与错误的 Popover 关联起来。[`useId`](https://react.dev/reference/react/useId) 为各个组件实例生成唯一 ID，使按钮始终与自己的 Popover 关联。用于 label、`aria-describedby` 和 `form` 属性的 ID 也同理。对于没有独立 form 的单选按钮组，为每个实例指定不同的组名。

### 对话框与初始化逻辑 {#dialog-and-initialization-logic}

Activity 保留对话框的打开/关闭状态。当 Activity 再次显示组件时，React 会重新执行其 Effect，包括聚焦输入框等初始化逻辑。

**何时保留：** 用户正在操作的多步骤向导或设置面板。保留步骤及输入状态可避免进度丢失。

**何时重置：** 用户返回时应关闭的临时编辑对话框。

要在隐藏时重置打开/关闭状态，请使用 `useLayoutEffect` 清理函数，如[下拉菜单示例](#expandable-ui-dropdowns-accordions-panels)。

对于通过 Portal 渲染的受控对话框，在持有状态的组件内重置打开状态，与下拉菜单示例相同。

对于通过 `showModal()` 打开的原生对话框，使用指向 `<dialog>` 元素的 ref，并在清理时调用 [`close()`](https://developer.mozilla.org/docs/Web/API/HTMLDialogElement/close)。这会在 Activity 隐藏组件时关闭对话框。

```tsx highlight={3}
useLayoutEffect(() => {
  const dialog = dialogRef.current
  return () => dialog?.close()
}, [])
```

#### 用 URL 控制对话框 {#controlling-a-dialog-with-the-url}

如果访问某个特定 URL 时应打开对话框，就根据查询参数派生其状态。例如，下面的对话框在 URL 含有 `?edit=true` 时打开：

```tsx highlight={11,20-22,26-29,31,36}
'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useRef } from 'react'

function ProductTab() {
  const router = useRouter()

  return (
    <>
      <button onClick={() => router.push('?edit=true')}>Edit Product</button>
      <Suspense fallback={null}>
        <ProductDialog />
      </Suspense>
    </>
  )
}

function ProductDialog() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const isDialogOpen = searchParams.get('edit') === 'true'
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isDialogOpen) {
      inputRef.current?.focus()
    }
  }, [isDialogOpen])

  if (!isDialogOpen) return null

  return (
    <dialog open>
      <input ref={inputRef} placeholder="Product name" />
      <button onClick={() => router.replace('?', { scroll: false })}>
        Close
      </button>
    </dialog>
  )
}
```

将按钮放在 [`Suspense` 边界](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/#prerendering)之外，使它可以预渲染，同时对话框读取查询参数。[空 fallback](/zh-doc-nextjs/docs/app/guides/streaming/#choosing-a-fallback) 避免在不打开对话框的 URL 上显示编辑器加载界面。如果父组件已提供合适的边界，可以省略示例中的边界。

通过不含 `?edit=true` 的链接返回会关闭对话框。浏览器后退和前进会恢复对应历史记录的 URL，因此返回含有 `?edit=true` 的 URL 会再次打开对话框。

### 表单、输入与状态 {#forms-inputs-and-state}

Activity 会跨导航保留表单输入值（文本框、选中的选项、复选框状态）、提交结果和状态消息。

**何时保留：** 带筛选条件的搜索页面、用户正在撰写的草稿或有未保存更改的设置表单。保留输入状态是用户体验方面最大的收益之一，因为用户不会丢失已完成的工作。

**何时重置：** 每次访问都应重新开始的“新建交易”流程，或者旧的成功/错误消息在新上下文中可能造成困惑的表单。

#### 提交时重置表单状态 {#resetting-form-state-on-submit}

考虑用户创建新条目的页面。提交后，`router.push` 导航到新记录。因为 Activity 保留页面，导航返回时表单仍显示之前的名称。在事件处理器中重置状态，以便表单恢复初始状态：

```tsx filename="app/new/page.tsx" highlight={13}
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewItemPage() {
  const [name, setName] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const item = await createItem({ name })
    setName('')
    router.push(`/items/${item.id}`)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">Create</button>
    </form>
  )
}
```

#### 重置过时的状态消息 {#resetting-stale-status-messages}

如果提交后你将状态保存下来，用以渲染反馈消息，往往找不到可靠的用户主动事件来清除它。

用户可能通过不受你控制的 `next/link` 元素或浏览器控件进行导航。

返回表单时会看到过时的消息。在这种情况下，可以使用 `useLayoutEffect` 的清理函数重置表单和状态：

```tsx highlight={17-26}
'use client'

import { useState, useRef, useLayoutEffect } from 'react'

function ContactForm() {
  const [name, setName] = useState('')
  const [status, setStatus] = useState<'idle' | 'success'>('idle')
  const shouldReset = useRef(false)

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    await sendMessage({ name })
    setStatus('success')
    shouldReset.current = true
  }

  // Reset stale success message when Activity hides this component
  useLayoutEffect(() => {
    return () => {
      if (shouldReset.current) {
        shouldReset.current = false
        setStatus('idle')
        setName('')
      }
    }
  }, [])

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">Send</button>
      {status === 'success' && <p>Message sent!</p>}
    </form>
  )
}
```

`shouldReset` ref 确保仅在成功提交后执行清理。如果用户在撰写草稿时离开而尚未提交，输入仍会保留。

如果使用 [`useActionState`](https://react.dev/reference/react/useActionState)，也可采用相同方式。请参阅 React 文档中的[重置状态](https://react.dev/reference/react/useActionState#reset-state)，了解如何向 reducer 添加 `RESET` Action。有关使用这些 Hook 构建响应迅速的交互的更多内容，请参阅[构建交互式应用](/zh-doc-nextjs/docs/app/guides/interactive-apps/)指南。

:::details[使用回调 ref 重置非受控表单字段]
对于非受控输入，回调 ref 可以在 Activity 隐藏组件时调用 [`form.reset()`](https://developer.mozilla.org/docs/Web/API/HTMLFormElement/reset)，将输入恢复为默认值：

```tsx highlight={3-5}
'use client'

function resetOnHide(form: HTMLFormElement | null) {
  return () => form?.reset()
}

function ContactForm() {
  return (
    <form ref={resetOnHide}>
      <input name="email" />
      <input name="message" />
      <button type="submit">Send</button>
    </form>
  )
}
```

当 ref 回调发生变化时，React 会运行前一个 [ref 回调的清理函数](https://react.dev/reference/react-dom/components/common#ref-callback)。将 `resetOnHide` 定义在组件之外，可使其保持稳定，以免重新渲染时意外重置表单。

`form.reset()` 不会重置 React 状态。对于受控输入，请重置传给 `value` 或 `checked` 的状态，如上面的示例所示。
:::

### 隐藏期间更新的状态 {#state-updated-while-hidden}

Activity 将页面保持隐藏时，状态仍可能变化。在开发环境中，隐藏页面重新变为可见时，Strict Mode 可能再次运行 Effect 清理函数。在清理过程中无条件重置状态，可能丢弃隐藏期间收到的更新。有关 Effect 生命周期的更多信息，参阅[追踪 Effect 是否曾运行](#tracking-whether-an-effect-has-run-before)。

例如，收件箱通过 Effect 清理函数在用户离开时清除通知。收件箱隐藏期间收到新通知。如果返回时再次运行清理函数，就会在用户看到通知之前将其清除。

请改为在导航处理器中清除先前的通知：

```tsx filename="app/inbox/navigation.tsx" highlight={11}
'use client'

import Link from 'next/link'

export function InboxNavigation({
  clearNotification,
}: {
  clearNotification: () => void
}) {
  return (
    <Link href="/settings" onNavigate={clearNotification}>
      Settings
    </Link>
  )
}
```

这会在通过该链接导航时清除通知。要覆盖浏览器控件及其他链接，请[在共享布局中观察路由变化](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/#do-something-in-response-to-a-route-change)，并清除正在离开的页面的通知。

## 状态与身份验证 {#state-and-authentication}

Activity 跨导航保留本地组件状态（`useState`、DOM 输入值），也包括身份验证发生变化的情况。这是 React 的标准行为：props 变更（例如收到新的用户信息）触发重新渲染，但不会重置已有状态。一个用户撰写的草稿不应该被另一个用户看到。

在退出登录流程中，用 `window.location.href` 代替 `router.push` 可触发完整页面重新加载，清除所有客户端状态。

如果希望用户身份发生变化时重置表单，而不进行完整重新加载，可以将用户 ID 作为表单的 key。React 会为每种身份创建新表单，包括登录或退出登录的情况。

```tsx
'use client'

import { useState } from 'react'

function UserScopedForm({ userId }: { userId: string | null }) {
  return <DraftForm key={userId} />
}

function DraftForm() {
  const [draft, setDraft] = useState('')

  return <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
}
```

## 全局样式 {#global-styles}

当声明样式的组件被 Activity 隐藏时，页面级样式（CSS 变量、z-index、全局类名）仍可能影响可见页面。通常你希望在隐藏时禁用这些样式：隐藏页面的强调色或 z-index 覆盖不应泄漏到可见页面。

使用回调 ref 切换样式表的 `media` 属性：

```tsx
<style
  ref={(style) => {
    if (style) style.media = '' // Enable when visible
    return () => {
      if (style) style.media = 'not all' // Disable when hidden
    }
  }}
>
  {`:root { --page-accent: blue; }`}
</style>
```

或者在管理多个 style 元素或执行更复杂清理时使用 `useLayoutEffect`：

```tsx
'use client'

import { useLayoutEffect, useRef } from 'react'

function PageWithStyles() {
  const styleRef = useRef<HTMLStyleElement>(null)

  useLayoutEffect(() => {
    if (styleRef.current) styleRef.current.media = ''
    return () => {
      if (styleRef.current) styleRef.current.media = 'not all'
    }
  }, [])

  return <style ref={styleRef}>{`:root { --page-accent: blue; }`}</style>
}
```

Activity 隐藏组件时，清理函数设置 `media="not all"`，从而禁用样式表。再次可见时，Effect 重新运行并恢复 `media`，从而启用样式表。

### `:has` 选择器 {#the-has-selector}

[`:root:has(...)`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has) 规则根据其选择器应用样式。被选中的元素与匹配条件的元素彼此都不知道这段关系。这是有效的 CSS，但它绕过了 React 的数据流，并让不相关的组件相互耦合。

对于全局状态，优先使用由 React 管理的 `data-*` 属性：

```tsx
<html data-modal-open={modalOpen ? "true" : undefined}>
```

```css
html[data-modal-open='true'] {
  overflow: hidden;
}
```

将 `:has()` 限定在组件内部的局部父子样式：

```css
.card:has(img) {
  padding-top: 0;
}
```

这不仅是 React 数据流或 Next.js 的问题。范围广泛的 `:has()` 选择器是实际的性能瓶颈。参阅 MDN 的[性能注意事项](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has#performance_considerations)。

:::info[提示]
如果隐藏的组件自身定义了全局 `:has` 规则，上一节的切换机制会将该规则与组件其他样式一起禁用。
:::

## 测试 {#testing}

Activity 隐藏的内容使用 `display: none`，但仍存在于文档中。这既适用于 Cache Components 所保留的路由，也适用于你直接使用 `<Activity>` 隐藏的内容。这会影响使用 Playwright、Cypress 或 Puppeteer 等工具进行的端到端测试：

- **DOM 查询可以找到隐藏元素。** 选择器可能匹配元素，而不考虑可见性。
- **与隐藏元素的交互会失败或超时。** 大多数工具会等到元素可见才执行交互，但如果查询同时匹配了可见与隐藏元素，等待并不会缩小查询范围。Playwright 会报告 strict mode violation。
- **断言可能匹配隐藏内容。** 在断言元素存在时，明确指定可见性要求。

### 使用感知可见性的选择器 {#use-visibility-aware-selectors}

优先使用查询无障碍树的 Locator（无障碍树排除隐藏元素），或在操作前按可见性筛选匹配项。在 Playwright 中，`getByRole` 查询默认排除隐藏元素：

```ts
// Good - getByRole excludes hidden elements by default
await page.getByRole('button', { name: 'Submit' }).click()
await page.getByRole('textbox', { name: 'Email' }).fill('test@example.com')
```

其他 Locator，包括 `getByLabel`、`getByPlaceholder` 和 `.locator()`，可能匹配隐藏元素。请明确按可见性筛选：

```ts
// Filter by visibility explicitly
await page
  .getByLabel('Email')
  .filter({ visible: true })
  .fill('test@example.com')
await page.getByPlaceholder('Search...').filter({ visible: true }).fill('query')
await page.locator('.product-card').filter({ visible: true }).first().click()
await page
  .locator('[data-testid="timer"]')
  .filter({ visible: true })
  .textContent()

// Avoid - may match hidden elements in Activity boundaries
await page.getByLabel('Email').fill('test@example.com')
await page.locator('.product-card').first().click()
```

`getByRole` 对 Activity、标签页导航、手风琴以及任何将隐藏内容保留在 DOM 中的模式都很稳健。它查询无障碍树，后者排除了隐藏元素。哪些 Locator 会匹配隐藏元素，具体取决于测试工具及其版本，因此请查阅对应工具文档中有关 Locator 和测试辅助函数的说明。

## 在组件中使用 Activity {#using-activity-in-your-components}

Cache Components 会在路由级别自动使用 Activity，但也可以在你自己的组件中直接使用 `<Activity>`。对于标签页、可展开面板或任何希望隐藏内容而不卸载它的 UI，这都非常有用。

### 预渲染隐藏内容 {#prerendering-hidden-content}

Activity 可以预渲染用户尚未看到的内容。隐藏的边界以较低优先级渲染。结合 Suspense，你可以预取用户接下来可能查看的内容所需的数据。

服务端组件可以立即开始获取数据，并将 Promise 传递给客户端组件。客户端组件使用 Activity 隐藏内容，直到用户请求查看，并在渲染时通过 `use()` 解析 Promise：

```tsx filename="app/page.tsx"
import { Suspense } from 'react'
import { ExpandableComments } from './expandable-comments'

async function getCommentsData() {
  return db.comments.findMany()
}

export default function Page() {
  const commentsPromise = getCommentsData()

  return (
    <article>
      <h1>Post Title</h1>
      <p>Main content visible immediately...</p>

      <ExpandableComments commentsPromise={commentsPromise} />
    </article>
  )
}
```

```tsx filename="app/expandable-comments.tsx"
'use client'

import { Activity, Suspense, useState, use } from 'react'

type Comment = { id: string; text: string; author: string }

export function ExpandableComments({
  commentsPromise,
}: {
  commentsPromise: Promise<Comment[]>
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <button onClick={() => setExpanded((e) => !e)}>
        {expanded ? 'Hide Comments' : 'Show Comments'}
      </button>

      <Activity mode={expanded ? 'visible' : 'hidden'}>
        <Suspense fallback={<CommentsSkeleton />}>
          <Comments commentsPromise={commentsPromise} />
        </Suspense>
      </Activity>
    </>
  )
}

function Comments({
  commentsPromise,
}: {
  commentsPromise: Promise<Comment[]>
}) {
  const comments = use(commentsPromise)
  return (
    <ul>
      {comments.map((c) => (
        <li key={c.id}>{c.text}</li>
      ))}
    </ul>
  )
}

function CommentsSkeleton() {
  return <div>Loading comments...</div>
}
```

服务端组件立即开始获取评论，并将 Promise 传入 `ExpandableComments`。Activity 以较低优先级渲染隐藏内容。用户点击“Show Comments”时，如果数据已就绪，评论就会立即出现；否则 Suspense 会显示 `CommentsSkeleton`，直到请求完成。

### Effect 及媒体清理 {#effect-and-media-cleanup}

Activity 隐藏内容时，React 会像卸载时一样运行 Effect 清理函数。如果正确提供了清理逻辑，这意味着定时器、订阅和媒体播放会自动暂停：

```tsx
'use client'

import { useEffect, useState } from 'react'

function LiveTimer() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 1000)
    return () => clearInterval(id) // Pauses when hidden
  }, [])

  return <p>Count: {count}</p>
}
```

对于 `<video>` 和 `<audio>` 等媒体元素，`display: none` 不会停止播放。使用 `useLayoutEffect` 显式添加清理逻辑：

```tsx
'use client'

import { useLayoutEffect, useRef } from 'react'

function VideoPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const video = videoRef.current
    return () => {
      video?.pause() // Pauses when hidden, preserves playback position
    }
  }, [])

  return <video ref={videoRef} src={src} controls />
}
```

组件再次可见时，Effect 会重新运行；由于 DOM 节点从未被移除，播放位置得以保留。

如果清理函数移除或改变了 DOM 属性，请在 Effect 的 setup 中恢复它。例如，下面的 Effect 在隐藏时释放视频的媒体资源，并在显示时恢复其来源。它替换上面 `VideoPlayer` 中的 Effect。

```tsx highlight={4,7-8}
useLayoutEffect(() => {
  const video = videoRef.current
  if (!video) return
  video.src = src
  return () => {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}, [src])
```

释放媒体来源也会重置播放位置。如果只需要停止播放，请使用前面的 `pause()` 示例，以保留播放位置。

### 追踪 Effect 是否曾运行 {#tracking-whether-an-effect-has-run-before}

Effect 在每次从隐藏转为可见时都会运行，而不仅是在初次挂载时运行。可以通过 ref 记录 Effect 是否曾经运行：

```tsx
'use client'

import { useEffect, useRef } from 'react'

function TrackedComponent() {
  const hasRunRef = useRef(false)

  useEffect(() => {
    if (!hasRunRef.current) {
      hasRunRef.current = true
      console.log('Effect ran for the first time')
    } else {
      console.log('Effect ran again')
    }
  }, [])

  return <div>...</div>
}
```

ref 在隐藏/显示循环之间持续保留。在开发环境中，[Strict Mode 会额外执行一轮 setup 和 cleanup](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development)，因此初次挂载时也可能运行 `else` 分支。这里记录的是 Effect 是否已运行过，而不是是否发生了导航。要让 setup 和 cleanup 可以安全重复执行。

## 示例 {#examples}

[Activity 模式演示](https://react-activity-patterns.labs.vercel.dev)（[源码](https://github.com/nextjs/react-activity-patterns)）是一个启用了 Cache Components 的 Next.js 应用，包含三个路由。可以在它们之间导航，实际观察状态保留：

- **Data（数据）**：可排序表格和可选择的列表在导航间保留状态，另有一个在后台预渲染的评论区域。
- **Forms（表单）**：筛选面板保留 DOM 状态（`<details>`、复选框、文本输入框），订阅表单通过 `useLayoutEffect` 清理函数在提交后重置。
- **Side Effects（副作用）**：实时定时器在你导航离开时暂停、返回时恢复，视频播放器自动暂停并保留播放位置。

## 相关文档 {#related}

深入了解 Cache Components 和 UI 状态保留。

- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [迁移至 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)：了解如何在 Next.js 中从路由段配置迁移至 Cache Components。
