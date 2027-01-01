---
title: "如何加载和优化脚本"
slug: "docs/pages/guides/scripts"
original: "https://nextjs.org/docs/pages/guides/scripts"
sourceHash: "5accbf5203f55e695f6b6145c371ddcd943bcecf328f444e839d4eac7b89323c"
---

### 应用级脚本 {#application-scripts}

要为所有路由加载第三方脚本，请导入 `next/script`，并直接将脚本放入自定义 `_app` 中：

```jsx filename="pages/_app.js"
import Script from 'next/script'

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Script src="https://example.com/script.js" />
    </>
  )
}
```

访问应用中的**任意**路由时，这个脚本都会加载并执行。即使用户在多个页面之间导航，Next.js 也会确保脚本**只加载一次**。

> **建议**：我们建议仅在特定的页面或布局中引入第三方脚本，以尽量减少不必要的性能影响。

### 加载策略 {#strategy}

虽然 `next/script` 的默认行为允许在任何页面或布局中加载第三方脚本，但可以使用 `strategy` 属性进一步调整其加载行为：

- `beforeInteractive`：在任何 Next.js 代码和任何页面 hydration（水合）开始之前加载脚本。
- `afterInteractive`：（**默认**）尽早加载脚本，但在页面完成一部分 hydration 之后。
- `lazyOnload`：稍后在浏览器空闲时加载脚本。
- `worker`：（实验性）在 Web Worker 中加载脚本。

请参阅 [`next/script` API 参考](/zh-doc-nextjs/docs/app/api-reference/components/script/#strategy)，进一步了解每种策略及其使用场景。

### 将脚本卸载至 Web Worker（实验性） {#offloading-scripts-to-a-web-worker-experimental}

> **警告**：`worker` 策略尚不稳定，也尚不支持 App Router。请谨慎使用。

使用 `worker` 策略的脚本会通过 [Partytown](https://partytown.qwik.dev/) 被卸载至 Web Worker 中执行。这样可以让主线程专门处理应用的其他代码，从而提升站点性能。

此策略仍处于实验阶段，只有在 `next.config.js` 中启用了 `nextScriptWorkers` 标志时才能使用：

```js filename="next.config.js"
module.exports = {
  experimental: {
    nextScriptWorkers: true,
  },
}
```

接着运行开发服务器，Next.js 会引导你安装必要的包以完成设置：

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

设置完成后，定义 `strategy="worker"` 会自动在应用中实例化 Partytown，并将脚本卸载至 Web Worker。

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

在 Web Worker 中加载第三方脚本时，需要考虑不少权衡因素。详情请参阅 Partytown 的[权衡说明](https://partytown.qwik.dev/trade-offs)文档。

#### 使用自定义 Partytown 配置 {#using-custom-partytown-configuration}

虽然 `worker` 策略不需要任何额外配置即可运行，但 Partytown 支持使用配置对象修改某些设置，包括启用 `debug` 模式，以及转发事件和触发操作。

如果要添加额外的配置项，可以将其放入[自定义 `_document.js`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-document/) 中使用的 `<Head />` 组件内：

```jsx filename="pages/_document.js"
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head>
        <script
          data-partytown-config
          dangerouslySetInnerHTML={{
            __html: `
              partytown = {
                lib: "/_next/static/~partytown/",
                debug: true
              };
            `,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

要修改 Partytown 的配置，必须满足以下条件：

1. 必须使用 `data-partytown-config` 属性来覆盖 Next.js 使用的默认配置。
2. 除非你决定将 Partytown 的库文件存放在独立目录，否则必须在配置对象中包含 `lib: "/_next/static/~partytown/"` 属性和值，以便 Partytown 知道 Next.js 将必要的静态文件存放在哪里。

> **注意**：如果正在使用[静态资源前缀](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/assetPrefix/)，并希望修改 Partytown 的默认配置，则必须将此前缀纳入 `lib` 路径。

请查看 Partytown 的[配置选项](https://partytown.qwik.dev/configuration)，了解可以添加的所有其他属性。

### 内联脚本 {#inline-scripts}

Script 组件也支持内联脚本，即不从外部文件加载的脚本。你可以将 JavaScript 放在花括号中来编写这些脚本：

```jsx
<Script id="show-banner">
  {`document.getElementById('banner').classList.remove('hidden')`}
</Script>
```

或者使用 `dangerouslySetInnerHTML` 属性：

```jsx
<Script
  id="show-banner"
  dangerouslySetInnerHTML={{
    __html: `document.getElementById('banner').classList.remove('hidden')`,
  }}
/>
```

> **警告**：必须为内联脚本指定 `id` 属性，以便 Next.js 对脚本进行跟踪和优化。

### 执行额外代码 {#executing-additional-code}

可以在 Script 组件中使用事件处理器，在特定事件发生后执行额外代码：

- `onLoad`：在脚本加载完成后执行代码。
- `onReady`：在脚本加载完成后，以及每次组件挂载时执行代码。
- `onError`：在脚本加载失败时执行代码。

在 Pages Router 中，你无需添加 `"use client"` 指令即可在组件中使用这些处理器：

```tsx filename="pages/index.tsx" switcher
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

```jsx filename="pages/index.js" switcher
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

请参阅 [`next/script` API 参考](/zh-doc-nextjs/docs/pages/api-reference/components/script/#onload)，了解每个事件处理器的更多信息并查看示例。

### 其他属性 {#additional-attributes}

`<script>` 元素可以接受许多 Script 组件本身未使用的 DOM 属性，例如 [`nonce`](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/nonce) 或[自定义数据属性](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/data-*)。添加任何其他属性都会自动将它们转发到 HTML 中最终输出的、经过优化的 `<script>` 元素。

```tsx filename="pages/index.tsx" switcher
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

```jsx filename="pages/index.js" switcher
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
