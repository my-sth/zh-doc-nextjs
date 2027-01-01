---
title: "如何为 Next.js 应用设置内容安全策略（CSP）"
slug: "docs/pages/guides/content-security-policy"
original: "https://nextjs.org/docs/pages/guides/content-security-policy"
sourceHash: "590f53d8c2ee0c06e92f4c5fae27d68e58e1d7c368d46a35ea1a28542e52ecdd"
---

[内容安全策略（CSP）](https://developer.mozilla.org/docs/Web/HTTP/CSP)对于防范跨站脚本（XSS）、点击劫持和其他代码注入攻击等安全威胁至关重要。

通过 CSP，开发者可以指定内容来源、脚本、样式表、图片、字体、对象、媒体（音频、视频）、iframe 等资源所允许的源。

:::details[示例]

- [严格 CSP](https://github.com/vercel/next.js/tree/canary/examples/with-strict-csp)

:::

## Nonce {#nonces}

[nonce](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/nonce) 是为单次使用而创建的唯一随机字符串。它与 CSP 结合使用，选择性地允许某些内联脚本或样式执行，从而通过严格的 CSP 指令。

### 为什么使用 nonce？ {#why-use-a-nonce}

CSP 可以阻止内联脚本和外部脚本，以防止攻击。nonce 使你能够安全地允许特定脚本运行，但前提是它们包含匹配的 nonce 值。

如果攻击者试图在你的页面中加载脚本，就需要猜测 nonce 值。因此 nonce 必须不可预测，并且每次请求都必须唯一。

### 使用 Proxy 添加 nonce {#adding-a-nonce-with-proxy}

[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 使你能够在页面渲染前添加请求头和生成 nonce。

每次页面被访问时，都应生成新的 nonce。这意味着**必须使用[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)来添加 nonce**。

例如：

> **须知**：开发期间需要 `'unsafe-eval'`，因为 React 使用 `eval` 来提供更丰富的调试信息，例如在浏览器中重建服务端错误堆栈。生产环境不需要 `unsafe-eval`。默认情况下，React 和 Next.js 均不会在生产环境使用 `eval`。

```ts filename="proxy.ts" switcher
import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''};
    style-src 'self' 'nonce-${nonce}';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`
  // Replace newline characters and spaces
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, ' ')
    .trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)

  requestHeaders.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  response.headers.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  return response
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''};
    style-src 'self' 'nonce-${nonce}';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`
  // Replace newline characters and spaces
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, ' ')
    .trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  response.headers.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  return response
}
```

默认情况下，Proxy 对所有请求运行。可通过 [`matcher`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher) 筛选 Proxy，使其仅在特定路径运行。

建议忽略匹配的预取请求（来自 `next/link`）及不需要 CSP 响应头的静态资源。

```ts filename="proxy.ts" switcher
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
```

```js filename="proxy.js" switcher
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
```

### Nonce 在 Next.js 中如何工作 {#how-nonces-work-in-nextjs}

要使用 nonce，页面必须**动态渲染**。这是因为 Next.js 在**服务端渲染**期间，依据请求中的 CSP 请求头应用 nonce。静态页面在构建时生成，此时不存在请求头或响应头，因此无法注入 nonce。

以下是动态渲染页面中 nonce 支持的工作流程：

1. **Proxy 生成 nonce**：代理为请求创建唯一的 nonce，将其添加到 `Content-Security-Policy` 请求头，并设置在自定义的 `x-nonce` 请求头中。
2. **Next.js 提取 nonce**：渲染期间，Next.js 解析 `Content-Security-Policy` 请求头，并按照 `'nonce-{value}'` 模式提取 nonce。
3. **自动应用 nonce**：Next.js 将 nonce 附加到：
   - 框架脚本（React、Next.js 运行时）
   - 页面特定的 JavaScript 包
   - Next.js 生成的内联样式和脚本
   - 使用 `nonce` prop 的任何 `<Script>` 组件

因此不必手动给每个标签添加 nonce。

### 强制动态渲染 {#forcing-dynamic-rendering}

如果正在使用 nonce，可能需要显式地让页面采用动态渲染：

```tsx filename="app/page.tsx" switcher
import { connection } from 'next/server'

export default async function Page() {
  // wait for an incoming request to render this page
  await connection()
  // Your page content
}
```

```jsx filename="app/page.jsx" switcher
import { connection } from 'next/server'

export default async function Page() {
  // wait for an incoming request to render this page
  await connection()
  // Your page content
}
```

### 读取 nonce {#reading-the-nonce}

可以使用 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 将 nonce 提供给页面：

```tsx filename="pages/index.tsx" switcher
import Script from 'next/script'

import type { GetServerSideProps } from 'next'

export default function Page({ nonce }) {
  return (
    <Script
      src="https://www.googletagmanager.com/gtag/js"
      strategy="afterInteractive"
      nonce={nonce}
    />
  )
}

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const nonce = req.headers['x-nonce']
  return { props: { nonce } }
}
```

```jsx filename="pages/index.jsx" switcher
import Script from 'next/script'
export default function Page({ nonce }) {
  return (
    <Script
      src="https://www.googletagmanager.com/gtag/js"
      strategy="afterInteractive"
      nonce={nonce}
    />
  )
}

export async function getServerSideProps({ req }) {
  const nonce = req.headers['x-nonce']
  return { props: { nonce } }
}
```

在 Pages Router 应用中，也可以在 `_document.tsx` 中访问 nonce：

```tsx filename="pages/_document.tsx" switcher
import Document, {
  Html,
  Head,
  Main,
  NextScript,
  DocumentContext,
  DocumentInitialProps,
} from 'next/document'

interface ExtendedDocumentProps extends DocumentInitialProps {
  nonce?: string
}

class MyDocument extends Document<ExtendedDocumentProps> {
  static async getInitialProps(
    ctx: DocumentContext
  ): Promise<ExtendedDocumentProps> {
    const initialProps = await Document.getInitialProps(ctx)
    const nonce = ctx.req?.headers?.['x-nonce'] as string | undefined

    return {
      ...initialProps,
      nonce,
    }
  }

  render() {
    const { nonce } = this.props

    return (
      <Html lang="en">
        <Head nonce={nonce} />
        <body>
          <Main />
          <NextScript nonce={nonce} />
        </body>
      </Html>
    )
  }
}

export default MyDocument
```

```jsx filename="pages/_document.jsx" switcher
import Document, { Html, Head, Main, NextScript } from 'next/document'

class MyDocument extends Document {
  static async getInitialProps(ctx) {
    const initialProps = await Document.getInitialProps(ctx)
    const nonce = ctx.req?.headers?.['x-nonce']

    return {
      ...initialProps,
      nonce,
    }
  }

  render() {
    const { nonce } = this.props

    return (
      <Html lang="en">
        <Head nonce={nonce} />
        <body>
          <Main />
          <NextScript nonce={nonce} />
        </body>
      </Html>
    )
  }
}

export default MyDocument
```

## CSP 下的静态与动态渲染 {#static-vs-dynamic-rendering-with-csp}

使用 nonce 会对 Next.js 应用的渲染方式产生重要影响：

### 动态渲染要求 {#dynamic-rendering-requirement}

当在 CSP 中使用 nonce 时，**所有页面都必须动态渲染**。这意味着：

- 页面可以成功构建，但如果没有正确配置动态渲染，可能在运行时遇到错误。
- 每次请求都会生成一个带有新 nonce 的新页面。
- 静态优化和增量静态再生成（ISR）被禁用。
- 没有额外配置时，CDN 无法缓存页面。
- **部分预渲染（PPR）与基于 nonce 的 CSP 不兼容**，因为静态外壳的脚本无法访问 nonce。

### 性能影响 {#performance-implications}

从静态渲染转向动态渲染会影响性能：

- **初始页面加载较慢**：每次请求都必须生成页面。
- **服务器负载增加**：每次请求都需要服务端渲染。
- **无 CDN 缓存**：默认情况下，动态页面无法在边缘缓存。
- **更高的托管成本**：动态渲染需要更多服务器资源。

### 何时使用 nonce {#when-to-use-nonces}

以下情况应考虑使用 nonce：

- 有严格的安全要求，禁止使用 `'unsafe-inline'`。
- 应用处理敏感数据。
- 需要允许特定的内联脚本，同时阻止其他脚本。
- 合规要求规定必须使用严格的 CSP。

## 不使用 nonce {#without-nonces}

对于不需要 nonce 的应用，可以直接在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) 文件中设置 CSP 响应头：

```js filename="next.config.js"
const isDev = process.env.NODE_ENV === 'development'

const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''};
    style-src 'self' 'unsafe-inline';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, ''),
          },
        ],
      },
    ]
  },
}
```

## 开发与生产环境的注意事项 {#development-vs-production-considerations}

CSP 在开发和生产环境中的实现有所不同：

### 开发环境 {#development-environment}

开发期间需要启用 `'unsafe-eval'`，因为 React 使用 `eval` 提供更多调试信息，例如在浏览器中重建服务端错误堆栈，显示错误在服务端的起源位置：

```ts filename="proxy.ts" switcher
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isDev ? "'unsafe-eval'" : ''};
    style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`};
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`

  // Rest of proxy implementation
}
```

```js filename="proxy.js" switcher
export function proxy(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isDev ? "'unsafe-eval'" : ''};
    style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`};
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`

  // Rest of proxy implementation
}
```

### 生产部署 {#production-deployment}

生产环境常见问题：

- **Nonce 未应用**：确保 Proxy 在所有必要的路由上运行。
- **静态资源被阻止**：验证 CSP 是否允许 Next.js 静态资源。
- **第三方脚本**：将必要的域名添加到 CSP 策略。

## 故障排查 {#troubleshooting}

### 第三方脚本 {#third-party-scripts}

将第三方脚本与 CSP 结合使用时，确保添加必要的域名并传递 nonce：

```tsx filename="pages/_app.tsx" switcher
import type { AppProps } from 'next/app'
import Script from 'next/script'

export default function App({ Component, pageProps }: AppProps) {
  const nonce = pageProps.nonce

  return (
    <>
      <Component {...pageProps} />
      <Script
        src="https://www.googletagmanager.com/gtag/js"
        strategy="afterInteractive"
        nonce={nonce}
      />
    </>
  )
}
```

```jsx filename="pages/_app.jsx" switcher
import Script from 'next/script'

export default function App({ Component, pageProps }) {
  const nonce = pageProps.nonce

  return (
    <>
      <Component {...pageProps} />
      <Script
        src="https://www.googletagmanager.com/gtag/js"
        strategy="afterInteractive"
        nonce={nonce}
      />
    </>
  )
}
```

更新 CSP 以允许第三方域名：

```ts filename="proxy.ts" switcher
const cspHeader = `
  default-src 'self';
  script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com;
  connect-src 'self' https://www.google-analytics.com;
  img-src 'self' data: https://www.google-analytics.com;
`
```

```js filename="proxy.js" switcher
const cspHeader = `
  default-src 'self';
  script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com;
  connect-src 'self' https://www.google-analytics.com;
  img-src 'self' data: https://www.google-analytics.com;
`
```

### 常见 CSP 违规 {#common-csp-violations}

1. **内联样式**：使用支持 nonce 的 CSS-in-JS 库，或者将样式移至外部文件。
2. **动态导入**：确保 script-src 策略允许动态导入。
3. **WebAssembly**：如果使用 WebAssembly，请添加 `'wasm-unsafe-eval'`。
4. **Service Worker**：为 Service Worker 脚本添加适当的策略。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.2.0` | 为 Turbopack 添加实验性 SRI 支持。 |
| `v14.0.0` | 为基于哈希的 CSP 添加实验性 SRI 支持。 |
| `v13.4.20` | 建议使用此版本，以正确处理 nonce 和解析 CSP 头部。 |
