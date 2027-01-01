---
title: "Codemods（代码转换工具）"
slug: "docs/pages/guides/upgrading/codemods"
original: "https://nextjs.org/docs/pages/guides/upgrading/codemods"
sourceHash: "0f97b62ba657c7e2c4a639505bf1974dfb02c1f1b0f0f45b4515aded90bf900e"
---

Codemod 是以编程方式对代码库执行的转换。它让你能够通过程序批量应用大量改动，而不必手动逐一修改每个文件。

当 API 更新或被弃用时，Next.js 提供 Codemod 转换，帮助你升级 Next.js 代码库。

## 用法 {#usage}

在终端中进入（`cd`）项目目录，然后运行：

```bash filename="Terminal"
npx @next/codemod <transform> <path>
```

将 `<transform>` 和 `<path>` 替换为适当的值。

- `transform`：转换名称。
- `path`：要转换的文件或目录。
- `--dry`：试运行，不会修改代码。
- `--print`：打印修改后的输出，便于对比。

## 升级 {#upgrade}

升级 Next.js 应用，自动运行 Codemods 并更新 Next.js、React 和 React DOM。

如果希望让编码 Agent 运行 Codemods、完成剩余迁移工作并验证应用，请改用 `npx next@canary upgrade --agent=latest`。详情请参阅[借助编码 Agent 升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)。

```bash filename="Terminal"
npx @next/codemod upgrade [revision]
```

### 选项 {#options}

- `revision`（可选）：指定升级类型（`patch`、`minor`、`major`）、npm 分发标签（如 `latest`、`canary`、`rc`）或精确版本（如 `15.0.0`）。稳定版本默认采用 `minor`。
- `--verbose`：显示升级过程中更详细的输出。
- `--skip-react-upgrade`：保留 React 依赖、类型及 overrides，并跳过 React Codemods。
- `--skip-eslint-upgrade`：保留 `eslint`、`eslint-config-next`、`@next/eslint-plugin-next`，并跳过 `next-lint-to-eslint-cli`。在验证前手动完成必要的 lint 迁移。
- `-y, --yes`：跳过所有交互式提示，接受其默认值（将 React 升级到 18 以上、启用 Turbopack、应用所有推荐的 Codemods、运行 React 19 Codemods）。当 stdin 不是 TTY 时（如 CI、AI 编码 Agent 或其他非交互式 shell）也会自动启用，因此通常无需显式传入。

例如：

```bash filename="Terminal"
# Upgrade to the latest patch (e.g. 16.0.7 -> 16.0.8)
npx @next/codemod upgrade patch

# Upgrade to the latest minor (e.g. 15.3.7 -> 15.4.8). This is the default.
npx @next/codemod upgrade minor

# Upgrade to the latest major (e.g. 15.5.7 -> 16.0.7)
npx @next/codemod upgrade major

# Upgrade to a specific version
npx @next/codemod upgrade 16

# Upgrade to the canary release
npx @next/codemod upgrade canary

# Run from an agent or CI: skip every prompt
npx @next/codemod upgrade canary --yes
```

:::info[提示]

- 如果目标版本等于或低于当前版本，命令将直接退出，不做任何修改。
- 跳过标志不会绕过目标版本的 peer dependencies 要求。如果之前安装失败，请修复依赖，并使用相应标志重试完全相同的目标版本。如果 Next.js 已经与目标版本一致，请按下方指南单独执行此前跳过的迁移。
- 在升级过程中，可能会提示你选择要应用的 Next.js Codemods；如果升级 React，还可能提示你运行 React 19 Codemods。
- 当由 AI 编码 Agent 或 CI 调用时（任何 stdin 不是 TTY 的场景），升级以非交互方式运行并接受全部默认选项。即便在终端中，也可以传入 `--yes` 强制采用该行为。

:::

## Codemods {#codemods}

### 16.3 {#163}

#### 让每条路由选择退出 Cache Components 校验 {#opt-every-route-out-of-cache-components-validation}

##### cache-components-instant-false {#cache-components-instant-false}

```bash filename="Terminal"
npx @next/codemod@canary cache-components-instant-false ./app
```

此 Codemod 为 app 目录中所有尚未导出 `instant` 的 `{page,layout,default}` 文件添加 `export const instant = false`，从而可以先启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，再逐条路由移除退出配置。它会跳过客户端组件（`"use client"`）以及已经声明 `instant` 的文件。生成的 `@next-codemod-ignore` 注释标记这是有意退出，且不会阻塞编译。

:::info[提示]
在采用 `src/` 的项目中，请传入 `./src/app`。路径错误时会报告 `0 ok`，而不是报错，因此请核对文件数量。
:::

```diff filename="app/page.tsx"
+ // @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
+ // Remove this opt-out after verifying the segment passes validation without it.
+ // See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
+ export const instant = false
+
  export default function Page() {
    return <h1>Hello</h1>
  }
```

完整采用流程请参阅[迁移至 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)指南。

#### 启用部分预取后移除 prefetch = 'partial' 路由段配置 {#remove-prefetch--partial-route-segment-config-after-enabling-partial-prefetching}

##### remove-partial-prefetch {#remove-partial-prefetch}

```bash filename="Terminal"
npx @next/codemod@canary remove-partial-prefetch ./app
```

此 Codemod 从 app 目录的 `{page,layout}` 文件中移除 `export const prefetch = 'partial'`，这样你便可全局启用 [`partialPrefetching`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)，再删除已多余的逐路由启用配置。它只移除 `'partial'` 值，保留 `prefetch = 'force-disabled'` 等其他值。

:::info[提示]
在采用 `src/` 的项目中，请传入 `./src/app`。路径错误时会报告 `0 ok`，而不是报错，因此请核对文件数量。
:::

```diff filename="app/products/[slug]/page.tsx"
- export const prefetch = 'partial'
```

完整采用流程请参阅[采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)指南。

### 16.0 {#160}

#### 从 App Router 页面和布局中移除 experimental_ppr 路由段配置 {#remove-experimental_ppr-route-segment-config-from-app-router-pages-and-layouts}

##### remove-experimental-ppr {#remove-experimental-ppr}

```bash filename="Terminal"
npx @next/codemod@latest remove-experimental-ppr .
```

此 Codemod 从 App Router 的页面和布局中移除 `experimental_ppr` 路由段配置。

```diff filename="app/page.tsx"
- export const experimental_ppr = true;
```

#### 移除已稳定 API 的 unstable_ 前缀 {#remove-unstable_-prefix-from-stabilized-api}

##### remove-unstable-prefix {#remove-unstable-prefix}

```bash filename="Terminal"
npx @next/codemod@latest remove-unstable-prefix .
```

此 Codemod 移除已稳定 API 的 `unstable_` 前缀。

例如：

```ts
import { unstable_cacheTag as cacheTag } from 'next/cache'

cacheTag()
```

转换为：

```ts
import { cacheTag } from 'next/cache'

cacheTag()
```

#### 从已弃用的 middleware 约定迁移到 proxy {#migrate-from-deprecated-middleware-convention-to-proxy}

##### middleware-to-proxy {#middleware-to-proxy}

```bash filename="Terminal"
npx @next/codemod@latest middleware-to-proxy .
```

此 Codemod 使项目从使用已弃用的 `middleware` 约定迁移到 `proxy` 约定。它会：

- 将 `middleware.<extension>` 重命名为 `proxy.<extension>`（如将 `middleware.ts` 重命名为 `proxy.ts`）。
- 将命名导出 `middleware` 重命名为 `proxy`。
- 将 Next.js 配置属性 `experimental.middlewarePrefetch` 重命名为 `experimental.proxyPrefetch`。
- 将 Next.js 配置属性 `experimental.middlewareClientMaxBodySize` 重命名为 `experimental.proxyClientMaxBodySize`。
- 将 Next.js 配置属性 `experimental.externalMiddlewareRewritesResolve` 重命名为 `experimental.externalProxyRewritesResolve`。
- 将 Next.js 配置属性 `skipMiddlewareUrlNormalize` 重命名为 `skipProxyUrlNormalize`。

例如：

```ts filename="middleware.ts"
import { NextResponse } from 'next/server'

export function middleware() {
  return NextResponse.next()
}
```

转换为：

```ts filename="proxy.ts"
import { NextResponse } from 'next/server'

export function proxy() {
  return NextResponse.next()
}
```

#### 从 next lint 迁移到 ESLint CLI {#migrate-from-next-lint-to-eslint-cli}

##### next-lint-to-eslint-cli {#next-lint-to-eslint-cli}

```bash filename="Terminal"
npx @next/codemod@canary next-lint-to-eslint-cli .
```

此 Codemod 将项目从使用 `next lint` 迁移到使用本地 ESLint 配置的 ESLint CLI。它会：

- 创建包含 Next.js 推荐配置的 `eslint.config.mjs` 文件。
- 更新 `package.json` 中的脚本，用 `eslint .` 替代 `next lint`。
- 向 `package.json` 添加必要的 ESLint 依赖。
- 如果存在 ESLint 配置，则保留现有配置。

例如：

```json filename="package.json"
{
  "scripts": {
    "lint": "next lint"
  }
}
```

变为：

```json filename="package.json"
{
  "scripts": {
    "lint": "eslint ."
  }
}
```

并创建：

```js filename="eslint.config.mjs"
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
    ],
  },
]

export default eslintConfig
```

### 15.0 {#150}

#### 将 App Router 路由段配置 runtime 的值从 experimental-edge 转换为 edge {#transform-app-router-route-segment-config-runtime-value-from-experimental-edge-to-edge}

##### app-dir-runtime-config-experimental-edge {#app-dir-runtime-config-experimental-edge}

:::info[注意]
此 Codemod 仅适用于 App Router。
:::

```bash filename="Terminal"
npx @next/codemod@latest app-dir-runtime-config-experimental-edge .
```

此 Codemod 将[路由段配置 `runtime`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/) 的值 `experimental-edge` 转换为 `edge`。

例如：

```ts
export const runtime = 'experimental-edge'
```

转换为：

```ts
export const runtime = 'edge'
```

#### 迁移到异步动态 API {#migrate-to-async-dynamic-apis}

原先可以同步访问、用于启用动态渲染的 API 现在变为异步。有关此破坏性变更的更多内容，请参阅[升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-15/)。

##### next-async-request-api {#next-async-request-api}

```bash filename="Terminal"
npx @next/codemod@latest next-async-request-api .
```

此 Codemod 会将现在为异步的动态 API（来自 `next/headers` 的 `cookies()`、`headers()` 和 `draftMode()`）转换为正确使用 await 的形式，或者在适用时用 `React.use()` 包装。

无法自动迁移时，Codemod 会添加 `@next-codemod-error` 注释，并可能添加临时的 `UnsafeUnwrapped*` 类型断言。在移除它们之前请先完成迁移。如果建议的改动不适用，请将指令替换为 `@next-codemod-ignore` 并解释原因。

示例请参阅[异步请求 API 迁移指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-15/#async-request-apis-breaking-change)。

例如：

```tsx
import { cookies, headers } from 'next/headers'
const token = cookies().get('token')

function useToken() {
  const token = cookies().get('token')
  return token
}

export default function Page() {
  const name = cookies().get('name')
}

function getHeader() {
  return headers().get('x-foo')
}
```

转换为：

```tsx
import { use } from 'react'
import {
  cookies,
  headers,
  type UnsafeUnwrappedCookies,
  type UnsafeUnwrappedHeaders,
} from 'next/headers'
const token =
  /* @next-codemod-error Await this API and update its callers; remove the temporary UnsafeUnwrappedCookies cast after repairing the migration. */
  (cookies() as unknown as UnsafeUnwrappedCookies).get('token')

function useToken() {
  const token = use(cookies()).get('token')
  return token
}

export default async function Page() {
  const name = (await cookies()).get('name')
}

function getHeader() {
  return (
    /* @next-codemod-error Await this API and update its callers; remove the temporary UnsafeUnwrappedHeaders cast after repairing the migration. */
    (headers() as unknown as UnsafeUnwrappedHeaders).get('x-foo')
  )
}
```

当检测到页面或路由入口（`page.js`、`layout.js`、`route.js` 或 `default.js`），或 `generateMetadata` / `generateViewport` API 中对 `params` 或 `searchParams` props 的属性访问时，Codemod 会尝试将调用处由同步函数转换为异步函数，并等待属性访问。如果无法转换为异步函数（如客户端组件），则使用 `React.use` 解包 Promise。

例如：

```tsx
// page.tsx
export default function Page({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const { value } = searchParams
  if (value === 'foo') {
    // ...
  }
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const { slug } = params
  return {
    title: `My Page - ${slug}`,
  }
}
```

转换为：

```tsx
// page.tsx
export default async function Page(props: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams
  const { value } = searchParams
  if (value === 'foo') {
    // ...
  }
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>
}) {
  const params = await props.params
  const { slug } = params
  return {
    title: `My Page - ${slug}`,
  }
}
```

:::info[提示]
当 Codemod 识别出可能需要人工干预、但无法确定具体修复方案的位置时，会向代码添加注释或类型断言，告知用户需要手动更新。注释以 **@next/codemod** 为前缀，类型断言以 `UnsafeUnwrapped` 为前缀。

在显式移除这些注释之前，构建会报错。[了解更多](https://nextjs.org/docs/messages/sync-dynamic-apis)。
:::

#### 使用 @vercel/functions 替换 NextRequest 的 geo 和 ip 属性 {#replace-geo-and-ip-properties-of-nextrequest-with-vercelfunctions}

##### next-request-geo-ip {#next-request-geo-ip}

```bash filename="Terminal"
npx @next/codemod@latest next-request-geo-ip .
```

此 Codemod 安装 `@vercel/functions`，并将 NextRequest 的 `geo` 和 `ip` 属性转换为 `@vercel/functions` 中相应的功能。

例如：

```ts
import type { NextRequest } from 'next/server'

export function GET(req: NextRequest) {
  const { geo, ip } = req
}
```

转换为：

```ts
import type { NextRequest } from 'next/server'
import { geolocation, ipAddress } from '@vercel/functions'

export function GET(req: NextRequest) {
  const geo = geolocation(req)
  const ip = ipAddress(req)
}
```

### 14.0 {#140}

#### 迁移 ImageResponse 导入 {#migrate-imageresponse-imports}

##### next-og-import {#next-og-import}

```bash filename="Terminal"
npx @next/codemod@latest next-og-import .
```

此 Codemod 将使用[动态生成 OG 图片](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/#generated-open-graph-images)功能的导入从 `next/server` 迁移到 `next/og`。

例如：

```js
import { ImageResponse } from 'next/server'
```

转换为：

```js
import { ImageResponse } from 'next/og'
```

#### 使用 viewport 导出 {#use-viewport-export}

##### metadata-to-viewport-export {#metadata-to-viewport-export}

```bash filename="Terminal"
npx @next/codemod@latest metadata-to-viewport-export .
```

此 Codemod 将某些视口相关元数据迁移到 `viewport` 导出。

例如：

```js
export const metadata = {
  title: 'My App',
  themeColor: 'dark',
  viewport: {
    width: 1,
  },
}
```

转换为：

```js
export const metadata = {
  title: 'My App',
}

export const viewport = {
  width: 1,
  themeColor: 'dark',
}
```

### 13.2 {#132}

#### 使用内置字体功能 {#use-built-in-font}

##### built-in-next-font {#built-in-next-font}

```bash filename="Terminal"
npx @next/codemod@latest built-in-next-font .
```

此 Codemod 卸载 `@next/font` 包，并将 `@next/font` 的导入转换为内置的 `next/font`。

例如：

```js
import { Inter } from '@next/font/google'
```

转换为：

```js
import { Inter } from 'next/font/google'
```

### 13.0 {#130}

#### 重命名 Next Image 导入 {#rename-next-image-imports}

##### next-image-to-legacy-image {#next-image-to-legacy-image}

```bash filename="Terminal"
npx @next/codemod@latest next-image-to-legacy-image .
```

将现有 Next.js 10、11 或 12 应用中的 `next/image` 导入安全地重命名为 Next.js 13 中的 `next/legacy/image`。同时将 `next/future/image` 重命名为 `next/image`。

例如：

```jsx filename="pages/index.js"
import Image1 from 'next/image'
import Image2 from 'next/future/image'

export default function Home() {
  return (
    <div>
      <Image1 src="/test.jpg" width="200" height="300" />
      <Image2 src="/test.png" width="500" height="400" />
    </div>
  )
}
```

转换为：

```jsx filename="pages/index.js"
// 'next/image' becomes 'next/legacy/image'
import Image1 from 'next/legacy/image'
// 'next/future/image' becomes 'next/image'
import Image2 from 'next/image'

export default function Home() {
  return (
    <div>
      <Image1 src="/test.jpg" width="200" height="300" />
      <Image2 src="/test.png" width="500" height="400" />
    </div>
  )
}
```

#### 迁移到新的 Image 组件 {#migrate-to-the-new-image-component}

##### next-image-experimental {#next-image-experimental}

```bash filename="Terminal"
npx @next/codemod@latest next-image-experimental .
```

通过添加内联样式并移除未使用的 props，将 `next/legacy/image` 迁移到新的 `next/image`，这种迁移存在风险。

- 移除 `layout` prop 并添加 `style`。
- 移除 `objectFit` prop 并添加 `style`。
- 移除 `objectPosition` prop 并添加 `style`。
- 移除 `lazyBoundary` prop。
- 移除 `lazyRoot` prop。

#### 移除 Link 组件中的 `<a>` 标签 {#remove-a-tags-from-link-components}

##### new-link {#new-link}

```bash filename="Terminal"
npx @next/codemod@latest new-link .
```

移除 [Link 组件](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 内部的 `<a>` 标签。

例如：

```jsx
<Link href="/about">
  <a>About</a>
</Link>
// transforms into
<Link href="/about">
  About
</Link>

<Link href="/about">
  <a onClick={() => console.log('clicked')}>About</a>
</Link>
// transforms into
<Link href="/about" onClick={() => console.log('clicked')}>
  About
</Link>
```

### 11 {#11}

#### 从 CRA 迁移 {#migrate-from-cra}

##### cra-to-next {#cra-to-next}

```bash filename="Terminal"
npx @next/codemod cra-to-next
```

将 Create React App 项目迁移至 Next.js；创建 Pages Router 以及必要的配置，使其行为保持一致。初始阶段仅使用客户端渲染，避免 SSR 期间使用 `window` 导致兼容性问题；随后可以无缝启用 SSR，逐步采用 Next.js 专属功能。

有关此转换的反馈，请在[此讨论中](https://github.com/vercel/next.js/discussions/25858)分享。

### 10 {#10}

#### 添加 React 导入 {#add-react-imports}

##### add-missing-react-import {#add-missing-react-import}

```bash filename="Terminal"
npx @next/codemod add-missing-react-import
```

转换尚未导入 `React` 的文件，为它们添加导入，以使新的 [React JSX 转换](https://reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html) 能够正常工作。

例如：

```jsx filename="my-component.js"
export default class Home extends React.Component {
  render() {
    return <div>Hello World</div>
  }
}
```

转换为：

```jsx filename="my-component.js"
import React from 'react'
export default class Home extends React.Component {
  render() {
    return <div>Hello World</div>
  }
}
```

### 9 {#9}

#### 将匿名组件转换为命名组件 {#transform-anonymous-components-into-named-components}

##### name-default-component {#name-default-component}

```bash filename="Terminal"
npx @next/codemod name-default-component
```

**适用于版本 9 及以上。**

将匿名组件转换为命名组件，确保其能配合 [Fast Refresh](https://nextjs.org/blog/next-9-4#fast-refresh) 工作。

例如：

```jsx filename="my-component.js"
export default function () {
  return <div>Hello World</div>
}
```

转换为：

```jsx filename="my-component.js"
export default function MyComponent() {
  return <div>Hello World</div>
}
```

组件将依据文件名获得驼峰命名的名称；此转换也适用于箭头函数。

### 8 {#8}

:::info[注意]
Next.js 16 已移除内置 AMP 支持和此 Codemod。
:::

#### 将 AMP HOC 转换为页面配置 {#transform-amp-hoc-into-page-config}

##### withamp-to-config {#withamp-to-config}

```bash filename="Terminal"
npx @next/codemod withamp-to-config
```

将 `withAmp` 高阶组件转换为 Next.js 9 的页面配置。

例如：

```js
// Before
import { withAmp } from 'next/amp'

function Home() {
  return <h1>My AMP Page</h1>
}

export default withAmp(Home)
```

```js
// After
export default function Home() {
  return <h1>My AMP Page</h1>
}

export const config = {
  amp: true,
}
```

### 6 {#6}

#### 使用 withRouter {#use-withrouter}

##### url-to-withrouter {#url-to-withrouter}

```bash filename="Terminal"
npx @next/codemod url-to-withrouter
```

将顶层页面中已弃用的、自动注入的 `url` 属性转换为使用 `withRouter` 及其注入的 `router` 属性。详情：[https://nextjs.org/docs/messages/url-deprecated](https://nextjs.org/docs/messages/url-deprecated)。

例如：

```js filename="From"
import React from 'react'
export default class extends React.Component {
  render() {
    const { pathname } = this.props.url
    return <div>Current pathname: {pathname}</div>
  }
}
```

```js filename="To"
import React from 'react'
import { withRouter } from 'next/router'
export default withRouter(
  class extends React.Component {
    render() {
      const { pathname } = this.props.router
      return <div>Current pathname: {pathname}</div>
    }
  }
)
```

这只是其中一种情况。所有已经转换（并测试）的情况都可以在 [`__testfixtures__` 目录](https://github.com/vercel/next.js/tree/canary/packages/next-codemod/transforms/__testfixtures__/url-to-withrouter) 中找到。
