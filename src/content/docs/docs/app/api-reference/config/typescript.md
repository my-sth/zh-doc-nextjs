---
title: "TypeScript"
slug: "docs/app/api-reference/config/typescript"
original: "https://nextjs.org/docs/app/api-reference/config/typescript"
sourceHash: "08692641538fe17cbc6a7d68f7a746dab230667d94dcaa4737ae075218fcb947"
---

Next.js 内置 TypeScript 支持，使用 `create-next-app` 创建新项目时，会自动安装所需包并设置适当的配置。

若要将 TypeScript 添加到现有项目中，请将文件重命名为 `.ts` / `.tsx`。运行 `next dev` 和 `next build`，自动安装所需依赖并添加包含推荐配置选项的 `tsconfig.json` 文件。

> **提示：** 如果已经存在 `jsconfig.json` 文件，请将旧 `jsconfig.json` 中的 `paths` 编译选项复制到新 `tsconfig.json` 文件中，并删除旧 `jsconfig.json` 文件。

## 使用 TypeScript 7 {#using-typescript-7}

[TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) 目前不提供 JavaScript 编译器 API。若要在 `next build` 期间使用 TypeScript 7，请在项目中安装它：

```bash package="pnpm"
pnpm add -D typescript@^7
```

```bash package="npm"
npm install -D typescript@^7
```

```bash package="yarn"
yarn add -D typescript@^7
```

```bash package="bun"
bun add -D typescript@^7
```

Next.js 默认使用项目本地的 `tsc` CLI，无需额外配置。若要改用 JavaScript 编译器 API，请将 [`experimental.useTypeScriptCli`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useTypeScriptCli/) 设为 `false`。

> **提示：**
>
> - CLI 类型检查会打印 `tsc` 原生诊断信息，不应用 Next.js 特有的代码片段提示，也不会改写路由、页面、布局或 Route Handler 的错误。
> - CLI 检查 `tsconfig` 文件选定的整个项目，包括该配置中包含的测试文件和 `.next/dev/types`。[`next build --debug-build-paths`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-build-options) 不会缩小类型检查的文件范围，与此选项一起使用时会产生警告。
> - [`typescript.tsconfigPath`](#custom-tsconfig-path) 仍用于选择传递给 `tsc` 的配置。[`typescript.ignoreBuildErrors`](#disabling-typescript-errors-in-production) 跳过类型检查步骤，包括 CLI 检查器。
> - `experimental.useTypeScriptCli` 仍为实验功能，行为可能发生变化。

## IDE 插件 {#ide-plugin}

Next.js 包含自定义 TypeScript 插件和类型检查器，VS Code 及其他代码编辑器可以利用它们实现高级类型检查和自动补全。

在 VS Code 中可通过以下步骤启用插件：

1. 打开命令面板（`Ctrl/⌘` + `Shift` + `P`）。
2. 搜索 "TypeScript: Select TypeScript Version"（TypeScript：选择 TypeScript 版本）。
3. 选择 "Use Workspace Version"（使用工作区版本）。

> 图示：TypeScript 命令面板（1600 × 637）。[查看原文中的截图](https://nextjs.org/docs/app/api-reference/config/typescript#ide-plugin)。

现在，编辑文件时自定义插件将启用。默认情况下，执行 `next build` 时使用项目本地的 `tsc` CLI。将 [`experimental.useTypeScriptCli`](#using-typescript-7) 设为 `false` 即可改用自定义类型检查器。

TypeScript 插件可以帮助：

- 当传入无效的[路由片段配置选项](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)值时发出警告。
- 显示可用选项以及上下文中的文档。
- 确保正确使用 `'use client'` 指令。
- 确保客户端 Hook（例如 `useState`）仅用于 Client Components。

> **🎥 观看：** 了解内置 TypeScript 插件 → [YouTube（3 分钟）](https://www.youtube.com/watch?v=pqMqn9fKEf8)

## 端到端类型安全 {#end-to-end-type-safety}

Next.js App Router 具有**增强的类型安全性**。这包括：

1. **在数据获取函数与页面之间无需序列化数据**：可以直接在服务端组件、布局和页面中执行 `fetch`。这些数据**不需要**序列化（转换为字符串）就能传递到客户端供 React 使用。由于 `app` 默认使用 Server Components，我们无需额外步骤就能使用 `Date`、`Map`、`Set` 等值。以前，需要使用 Next.js 特有的类型手动标注服务端和客户端之间的边界。
2. **简化组件之间的数据流**：移除 `_app` 并改用根布局后，更容易直观地理解组件与页面之间的数据流。过去，单个 `pages` 页面与 `_app` 之间流动的数据难以进行类型标注，可能引入令人困惑的 bug。App Router 采用[数据获取逻辑与使用位置共置](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)的方式，这不再是问题。

[Next.js 中的数据获取](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)现在尽可能提供端到端类型安全，而不强制选择特定数据库或内容供应商。

我们可以像使用普通 TypeScript 一样为响应数据标注类型。例如：

```tsx filename="app/page.tsx" switcher
async function getData() {
  const res = await fetch('https://api.example.com/...')
  // The return value is *not* serialized
  // You can return Date, Map, Set, etc.
  return res.json()
}

export default async function Page() {
  const name = await getData()

  return '...'
}
```

要实现**完整的**端到端类型安全，还需要数据库或内容供应商支持 TypeScript。这可以通过使用 [ORM](https://en.wikipedia.org/wiki/Object%E2%80%93relational_mapping) 或类型安全的查询构建器来实现。

## 路由感知类型辅助工具 {#route-aware-type-helpers}

Next.js 为 App Router 路由类型生成全局辅助工具。无需导入即可使用，它们在 `next dev`、`next build` 期间或通过 [`next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options) 生成：

- [`PageProps`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper)
- [`LayoutProps`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper)
- [`RouteContext`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#route-context-helper)

路由字面量排除[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)目录并保留动态片段：

| 文件 | 类型辅助工具 |
| --- | --- |
| `app/(marketing)/blog/[slug]/page.tsx` | `PageProps<'/blog/[slug]'>` |
| `app/(marketing)/layout.tsx` | `LayoutProps<'/'>` |
| `app/(api)/users/[id]/route.ts` | `RouteContext<'/users/[id]'>` |

## `next-env.d.ts` {#next-envdts}

Next.js 在项目根目录生成 `next-env.d.ts` 文件。该文件引用 Next.js 类型定义，使 TypeScript 能够识别非代码导入（图片、样式表等）及 Next.js 特有类型。

运行 `next dev`、`next build` 或 [`next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options) 会重新生成此文件。

> **提示：**
>
> - `next-env.d.ts` 由 Next.js 管理，其内容属于实现细节，可能随时间变化。将其添加到 `.gitignore` 中。如果项目已跟踪该文件，请将其从 Git 中移除。不要手动编辑该文件。
> - 该文件必须位于 `tsconfig.json` 的 `include` 数组中（`create-next-app` 会自动完成）。

## 示例 {#examples}

### Next.js 配置文件的类型检查 {#type-checking-nextjs-configuration-files}

通过使用 `next.config.ts`，可以在 Next.js 配置中使用 TypeScript 并导入类型。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
}

export default nextConfig
```

目前，`next.config.ts` 中的模块解析仅限于 CommonJS。不过在 Node.js v22.10.0 及更高版本中，[使用 Node.js 原生 TypeScript 解析器](#using-nodejs-native-typescript-resolver-for-nextconfigts) 时可使用 ECMAScript Modules（ESM）语法。

使用 `next.config.js` 文件时，可以如下通过 JSDoc 在 IDE 中进行一些类型检查：

```js filename="next.config.js"
// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
}

module.exports = nextConfig
```

### 为 `next.config.ts` 使用 Node.js 原生 TypeScript 解析器 {#using-nodejs-native-typescript-resolver-for-nextconfigts}

> **注意：** 在 Node.js v22.10.0+ 中可用，并且仅在启用该功能时可用。Next.js 不会自行启用它。

Next.js 通过在 **v22.10.0** 中添加的 [`process.features.typescript`](https://nodejs.org/api/process.html#processfeaturestypescript) 检测 [Node.js 原生 TypeScript 解析器](https://nodejs.org/api/typescript.html)。存在该功能时，`next.config.ts` 可以使用原生 ESM，包括顶层 `await` 和动态 `import()`。此机制继承了 Node.js 解析器的能力和限制。

在 Node.js **v22.18.0+** 版本中，`process.features.typescript` 默认启用。对于 **v22.10.0** 至 **22.17.x** 之间的版本，请通过 `NODE_OPTIONS=--experimental-transform-types` 选择启用：

```bash filename="Terminal"
NODE_OPTIONS=--experimental-transform-types next <command>
```

#### 对于 CommonJS 项目（默认） {#for-commonjs-projects-default}

虽然 `next.config.ts` 支持在 CommonJS 项目中使用原生 ESM 语法，但 Node.js 默认仍将 `next.config.ts` 视为 CommonJS 文件，因此检测到模块语法时，会将文件作为 ESM 重新解析。我们因此建议 CommonJS 项目使用 `next.config.mts` 文件，明确标识它是 ESM 模块：

```ts filename="next.config.mts"
import type { NextConfig } from 'next'

// Top-level await and dynamic import are supported
const flags = await import('./flags.js').then((m) => m.default ?? m)

const nextConfig: NextConfig = {
  /* config options here */
  typedRoutes: Boolean(flags?.typedRoutes),
}

export default nextConfig
```

#### 对于 ESM 项目 {#for-esm-projects}

在 `package.json` 中将 `"type"` 设为 `"module"` 时，项目使用 ESM。有关此设置的更多信息，请参阅 [Node.js 文档](https://nodejs.org/api/packages.html#type)。在这种情况下，可以直接使用 ESM 语法编写 `next.config.ts`。

> **提示：** 在 `package.json` 中使用 `"type": "module"` 时，项目中的所有 `.js` 和 `.ts` 文件默认作为 ESM 模块处理。必要时可能需要将使用 CommonJS 语法的文件重命名为 `.cjs` 或 `.cts` 扩展名。

### 静态类型化链接 {#statically-typed-links}

Next.js 可以为链接静态标注类型，防止使用 `next/link` 时出现拼写错误及其他错误，提高页面间导航的类型安全性。

该功能在 Pages Router 和 App Router 中均适用于 `next/link` 的 `href` prop。在 App Router 中，它还会为 `next/navigation` 的方法（如 `push`、`replace` 和 `prefetch`）标注类型。它不会为 Pages Router 中的 `next/router` 方法标注类型。

字面量 `href` 字符串会进行校验，而非字面量 `href` 可能需要通过 `as Route` 进行类型断言。

若要启用此功能，需要启用 `typedRoutes`，且项目使用 TypeScript。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typedRoutes: true,
}

export default nextConfig
```

Next.js 会在 `.next/types` 中生成链接定义，其中包含应用中所有现有路由的信息，TypeScript 随后可以利用它在编辑器中反馈无效链接。

> **提示：** 如果没有通过 `create-next-app` 创建项目，请确保将 `.next/types/**/*.ts` 添加到 `tsconfig.json` 的 `include` 数组中，以包含 Next.js 生成的类型：

```json filename="tsconfig.json" highlight={4}
{
  "include": [
    "next-env.d.ts",
    ".next/types/**/*.ts",
    "**/*.ts",
    "**/*.tsx"
  ],
  "exclude": ["node_modules"]
}
```

目前，支持任意字符串字面量，包括动态片段。对于非字面量字符串，需要手动通过 `as Route` 进行类型断言。以下示例展示 `next/link` 和 `next/navigation` 的用法：

```tsx filename="app/example-client.tsx"
'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Example() {
  const router = useRouter()
  const slug = 'nextjs'

  return (
    <>
      {/* Link: literal and dynamic */}
      <Link href="/about" />
      <Link href={`/blog/${slug}`} />
      <Link href={('/blog/' + slug) as Route} />
      {/* TypeScript error if href is not a valid route */}
      <Link href="/aboot" />

      {/* Router: literal and dynamic strings are validated */}
      <button onClick={() => router.push('/about')}>Push About</button>
      <button onClick={() => router.replace(`/blog/${slug}`)}>
        Replace Blog
      </button>
      <button onClick={() => router.prefetch('/contact')}>
        Prefetch Contact
      </button>

      {/* For non-literal strings, cast to Route */}
      <button onClick={() => router.push(('/blog/' + slug) as Route)}>
        Push Non-literal Blog
      </button>
    </>
  )
}
```

通过 proxy 对定义的路由进行重定向时也是如此：

```ts filename="proxy.ts"
import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/proxy-redirect') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}
```

```tsx filename="app/some/page.tsx"
import type { Route } from 'next'
import Link from 'next/link'

export default function Page() {
  return <Link href={'/proxy-redirect' as Route}>Link Text</Link>
}
```

若要在包装 `next/link` 的自定义组件中接收 `href`，请使用泛型：

```tsx
import type { Route } from 'next'
import Link from 'next/link'

function Card<T extends string>({ href }: { href: Route<T> | URL }) {
  return (
    <Link href={href}>
      <div>My Card</div>
    </Link>
  )
}
```

也可以为简单的数据结构标注类型，并遍历以渲染链接：

```ts filename="components/nav-items.ts"
import type { Route } from 'next'

type NavItem<T extends string = string> = {
  href: T
  label: string
}

export const navItems: NavItem<Route>[] = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Blog' },
]
```

然后遍历条目来渲染 `Link`：

```tsx filename="components/nav.tsx"
import Link from 'next/link'
import { navItems } from './nav-items'

export function Nav() {
  return (
    <nav>
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
```

> **它是如何工作的？**
>
> 运行 `next typegen`、`next dev` 或 `next build` 时，Next.js 会在 `.next` 中生成一个隐藏的 `.d.ts` 文件，其中包含应用中所有现有路由的信息（所有有效路由作为 `Link` 的 `href` 类型）。该 `.d.ts` 文件包含在 `tsconfig.json` 中，TypeScript 编译器会检查该 `.d.ts`，并在编辑器中反馈无效链接。

### 环境变量的类型 IntelliSense {#type-intellisense-for-environment-variables}

开发期间，Next.js 会在 `.next/types` 中生成一个包含已加载环境变量信息的 `.d.ts` 文件，用于编辑器的 IntelliSense。如果同一环境变量键在多个文件中定义，则按照[环境变量加载顺序](/zh-doc-nextjs/docs/app/guides/environment-variables/#environment-variable-load-order)进行去重。

若要启用此功能，需要启用 `experimental.typedEnv`，且项目使用 TypeScript。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    typedEnv: true,
  },
}

export default nextConfig
```

> **提示：** 类型基于开发运行时加载的环境变量生成，默认不包括 `.env.production*` 文件中的变量。若要包含生产环境特有的变量，请使用 `NODE_ENV=production` 运行 `next dev`。

### 与异步 Server Components 一起使用 {#with-async-server-components}

若要在 TypeScript 中使用 `async` Server Component，请确保使用 TypeScript `5.1.3` 或更高版本，以及 `@types/react` `18.2.8` 或更高版本。

如果使用较旧版本的 TypeScript，可能会看到 `'Promise<Element>' is not a valid JSX element` 类型错误。更新 TypeScript 和 `@types/react` 至最新版本应能解决该问题。

### 增量类型检查 {#incremental-type-checking}

从 `v10.2.1` 开始，Next.js 支持在 `tsconfig.json` 中启用的[增量类型检查](https://www.typescriptlang.org/tsconfig#incremental)，有助于加快较大型应用的类型检查速度。

### 自定义 `tsconfig` 路径 {#custom-tsconfig-path}

在某些情况下，可能希望为构建或工具使用不同的 TypeScript 配置。为此，在 `next.config.ts` 中设置 `typescript.tsconfigPath`，使 Next.js 指向另一个 `tsconfig` 文件。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typescript: {
    tsconfigPath: 'tsconfig.build.json',
  },
}

export default nextConfig
```

例如，为生产构建切换至不同的配置：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const isProd = process.env.NODE_ENV === 'production'

const nextConfig: NextConfig = {
  typescript: {
    tsconfigPath: isProd ? 'tsconfig.build.json' : 'tsconfig.json',
  },
}

export default nextConfig
```

<details>
<summary>为什么可能需要为构建使用单独的 tsconfig</summary>

在某些场景中可能需要放宽检查，例如 monorepo，构建还会校验不符合项目标准的共享依赖；或者在 CI 中放宽检查以继续交付，同时在本地迁移到更严格的 TypeScript 设置（并仍希望 IDE 提示错误用法）。

例如，项目使用 `useUnknownInCatchVariables`，但 monorepo 中的某些依赖仍假定是 `any`：

```json filename="tsconfig.build.json"
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "useUnknownInCatchVariables": false
  }
}
```

这让编辑器通过 `tsconfig.json` 保持严格检查，同时允许生产构建使用放宽的设置。

</details>

> **提示：**
>
> - IDE 通常读取 `tsconfig.json` 进行诊断并提供 IntelliSense，因此生产构建使用其他配置时，你仍能看到 IDE 警告。如果希望编辑器行为一致，请同步关键选项。
> - 开发期间，仅监听 `tsconfig.json` 的变化。如果通过 `typescript.tsconfigPath` 编辑其他文件名的配置，请重新启动开发服务器以应用更改。
> - 配置的文件用于 `next dev`、`next build` 和 `next typegen`。

### 自定义 `distDir` {#custom-distdir}

Next.js 会更新 `tsconfig.json`，将 [`distDir`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/distDir/) 中生成的类型包含在内。如果更改 `distDir`，可能需要手动从 `include` 中移除旧路径。

### 禁用生产环境中的 TypeScript 错误检查 {#disabling-typescript-errors-in-production}

当项目存在 TypeScript 错误时，Next.js 会使**生产构建**（`next build`）失败。

如果希望 Next.js 即使在应用存在错误时也冒险生成生产代码，可以禁用内置类型检查步骤。

如果禁用，请务必在构建或部署流程中执行类型检查，否则可能非常危险。

打开 `next.config.ts`，在 [`typescript`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/typescript/) 配置中启用 `ignoreBuildErrors` 选项：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },
}

export default nextConfig
```

> **提示：** 可以在构建前自行运行 `tsc --noEmit` 检查 TypeScript 错误。这对希望在部署前检查 TypeScript 错误的 CI/CD 流水线很有用。

### 自定义类型声明 {#custom-type-declarations}

需要声明自定义类型时，可能会想修改 `next-env.d.ts`。不过该文件由系统自动生成，你所做的任何更改都会被覆盖。应创建一个新文件（例如 `new-types.d.ts`），并在 `tsconfig.json` 中引用它：

```json filename="tsconfig.json"
{
  "compilerOptions": {
    "skipLibCheck": true
    //...truncated...
  },
  "include": [
    "new-types.d.ts",
    "next-env.d.ts",
    ".next/types/**/*.ts",
    "**/*.ts",
    "**/*.tsx"
  ],
  "exclude": ["node_modules"]
}
```

## 版本变化 {#version-changes}

| 版本 | 变化 |
| --- | --- |
| `v15.0.0` | 为 TypeScript 项目新增 [`next.config.ts`](#type-checking-nextjs-configuration-files) 支持。 |
| `v13.2.0` | 静态类型化链接进入 Beta。 |
| `v12.0.0` | 默认使用 [SWC](/zh-doc-nextjs/docs/architecture/nextjs-compiler/) 编译 TypeScript 和 TSX，以加快构建。 |
| `v10.2.1` | 新增在 `tsconfig.json` 中启用的[增量类型检查](https://www.typescriptlang.org/tsconfig#incremental)支持。 |
