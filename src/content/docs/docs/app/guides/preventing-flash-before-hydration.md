---
title: "如何防止水合前闪烁"
slug: "docs/app/guides/preventing-flash-before-hydration"
original: "https://nextjs.org/docs/app/guides/preventing-flash-before-hydration"
sourceHash: "fd8256a64989e639399c3ae4b7ff3445bf965496bf397893e41d595a53f67381"
---

当浏览器在页面所依赖的某些内容尚未到达时就开始绘制页面，会发生无样式内容闪烁（Flash of Unstyled Content，FOUC），也称为页面加载时闪烁。缺失的内容可能是样式表，也可能是仅存在于浏览器中的值，例如主题、区域设置或已保存的偏好设置。Web 字体延迟到达也会产生类似的闪烁：文本先以回退字体渲染，随后切换字体，称为无样式文本闪烁（Flash of Unstyled Text，FOUT）。

Next.js 会防止导入的 [CSS](/zh-doc-nextjs/docs/app/getting-started/css/) 导致 FOUC，并在使用 [`next/font`](/zh-doc-nextjs/docs/app/getting-started/fonts/) 加载字体时减少 FOUT。本指南将介绍这两种情况，随后展示如何通过首次绘制前运行的内联脚本，防止仅客户端状态导致 FOUC。

## 样式表与字体 {#stylesheets-and-fonts}

### 样式表 {#stylesheets}

当你[导入 CSS](/zh-doc-nextjs/docs/app/getting-started/css/) 时，Next.js 会在服务端渲染的 HTML 的 `<head>` 中为它添加 `<link rel="stylesheet">` 标签。浏览器会等待 `<head>` 中的样式表加载后才进行绘制，因此首次绘制就具备样式。在客户端导航时，React 会等待新路由的样式表加载完毕后再显示该路由。

### CSS-in-JS {#css-in-js}

在组件渲染期间生成 CSS 规则的库，没有可供 Next.js 链接的样式表文件。要将规则包含在服务端渲染的 HTML 中，请在样式注册表中收集这些规则，然后使用 [`useServerInsertedHTML`](/zh-doc-nextjs/docs/app/api-reference/functions/use-server-inserted-html/) 插入它们。没有注册表时，HTML 中就缺少这些规则，页面可能在库于浏览器中运行前以无样式状态绘制。有关配置，请参阅 [CSS-in-JS](/zh-doc-nextjs/docs/app/guides/css-in-js/)。

### 字体 {#fonts}

不进行预加载时，Web 字体会在声明它的样式表加载后才开始下载，因此文本可能先使用回退字体渲染，随后切换。默认情况下，[`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/) 模块会降低这种切换的可见程度：

- 将字体文件与其他静态资源一同托管，因此浏览器无需建立到另一源的连接。
- 针对使用字体的路由[预加载](/zh-doc-nextjs/docs/app/api-reference/components/font/#preloading)字体文件。
- 生成一个调整了字体度量以匹配 Web 字体的[回退字体](/zh-doc-nextjs/docs/app/api-reference/components/font/#adjustfontfallback)，使文本在切换前后占据近似相同的空间。

默认的 [`display`](/zh-doc-nextjs/docs/app/api-reference/components/font/#display) 值为 `swap`，因此在 Web 字体加载过程中，文本仍能以回退字体正常阅读。

字体文件通过 `/_next/static/` 提供，其 `Cache-Control` 响应头为 `public, max-age=31536000, immutable`，因此浏览器可以在后续访问时无需再次请求便复用它们。如果你自行托管应用且使用 CDN 或反向代理，请检查它是否转发该响应头。每次页面加载都重新请求的字体，可能每次都会显示回退字体。参见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/#static-assets)。

服务端渲染 HTML 时，样式表和字体是已知的，但仅客户端状态并非如此。这也是本指南接下来要讨论的内容。

## 仅客户端状态 {#client-only-state}

用户偏好、浏览器设置及客户端存储在服务端渲染期间都不可用。服务端会输出合理的默认值，但依赖仅客户端状态（区域设置、时区、主题、已保存的交互状态）的 UI 可能需要在浏览器中更新。浏览器完成绘制之后再纠正这些状态，可能造成无样式内容闪烁（FOUC）。

以下是几种常见的处理方式：

- 如果客户端组件在服务端和客户端初始渲染不同的值，就会引发水合错误。
- 在水合后通过 `useEffect` 更新状态，可以避免错误，但可能产生肉眼可见的闪烁，并增加一次渲染。
- 仅在服务端进行渲染，就意味着完全放弃客户端特有的格式化能力。

使用在浏览器解析 HTML 时同步运行的**内联脚本**，可以在**首次绘制之前**更新 DOM。本指南涵盖日期、主题和已保存的 UI 状态。

## 示例 {#example}

配套[演示](https://preventing-flash-before-hydration.labs.vercel.dev/)（[源码](https://github.com/nextjs/preventing-flash-before-hydration)）使用 `LANG=ja_JP.UTF-8` 构建，以模拟服务端和客户端的区域设置不匹配。你可以比较：

- 使用内联脚本格式化日期，没有闪烁与水合错误
- 直接调用 `toLocaleDateString()` 的客户端组件，展示水合错误
- 使用 `useState` 惰性初始化函数，将当前展开的手风琴区块保存到 `localStorage` 中的手风琴组件

使用 Chrome DevTools 的 [Sensors](https://developer.chrome.com/docs/devtools/sensors) 覆盖区域设置（例如 `ru-RU`），观察每种方式的行为。

## 日期与格式化 {#dates-and-formatting}

像 `2026-06-15T18:00:00Z` 这样的 UTC 时间戳表示一个固定的时间点，但它的显示格式取决于用户的区域设置和时区。在服务端调用 `toLocaleDateString()` 和 `Intl.DateTimeFormat` 会使用服务端的设置，而这些设置可能与用户的不一致。

### 问题所在 {#the-problem}

一种自然的做法是使用客户端组件来格式化日期：

```tsx filename="app/components/event-date.tsx" switcher
'use client'

export function EventDate({ date }: { date: string }) {
  return <p>{new Date(date).toLocaleDateString()}</p>
}
```

```jsx filename="app/components/event-date.js" switcher
'use client'

export function EventDate({ date }) {
  return <p>{new Date(date).toLocaleDateString()}</p>
}
```

SSR 期间，`toLocaleDateString()` 在 Node.js 中运行，并使用服务端的区域设置进行格式化（例如 `6/15/2026`）。水合时，React 在浏览器中重新执行组件，并按照用户的区域设置生成结果（例如 `2026/6/15`）。React 检测到不匹配后，会抛出水合错误，导致用户看到闪烁。

可以通过 `useEffect` 在水合后更新日期来规避这个问题，但用户仍然会先看到服务端格式化的日期。服务端组件可以完全避免这个错误，但日期会始终采用服务端的区域设置。

> **提示：** 如果本机的区域设置与浏览器一致，这个问题在本地开发时很容易被忽略。用与浏览器不同的 `TZ` 和 `LANG` 运行开发服务器，以便及早发现不匹配（例如 `TZ=UTC LANG=ja_JP.UTF-8 next dev`）。由于大多数服务器使用 UTC，`TZ=UTC` 是不错的默认值。

### 使用内联脚本修复 {#fixing-it-with-an-inline-script}

当浏览器格式化后的日期必须在 React 加载前可见时，请使用这种方案。如果可以接受服务端格式化的值或占位内容，参见[渲染客户端特有的内容](#rendering-client-specific-content)。

1. 服务端根据自己的区域设置将日期渲染到一个 `<p>` 元素中。
2. 在元素之后放置一个 `<script>`（通过 [`dangerouslySetInnerHTML`](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html)）。浏览器解析 HTML 时会**同步**运行该脚本，早于首次绘制。
3. 给元素添加 [`suppressHydrationWarning`](https://react.dev/reference/react-dom/client/hydrateRoot#suppressing-unavoidable-hydration-mismatch-errors)，因为内联脚本会在 React 水合前修改文本。参见下面的[理解 `suppressHydrationWarning`](#understanding-suppresshydrationwarning)。

```tsx filename="app/events/page.tsx" switcher
import { getEvent } from '@/app/lib/events'

export default async function Page() {
  const event = await getEvent('nextjs-conf')

  return (
    <section>
      <h1>{event.name}</h1>
      <p id="event-date" suppressHydrationWarning>
        {new Date(event.date).toLocaleDateString()}
      </p>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.getElementById("event-date").textContent=new Date("${event.date}").toLocaleDateString()`,
        }}
      />
    </section>
  )
}
```

```jsx filename="app/events/page.js" switcher
import { getEvent } from '@/app/lib/events'

export default async function Page() {
  const event = await getEvent('nextjs-conf')

  return (
    <section>
      <h1>{event.name}</h1>
      <p id="event-date" suppressHydrationWarning>
        {new Date(event.date).toLocaleDateString()}
      </p>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.getElementById("event-date").textContent=new Date("${event.date}").toLocaleDateString()`,
        }}
      />
    </section>
  )
}
```

这在完整页面加载（直接访问、刷新）时有效。对于通过 `<Link>` 进行的客户端导航，参见[提取可复用组件](#extracting-a-reusable-component)。

### 理解 `suppressHydrationWarning` {#understanding-suppresshydrationwarning}

当 React 水合时发现文本不匹配：

- **不使用 `suppressHydrationWarning`：** React 将其视为水合错误，并从最近的错误边界或 Suspense 边界开始进行客户端渲染以恢复。这会造成闪烁，并且**该边界内其他组件**的内联脚本修正结果也会丢失，因为 React 重建 DOM 时不会重新执行脚本。
- **使用 `suppressHydrationWarning`：** React 保留 DOM 中现有的内容，忽略客户端对于该元素的输出。以 DOM 为准。

内联脚本在 React 水合前就已将正确的值写入 DOM。即使是服务端组件，React 在水合时也会将 DOM 与 RSC Payload 进行比较，而内联脚本已经修改了文本。`suppressHydrationWarning` 告诉 React 接受 DOM，而不是采用 Payload。

### 提取可复用组件 {#extracting-a-reusable-component}

通过 DOM 更新插入的脚本不会在浏览器中执行。客户端导航时，React 根据 RSC Payload 渲染组件，脚本不会运行。将该组件改为客户端组件，就可以解决此问题：在软导航时，`toLocaleDateString()` 直接在浏览器中运行，而内联脚本负责硬导航。[`useId`](https://react.dev/reference/react/useId) 为每个实例生成一个稳定、唯一的 ID。

React 在开发环境中还会于渲染产生 `<script>` 标签时发出警告。为避免这一点，可以将脚本封装在一个辅助组件中：服务端设置 `type="text/javascript"`，客户端设置 `type="text/plain"`。使用 `'use client'` 标记该辅助组件，以便它也能被服务端组件直接导入。`suppressHydrationWarning` 负责处理类型不匹配。

```tsx filename="app/components/inline-script.tsx" switcher
'use client'

export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
```

```jsx filename="app/components/inline-script.js" switcher
'use client'

export function InlineScript({ html }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
```

> **提示：** [`useServerInsertedHTML`](/zh-doc-nextjs/docs/app/api-reference/functions/use-server-inserted-html/) 也能避免警告，但在这里无法替代 `InlineScript`。它会在组件的标记之前插入脚本，导致脚本在 `<time>` 元素出现之前就运行。它适合处理整个文档的脚本，例如[主题](#themes)中的主题脚本。

```tsx filename="app/components/local-date.tsx" switcher
'use client'

import { useId } from 'react'
import { InlineScript } from './inline-script'

export function LocalDate({
  date,
  options,
}: {
  date: string
  options?: Intl.DateTimeFormatOptions
}) {
  const id = useId()

  return (
    <>
      <time id={id} dateTime={date} suppressHydrationWarning>
        {new Date(date).toLocaleDateString(undefined, options)}
      </time>
      <InlineScript
        html={`{var n=document.getElementById("${id}");if(n)n.textContent=new Date("${date}").toLocaleDateString(undefined,${JSON.stringify(options)})}`}
      />
    </>
  )
}
```

```jsx filename="app/components/local-date.js" switcher
'use client'

import { useId } from 'react'
import { InlineScript } from './inline-script'

export function LocalDate({ date, options }) {
  const id = useId()

  return (
    <>
      <time id={id} dateTime={date} suppressHydrationWarning>
        {new Date(date).toLocaleDateString(undefined, options)}
      </time>
      <InlineScript
        html={`{var n=document.getElementById("${id}");if(n)n.textContent=new Date("${date}").toLocaleDateString(undefined,${JSON.stringify(options)})}`}
      />
    </>
  )
}
```

- **硬导航**（初次加载、刷新）：脚本在解析 HTML 期间执行并校正日期。`suppressHydrationWarning` 告诉 React 接受 DOM。
- **客户端导航**（通过 `<Link>`）：`toLocaleDateString()` 作为客户端组件渲染的一部分在浏览器中运行。脚本类型为 `text/plain`，会被忽略。

```tsx filename="app/events/page.tsx" switcher
import { LocalDate } from '@/app/components/local-date'
import { getEvent } from '@/app/lib/events'

export default async function Page() {
  const event = await getEvent('nextjs-conf')

  return (
    <section>
      <h1>{event.name}</h1>
      <LocalDate
        date={event.date}
        options={{ year: 'numeric', month: 'long', day: 'numeric' }}
      />
    </section>
  )
}
```

```jsx filename="app/events/page.js" switcher
import { LocalDate } from '@/app/components/local-date'
import { getEvent } from '@/app/lib/events'

export default async function Page() {
  const event = await getEvent('nextjs-conf')

  return (
    <section>
      <h1>{event.name}</h1>
      <LocalDate
        date={event.date}
        options={{ year: 'numeric', month: 'long', day: 'numeric' }}
      />
    </section>
  )
}
```

> **提示：**
>
> - 使用带有 `dateTime` 属性的 [`<time>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time) 元素，以便搜索引擎和屏幕阅读器不受显示文本影响，直接解析 ISO 字符串。
> - 不允许 `'unsafe-inline'` 的严格[内容安全策略](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)会阻止使用 `dangerouslySetInnerHTML` 的内联脚本。如果应用使用 CSP，需要添加一个 [nonce](/zh-doc-nextjs/docs/app/guides/content-security-policy/)。

## 主题 {#themes}

服务端可能以默认主题（例如浅色）渲染页面，但用户已经在 `localStorage` 中保存了深色模式偏好。上述内联脚本技巧同样适用：在浏览器绘制前读取值，并在 `<html>` 上设置 `data-theme` 属性。

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

```css filename="app/globals.css"
[data-theme='light'] {
  --background: #ffffff;
  --foreground: #000000;
}

[data-theme='dark'] {
  --background: #0a0a0a;
  --foreground: #ededed;
}
```

脚本在 `<head>` 中运行，因此在任何内容绘制之前就已应用正确的主题。`try/catch` 用于处理 `localStorage` 不可用的情况。

> **提示：** 还可以在客户端组件中通过 [`useServerInsertedHTML`](/zh-doc-nextjs/docs/app/api-reference/functions/use-server-inserted-html/) 返回主题脚本，并用 `useRef` 标志确保它仅插入一次。这样可以避免脚本警告，但脚本只在初始文档中运行。对于主题而言，这没有问题，因为它在 `<html>` 上设置的属性会跨导航保留。

### 将主题保存到 Cookie {#storing-the-theme-in-a-cookie}

与 `localStorage` 不同，每次请求都会发送 Cookie，因此服务端*可以*通过 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 读取它。不过，在根布局中读取 Cookie 会使整个应用退出静态预渲染（使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，还会强制阻塞布局下的每个路由段）。为了让页面以通用默认值静态预渲染，同时避免闪烁，可以改为在内联脚本中读取 Cookie：

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )theme=([^;]*)/);if(m)document.documentElement.setAttribute("data-theme",decodeURIComponent(m[1]))}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )theme=([^;]*)/);if(m)document.documentElement.setAttribute("data-theme",decodeURIComponent(m[1]))}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

切换主题时，在 `<html>` 上设置该属性，并将选择持久化到 Cookie 中：

```js
const theme = 'dark'
document.documentElement.setAttribute('data-theme', theme)
document.cookie = `theme=${encodeURIComponent(theme)}; path=/; max-age=31536000; SameSite=Lax`
```

## 与 React 状态同步 {#syncing-with-react-state}

当客户端组件管理交互状态（例如哪个手风琴区块处于展开状态）时，React 的初始状态必须与内联脚本设置的 DOM 一致。使用**惰性状态初始化函数**，从与脚本相同的来源读取状态。

```tsx filename="app/components/accordion.tsx" switcher
'use client'

import { useState, useCallback } from 'react'
import { InlineScript } from './inline-script'

const STORAGE_KEY = 'open-section'

const sections = [
  {
    id: 'setup',
    title: 'Setup',
    content: 'Install dependencies and create your project.',
  },
  {
    id: 'usage',
    title: 'Usage',
    content: 'Import the component and pass your data.',
  },
  {
    id: 'deploy',
    title: 'Deploy',
    content: 'Push to your Git provider and deploy.',
  },
]

const DEFAULT_ID = sections[0].id
const SECTION_IDS = sections.map((s) => s.id)

export function Accordion() {
  const [openId, setOpenId] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_ID
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ID
  })

  const handleToggle = useCallback(
    (id: string) => (e: React.ToggleEvent<HTMLDetailsElement>) => {
      if (e.newState === 'open') {
        setOpenId(id)
        localStorage.setItem(STORAGE_KEY, id)
      }
    },
    []
  )

  return (
    <div>
      {sections.map((section) => (
        <details
          key={section.id}
          name="accordion"
          id={`section-${section.id}`}
          open={openId === section.id}
          onToggle={handleToggle(section.id)}
        >
          <summary>{section.title}</summary>
          <p>{section.content}</p>
        </details>
      ))}
      <InlineScript
        html={`{var id=localStorage.getItem("${STORAGE_KEY}")??"${DEFAULT_ID}";${JSON.stringify(SECTION_IDS)}.forEach(function(s){var el=document.getElementById("section-"+s);if(el){if(s===id)el.setAttribute("open","");else el.removeAttribute("open")}})}`}
      />
    </div>
  )
}
```

```jsx filename="app/components/accordion.js" switcher
'use client'

import { useState, useCallback } from 'react'
import { InlineScript } from './inline-script'

const STORAGE_KEY = 'open-section'

const sections = [
  {
    id: 'setup',
    title: 'Setup',
    content: 'Install dependencies and create your project.',
  },
  {
    id: 'usage',
    title: 'Usage',
    content: 'Import the component and pass your data.',
  },
  {
    id: 'deploy',
    title: 'Deploy',
    content: 'Push to your Git provider and deploy.',
  },
]

const DEFAULT_ID = sections[0].id
const SECTION_IDS = sections.map((s) => s.id)

export function Accordion() {
  const [openId, setOpenId] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_ID
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ID
  })

  const handleToggle = useCallback(
    (id) => (e) => {
      if (e.newState === 'open') {
        setOpenId(id)
        localStorage.setItem(STORAGE_KEY, id)
      }
    },
    []
  )

  return (
    <div>
      {sections.map((section) => (
        <details
          key={section.id}
          name="accordion"
          id={`section-${section.id}`}
          open={openId === section.id}
          onToggle={handleToggle(section.id)}
        >
          <summary>{section.title}</summary>
          <p>{section.content}</p>
        </details>
      ))}
      <InlineScript
        html={`{var id=localStorage.getItem("${STORAGE_KEY}")??"${DEFAULT_ID}";${JSON.stringify(SECTION_IDS)}.forEach(function(s){var el=document.getElementById("section-"+s);if(el){if(s===id)el.setAttribute("open","");else el.removeAttribute("open")}})}`}
      />
    </div>
  )
}
```

内联脚本和惰性的 `useState` 初始化函数都从 `localStorage` 读取状态。两者始终保持一致，因此 React 初始状态与 DOM 匹配。

## 在开发环境中重新应用属性 {#re-applying-attributes-in-development}

内联脚本在解析期间设置属性，这已经满足生产构建的需要。不过，在开发环境中，[React 严格模式](https://react.dev/reference/react/StrictMode) 会额外重新挂载一次组件以暴露潜在的错误；重新挂载期间，它会把 `<html>`、`<head>` 和 `<body>` 重置为 JSX 管理的属性，清除脚本设置的属性。随后页面在缺失该属性的情况下渲染，忽略了值的真实来源。

解决方法之一是像没有内联脚本时一样处理：在客户端读取已保存的值，并在负责管理主题的组件中，通过[绘制前](#why-not-useeffect)运行的 [`useLayoutEffect`](https://react.dev/reference/react/useLayoutEffect) 应用它：

```tsx filename="app/components/theme-toggle.tsx"
'use client'

import { useLayoutEffect } from 'react'

export function ThemeToggle() {
  // Re-apply after React clears it on the dev remount. This is a no-op in production.
  useLayoutEffect(() => {
    const theme = localStorage.getItem('theme')
    if (theme) document.documentElement.setAttribute('data-theme', theme)
  }, [])

  function toggle() {
    const next =
      (localStorage.getItem('theme') ?? 'light') === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  return <button onClick={toggle}>Toggle theme</button>
}
```

## 何时使用其他方法 {#when-to-use-other-approaches}

如果浏览器能够复用服务端生成的值，[将其作为 prop 传递](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#passing-data-from-server-to-client-components)。仅当特定于浏览器的值必须在首次绘制前可见时，才使用内联脚本。

| 场景 | 方案 |
| --- | --- |
| 日期依赖请求数据（Cookie、请求头） | 使用 [`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 或 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 读取请求数据并在服务端格式化 |
| 日期实时更新（倒计时、时钟） | 在服务端和客户端使用相同的初始值，然后[在 Effect 中更新](https://nextjs.org/docs/messages/blocking-prerender-current-time-client#move-into-effect-or-event-handler) |
| 页面已经完全动态化 | 在服务端使用 `Accept-Language` 请求头格式化日期 |
| 在不同语言之间翻译内容 | 使用[国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)，按区域设置进行静态构建或动态渲染 |
| 浏览器特有的内容可以等到水合时再显示 | 显示[服务端渲染的回退内容](#rendering-client-specific-content) |
| UI 订阅持续变化的浏览器值，例如网络状态 | 使用[带有服务端快照的 `useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering)，让水合以服务端渲染的值开始 |

### 渲染客户端特有的内容 {#rendering-client-specific-content}

如果首次绘制时显示服务端格式化的日期有价值，可以将它作为[仅在浏览器中渲染的组件](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser)的回退内容。在服务端计算一次显示文本：

```jsx filename="app/page.js"
import { LocalDateWithFallback } from '@/app/components/browser-date'

export default function Page() {
  const date = '2026-06-15T18:00:00Z'
  const serverLabel = new Date(date).toLocaleDateString()

  return <LocalDateWithFallback date={date} serverLabel={serverLabel} />
}
```

在回退内容中原样使用该文本。`use(browser())` 兑现后，浏览器会格式化自己的版本：

```jsx filename="app/components/browser-date.js"
'use client'

import { Suspense, use } from 'react'
import { browser } from 'react-dom'

function BrowserDate({ date }) {
  use(browser())

  return <time dateTime={date}>{new Date(date).toLocaleDateString()}</time>
}

export function LocalDateWithFallback({ date, serverLabel }) {
  return (
    <Suspense fallback={<time dateTime={date}>{serverLabel}</time>}>
      <BrowserDate date={date} />
    </Suspense>
  )
}
```

React 替换回退内容时，日期可能变化。如果浏览器格式化的日期必须在首次绘制时可见，请使用[内联脚本](#fixing-it-with-an-inline-script)。对于[点击后才加载并首次渲染的组件](/zh-doc-nextjs/docs/app/guides/lazy-loading/#loading-on-interaction)，不存在需要水合的服务端渲染内容。

### 为什么不使用 `useEffect`？ {#why-not-useeffect}

React 的[两次渲染示例](https://react.dev/reference/react/useEffect#displaying-different-content-on-the-server-and-the-client)在服务端和水合期间使用同一个占位内容，再通过 Effect 更新。用户在 Effect 运行前可以看到占位内容。在 Effect 中同步设置状态还会增加一次渲染，并触发 [`react-hooks/set-state-in-effect`](https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect) 规则。

`useLayoutEffect` 在绘制之前、水合之后运行，可以防止水合和绘制之间的闪烁，却无法防止 HTML 到达和 React 水合之间的闪烁。在慢速网络下，浏览器会在 React 加载之前绘制服务端 HTML。内联脚本则在 HTML **解析**过程中运行，此时 React 尚未参与。

### 为什么不在请求时读取请求头或 Cookie？ {#why-not-read-from-headers-or-cookies-at-request-time}

通过 `await headers()` 读取 `Accept-Language`，可以让服务端针对每次请求进行格式化。借助 Cache Components，可以仅将日期包裹在带有回退内容的 Suspense 中，使页面其余部分保持静态。但你仍需要显示回退内容，而非立即呈现真实内容，而且 `Accept-Language` 不包含时区信息。

## 后续步骤 {#next-steps}

- 当需要根据请求数据进行格式化时，[读取 Cookie](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 或[请求头](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)。
- [配置国际化](/zh-doc-nextjs/docs/app/guides/internationalization/)，支持多语言。
- [React 水合错误](https://nextjs.org/docs/messages/react-hydration-error)：了解其他常见水合不匹配问题的解决方案。
