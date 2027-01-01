---
title: "如何升级到版本 16"
slug: "docs/app/guides/upgrading/version-16"
original: "https://nextjs.org/docs/app/guides/upgrading/version-16"
sourceHash: "06e554b37e91e67bcd6e4a55223d64c833edaed830ad6361bc0113dde64e8ff7"
---

## 使用编码 Agent（推荐） {#use-a-coding-agent-recommended}

在应用目录下运行最新的升级 CLI：

```bash filename="Terminal"
npx next@canary upgrade --agent=latest
```

CLI 会为 Agent 准备 Next.js 16 迁移指南和 codemod 命令，然后要求其应用变更并验证应用。详情见[使用编码 Agent 升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)。

## 或手动升级 {#or-upgrade-manually}

手动升级依次进行以下几个步骤：

1. 如果正在使用编码 Agent，或希望今后 Agent 的工作以版本匹配的文档为依据，请[设置 AI Agent 文档](#set-up-ai-agent-docs)。
2. [运行升级 codemod](#using-the-codemod)。
3. 如果不想运行 codemod，请[手动安装依赖包](#install-packages-manually)。
4. 继续检查下方的破坏性变更，运行相关检查并修复剩余问题。

## 设置 AI Agent 文档 {#set-up-ai-agent-docs}

升级前，让 `AGENTS.md` 指向版本匹配的 Next.js 文档，以便编码 Agent 协助处理剩余步骤：

```bash filename="Terminal"
npx @next/codemod@canary agents-md
```

升级后，检查 `AGENTS.md` 是否指向已安装版本中随包提供的 `node_modules/next/dist/docs/` 文档。运行 `next dev` 会使这段内容保持最新。如果设置过程将文档下载到了 `.next-docs/`，请在没有任何引用之后移除该目录。有关受管理的文档块和设置细节，请参阅[版本匹配的文档](/zh-doc-nextjs/docs/app/guides/ai-agents/#version-matched-documentation)。

## 使用 codemod {#using-the-codemod}

要更新到 Next.js 16，可以使用 `upgrade` [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#160)：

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

该 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#160) 能够：

- 更新 `next.config.js`，使用新的 `turbopack` 配置。
- 从 `next lint` 迁移到 ESLint CLI。
- 从已弃用的 `middleware` 约定迁移到 `proxy`。
- 移除已稳定 API 的 `unstable_` 前缀。
- 移除页面和布局中的 `experimental_ppr` 路由段配置。

`upgrade` codemod 并不会运行所有迁移 codemod。如果应用仍在使用 Next.js 15 兼容期间的同步 `params`、`searchParams`、`cookies()`、`headers()` 或 `draftMode()` 访问方式，还应运行异步请求 API 的 codemod：

```bash filename="Terminal"
npx @next/codemod@canary next-async-request-api .
```

## 手动安装依赖包 {#install-packages-manually}

如果更倾向于手动升级，请安装最新版本的 Next.js 和 React：

```bash package="pnpm"
pnpm add next@latest react@latest react-dom@latest
```

```bash package="npm"
npm install next@latest react@latest react-dom@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest
```

如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级到最新版本。

## Node.js 运行时和浏览器支持 {#nodejs-runtime-and-browser-support}

| 要求 | 变化 / 详情 |
| --- | --- |
| Node.js 20.9+ | 最低版本现为 `20.9.0`（LTS）；不再支持 Node.js 18 |
| TypeScript 5+ | 最低版本现为 `5.1.0` |
| 浏览器 | Chrome 111+、Edge 111+、Firefox 111+、Safari 16.4+ |

## 默认使用 Turbopack {#turbopack-by-default}

从 **Next.js 16** 开始，Turbopack 已稳定，`next dev` 和 `next build` 默认使用它。

此前需要通过 `--turbopack` 或 `--turbo` 启用 Turbopack。

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build --turbopack",
    "start": "next start"
  }
}
```

现在不再需要这些标志。可以更新 `package.json` 中的脚本：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

如果项目有[自定义 `webpack`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/webpack/) 配置，而你运行 `next build`（现在默认使用 Turbopack），构建会**失败**，以防止配置错误。

你可以采用以下几种方式解决：

- **仍然使用 Turbopack**：运行 `next build --turbopack`，使用 Turbopack 构建并忽略 `webpack` 配置。
- **完全切换到 Turbopack**：将 `webpack` 配置迁移为与 Turbopack 兼容的选项。
- **继续使用 Webpack**：通过 `--webpack` 标志退出 Turbopack，使用 Webpack 构建。

:::info[提示]
如果构建因发现 `webpack` 配置而失败，但你没有自行定义该配置，很可能是某个插件添加了 `webpack` 选项。
:::

### 退出 Turbopack {#opting-out-of-turbopack}

如果需要继续使用 Webpack，可以使用 `--webpack` 标志退出 Turbopack。例如，开发时使用 Turbopack，生产构建时使用 Webpack：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build --webpack",
    "start": "next start"
  }
}
```

我们建议开发和生产均采用 Turbopack。如果无法切换，请在此 [讨论帖](https://github.com/vercel/next.js/discussions/77721) 中留言。

### Turbopack 配置位置 {#turbopack-configuration-location}

`experimental.turbopack` 配置已脱离实验阶段。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

// Next.js 15 - experimental.turbopack
const nextConfig: NextConfig = {
  experimental: {
    turbopack: {
      // options
    },
  },
}

export default nextConfig
```

可以将它作为顶层 `turbopack` 选项使用：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

// Next.js 16 - turbopack at the top level of nextConfig
const nextConfig: NextConfig = {
  turbopack: {
    // options
  },
}

export default nextConfig
```

请务必查看 `Turbopack` 配置[选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。**Next.js 16** 引入了多项改进和新选项，例如：

- [高级 Webpack loader 条件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#advanced-webpack-loader-conditions)
- [debugIds](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#debug-ids)

### 解析别名的回退方案 {#resolve-alias-fallback}

在某些项目中，客户端代码可能导入包含 Node.js 原生模块的文件，从而导致 `Module not found: Can't resolve 'fs'` 一类错误。

发生这种情况时，应当重构代码，使客户端 bundle 不再引用这些 Node.js 原生模块。

不过某些情况下可能无法做到这一点。在 Webpack 中，通常使用 `resolve.fallback` 选项来**消除**该错误。Turbopack 提供了类似的选项 `turbopack.resolveAlias`。在这个示例中，告诉 Turbopack 在浏览器环境请求 `fs` 时加载一个空模块。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      fs: {
        browser: './empty.ts', // We recommend to fix code imports before using this method
      },
    },
  },
}

export default nextConfig
```

更推荐重构模块，让客户端代码完全不导入使用 Node.js 原生模块的模块。

### 从 node_modules 导入 Sass {#sass-node_modules-imports}

Turbopack 完整支持从 `node_modules` 导入 Sass 文件。请注意，Webpack 允许使用旧的波浪号（`~`）前缀，但 Turbopack 不支持该语法。

在 Webpack 中：

```scss filename="styles/globals.scss"
@import '~bootstrap/dist/css/bootstrap.min.css';
```

在 Turbopack 中：

```scss filename="styles/globals.scss"
@import 'bootstrap/dist/css/bootstrap.min.css';
```

如果无法更改导入语句，可以使用 `turbopack.resolveAlias`。例如：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      '~*': '*',
    },
  },
}

export default nextConfig
```

### Turbopack 文件系统缓存 {#turbopack-file-system-caching}

Turbopack 会在不同运行之间将编译器产物保存到磁盘，显著缩短重启后的编译时间。`next dev` 和 `next build` 的文件系统缓存都通过 `experimental.turbopackFileSystemCacheForDev` 和 `experimental.turbopackFileSystemCacheForBuild` 默认启用。如何配置或禁用其中任意一项，请参阅 [Turbopack 文件系统缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)。

## 异步请求 API（破坏性变更） {#async-request-apis-breaking-change}

版本 15 引入了[异步请求 API](/zh-doc-nextjs/docs/app/guides/upgrading/version-15/#async-request-apis-breaking-change) 这一破坏性变更，同时提供**临时的**同步兼容。

从 **Next.js 16** 开始，同步访问已完全移除。这些 API 只能异步访问。

- [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)
- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)
- [`draftMode`](/zh-doc-nextjs/docs/app/api-reference/functions/draft-mode/)
- [`layout.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)、[`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)、[`route.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)、[`default.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/)、[`opengraph-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#opengraph-image)、[`twitter-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#twitter-image)、[`icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#icon) 和 [`apple-icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#apple-icon) 中的 `params`。
- [`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 中的 `searchParams`。

使用 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#migrate-to-async-dynamic-apis) 迁移到异步请求时 API。

### 迁移异步请求时 API 的类型 {#migrating-types-for-async-request-time-apis}

为了帮助迁移到异步的 `params` 和 `searchParams`，可以运行 [`npx next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options)，自动生成以下全局可用的辅助类型：

- [`PageProps`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper)
- [`LayoutProps`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper)
- [`RouteContext`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#route-context-helper)

:::info[提示]
`typegen` 在 Next.js 15.5 中引入。
:::

这简化了向新异步 API 模式的类型安全迁移，可以在保持完整类型安全的前提下更新组件，例如：

```tsx filename="/app/blog/[slug]/page.tsx"
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const query = await props.searchParams
  return <h1>Blog Post: {slug}</h1>
}
```

这种方式可以让你在页面中直接以完整类型安全的方式访问 `props.params`（包括 `slug`）和 `searchParams`。

## icon 和 Open Graph 图像的异步参数（破坏性变更） {#async-parameters-for-icon-and-open-graph-image-breaking-change}

> 传递给 `opengraph-image`、`twitter-image`、`icon` 和 `apple-icon` 的图像生成函数的 props 现在是 Promise。

在以前的版本中，`Image`（图像生成函数）和 `generateImageMetadata` 都会接收一个 `params` 对象。`generateImageMetadata` 返回的 `id` 以字符串形式传递给图像生成函数。

```js filename="app/shop/[slug]/opengraph-image.js"
// Next.js 15 - synchronous params access
export function generateImageMetadata({ params }) {
  const { slug } = params
  return [{ id: '1' }, { id: '2' }]
}

// Next.js 15 - synchronous params and id access
export default function Image({ params, id }) {
  const slug = params.slug
  const imageId = id // string
  // ...
}
```

从 **Next.js 16** 开始，为与[异步请求 API](#async-request-apis-breaking-change) 变更保持一致，图像生成函数现在以 Promise 形式接收 `params` 和 `id`。`generateImageMetadata` 函数仍接收同步的 `params`。

```js filename="app/shop/[slug]/opengraph-image.js"
export async function generateImageMetadata({ params }) {
  const { slug } = params
  return [{ id: '1' }, { id: '2' }]
}

// Next.js 16 - asynchronous params and id access
export default async function Image({ params, id }) {
  const { slug } = await params // params now async
  const imageId = await id // id is now Promise<string> when using generateImageMetadata
  // ...
}
```

## `sitemap` 的异步 `id` 参数（破坏性变更） {#async-id-parameter-for-sitemap-breaking-change}

此前，[`generateSitemaps`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-sitemaps/) 返回的 `id` 值会被直接传递给 `sitemap` 生成函数。

```js filename="app/product/sitemap.js"
export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

// Next.js 15 - synchronous id access
export default async function sitemap({ id }) {
  const start = id * 50000 // id is a number
  // ...
}
```

从 **Next.js 16** 开始，`sitemap` 生成函数以 Promise 的形式接收 `id`。

```js filename="app/product/sitemap.js"
export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

// Next.js 16 - asynchronous id access
export default async function sitemap({ id }) {
  const resolvedId = await id // id is now Promise<string>
  const start = Number(resolvedId) * 50000
  // ...
}
```

## React 19.2 {#react-192}

**Next.js 16** 中的 App Router 使用最新的 React [Canary 版本](https://react.dev/blog/2023/05/03/react-canaries)，其中包含新发布的 React 19.2 特性，以及正在逐步稳定的其他特性。亮点包括：

- **[View Transitions](https://react.dev/reference/react/ViewTransition)**：为 Transition 或导航中更新的元素添加动画。
- **[`useEffectEvent`](https://react.dev/reference/react/useEffectEvent)**：将 Effect 中非响应式逻辑提取到可复用的 Effect Event 函数中。
- **[Activity](https://react.dev/reference/react/Activity)**：以 `display: none` 隐藏 UI、同时保留状态和清理 Effect，从而渲染“后台活动”。

更多内容见 [React 19.2 发布公告](https://react.dev/blog/2025/10/01/react-19-2)。

## React Compiler 支持 {#react-compiler-support}

随着 React Compiler 1.0 发布，**Next.js 16** 内置的 React Compiler 支持现已稳定。React Compiler 会自动对组件进行记忆化（memoization），无需手动修改代码即可减少不必要的重新渲染。

`reactCompiler` 配置选项已经从 `experimental` 提升为稳定选项。它尚未默认启用，因为我们仍在收集不同类型应用的构建性能数据。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
}

module.exports = nextConfig
```

安装最新版本的 React Compiler 插件：

```bash package="pnpm"
pnpm add -D babel-plugin-react-compiler
```

```bash package="npm"
npm install -D babel-plugin-react-compiler
```

```bash package="yarn"
yarn add -D babel-plugin-react-compiler
```

```bash package="bun"
bun add -D babel-plugin-react-compiler
```

:::info[提示]
启用此选项后，预计开发和构建期间的编译耗时会增加，因为 React Compiler 依赖 Babel。
:::

## 缓存 API {#caching-apis}

### revalidateTag {#revalidatetag}

[`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 现在需要第二个参数，用来指定 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#reference) 配置方案。单参数形式已被弃用，会产生 TypeScript 错误。

```ts
// Before
revalidateTag('posts')

// After
revalidateTag('posts', 'max')
```

如果需要立即过期，而非 stale-while-revalidate（使用旧数据，同时进行重新验证），请在 Server Action 中改用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)。这样也能保留[客户端刷新](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#client-cache-behavior)行为。

```ts filename="app/actions.ts" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function updateArticle(articleId: string) {
  // Mark article data as stale - article readers see stale data while it revalidates
  revalidateTag(`article-${articleId}`, 'max')
}
```

```js filename="app/actions.js" switcher
'use server'

import { revalidateTag } from 'next/cache'

export async function updateArticle(articleId) {
  // Mark article data as stale - article readers see stale data while it revalidates
  revalidateTag(`article-${articleId}`, 'max')
}
```

对更新稍有延迟也可以接受的内容，例如博客文章、商品目录或文档，请使用 `revalidateTag`。用户会收到旧内容，同时新数据在后台加载。

### updateTag {#updatetag}

[`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 是一个仅适用于 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/#what-are-server-functions) 的新 API，提供**读己之写（read-your-writes）**语义：用户进行修改之后，UI 会立即显示修改结果，而非旧数据。

它通过在同一个请求中使数据过期并立即刷新数据来实现这一点。

```ts filename="app/actions.ts" switcher
'use server'

import { updateTag } from 'next/cache'

export async function updateUserProfile(userId: string, profile: Profile) {
  await db.users.update(userId, profile)

  // Expire cache and refresh immediately - user sees their changes right away
  updateTag(`user-${userId}`)
}
```

```js filename="app/actions.js" switcher
'use server'

import { updateTag } from 'next/cache'

export async function updateUserProfile(userId, profile) {
  await db.users.update(userId, profile)

  // Expire cache and refresh immediately - user sees their changes right away
  updateTag(`user-${userId}`)
}
```

这能确保交互功能立即反映变化。非常适合表单、用户设置以及用户希望立即看到更新结果的任何工作流。

有关何时使用 `updateTag` 或 `revalidateTag` 的更多信息，请参阅[这里](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#when-to-use-updatetag)。

### refresh {#refresh}

[`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/) 允许在 Server Action 内刷新客户端路由器。

```ts filename="app/actions.ts" switcher
'use server'

import { refresh } from 'next/cache'

export async function markNotificationAsRead(notificationId: string) {
  // Update the notification in the database
  await db.notifications.markAsRead(notificationId)

  // Refresh the notification count displayed in the header
  refresh()
}
```

```js filename="app/actions.js" switcher
'use server'

import { refresh } from 'next/cache'

export async function markNotificationAsRead(notificationId) {
  // Update the notification in the database
  await db.notifications.markAsRead(notificationId)

  // Refresh the notification count displayed in the header
  refresh()
}
```

当执行操作后需要刷新客户端路由器时使用它。

### cacheLife 与 cacheTag {#cachelife-and-cachetag}

[`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 和 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 现已稳定。不再需要 `unstable_` 前缀。

如果之前存在如下带别名的导入：

```ts
import {
  unstable_cacheLife as cacheLife,
  unstable_cacheTag as cacheTag,
} from 'next/cache'
```

可以将导入更新为：

```ts
import { cacheLife, cacheTag } from 'next/cache'
```

## 增强路由与导航 {#enhanced-routing-and-navigation}

**Next.js 16** 全面改造了路由和导航系统，使页面切换更轻量、更快速。这优化了 Next.js 预取和缓存导航数据的方式：

- **布局去重**：预取多个共享同一布局的 URL 时，布局仅下载一次。
- **增量预取**：Next.js 仅预取尚未缓存的部分，而非整个页面。

这些改动**不需要修改代码**，旨在提升所有应用的性能。

不过，你可能会看到更多独立的预取请求，但总传输体积显著减小。我们认为，对于几乎所有应用而言，这是合理的权衡。

如果请求数量增加导致问题，请创建 [issue](https://github.com/vercel/next.js/issues) 或[讨论](https://github.com/vercel/next.js/discussions)告诉我们。

## 局部预渲染（PPR） {#partial-prerendering-ppr}

**Next.js 16** 移除了实验性的**局部预渲染（PPR）**标志和配置选项，包括路由段级别的 `experimental_ppr`。

从 **Next.js 16** 开始，可以使用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 配置启用 PPR。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

**Next.js 16** 中 PPR 的工作方式与 **Next.js 15** 的 Canary 版本不同。如果你目前正在使用 PPR，请留在正在使用的 Next.js 15 Canary 版本。迁移方式请参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // If you are using PPR today
  // stay in the current Next.js 15 canary
  experimental: {
    ppr: true,
  },
}

module.exports = nextConfig
```

## 从 `middleware` 到 `proxy` {#middleware-to-proxy}

`middleware` 文件名已被弃用，并重命名为 `proxy`，以更明确地体现网络边界和路由职责。

`proxy` **不支持** `edge` 运行时。`proxy` 的运行时是 `nodejs`，且不可配置。如果希望继续使用 `edge` 运行时，请保留 `middleware`。我们将在后续次版本中提供进一步的 `edge` 运行时说明。

```bash filename="Terminal"
# Rename your middleware file
mv middleware.ts proxy.ts
# or
mv middleware.js proxy.js
```

具名导出 `middleware` 也已被弃用。请将函数重命名为 `proxy`。

```ts filename="proxy.ts" switcher
export function proxy(request: Request) {}
```

```js filename="proxy.js" switcher
export function proxy(request) {}
```

即使使用默认导出，我们也建议将函数名改为 `proxy`。

包含 `middleware` 名称的配置标志也已重命名。例如，`skipMiddlewareUrlNormalize` 现在为 `skipProxyUrlNormalize`。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  skipProxyUrlNormalize: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  skipProxyUrlNormalize: true,
}

module.exports = nextConfig
```

版本 16 的 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#160) 也能更新这些标志。

## `next/image` 变更 {#nextimage-changes}

### 带查询字符串的本地图像（破坏性变更） {#local-images-with-query-strings-breaking-change}

带查询字符串的本地图像来源现在要求配置 `images.localPatterns.search`，以防止枚举攻击。

```tsx filename="app/page.tsx"
import Image from 'next/image'

export default function Page() {
  return <Image src="/assets/photo?v=1" alt="Photo" width="100" height="100" />
}
```

如果需要在本地图像中使用查询字符串，请在配置中加入对应模式：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/assets/**',
        search: '?v=1',
      },
    ],
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/assets/**',
        search: '?v=1',
      },
    ],
  },
}

module.exports = nextConfig
```

### `minimumCacheTTL` 默认值（破坏性变更） {#minimumcachettl-default-breaking-change}

`images.minimumCacheTTL` 的默认值已从 `60 秒` 改为 `4 小时`（14400 秒）。这降低了缺少 cache-control 响应头的图像的重新验证成本。

部分 Next.js 用户的图像频繁发生重新验证，通常是因为上游源图像缺少 `cache-control` 响应头。这导致每隔 `60` 秒就重新验证一次，增加了 CPU 使用量和成本。

因为大多数图像不会经常变化，过短的间隔并不理想。将默认值设为 4 小时，默认提供更持久的缓存，同时在需要时依旧允许图像每日更新数次。

如果需要以前的行为，请将 `minimumCacheTTL` 改成更低的值，例如恢复为 `60` 秒：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    minimumCacheTTL: 60,
  },
}

module.exports = nextConfig
```

### `imageSizes` 默认值（破坏性变更） {#imagesizes-default-breaking-change}

默认的 `images.imageSizes` 数组中已移除 `16`。

我们分析了请求数据，发现很少有项目实际提供 16 像素宽的图像。移除该设置能够缩小 `next/image` 发送到浏览器的 `srcset` 属性大小。

如果需要支持 16px 图像：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
}

module.exports = nextConfig
```

我们认为，与其说是开发者不使用 16 像素宽的图像，不如说它已不太常见，因为 `devicePixelRatio: 2` 实际上会获取 32px 图像，以防止在高分辨率屏幕上模糊。

### `qualities` 默认值（破坏性变更） {#qualities-default-breaking-change}

`images.qualities` 的默认值已从允许所有质量值改为仅允许 `[75]`。

如果需要支持多种质量等级：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    qualities: [50, 75, 100],
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [50, 75, 100],
  },
}

module.exports = nextConfig
```

如果指定的 `quality` prop 不在 `images.qualities` 数组中，则会被调整为数组中最接近的值。例如，按照上方配置，`quality` 为 80 时会被调整为 75。

请检查自定义图像质量值。将必需的值加入 `images.qualities`，并测试直接访问 `/_next/image` 的请求，因为不支持的 `q` 值会返回 `400`。

### 本地 IP 限制（破坏性变更） {#local-ip-restriction-breaking-change}

新的安全限制默认阻止本地 IP 图像优化。仅在私有网络中将 `images.dangerouslyAllowLocalIP` 设为 `true`。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: true, // Only for private networks
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    dangerouslyAllowLocalIP: true, // Only for private networks
  },
}

module.exports = nextConfig
```

当 Next.js 托管在采用分离视图 DNS（split-horizon DNS）的 VPC 中，并且收到 400 Bad Request 状态时，可能需要这一配置。只有理解 SSRF 风险后才启用。

### 最大重定向次数（破坏性变更） {#maximum-redirects-breaking-change}

`images.maximumRedirects` 的默认值已从无限重定向改为最多 3 次。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    maximumRedirects: 0, // Disable redirects
    // or
    maximumRedirects: 5, // Increase for edge cases
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    maximumRedirects: 0, // Disable redirects
    // or
    maximumRedirects: 5, // Increase for edge cases
  },
}

module.exports = nextConfig
```

### `next/legacy/image` 组件（已弃用） {#nextlegacyimage-component-deprecated}

`next/legacy/image` 组件已弃用，请改用 `next/image`：

```tsx
// Before
import Image from 'next/legacy/image'

// After
import Image from 'next/image'
```

### `images.domains` 配置（已弃用） {#imagesdomains-configuration-deprecated}

`images.domains` 配置已被弃用。

```js filename="next.config.js"
// image.domains is deprecated
module.exports = {
  images: {
    domains: ['example.com'],
  },
}
```

为获得更好的安全性，请改用 `images.remotePatterns`：

```js filename="next.config.js"
// Use image.remotePatterns instead
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'example.com',
      },
    ],
  },
}
```

## 并行执行 `dev` 与 `build` {#concurrent-dev-and-build}

`next dev` 和 `next build` 现在使用不同的输出目录，因此可以并行执行。`next dev` 命令将产物输出至 `.next/dev`。

此外，锁文件机制会阻止同一项目中同时运行多个 `next dev` 或 `next build` 实例。

[Turbopack 跟踪命令](/zh-doc-nextjs/docs/app/guides/local-development/#turbopack-tracing) 应为：

```bash package="pnpm"
pnpm next internal trace .next-profiles/trace-turbopack.bin
```

```bash package="npm"
npx next internal trace .next-profiles/trace-turbopack.bin
```

```bash package="yarn"
yarn next internal trace .next-profiles/trace-turbopack.bin
```

```bash package="bun"
bunx next internal trace .next-profiles/trace-turbopack.bin
```

## 并行路由的 `default.js` 要求 {#parallel-routes-defaultjs-requirement}

所有[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)插槽现在都要求显式提供 `default.js` 文件。缺少这些文件会导致构建失败。

要保持此前的行为，请创建一个调用 `notFound()` 或返回 `null` 的 [`default.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/) 文件。

```tsx filename="app/@modal/default.tsx"
import { notFound } from 'next/navigation'

export default function Default() {
  notFound()
}
```

或返回 `null`：

```tsx filename="app/@modal/default.tsx"
export default function Default() {
  return null
}
```

## ESLint Flat Config {#eslint-flat-config}

`@next/eslint-plugin-next` 现在默认使用 ESLint Flat Config 格式，与将不再支持旧配置的 ESLint v10 保持一致。

请务必查看 [`@next/eslint-plugin-next`](/zh-doc-nextjs/docs/app/api-reference/config/eslint/#setup-eslint) 插件的 API 参考。

如果正在使用旧的 `.eslintrc` 格式，请考虑迁移至 flat config 格式。详情见 [ESLint 迁移指南](https://eslint.org/docs/latest/use/configure/migration-guide)。

### React Hook lint 规则 {#react-hooks-lint-rules}

`eslint-config-next@16` 将 `eslint-plugin-react-hooks` 从 v5 升级到 v7，并包含其推荐规则。v7 推荐规则集将更多规则设置为错误级别，例如 [`react-hooks/set-state-in-effect`](https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect)。在 Next.js 15 中通过 lint 的代码，即使没有修改，也可能在升级之后报错，例如在挂载 Effect 中调用 `setState` 恢复持久化状态的 Client Component。

优先更新代码，而非屏蔽规则。

对于 `localStorage` 等仅在浏览器中可用的状态，可使用 [`use(browser())`](/zh-doc-nextjs/docs/app/guides/single-page-applications/#rendering-components-only-in-the-browser) 使组件仅在浏览器中渲染，或参阅[防止 hydration 前的闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)。

如果暂时无法迁移，可以在 ESLint 配置中降低规则的严重程度，或使用 `// eslint-disable-next-line react-hooks/set-state-in-effect` 对单行禁用规则。将这两种方式都视为临时措施，并计划迁移到上述方式之一。

```js filename="eslint.config.mjs"
import { defineConfig } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // Temporary: migrate effects that set state, then remove this override
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])

export default eslintConfig
```

## 滚动行为覆盖 {#scroll-behavior-override}

在**以前版本的 Next.js** 中，如果通过 CSS 为 `<html>` 元素全局设置了 `scroll-behavior: smooth`，Next.js 会在 SPA 路由切换期间如下覆盖该设置：

1. 暂时将 `scroll-behavior` 设为 `auto`。
2. 执行导航（立即滚动到顶部）。
3. 恢复原来的 `scroll-behavior` 值。

这样即使页内导航启用了平滑滚动，页面导航也始终感觉迅速、即时。不过，这项操作可能成本较高，尤其是在每次导航开始时。

在 **Next.js 16** 中，这一行为已发生变化。默认情况下，Next.js 在导航期间**不再覆盖**你的 `scroll-behavior` 设置。

**如果希望 Next.js 执行这一覆盖操作**（此前的默认行为），请在 `<html>` 元素上添加 `data-scroll-behavior="smooth"` 属性：

```tsx filename="app/layout.tsx"
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
```

## 性能改进 {#performance-improvements}

`next dev` 和 `next start` 命令获得了显著的性能优化，终端输出也得到改进，格式更清晰、错误消息更友好、性能指标更完善。

**Next.js 16** 从 `next build` 输出中移除了 `size` 和 `First Load JS` 指标。我们发现这些指标在使用 React Server Components 的服务端驱动架构中不准确。Turbopack 与 Webpack 的实现均存在问题，对 Client Component 负载的统计方式也不一致。

衡量实际路由性能最有效的方法是使用 [Chrome Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) 或 Vercel Analytics 等工具，它们关注 Core Web Vitals 与下载资源体积。

### `next dev` 配置加载 {#next-dev-config-load}

在之前的版本中，开发期间 Next 配置文件会被加载两次：

- 运行 `next dev` 命令时。
- `next dev` 命令启动 Next.js 服务器时。

这样效率较低，因为 `next dev` 命令本身不需要配置文件来启动 Next.js 服务器。

这一改动的结果是，在运行 `next dev` 时，在 Next.js 配置文件中检查 `process.argv` 是否包含 `'dev'` 会返回 `false`。

:::info[提示]
`typegen` 和 `build` 命令仍可在 `process.argv` 中看到。
:::

这对在 `next dev` 中触发副作用的插件尤其重要。这种情况下，检查 `NODE_ENV` 是否设置为 `development` 可能就足够了。

```js filename="next.config.js"
import { startServer } from 'docs-lib/dev-server'

const isDev = process.env.NODE_ENV === 'development'

if (isDev) {
  startServer()
}

const nextConfig = {
  /* Your config options */
}

module.exports = nextConfig
```

或者，使用配置加载时所处的 [`phase`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/#phase)。

## Build Adapters API（alpha） {#build-adapters-api-alpha}

继 [Build Adapters RFC](https://github.com/vercel/next.js/discussions/77740) 之后，Build Adapters API 的首个 alpha 版本现已推出。

Build Adapters 允许编写接入构建过程的自定义适配器，使部署平台和自定义构建集成能够修改 Next.js 配置或处理构建产物。

```js filename="next.config.js"
const nextConfig = {
  experimental: {
    adapterPath: require.resolve('./my-adapter.js'),
  },
}

module.exports = nextConfig
```

`adapterPath` 已在 16.2.0 中升为稳定的顶层选项。最新的 API 参考请参阅 [`adapterPath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)。

## 现代 Sass API {#modern-sass-api}

`sass-loader` 已升级至 v16，支持[现代 Sass 语法](https://sass-lang.com/documentation/js-api/#md:usage)和新特性。

## 已移除的特性 {#removals}

这些功能此前已经弃用，现已移除：

### AMP 支持 {#amp-support}

AMP 的使用率已经大幅下降，维护这项特性增加了框架的复杂度。所有 AMP API 和配置均已移除：

- Next 配置文件中的 `amp` 配置。
- `next/amp` Hook 的导入和使用（`useAmp`）。

```tsx
// Removed
import { useAmp } from 'next/amp'

// Removed
export const config = { amp: true }
```

- 页面中的 `export const config = { amp: true }`。

```js filename="next.config.js"
const nextConfig = {
  // Removed
  amp: {
    canonicalBase: 'https://example.com',
  },
}

module.exports = nextConfig
```

请评估 AMP 对你的使用场景是否仍有必要。如今，通过 Next.js 的内置优化和现代 Web 标准就能实现大多数性能收益。

### `next lint` 命令 {#next-lint-command}

`next lint` 命令已被移除。请直接使用 Biome 或 ESLint。`next build` 不再执行 lint 检查。

可使用 codemod 自动完成迁移：

```bash package="pnpm"
pnpm dlx @next/codemod@canary next-lint-to-eslint-cli .
```

```bash package="npm"
npx @next/codemod@canary next-lint-to-eslint-cli .
```

```bash package="yarn"
yarn dlx @next/codemod@canary next-lint-to-eslint-cli .
```

```bash package="bun"
bunx @next/codemod@canary next-lint-to-eslint-cli .
```

Next.js 配置文件中的 `eslint` 选项也已被移除。

```js filename="next.config.mjs"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // No longer supported
  // eslint: {},
}

export default nextConfig
```

### 运行时配置 {#runtime-configuration}

`serverRuntimeConfig` 和 `publicRuntimeConfig` 已被移除。请改用环境变量。

**之前（Next.js 15）：**

```js filename="next.config.js"
module.exports = {
  serverRuntimeConfig: {
    dbUrl: process.env.DATABASE_URL,
  },
  publicRuntimeConfig: {
    apiUrl: '/api',
  },
}
```

```tsx filename="pages/index.tsx"
import getConfig from 'next/config'

export default function Page() {
  const { publicRuntimeConfig } = getConfig()
  return <p>API URL: {publicRuntimeConfig.apiUrl}</p>
}
```

**之后（Next.js 16）：**

对于仅服务端可用的值，在 Server Component 中直接访问环境变量：

```tsx filename="app/page.tsx"
async function fetchData() {
  const dbUrl = process.env.DATABASE_URL
  // Use for server-side operations only
  return await db.query(dbUrl, 'SELECT * FROM users')
}

export default async function Page() {
  const data = await fetchData()
  return <div>{/* render data */}</div>
}
```

:::info[提示]
使用 [taint API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/taint/)，避免将敏感的服务端值意外传递给 Client Component。
:::

对于客户端可访问的值，使用 `NEXT_PUBLIC_` 前缀：

```bash filename=".env.local"
NEXT_PUBLIC_API_URL="/api"
```

```tsx filename="app/components/client-component.tsx"
'use client'

export default function ClientComponent() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  return <p>API URL: {apiUrl}</p>
}
```

为确保环境变量在运行时读取（而不是构建时打包），在读取 `process.env` 之前使用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 函数：

```tsx filename="app/page.tsx"
import { connection } from 'next/server'

export default async function Page() {
  await connection()
  const config = process.env.RUNTIME_CONFIG
  return <p>{config}</p>
}
```

了解更多[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)相关信息。

### `devIndicators` 选项 {#devindicators-options}

以下选项已从 [`devIndicators`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/) 中移除：

- `appIsrStatus`
- `buildActivity`
- `buildActivityPosition`

指示器本身仍可使用。

### `experimental.dynamicIO` 和 `experimental.useCache` {#experimentaldynamicio-and-experimentalusecache}

`experimental.dynamicIO` 和 `experimental.useCache` 标志已被移除。

```js filename="next.config.js"
// Before: experimental.useCache
module.exports = {
  experimental: {
    useCache: true,
  },
}
```

```js filename="next.config.js"
// Before: experimental.dynamicIO
module.exports = {
  experimental: {
    dynamicIO: true,
  },
}
```

如果此前正在使用这些标志，请迁移到顶层 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

// After
const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
// After
module.exports = {
  cacheComponents: true,
}
```

如果未实际采用 Cache Components，则直接移除这些标志。启用 `cacheComponents` 并非仅重命名配置：它可能会让 `<Suspense>` 之外未缓存的数据导致构建错误，而且需要采用 Cache Components 模式。

完整迁移路径请参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)。

### `unstable_rootParams` {#unstable_rootparams}

`unstable_rootParams` 函数已被移除。请改用 [`next/root-params`](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/)。

### Next.js 16 中移除的其他实验性标志 {#other-experimental-flags-removed-in-nextjs-16}

以下实验性标志在 Next.js 16 后续的次版本中被移除。升级到对应版本时，从 Next 配置中移除它们。

| 标志 | 版本历史 | 迁移方式 |
| --- | --- | --- |
| `experimental.viewTransition` | 在 15.2.0 中引入，在 16.3.0 中移除。 | 移除标志。View Transition 在 App Router 中无需配置即可工作。 |
| `experimental.appNewScrollHandler` | 在 16.2.0 中引入，在 16.3.0 中默认启用，在 16.4.0 中移除。 | 移除标志。`true` 已是默认行为。不能再通过 `false` 退出，并且新处理程序不会改变焦点。 |
| `experimental.lockDistDir` | 在 16.0.0 中引入，在 16.5.0 中移除。 | 移除标志。`true` 已是默认行为，不能再通过 `false` 退出。 |

## 故障排查 {#troubleshooting}

### 升级到 React 19 后安装失败 {#installation-fails-after-upgrading-to-react-19}

- [ ] 遵循 [React 恢复清单](/zh-doc-nextjs/docs/app/guides/upgrading/version-15/#installation-fails-after-upgrading-to-react-19)。

### 升级 ESLint 后安装失败 {#installation-fails-after-upgrading-eslint}

Next.js 16 移除了 `next lint`，但迁移到 ESLint CLI 不需要升级 ESLint。`eslint-config-next@16` 要求 ESLint 9 或更高版本，而 `eslint-config-next@16.4.0` 或更高版本支持 ESLint 10。如果现有 lint 配置不使用 `eslint-config-next@16`，可以保留与其兼容的 ESLint 版本。

- [ ] 如果 ESLint 升级引发同伴依赖冲突，请恢复此前兼容的 `eslint`、`eslint-config-next` 及 `@next/eslint-plugin-next`（如果存在）的版本，同时恢复之前的 lint 配置。
- [ ] 如果安装中断了升级，请使用同一个确切目标版本附加 `--skip-eslint-upgrade` 重试，保留修复后的 lint 工具链并跳过 lint codemod。如果 Next.js 已符合目标版本，则安装依赖并逐一完成中断的迁移。将 `next lint` 脚本替换为与保留配置兼容的 ESLint CLI 命令。确认安装及 lint 均通过。

## 检查迁移清单 {#review-migration-checklist}

应用与你的项目相关的改动之后，在认定迁移完成之前，检查以下待办事项：

- [ ] 应用满足本指南中的 Node.js、TypeScript 和 React 要求。
- [ ] 开发和构建脚本与实际生效的打包器配置一致，包括插件、loader、别名和受影响的 Sass 导入。
- [ ] Middleware 与 proxy 的变更保留所需运行时与路由行为。不要盲目将 Edge middleware 重命名为 proxy。
- [ ] 受影响的图像请求在文档所述限制与默认值下能够成功，并保留预期图像质量。
- [ ] 现有缓存 API 调用遵循文档中的签名和语义。不要仅为了完成升级就启用 React Compiler 和 Cache Components。
- [ ] 已移除的 API 和配置不再有任何使用方。运行时配置的替代方案保留服务端与客户端可见性，以及要求的求值时机。
- [ ] 脚本与 CI 不再调用 `next lint`；应用需要 lint 时单独运行。
- [ ] 使用 `eslint-config-next@16`（包括 `eslint-plugin-react-hooks` v7 新启用的 React Hook 规则）时 lint 通过。任何被降低严重级别或禁用的规则都是临时且有跟踪记录的例外。
- [ ] 应用所支持的检查及受影响的运行时行为均通过验证。仅构建成功不能认定运行时问题已解决。
- [ ] 异步请求 API 的访问方式及受影响的调用方均完成迁移。修复 codemod 错误注释和 `UnsafeUnwrapped` 类型断言；在适合的同步 Client Component 中使用 React `use`。
- [ ] 动态元数据图像函数和 sitemap 函数正确处理其异步参数，受影响的生成 URL 正常工作。
- [ ] 并行路由插槽有合适的默认内容，直接导航及重新加载时仍保留预期的回退行为。
