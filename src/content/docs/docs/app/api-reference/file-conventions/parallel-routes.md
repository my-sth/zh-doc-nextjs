---
title: "并行路由"
slug: "docs/app/api-reference/file-conventions/parallel-routes"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes"
sourceHash: "2776908d0bbe793d9219c7e64784e5a5b0c0cca163ebaba32fbf976fd51f4375"
---

并行路由（Parallel Routes）允许在同一布局中同时或有条件地渲染一个或多个页面。它们适用于应用中高度动态化的部分，例如仪表盘和社交网站的信息流。

例如，对于一个仪表盘，可以借助并行路由同时渲染 `team` 和 `analytics` 页面：

:::info[原文图例]
并行路由示意图。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes)。
:::

## 约定 {#convention}

### 插槽 {#slots}

使用命名**插槽（slot）**创建并行路由。插槽通过 `@folder` 约定来定义。例如，以下文件结构定义了两个插槽：`@analytics` 和 `@team`：

:::info[原文图例]
并行路由的文件系统结构。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#slots)。
:::

插槽作为 props 传入共享父布局。对于上述示例，`app/layout.js` 中的组件现在接受 `@analytics` 和 `@team` 插槽的 props，并可以与 `children` prop 一起并行渲染它们：

```tsx filename="app/layout.tsx" switcher
export default function Layout({
  children,
  team,
  analytics,
}: {
  children: React.ReactNode
  analytics: React.ReactNode
  team: React.ReactNode
}) {
  return (
    <>
      {children}
      {team}
      {analytics}
    </>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function Layout({ children, team, analytics }) {
  return (
    <>
      {children}
      {team}
      {analytics}
    </>
  )
}
```

但是，插槽**并不是**路由片段，也不会影响 URL 结构。例如，对于 `/@analytics/views`，URL 将是 `/views`，因为 `@analytics` 是一个插槽。插槽与普通 [Page](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 组件组合，形成和该路由片段关联的最终页面。因此，不能在同一路由片段层级同时存在单独[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)和[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)的插槽。如果一个插槽是动态的，该层级的所有插槽都必须是动态的。

> **了解一下：**
>
> - `children` prop 是隐式插槽，无需映射到文件夹。这意味着 `app/page.js` 与 `app/@children/page.js` 等价。

### `default.js` {#defaultjs}

可以定义 `default.js` 文件作为未匹配插槽的后备界面，在初次加载或整个页面重新加载时渲染。

考虑如下文件夹结构。`@team` 插槽具有 `/settings` 页面，而 `@analytics` 没有。

:::info[原文图例]
并行路由中未匹配的路由。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#defaultjs)。
:::

导航到 `/settings` 时，`@team` 插槽将渲染 `/settings` 页面，同时保持 `@analytics` 插槽当前激活的页面。

刷新时，Next.js 会为 `@analytics` 渲染 `default.js`。如果一个命名插槽（`@team`、`@analytics` 等）可能无法匹配，则必须存在 `default.js` 文件，缺少时构建将失败。若希望未匹配的命名插槽返回 `404`，请创建调用 [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/) 的 `default.js` 文件：

```tsx filename="app/@analytics/default.tsx" switcher
import { notFound } from 'next/navigation'

export default function Default() {
  notFound()
}
```

```jsx filename="app/@analytics/default.js" switcher
import { notFound } from 'next/navigation'

export default function Default() {
  notFound()
}
```

此外，由于 `children` 是隐式插槽，当 Next.js 无法恢复父页面的激活状态时，也需要创建 `default.js` 文件来渲染 `children` 的后备界面。与命名插槽不同，`children` 缺少 `default.js` 不会导致构建失败，而是为该路由渲染 `404`。

> **了解一下：**
>
> - 对于位于全匹配路由段内的命名插槽，或父路由段没有子路由的命名插槽，构建过程不要求提供 `default.js`。如果这样的插槽未被匹配且没有 `default.js`，会渲染 `404`。

## 行为 {#behavior}

默认情况下，Next.js 会追踪每个插槽的当前激活*状态*（或子页面）。不过，插槽中渲染的内容取决于导航类型：

- [**软导航**](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)：客户端导航期间，Next.js 执行[部分渲染](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，改变目标插槽内的子页面，同时保留其他插槽中激活的子页面，即使它们不匹配当前 URL。
- **硬导航**：完整页面加载（浏览器刷新）后，Next.js 无法确定不匹配当前 URL 的插槽的激活状态。它会改为为未匹配的插槽渲染 [`default.js`](#defaultjs) 文件。可能未匹配的命名插槽必须定义 `default.js`；对于隐式的 `children` 插槽，若 `default.js` 不存在，则渲染 `404`。

> **了解一下：**
>
> - 要求命名插槽具有 `default.js` 有助于确保不会意外地在原本不应渲染并行路由的页面上渲染它。可在 `default.js` 中使用 `notFound()` 为未匹配的路由渲染 `404`，也可返回 `null` 以不渲染任何内容。

## 示例 {#examples}

### 与 `useSelectedLayoutSegment(s)` 配合使用 {#with-useselectedlayoutsegments}

[`useSelectedLayoutSegment`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segment/) 和 [`useSelectedLayoutSegments`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segments/) 都接受 `parallelRouteKey` 参数，它允许你读取插槽中的激活路由段。

```tsx filename="app/layout.tsx" switcher
'use client'

import { useSelectedLayoutSegment } from 'next/navigation'

export default function Layout({ auth }: { auth: React.ReactNode }) {
  const loginSegment = useSelectedLayoutSegment('auth')
  // ...
}
```

```jsx filename="app/layout.js" switcher
'use client'

import { useSelectedLayoutSegment } from 'next/navigation'

export default function Layout({ auth }) {
  const loginSegment = useSelectedLayoutSegment('auth')
  // ...
}
```

用户导航到 `app/@auth/login`（即浏览器地址栏中的 `/login`）时，`loginSegment` 将等于字符串 `"login"`。

### 条件路由 {#conditional-routes}

可以使用并行路由，根据用户角色等特定条件有条件地渲染路由。例如，为 `/admin` 或 `/user` 角色渲染不同的仪表盘页面：

:::info[原文图例]
条件路由示意图。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#conditional-routes)。
:::

```tsx filename="app/dashboard/layout.tsx" switcher
import { checkUserRole } from '@/lib/auth'

export default function Layout({
  user,
  admin,
}: {
  user: React.ReactNode
  admin: React.ReactNode
}) {
  const role = checkUserRole()
  return role === 'admin' ? admin : user
}
```

```jsx filename="app/dashboard/layout.js" switcher
import { checkUserRole } from '@/lib/auth'

export default function Layout({ user, admin }) {
  const role = checkUserRole()
  return role === 'admin' ? admin : user
}
```

不管布局返回哪个插槽，两者都会在服务器上渲染。条件判断决定用户看到什么，而非哪些代码运行：`@admin/page.js` 会为每位用户执行其数据获取操作，并将输出包含在发送给浏览器的响应中。因此，请在每个插槽页面内部或[数据访问层（DAL）](/zh-doc-nextjs/docs/app/guides/authentication/#creating-a-data-access-layer-dal)进行授权：

```tsx filename="app/dashboard/@admin/page.tsx" switcher
import { getAdminStats } from '@/lib/dal'

export default async function AdminPage() {
  const stats = await getAdminStats()
  return <Stats stats={stats} />
}
```

```jsx filename="app/dashboard/@admin/page.js" switcher
import { getAdminStats } from '@/lib/dal'

export default async function AdminPage() {
  const stats = await getAdminStats()
  return <Stats stats={stats} />
}
```

### 标签页组 {#tab-groups}

可以在插槽内添加 `layout`，使用户能够在该插槽内独立导航。对于创建标签页非常有用。

例如，`@analytics` 插槽有两个子页面：`/page-views` 和 `/visitors`。

:::info[原文图例]
具有两个子页面和一个布局的 Analytics 插槽。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#tab-groups)。
:::

在 `@analytics` 内创建 [`layout`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/) 文件，以便在两个页面之间共享标签页：

```tsx filename="app/@analytics/layout.tsx" switcher
import Link from 'next/link'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav>
        <Link href="/page-views">Page Views</Link>
        <Link href="/visitors">Visitors</Link>
      </nav>
      <div>{children}</div>
    </>
  )
}
```

```jsx filename="app/@analytics/layout.js" switcher
import Link from 'next/link'

export default function Layout({ children }) {
  return (
    <>
      <nav>
        <Link href="/page-views">Page Views</Link>
        <Link href="/visitors">Visitors</Link>
      </nav>
      <div>{children}</div>
    </>
  )
}
```

### 模态弹窗 {#modals}

并行路由可与[拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/)一起使用，创建支持深链接的模态弹窗。这能解决构建模态弹窗时常见的挑战，例如：

- 让模态弹窗内容**能够通过 URL 分享**。
- 刷新页面时**保留上下文**，而不是关闭模态弹窗。
- **后退导航时关闭模态弹窗**，而不是前往上一条路由。
- **前进导航时重新打开模态弹窗**。

考虑以下 UI 模式：用户可以使用客户端导航从布局打开登录弹窗，也可以访问独立的 `/login` 页面。

:::info[原文图例]
并行路由中的登录弹窗。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#modals)。
:::

要实现此模式，首先创建一个 `/login` 路由，用于渲染**主要**登录页面。

:::info[原文图例]
模态弹窗对应的独立登录页面。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#modals)。
:::

```tsx filename="app/login/page.tsx" switcher
import { Login } from '@/app/ui/login'

export default function Page() {
  return <Login />
}
```

```jsx filename="app/login/page.js" switcher
import { Login } from '@/app/ui/login'

export default function Page() {
  return <Login />
}
```

然后，在 `@auth` 插槽内部添加返回 `null` 的 [`default.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/) 文件，确保弹窗非激活时不会渲染。

```tsx filename="app/@auth/default.tsx" switcher
export default function Default() {
  return null
}
```

```jsx filename="app/@auth/default.js" switcher
export default function Default() {
  return null
}
```

在 `@auth` 插槽内拦截 `/login` 路由：在 `@auth/(.)login/page.tsx` 文件中导入 `<Modal>` 组件及其子组件，并将文件夹名称更新为 `/@auth/(.)login/page.tsx`。

```tsx filename="app/@auth/(.)login/page.tsx" switcher
import { Modal } from '@/app/ui/modal'
import { Login } from '@/app/ui/login'

export default function Page() {
  return (
    <Modal>
      <Login />
    </Modal>
  )
}
```

```jsx filename="app/@auth/(.)login/page.js" switcher
import { Modal } from '@/app/ui/modal'
import { Login } from '@/app/ui/login'

export default function Page() {
  return (
    <Modal>
      <Login />
    </Modal>
  )
}
```

> **了解一下：**
>
> - `(.)` 约定用于拦截路由。详情参见[拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/#convention)文档。
> - 将 `<Modal>` 功能与弹窗内容（`<Login>`）分开，可以确保弹窗内的任何内容（例如[表单](/zh-doc-nextjs/docs/app/guides/forms/)）都是服务器组件。详情参见[交错使用服务器组件和客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#interleaving-server-and-client-components)。

#### 打开模态弹窗 {#opening-the-modal}

现在，可以利用 Next.js Router 打开和关闭模态弹窗。这确保打开模态弹窗及后退和前进导航时，URL 正确更新。

要打开模态弹窗，请将 `@auth` 插槽作为 prop 传给父布局，并与 `children` prop 一起渲染。

```tsx filename="app/layout.tsx" switcher
import Link from 'next/link'

export default function Layout({
  auth,
  children,
}: {
  auth: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <>
      <nav>
        <Link href="/login">Open modal</Link>
      </nav>
      <div>{auth}</div>
      <div>{children}</div>
    </>
  )
}
```

```jsx filename="app/layout.js" switcher
import Link from 'next/link'

export default function Layout({ auth, children }) {
  return (
    <>
      <nav>
        <Link href="/login">Open modal</Link>
      </nav>
      <div>{auth}</div>
      <div>{children}</div>
    </>
  )
}
```

用户点击 `<Link>` 时，将打开模态弹窗，而非导航到 `/login` 页面。但刷新或首次加载时，导航到 `/login` 会将用户带到主要登录页面。

#### 关闭模态弹窗 {#closing-the-modal}

可以通过调用 `router.back()` 或使用 `Link` 组件关闭弹窗。

```tsx filename="app/ui/modal.tsx" switcher
'use client'

import { useRouter } from 'next/navigation'

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  return (
    <>
      <button
        onClick={() => {
          router.back()
        }}
      >
        Close modal
      </button>
      <div>{children}</div>
    </>
  )
}
```

```jsx filename="app/ui/modal.js" switcher
'use client'

import { useRouter } from 'next/navigation'

export function Modal({ children }) {
  const router = useRouter()

  return (
    <>
      <button
        onClick={() => {
          router.back()
        }}
      >
        Close modal
      </button>
      <div>{children}</div>
    </>
  )
}
```

使用 `Link` 组件导航离开页面、且目标页面不应再渲染 `@auth` 插槽时，需要确保并行路由匹配一个返回 `null` 的组件。例如，导航回根页面时，创建一个 `@auth/page.tsx` 组件：

```tsx filename="app/ui/modal.tsx" switcher
import Link from 'next/link'

export function Modal({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Link href="/">Close modal</Link>
      <div>{children}</div>
    </>
  )
}
```

```jsx filename="app/ui/modal.js" switcher
import Link from 'next/link'

export function Modal({ children }) {
  return (
    <>
      <Link href="/">Close modal</Link>
      <div>{children}</div>
    </>
  )
}
```

```tsx filename="app/@auth/page.tsx" switcher
export default function Page() {
  return null
}
```

```jsx filename="app/@auth/page.js" switcher
export default function Page() {
  return null
}
```

如果导航到任意其他页面（例如 `/foo`、`/foo/bar` 等），也可以使用一个全匹配插槽：

```tsx filename="app/@auth/[...catchAll]/page.tsx" switcher
export default function CatchAll() {
  return null
}
```

```jsx filename="app/@auth/[...catchAll]/page.js" switcher
export default function CatchAll() {
  return null
}
```

> **了解一下：**
>
> - 由于并行路由的工作方式，我们在 `@auth` 插槽中使用全匹配路由来关闭弹窗。进行客户端导航时，即使目标路由不再匹配插槽，插槽原有的内容仍然可见。因此，需要使插槽匹配一个返回 `null` 的路由来关闭弹窗。
> - 其他示例包括在图库中打开照片弹窗，同时保留专门的 `/photo/[id]` 页面，或在侧边模态弹窗中打开购物车。
> - [查看示例](https://github.com/nextjs/nextgram)，了解如何结合拦截路由和并行路由实现模态弹窗。

### 加载与错误界面 {#loading-and-error-ui}

并行路由可以独立进行流式传输，因此能够为各个路由定义独立的错误和加载状态：

:::info[原文图例]
并行路由支持自定义错误和加载状态。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#loading-and-error-ui)。
:::

详情参见[加载界面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)和[错误处理](/zh-doc-nextjs/docs/app/getting-started/error-handling/)文档。

- [default.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/)：default.js 文件的 API 参考。
- [身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)：了解如何在 Next.js 应用中实现身份验证。
