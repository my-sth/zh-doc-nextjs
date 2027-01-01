---
title: "为 Next.js 应用设置内容安全策略（CSP）"
slug: "docs/app/guides/content-security-policy"
original: "https://nextjs.org/docs/app/guides/content-security-policy"
sourceHash: "c5421c6e0fdc749c8f343d1011013ff1a35cf95c3507f94b5d44e4106438bcea"
---

[内容安全策略（Content Security Policy，CSP）](https://developer.mozilla.org/docs/Web/HTTP/CSP) 对保护 Next.js 应用免受各种安全威胁非常重要，例如跨站脚本（XSS）、点击劫持以及其他代码注入攻击。

使用 CSP，开发者可以指定允许哪些来源提供内容、脚本、样式表、图像、字体、对象、媒体（音频、视频）、iframe 等资源。

:::details[示例]
- [严格 CSP](https://github.com/vercel/next.js/tree/canary/examples/with-strict-csp)
:::

## Nonce {#nonces}

[Nonce](https://developer.mozilla.org/docs/Web/HTML/Global_attributes/nonce) 是一个为单次使用而创建的唯一随机字符串。它与 CSP 结合使用，以选择性地允许某些内联脚本或样式执行，作为严格 CSP 指令的受控例外。

### 为什么使用 nonce？ {#why-use-a-nonce}

CSP 可以阻止内联与外部脚本以防范攻击。Nonce 让你能够安全地允许特定脚本运行，但仅当它们包含匹配的 nonce 值时才允许。

如果攻击者想向页面中加载脚本，就需要猜出 nonce 值。这就是 nonce 必须不可预测且每次请求都唯一的原因。

### 使用 Proxy 添加 nonce {#adding-a-nonce-with-proxy}

[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 允许在页面渲染前添加请求头并生成 nonce。

每次查看页面时，都应该生成一个新的 nonce。这意味着**必须使用[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)来添加 nonce**。

例如：

> **需要了解：** 在开发环境中，必需使用 `'unsafe-eval'`，因为 React 会使用 `eval` 提供增强的调试信息，例如在浏览器中重建服务端错误堆栈。生产环境并不需要 `unsafe-eval`。React 和 Next.js 默认都不会在生产环境中使用 `eval`。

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

默认情况下，Proxy 会在所有请求上运行。可以使用 [`matcher`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher) 过滤，使 Proxy 仅在特定路径上运行。

我们建议忽略匹配到的预取请求（来自 `next/link`），以及不需要 CSP 响应头的静态资源。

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

要使用 nonce，页面必须**动态渲染**。这是因为 Next.js 根据请求中携带的 CSP 请求头，在**服务端渲染**期间应用 nonce。静态页面在构建时生成，当时没有请求头或响应头，因此无法注入 nonce。

在动态渲染的页面中，nonce 支持的工作流程如下：

1. **Proxy 生成 nonce**：你的 Proxy 为请求创建一个唯一 nonce，将它添加到 `Content-Security-Policy` 请求头中，并在自定义的 `x-nonce` 请求头中设置它。
2. **Next.js 提取 nonce**：渲染时，Next.js 解析 `Content-Security-Policy` 请求头，并使用 `'nonce-{value}'` 模式提取 nonce。
3. **自动应用 nonce**：Next.js 会将 nonce 附加到：
   - 框架脚本（React、Next.js 运行时）
   - 页面特定的 JavaScript bundle
   - Next.js 生成的内联样式和脚本
   - 使用 `nonce` prop 的任何 `<Script>` 组件

由于这一自动行为，无需手动为每个标签添加 nonce。

### 强制动态渲染 {#forcing-dynamic-rendering}

如果使用 nonce，可能需要显式地令页面选择动态渲染：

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

可以使用 [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 在 [Server Component](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) 中读取 nonce：

```tsx filename="app/page.tsx" switcher
import { headers } from 'next/headers'
import Script from 'next/script'

export default async function Page() {
  const nonce = (await headers()).get('x-nonce')

  return (
    <Script
      src="https://www.googletagmanager.com/gtag/js"
      strategy="afterInteractive"
      nonce={nonce}
    />
  )
}
```

```jsx filename="app/page.jsx" switcher
import { headers } from 'next/headers'
import Script from 'next/script'

export default async function Page() {
  const nonce = (await headers()).get('x-nonce')

  return (
    <Script
      src="https://www.googletagmanager.com/gtag/js"
      strategy="afterInteractive"
      nonce={nonce}
    />
  )
}
```

## 使用 CSP 时的静态渲染与动态渲染 {#static-vs-dynamic-rendering-with-csp}

使用 nonce 对 Next.js 应用的渲染方式有重要影响。

### 动态渲染要求 {#dynamic-rendering-requirement}

在 CSP 中使用 nonce 时，**所有页面都必须动态渲染**。这意味着：

- 页面能够成功构建，但如果没有正确配置动态渲染，可能遇到运行时错误。
- 每次请求都会生成包含新 nonce 的新页面。
- 静态优化与增量静态再生成（ISR）被禁用。
- 如果没有额外配置，CDN 无法缓存页面。
- **局部预渲染（PPR）不兼容**基于 nonce 的 CSP，因为静态外壳中的脚本无法访问 nonce。

### 对性能的影响 {#performance-implications}

从静态渲染转向动态渲染会影响性能：

- **初始页面加载较慢**：每次请求都必须生成页面。
- **更高的服务端负载**：每次请求都需要服务端渲染。
- **没有 CDN 缓存**：默认情况下，动态页面无法在边缘节点缓存。
- **更高的托管成本**：动态渲染需要更多服务端资源。

### 何时使用 nonce {#when-to-use-nonces}

在以下情况下考虑 nonce：

- 存在禁止 `'unsafe-inline'` 的严格安全要求。
- 应用处理敏感数据。
- 需要允许特定内联脚本，同时阻止其他脚本。
- 合规要求规定必须采用严格 CSP。

## 不使用 Nonce {#without-nonces}

对于不需要 nonce 的应用，可以在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) 文件中直接设置 CSP 响应头：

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

## 子资源完整性（实验性） {#subresource-integrity-experimental}

作为 nonce 的替代方案，Next.js 通过子资源完整性（Subresource Integrity，SRI）提供基于哈希的 CSP 实验性支持。该方法允许你在采用严格 CSP 的同时保持静态生成。

> **需要了解：** 此功能属于实验性功能，并可在 App Router 应用中使用。

### SRI 的工作原理 {#how-sri-works}

SRI 不使用 nonce，而是在构建时生成 JavaScript 文件的密码学哈希。这些哈希作为 `integrity` 属性添加到 script 标签，使浏览器可以验证文件在传输期间未被修改。

### 启用 SRI {#enabling-sri}

向 `next.config.js` 添加实验性 SRI 配置：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    sri: {
      algorithm: 'sha256', // or 'sha384' or 'sha512'
    },
  },
}

module.exports = nextConfig
```

### 使用 SRI 的 CSP 配置 {#csp-configuration-with-sri}

启用 SRI 之后，可以继续使用现有的 CSP 策略。SRI 通过为资源添加 `integrity` 属性独立工作：

> **需要了解：** 对于动态渲染场景，如果需要，仍可以使用 Proxy 生成 nonce，将 SRI 的完整性属性与基于 nonce 的 CSP 方式相结合。

```js filename="next.config.js"
const isDev = process.env.NODE_ENV === 'development'

const cspHeader = `
    default-src 'self';
    script-src 'self'${isDev ? " 'unsafe-eval'" : ''};
    style-src 'self';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`

module.exports = {
  experimental: {
    sri: {
      algorithm: 'sha256',
    },
  },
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

### 与 nonce 相比，SRI 的优势 {#benefits-of-sri-over-nonces}

- **静态生成**：可以静态生成并缓存页面。
- **CDN 兼容性**：静态页面可与 CDN 缓存配合使用。
- **更好的性能**：无需为每次请求进行服务端渲染。
- **构建时安全性**：哈希在构建时生成，从而确保完整性。

### SRI 的限制 {#limitations-of-sri}

- **实验性**：功能可能发生变化或被移除。
- **仅限 App Router**：Pages Router 不支持。
- **仅在构建时工作**：无法处理动态生成的脚本。

## 开发与生产环境的注意事项 {#development-vs-production-considerations}

CSP 的实现在开发和生产环境中有所不同。

### 开发环境 {#development-environment}

在开发环境中，需要启用 `'unsafe-eval'`，因为 React 使用 `eval` 提供增强的调试信息，例如在浏览器中重建服务端错误堆栈，向你展示错误在服务端的起源位置：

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

生产环境中的常见问题：

- **未应用 nonce**：确保 Proxy 在所有必要路由上运行。
- **静态资源被阻止**：验证 CSP 允许 Next.js 静态资源。
- **第三方脚本**：在 CSP 策略中添加必要的域名。

## 故障排查 {#troubleshooting}

### 第三方脚本 {#third-party-scripts}

使用第三方脚本与 CSP 时：

```tsx filename="app/layout.tsx" switcher
import { GoogleTagManager } from '@next/third-parties/google'
import { headers } from 'next/headers'

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const nonce = (await headers()).get('x-nonce')

  return (
    <html lang="en">
      <body>
        {children}
        <GoogleTagManager gtmId="GTM-XYZ" nonce={nonce} />
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.jsx" switcher
import { GoogleTagManager } from '@next/third-parties/google'
import { headers } from 'next/headers'

export default async function RootLayout({ children }) {
  const nonce = (await headers()).get('x-nonce')

  return (
    <html lang="en">
      <body>
        {children}
        <GoogleTagManager gtmId="GTM-XYZ" nonce={nonce} />
      </body>
    </html>
  )
}
```

更新 CSP，以允许第三方域名：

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

### 常见的 CSP 违规 {#common-csp-violations}

1. **内联样式**：使用支持 nonce 的 CSS-in-JS 库，或将样式移动到外部文件。
2. **动态导入**：确保 script-src 策略允许动态导入。
3. **WebAssembly**：如果使用 WebAssembly，添加 `'wasm-unsafe-eval'`。
4. **Service Workers**：为 Service Worker 脚本添加相应的策略。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.2.0` | 为 Turbopack 添加实验性 SRI 支持 |
| `v14.0.0` | 添加基于哈希的 CSP 的实验性 SRI 支持 |
| `v13.4.20` | 建议使用此版本以正确处理 nonce 和解析 CSP 请求头。 |

## API 参考 {#api-reference}


- [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)
- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)
