---
title: "如何升级到版本 15"
slug: "docs/app/guides/upgrading/version-15"
original: "https://nextjs.org/docs/app/guides/upgrading/version-15"
sourceHash: "410afed86ccb33babe542a658fbcc6d9a035b4c26559fd79f7505cf38ec91189"
---

## 从 14 升级到 15 {#upgrading-from-14-to-15}

要更新到 Next.js 15，可以使用 `upgrade` codemod：

```bash package="pnpm"
pnpm dlx @next/codemod@canary upgrade latest
```

```bash package="npm"
npx @next/codemod@canary upgrade latest
```

```bash package="yarn"
yarn dlx @next/codemod@canary upgrade latest
```

```bash package="bun"
bunx @next/codemod@canary upgrade latest
```

如果你更倾向于手动升级，请确保安装最新版本的 Next 与 React：

```bash package="pnpm"
pnpm add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="npm"
npm install next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest eslint-config-next@latest
```

:::info[提示]
如果遇到 peer dependencies（同伴依赖）警告，可能需要将 `react` 和 `react-dom` 更新到建议的版本，或者使用 `--force` 或 `--legacy-peer-deps` 标志来忽略该警告。等到 Next.js 15 和 React 19 都进入稳定版本后，就不再需要这样做了。
:::

## React 19 {#react-19}

- `react` 和 `react-dom` 的最低版本现为 19。
- `useFormState` 已被 `useActionState` 替代。React 19 中仍然可以使用 `useFormState` Hook，但它已被弃用，并将在未来版本中移除。推荐使用 `useActionState`，它包含额外的属性，例如可直接读取 `pending` 状态。[了解更多](https://react.dev/reference/react/useActionState)。
- `useFormStatus` 现已包含 `data`、`method`、`action` 等额外字段。如果没有使用 React 19，则只有 `pending` 字段可用。[了解更多](https://react.dev/reference/react-dom/hooks/useFormStatus)。
- 更多内容请参阅 [React 19 升级指南](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)。

:::info[提示]
如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级到最新版本。
:::

## 异步请求 API（破坏性变更） {#async-request-apis-breaking-change}

原先依赖请求信息的同步请求时 API 现在变为**异步**：

- [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)
- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)
- [`draftMode`](/zh-doc-nextjs/docs/app/api-reference/functions/draft-mode/)
- [`layout.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)、[`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)、[`route.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)、[`default.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/)、[`opengraph-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)、[`twitter-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)、[`icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/) 和 [`apple-icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/) 中的 `params`。
- [`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 中的 `searchParams`。

为了减轻迁移负担，我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150) 来自动完成这一过程，而且这些 API 暂时仍可通过同步方式访问。

### `cookies` {#cookies}

#### 推荐的异步用法 {#recommended-async-usage}

```tsx
import { cookies } from 'next/headers'

// Before
const cookieStore = cookies()
const token = cookieStore.get('token')

// After
const cookieStore = await cookies()
const token = cookieStore.get('token')
```

#### 临时的同步用法 {#temporary-synchronous-usage}

```tsx filename="app/page.tsx" switcher
import { cookies, type UnsafeUnwrappedCookies } from 'next/headers'

// Before
const cookieStore = cookies()
const token = cookieStore.get('token')

// After
const cookieStore = cookies() as unknown as UnsafeUnwrappedCookies
// will log a warning in dev
const token = cookieStore.get('token')
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'

// Before
const cookieStore = cookies()
const token = cookieStore.get('token')

// After
const cookieStore = cookies()
// will log a warning in dev
const token = cookieStore.get('token')
```

### `headers` {#headers}

#### 推荐的异步用法 {#recommended-async-usage-1}

```tsx
import { headers } from 'next/headers'

// Before
const headersList = headers()
const userAgent = headersList.get('user-agent')

// After
const headersList = await headers()
const userAgent = headersList.get('user-agent')
```

#### 临时的同步用法 {#temporary-synchronous-usage-1}

```tsx filename="app/page.tsx" switcher
import { headers, type UnsafeUnwrappedHeaders } from 'next/headers'

// Before
const headersList = headers()
const userAgent = headersList.get('user-agent')

// After
const headersList = headers() as unknown as UnsafeUnwrappedHeaders
// will log a warning in dev
const userAgent = headersList.get('user-agent')
```

```jsx filename="app/page.js" switcher
import { headers } from 'next/headers'

// Before
const headersList = headers()
const userAgent = headersList.get('user-agent')

// After
const headersList = headers()
// will log a warning in dev
const userAgent = headersList.get('user-agent')
```

### `draftMode` {#draftmode}

#### 推荐的异步用法 {#recommended-async-usage-2}

```tsx
import { draftMode } from 'next/headers'

// Before
const { isEnabled } = draftMode()

// After
const { isEnabled } = await draftMode()
```

#### 临时的同步用法 {#temporary-synchronous-usage-2}

```tsx filename="app/page.tsx" switcher
import { draftMode, type UnsafeUnwrappedDraftMode } from 'next/headers'

// Before
const { isEnabled } = draftMode()

// After
// will log a warning in dev
const { isEnabled } = draftMode() as unknown as UnsafeUnwrappedDraftMode
```

```jsx filename="app/page.js" switcher
import { draftMode } from 'next/headers'

// Before
const { isEnabled } = draftMode()

// After
// will log a warning in dev
const { isEnabled } = draftMode()
```

### `params` 与 `searchParams` {#params--searchparams}

#### 异步布局 {#asynchronous-layout}

```tsx filename="app/layout.tsx" switcher
// Before
type Params = { slug: string }

export function generateMetadata({ params }: { params: Params }) {
  const { slug } = params
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Params
}) {
  const { slug } = params
}

// After
type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Params
}) {
  const { slug } = await params
}
```

```jsx filename="app/layout.js" switcher
// Before
export function generateMetadata({ params }) {
  const { slug } = params
}

export default async function Layout({ children, params }) {
  const { slug } = params
}

// After
export async function generateMetadata({ params }) {
  const { slug } = await params
}

export default async function Layout({ children, params }) {
  const { slug } = await params
}
```

#### 同步布局 {#synchronous-layout}

```tsx filename="app/layout.tsx" switcher
// Before
type Params = { slug: string }

export default function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Params
}) {
  const { slug } = params
}

// After
import { use } from 'react'

type Params = Promise<{ slug: string }>

export default function Layout(props: {
  children: React.ReactNode
  params: Params
}) {
  const params = use(props.params)
  const slug = params.slug
}
```

```jsx filename="app/layout.js" switcher
// Before
export default function Layout({ children, params }) {
  const { slug } = params
}

// After
import { use } from 'react'
export default async function Layout(props) {
  const params = use(props.params)
  const slug = params.slug
}

```

#### 异步页面 {#asynchronous-page}

```tsx filename="app/page.tsx" switcher
// Before
type Params = { slug: string }
type SearchParams = { [key: string]: string | string[] | undefined }

export function generateMetadata({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const { slug } = params
  const { query } = searchParams
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const { slug } = params
  const { query } = searchParams
}

// After
type Params = Promise<{ slug: string }>
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export async function generateMetadata(props: {
  params: Params
  searchParams: SearchParams
}) {
  const params = await props.params
  const searchParams = await props.searchParams
  const slug = params.slug
  const query = searchParams.query
}

export default async function Page(props: {
  params: Params
  searchParams: SearchParams
}) {
  const params = await props.params
  const searchParams = await props.searchParams
  const slug = params.slug
  const query = searchParams.query
}
```

```jsx filename="app/page.js" switcher
// Before
export function generateMetadata({ params, searchParams }) {
  const { slug } = params
  const { query } = searchParams
}

export default function Page({ params, searchParams }) {
  const { slug } = params
  const { query } = searchParams
}

// After
export async function generateMetadata(props) {
  const params = await props.params
  const searchParams = await props.searchParams
  const slug = params.slug
  const query = searchParams.query
}

export default async function Page(props) {
  const params = await props.params
  const searchParams = await props.searchParams
  const slug = params.slug
  const query = searchParams.query
}
```

#### 同步页面 {#synchronous-page}

```tsx filename="app/page.tsx" switcher
'use client'

// Before
type Params = { slug: string }
type SearchParams = { [key: string]: string | string[] | undefined }

export default function Page({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const { slug } = params
  const { query } = searchParams
}

// After
import { use } from 'react'

type Params = Promise<{ slug: string }>
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default function Page(props: {
  params: Params
  searchParams: SearchParams
}) {
  const params = use(props.params)
  const searchParams = use(props.searchParams)
  const slug = params.slug
  const query = searchParams.query
}
```

```jsx filename="app/page.js" switcher
// Before
export default function Page({ params, searchParams }) {
  const { slug } = params
  const { query } = searchParams
}

// After
import { use } from "react"

export default function Page(props) {
  const params = use(props.params)
  const searchParams = use(props.searchParams)
  const slug = params.slug
  const query = searchParams.query
}

```

#### 路由处理程序 {#route-handlers}

```tsx filename="app/api/route.ts" switcher
// Before
type Params = { slug: string }

export async function GET(request: Request, segmentData: { params: Params }) {
  const params = segmentData.params
  const slug = params.slug
}

// After
type Params = Promise<{ slug: string }>

export async function GET(request: Request, segmentData: { params: Params }) {
  const params = await segmentData.params
  const slug = params.slug
}
```

```js filename="app/api/route.js" switcher
// Before
export async function GET(request, segmentData) {
  const params = segmentData.params
  const slug = params.slug
}

// After
export async function GET(request, segmentData) {
  const params = await segmentData.params
  const slug = params.slug
}
```

## `runtime` 配置（破坏性变更） {#runtime-configuration-breaking-change}

`runtime` [路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/) 原先除了 `edge`，还支持值 `experimental-edge`。这两种配置含义相同。为简化选项，现在使用 `experimental-edge` 时会报错。要修复此问题，请将 `runtime` 配置改为 `edge`。我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#app-dir-runtime-config-experimental-edge) 来自动完成此操作。

## `fetch` 请求 {#fetch-requests}

[`fetch` 请求](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 不再默认缓存。

如需为特定 `fetch` 请求启用缓存，可以传入 `cache: 'force-cache'` 选项。

```js filename="app/layout.js"
export default async function RootLayout() {
  const a = await fetch('https://...') // Not Cached
  const b = await fetch('https://...', { cache: 'force-cache' }) // Cached

  // ...
}
```

如需为某个布局或页面中的所有 `fetch` 请求启用缓存，可以使用 `export const fetchCache = 'default-cache'` [路由段配置选项](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)。如果单独的 `fetch` 请求指定了 `cache` 选项，则优先使用该选项。

```js filename="app/layout.js"
// Since this is the root layout, all fetch requests in the app
// that don't set their own cache option will be cached.
export const fetchCache = 'default-cache'

export default async function RootLayout() {
  const a = await fetch('https://...') // Cached
  const b = await fetch('https://...', { cache: 'no-store' }) // Not cached

  // ...
}
```

## 路由处理程序 {#route-handlers-1}

[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 中的 `GET` 函数不再默认缓存。若要为 `GET` 方法启用缓存，可以在路由处理程序文件中使用 [路由配置选项](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)，例如 `export const dynamic = 'force-static'`。

```js filename="app/api/route.js"
export const dynamic = 'force-static'

export async function GET() {}
```

## 客户端缓存 {#client-cache}

通过 `<Link>` 或 `useRouter` 在页面之间导航时，不再复用 [客户端缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache) 中的 [页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 路由段。不过，浏览器后退、前进导航以及共享布局仍会复用缓存。

如果希望页面路由段启用缓存，可以使用 [`staleTimes`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/) 配置选项：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
}

module.exports = nextConfig
```

[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/) 和 [加载状态](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 仍会在导航中缓存并复用。

## `next/font` {#nextfont}

`@next/font` 包已移除，改用内置的 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/)。我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#built-in-next-font)，可以安全地自动重命名导入路径。

```js filename="app/layout.js"
// Before
import { Inter } from '@next/font/google'

// After
import { Inter } from 'next/font/google'
```

## bundlePagesRouterDependencies {#bundlepagesrouterdependencies}

`experimental.bundlePagesExternals` 现已稳定，并重命名为 `bundlePagesRouterDependencies`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Before
  experimental: {
    bundlePagesExternals: true,
  },

  // After
  bundlePagesRouterDependencies: true,
}

module.exports = nextConfig
```

## serverExternalPackages {#serverexternalpackages}

`experimental.serverComponentsExternalPackages` 现已稳定，并重命名为 `serverExternalPackages`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Before
  experimental: {
    serverComponentsExternalPackages: ['package-name'],
  },

  // After
  serverExternalPackages: ['package-name'],
}

module.exports = nextConfig
```

## Speed Insights {#speed-insights}

Next.js 15 已移除 Speed Insights 的自动埋点功能。

要继续使用 Speed Insights，请遵循 [Vercel Speed Insights 快速入门](https://vercel.com/docs/speed-insights/quickstart) 指南。

## `NextRequest` 地理位置信息 {#nextrequest-geolocation}

`NextRequest` 的 `geo` 和 `ip` 属性已移除，因为这些值由托管服务商提供。我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150) 来自动完成这项迁移。

如果使用 Vercel，可以改用 [`@vercel/functions`](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package) 中的 `geolocation` 和 `ipAddress` 函数：

```ts filename="middleware.ts"
import { geolocation } from '@vercel/functions'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { city } = geolocation(request)

  // ...
}
```

```ts filename="middleware.ts"
import { ipAddress } from '@vercel/functions'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const ip = ipAddress(request)

  // ...
}
```

## 故障排查 {#troubleshooting}

### 升级到 React 19 后安装失败 {#installation-fails-after-upgrading-to-react-19}

- [ ] 如果其他包的同伴依赖不接受 React 19，并且目标 Next.js 版本及所用路由器支持旧版本，请将 `react`、`react-dom`、对应类型及 `react-is`（如果存在）恢复到之前的版本。
- [ ] 恢复或删除此次升级在 `package.json` 或 `pnpm-workspace.yaml` 中添加的 React 类型 overrides 或 resolutions 配置。
- [ ] 如果安装失败中断了升级命令，请用同一个确切目标版本并附加 `--skip-react-upgrade` 重试，保留已修复的依赖项。如果 Next.js 已经符合目标版本，则安装依赖并单独执行所有被跳过的 codemod。运行应用的检查。

### 升级到 ESLint 9 后安装失败 {#installation-fails-after-upgrading-to-eslint-9}

- [ ] 如果其他包的同伴依赖不接受 ESLint 9，请将 `eslint`、`eslint-config-next` 和 `@next/eslint-plugin-next`（如果存在）恢复到以前兼容的版本，同时恢复之前的 lint 配置。
- [ ] 如果安装失败中断了升级命令，请用同一个确切目标版本并附加 `--skip-eslint-upgrade` 重试，保留已修复的依赖。如果 Next.js 已经符合目标版本，则安装依赖并单独执行所有被跳过的 codemod。手动完成任何必要的 lint 迁移，然后运行应用的 lint 检查。

## 检查迁移清单 {#review-migration-checklist}

应用与你的项目相关的改动之后，在认定迁移完成之前，检查以下待办事项：

- [ ] React 依赖和类型满足应用所用路由器的 React 19 要求。
- [ ] 字体导入使用 `next/font`，不再使用 `@next/font`。
- [ ] 现有 `bundlePagesExternals` 和 `serverComponentsExternalPackages` 设置使用文档中记录的稳定名称，同时保留包配置。
- [ ] 使用 `NextRequest` 的 `geo` 和 `ip` 的代码改用与实际托管服务商相适应的数据来源。
- [ ] 依赖 Speed Insights 自动埋点且仍需要这项功能的应用，已采用显式集成方式。
- [ ] 应用所支持的检查以及受到影响的运行时行为均验证通过。如果仍有必须通过的检查失败，迁移就尚未完成。
- [ ] 已迁移异步请求 API 的访问方式，包括受影响的辅助函数与调用方。修复 codemod 留下的错误注释和 `UnsafeUnwrapped` 类型断言，而不是将其视为已完成的修复。
- [ ] 路由段的运行时设置不再使用 `experimental-edge`。
