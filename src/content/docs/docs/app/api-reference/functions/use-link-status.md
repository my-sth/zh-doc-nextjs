---
title: "useLinkStatus"
slug: "docs/app/api-reference/functions/use-link-status"
original: "https://nextjs.org/docs/app/api-reference/functions/use-link-status"
sourceHash: "3942c543d6826db9ce1e38b5b3cecf8b6e8b362ad5c519f580ea26f9a98b18c1"
---

`useLinkStatus` Hook 允许跟踪 `<Link>` 的 **pending（等待）** 状态。在导航完成之前，可借此提供细微的行内反馈，例如在点击的链接上添加闪烁效果。若要实现即时过渡，请优先使用 `loading.js` 实现路由级 fallback，并使用预取。

以下场景适合使用 `useLinkStatus`：

- [预取](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#prefetching)被禁用或仍在进行中，导致导航被阻塞。
- 目标路由是动态的，**并且**未包含可以实现即时导航的 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件。

```tsx filename="app/hint.tsx" switcher
'use client'

import Link from 'next/link'
import { useLinkStatus } from 'next/link'

function Hint() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}

export default function Header() {
  return (
    <header>
      <Link href="/dashboard" prefetch={false}>
        <span className="label">Dashboard</span> <Hint />
      </Link>
    </header>
  )
}
```

```jsx filename="app/hint.js" switcher
'use client'

import Link from 'next/link'
import { useLinkStatus } from 'next/link'

function Hint() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}

export default function Header() {
  return (
    <header>
      <Link href="/dashboard" prefetch={false}>
        <span className="label">Dashboard</span> <Hint />
      </Link>
    </header>
  )
}
```

> **注意：**
>
> - `useLinkStatus` 必须在 `Link` 组件的后代组件中使用。
> - 当 `Link` 组件设置 `prefetch={false}` 时，该 Hook 最为有用。
> - 如果链接的路由已被预取，将跳过 pending 状态。
> - 快速连续点击多个链接时，仅显示最后一个链接的 pending 状态。
> - Pages Router 不支持该 Hook，并且始终返回 `{ pending: false }`。
> - 行内指示器容易引入布局偏移。优先使用固定尺寸、始终渲染的提示元素并切换其透明度，或使用动画。

## 你可能并不需要 `useLinkStatus` {#you-might-not-need-uselinkstatus}

添加行内反馈之前，请考虑：

- 目标路由是否为静态，且在生产环境已预取，因此可能跳过 pending 阶段。
- 路由是否拥有 `loading.js` 文件，通过路由级 fallback 实现即时过渡。

导航通常很快。当发现过渡缓慢时，将 `useLinkStatus` 用作快速修补措施，然后通过预取或 `loading.js` fallback 逐步解决根本原因。

## 参数 {#parameters}

```tsx
const { pending } = useLinkStatus()
```

`useLinkStatus` 不接受任何参数。

## 返回值 {#returns}

`useLinkStatus` 返回只有一个属性的对象：

| 属性 | 类型 | 描述 |
| --- | --- | --- |
| pending | boolean | history 更新之前为 `true`，之后为 `false` |

## 示例 {#example}

### 行内链接提示 {#inline-link-hint}

添加一个细微、固定大小且不影响布局的提示，在预取尚未完成时确认点击操作。

```tsx filename="app/components/loading-indicator.tsx" switcher
'use client'

import { useLinkStatus } from 'next/link'

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}
```

```jsx filename="app/components/loading-indicator.js" switcher
'use client'

import { useLinkStatus } from 'next/link'

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()
  return (
    <span aria-hidden className={`link-hint ${pending ? 'is-pending' : ''}`} />
  )
}
```

```tsx filename="app/shop/layout.tsx" switcher
import Link from 'next/link'
import LoadingIndicator from './components/loading-indicator'

const links = [
  { href: '/shop/electronics', label: 'Electronics' },
  { href: '/shop/clothing', label: 'Clothing' },
  { href: '/shop/books', label: 'Books' },
]

function Menubar() {
  return (
    <div>
      {links.map((link) => (
        <Link key={link.label} href={link.href}>
          <span className="label">{link.label}</span> <LoadingIndicator />
        </Link>
      ))}
    </div>
  )
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <Menubar />
      {children}
    </div>
  )
}
```

```jsx filename="app/shop/layout.js" switcher
import Link from 'next/link'
import LoadingIndicator from './components/loading-indicator'

const links = [
  { href: '/shop/electronics', label: 'Electronics' },
  { href: '/shop/clothing', label: 'Clothing' },
  { href: '/shop/books', label: 'Books' },
]

function Menubar() {
  return (
    <div>
      {links.map((link) => (
        <Link key={link.label} href={link.href}>
          <span className="label">{link.label}</span> <LoadingIndicator />
        </Link>
      ))}
    </div>
  )
}

export default function Layout({ children }) {
  return (
    <div>
      <Menubar />
      {children}
    </div>
  )
}
```

## 优雅处理快速导航 {#gracefully-handling-fast-navigation}

如果导航到新路由的速度很快，用户可能会看到不必要的提示闪烁。为了提升用户体验并且仅在导航耗时较长时显示提示，一种方式是添加初始动画延迟（例如 100ms），并使动画起始时不可见（例如 `opacity: 0`）。

```css filename="app/styles/global.css"
.link-hint {
  display: inline-block;
  width: 0.6em;
  height: 0.6em;
  margin-left: 0.25rem;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0;
  visibility: hidden; /* reserve space without showing the hint */
}

.link-hint.is-pending {
  /* Animation 1: fade in after 100ms and keep final opacity */
  /* Animation 2: subtle pulsing while pending */
  visibility: visible;
  animation-name: fadeIn, pulse;
  animation-duration: 200ms, 1s;
  /* Appear only if navigation actually takes time */
  animation-delay: 100ms, 100ms;
  animation-timing-function: ease, ease-in-out;
  animation-iteration-count: 1, infinite;
  animation-fill-mode: forwards, none;
}

@keyframes fadeIn {
  to {
    opacity: 0.35;
  }
}
@keyframes pulse {
  50% {
    opacity: 0.15;
  }
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.3.0` | 引入 `useLinkStatus`。 |

## 后续步骤 {#next-steps}

阅读 API 参考，进一步了解本页提到的功能。

- [Link 组件](/zh-doc-nextjs/docs/app/api-reference/components/link/)：使用内置 `next/link` 组件实现快速客户端导航。
- [loading.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)：loading.js 文件的 API 参考。
