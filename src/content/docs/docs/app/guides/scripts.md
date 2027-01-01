---
title: "加载与优化脚本"
slug: "docs/app/guides/scripts"
original: "https://nextjs.org/docs/app/guides/scripts"
sourceHash: "4091f6ba9ca2e572dc19acdae9f4be89c9685e5930eab0740693bd54ccade31d"
---

### 布局中的脚本 {#layout-scripts}

要为多个路由加载第三方脚本，请导入 `next/script`，然后直接将脚本放在布局组件中：

```tsx filename="app/dashboard/layout.tsx" switcher
import Script from 'next/script'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <section>{children}</section>
      <Script src="https://example.com/script.js" />
    </>
  )
}
```

```jsx filename="app/dashboard/layout.js" switcher
import Script from 'next/script'

export default function DashboardLayout({ children }) {
  return (
    <>
      <section>{children}</section>
      <Script src="https://example.com/script.js" />
    </>
  )
}
```

当用户访问该文件夹所对应的路由（例如 `dashboard/page.js`）或任意嵌套路由（例如 `dashboard/settings/page.js`）时，第三方脚本就会被获取。即使用户在同一布局下的多个路由之间切换，Next.js 也会确保脚本**仅加载一次**。

### 整个应用的脚本 {#application-scripts}

要为所有路由加载第三方脚本，请导入 `next/script`，然后将脚本直接放在根布局中：

```tsx filename="app/layout.tsx" switcher
import Script from 'next/script'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
      <Script src="https://example.com/script.js" />
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import Script from 'next/script'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
      <Script src="https://example.com/script.js" />
    </html>
  )
}
```

当应用中的*任意*路由被访问时，此脚本都会加载并执行。即使用户在多个页面之间切换，Next.js 也会确保脚本**仅加载一次**。

> **建议：** 建议只在特定页面或布局中包含第三方脚本，尽可能减少对性能造成的不必要影响。

### 加载策略 {#strategy}

虽然 `next/script` 的默认行为允许你在任何页面或布局中加载第三方脚本，但你可以使用 `strategy` 属性进一步控制其加载行为：

- `beforeInteractive`：在任何 Next.js 代码执行前、页面开始水合前加载脚本。
- `afterInteractive`：（**默认**）尽早加载脚本，但会在页面完成一部分水合之后进行。
- `lazyOnload`：稍后在浏览器空闲期间加载脚本。
- `worker`：（实验性）在 Web Worker 中加载脚本。

请参阅 [`next/script` API 参考](/zh-doc-nextjs/docs/app/api-reference/components/script/#strategy)，了解每种策略及其适用场景。

### 将脚本卸载到 Web Worker（实验性） {#offloading-scripts-to-a-web-worker-experimental}

> **警告：** `worker` 策略尚不稳定，目前也不能与 App Router 配合使用，请谨慎使用。

使用 `worker` 策略的脚本会借助 [Partytown](https://partytown.qwik.dev/) 卸载至 Web Worker 中执行。这样可以将主线程留给应用的其他代码，从而改善网站性能。

此策略仍处于实验阶段，只有在 `next.config.js` 中启用 `nextScriptWorkers` 标志时才能使用：

```js filename="next.config.js"
module.exports = {
  experimental: {
    nextScriptWorkers: true,
  },
}
```

接着运行开发服务器，Next.js 会引导你安装所需的软件包，完成配置：

```bash package="pnpm"
pnpm dev
```

```bash package="npm"
npm run dev
```

```bash package="yarn"
yarn dev
```

```bash package="bun"
bun dev
```

你将看到类似这样的提示：请运行 `npm install @qwik.dev/partytown` 安装 Partytown。

配置完成后，指定 `strategy="worker"` 将自动在应用中实例化 Partytown，并把脚本卸载到 Web Worker 中执行。

```tsx filename="pages/home.tsx" switcher
import Script from 'next/script'

export default function Home() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="worker" />
    </>
  )
}
```

```jsx filename="pages/home.js" switcher
import Script from 'next/script'

export default function Home() {
  return (
    <>
      <Script src="https://example.com/script.js" strategy="worker" />
    </>
  )
}
```

在 Web Worker 中加载第三方脚本时，需要权衡多方面因素。请参阅 Partytown 的[权衡事项](https://partytown.qwik.dev/trade-offs)文档，了解更多信息。

### 内联脚本 {#inline-scripts}

Script 组件还支持内联脚本，即不通过外部文件加载的脚本。可以将 JavaScript 写在花括号中：

```jsx
<Script id="show-banner">
  {`document.getElementById('banner').classList.remove('hidden')`}
</Script>
```

也可以使用 `dangerouslySetInnerHTML` 属性：

```jsx
<Script
  id="show-banner"
  dangerouslySetInnerHTML={{
    __html: `document.getElementById('banner').classList.remove('hidden')`,
  }}
/>
```

> **警告：** 必须为内联脚本指定 `id` 属性，Next.js 才能跟踪并优化该脚本。

### 执行额外代码 {#executing-additional-code}

可以在 Script 组件上使用事件处理函数，在某个事件发生后执行额外的代码：

- `onLoad`：在脚本加载完成后执行代码。
- `onReady`：在脚本加载完成后，以及每次组件挂载时执行代码。
- `onError`：在脚本加载失败时执行代码。

只有在[客户端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)中导入和使用 `next/script`，这些处理函数才会生效。要创建客户端入口点，请在文件顶部、所有 import 语句之前添加 `"use client"`：

```tsx filename="app/page.tsx" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        onLoad={() => {
          console.log('Script has loaded')
        }}
      />
    </>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        onLoad={() => {
          console.log('Script has loaded')
        }}
      />
    </>
  )
}
```

请参阅 [`next/script` API 参考](/zh-doc-nextjs/docs/app/api-reference/components/script/#onload)，了解各个事件处理函数并查看示例。

### 其他属性 {#additional-attributes}

`<script>` 元素可以使用许多 Script 组件自身未使用的 DOM 属性，例如 [`nonce`](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/nonce) 或[自定义 data 属性](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/data-*)。添加的任何额外属性都会自动转发给最终包含在 HTML 中、经过优化的 `<script>` 元素。

```tsx filename="app/page.tsx" switcher
import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        id="example-script"
        nonce="XUENAJFW"
        data-test="script"
      />
    </>
  )
}
```

```jsx filename="app/page.js" switcher
import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script
        src="https://example.com/script.js"
        id="example-script"
        nonce="XUENAJFW"
        data-test="script"
      />
    </>
  )
}
```

## API 参考 {#api-reference}

进一步了解 next/script API。

- [Script](/zh-doc-nextjs/docs/app/api-reference/components/script/)
