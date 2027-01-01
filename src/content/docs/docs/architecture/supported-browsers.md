---
title: "支持的浏览器"
slug: "docs/architecture/supported-browsers"
original: "https://nextjs.org/docs/architecture/supported-browsers"
sourceHash: "bafb829501639216a9cdf7d67fd209589f4b5cd99241ca3bf9e8a3ebbbc81fcd"
---

Next.js 无需配置即可支持**现代浏览器**。

- Chrome 111+
- Edge 111+
- Firefox 111+
- Safari 16.4+

## Browserslist {#browserslist}

如果希望面向特定浏览器或特性，Next.js 支持在 `package.json` 文件中配置 [Browserslist](https://browsersl.ist)。Next.js 默认使用以下 Browserslist 配置：

```json filename="package.json"
{
  "browserslist": ["chrome 111", "edge 111", "firefox 111", "safari 16.4"]
}
```

## Polyfill {#polyfills}

我们会注入[广泛使用的 polyfill](https://github.com/vercel/next.js/blob/canary/packages/next-polyfill-nomodule/src/index.js)，包括：

- [**fetch()**](https://developer.mozilla.org/docs/Web/API/Fetch_API) —— 取代 `whatwg-fetch` 和 `unfetch`。
- [**URL**](https://developer.mozilla.org/docs/Web/API/URL) —— 取代 [`url` 包（Node.js API）](https://nodejs.org/api/url.html)。
- [**Object.assign()**](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Object/assign) —— 取代 `object-assign`、`object.assign` 和 `core-js/object/assign`。

如果依赖项中包含这些 polyfill，它们会自动从生产构建中消除，以避免重复。

此外，为缩小 bundle 体积，Next.js 仅为需要这些 polyfill 的浏览器加载它们。全球大部分 Web 流量都不会下载这些 polyfill。

### 自定义 Polyfill {#custom-polyfills}

如果你自己的代码或任何外部 npm 依赖需要目标浏览器（例如 IE 11）尚不支持的特性，就需要自行添加 polyfill。

#### 在 App Router 中 {#in-app-router}

要包含 polyfill，可以在 [`instrumentation-client.js` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation-client/)中导入它们。

```ts filename="instrumentation-client.ts"
import './polyfills'
```

#### 在 Pages Router 中 {#in-pages-router}

在这种情况下，应该在[自定义 `<App>`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)或单个组件中，对所需的**特定 polyfill** 添加顶层导入。

```tsx filename="pages/_app.tsx" switcher
import './polyfills'

import type { AppProps } from 'next/app'

export default function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
```

```jsx filename="pages/_app.jsx" switcher
import './polyfills'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

#### 按条件加载 Polyfill {#conditionally-loading-polyfills}

最佳方式是将不受支持的特性隔离到特定 UI 部分，并在需要时按条件加载 polyfill。

```ts filename="hooks/analytics.ts" switcher
import { useCallback } from 'react'

export const useAnalytics = () => {
  const tracker = useCallback(async (data: unknown) => {
    if (!('structuredClone' in globalThis)) {
      const mod = await import('polyfills/structured-clone')
      globalThis.structuredClone = mod.default
    }

    /* Do some work that uses structured clone */
  }, [])

  return tracker
}
```

```js filename="hooks/analytics.js" switcher
import { useCallback } from 'react'

export const useAnalytics = () => {
  const tracker = useCallback(async (data) => {
    if (!('structuredClone' in globalThis)) {
      const mod = await import('polyfills/structured-clone')
      globalThis.structuredClone = mod.default
    }

    /* Do some work that uses structured clone */
  }, [])

  return tracker
}
```

## JavaScript 语言特性 {#javascript-language-features}

Next.js 开箱即用地支持最新 JavaScript 特性。除了 [ES6 特性](https://github.com/lukehoban/es6features)，Next.js 还支持：

- [Async/await](https://github.com/tc39/ecmascript-asyncawait)（ES2017）
- [对象剩余/展开属性](https://github.com/tc39/proposal-object-rest-spread)（ES2018）
- [动态 `import()`](https://github.com/tc39/proposal-dynamic-import)（ES2020）
- [可选链](https://github.com/tc39/proposal-optional-chaining)（ES2020）
- [空值合并](https://github.com/tc39/proposal-nullish-coalescing)（ES2020）
- [类字段](https://github.com/tc39/proposal-class-fields)和[静态属性](https://github.com/tc39/proposal-static-class-features)（ES2022）
- 以及更多特性！

### TypeScript 特性 {#typescript-features}

Next.js 内置 TypeScript 支持。[在此了解更多](/zh-doc-nextjs/docs/pages/api-reference/config/typescript/)。

### 自定义 Babel 配置（高级） {#customizing-babel-config-advanced}

可以自定义 Babel 配置。[在此了解更多](/zh-doc-nextjs/docs/pages/guides/babel/)。
