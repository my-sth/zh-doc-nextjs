---
title: "创建新的 Next.js 应用"
slug: "docs/pages/getting-started/installation"
original: "https://nextjs.org/docs/pages/getting-started/installation"
sourceHash: "c3984ca2e026cb1ea4b9b4dbe0a80274a75d5f07b90668d913675b646c14ca19"
---

## 系统要求 {#system-requirements}

开始前，请确保开发环境符合以下要求：

- Node.js 最低版本：[20.9](https://nodejs.org/)
- 操作系统：macOS、Windows（包括 WSL）和 Linux。

## 支持的浏览器 {#supported-browsers}

Next.js 无需配置即可支持现代浏览器。

- Chrome 111+
- Edge 111+
- Firefox 111+
- Safari 16.4+

详见[浏览器支持](/zh-doc-nextjs/docs/architecture/supported-browsers/)，包括如何配置 polyfill 和指定目标浏览器。

## 使用 CLI 创建 {#create-with-the-cli}

创建新的 Next.js 应用最快的方法是使用 [`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/)，它会自动完成所有设置。要创建项目，请运行：

```bash package="pnpm"
pnpm create next-app
```

```bash package="npm"
npx create-next-app@latest
```

```bash package="yarn"
yarn create next-app
```

```bash package="bun"
bun create next-app
```

安装时会显示以下提示：

```txt filename="Terminal"
What is your project named? my-app
Would you like to use the recommended Next.js defaults?
    Yes, use recommended defaults - TypeScript, ESLint, No React Compiler, Tailwind CSS, No src/ directory, Cache Components, AGENTS.md, Agent feedback
    No, reuse previous settings
    No, customize settings - Choose your own preferences
```

如果选择 `customize settings`（自定义设置），将看到以下提示：

```txt filename="Terminal"
Would you like to use TypeScript? No / Yes
Which linter would you like to use? ESLint / Biome / None
Would you like to use React Compiler? No / Yes
Would you like to use Tailwind CSS? No / Yes
Would you like your code inside a `src/` directory? No / Yes
Would you like to use Cache Components? No / Yes
Would you like to customize the import alias (`@/*` by default)? No / Yes
What import alias would you like configured? @/*
Would you like to include AGENTS.md to guide coding agents to write up-to-date Next.js code? No / Yes
Would you like to help improve Next.js by letting agents prepare anonymized feedback for your review as you code? (Disable anytime with `experimental.agentFeedback: false`.) No / Yes
```

回答完提示后，[`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 将创建以你的项目名称命名的文件夹，并安装所需的依赖。

## 手动安装 {#manual-installation}

要手动创建新的 Next.js 应用，请安装所需的包：

```bash package="pnpm"
pnpm i next@latest react@latest react-dom@latest
```

```bash package="npm"
npm i next@latest react@latest react-dom@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest
```

> **须知**：
>
> - `App Router` 内置 [React canary 版本](https://react.dev/blog/2023/05/03/react-canaries)，包括 React 19 的所有稳定变更及在框架中验证的更新特性；但为了工具链和生态兼容性，仍应在 package.json 中声明 react 和 react-dom。
> - `Pages Router` 使用 `package.json` 中指定的 React 版本。

然后，在 `package.json` 文件中添加以下脚本：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "lint:fix": "eslint --fix"
  }
}
```

这些脚本对应应用开发的不同阶段：

- `next dev`：使用 Turbopack（默认打包器）启动开发服务器。
- `next build`：构建用于生产环境的应用。
- `next start`：启动生产服务器。
- `eslint`：运行 ESLint。

现在 Turbopack 是默认打包器。要使用 Webpack，请运行 `next dev --webpack` 或 `next build --webpack`。配置详情参见 [Turbopack 文档](/zh-doc-nextjs/docs/app/api-reference/turbopack/)。

### 创建 `pages` 目录 {#create-the-pages-directory}

Next.js 使用基于文件系统的路由，这意味着应用的路由由文件的组织方式决定。

在项目根目录创建 `pages` 目录，然后在 `pages` 文件夹中添加 `index.tsx` 文件，它将作为你的首页（`/`）：

```tsx filename="pages/index.tsx" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

```jsx filename="pages/index.js" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

接下来，在 `pages/` 中添加 `_app.tsx` 文件，定义全局布局。详见[自定义 App 文件](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)。

```tsx filename="pages/_app.tsx" switcher
import type { AppProps } from 'next/app'

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
```

```jsx filename="pages/_app.js" switcher
export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

最后，在 `pages/` 中添加 `_document.tsx` 文件，控制服务器的初始响应。详见[自定义 Document 文件](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-document/)。

```tsx filename="pages/_document.tsx" switcher
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

```jsx filename="pages/_document.js" switcher
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

### 创建 `public` 文件夹（可选） {#create-the-public-folder-optional}

在项目根目录创建 [`public` 文件夹](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)，用于存放图片、字体等静态资源。代码随后可以从根 URL（`/`）开始引用 `public` 内的文件。

然后可使用根路径（`/`）引用这些资源。例如，`public/profile.png` 可通过 `/profile.png` 引用：

```tsx filename="app/page.tsx" highlight={4} switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="/profile.png" alt="Profile" width={100} height={100} />
}
```

```jsx filename="app/page.js" highlight={4} switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="/profile.png" alt="Profile" width={100} height={100} />
}
```

## 运行开发服务器 {#run-the-development-server}

1. 运行 `npm run dev` 启动开发服务器。
2. 访问 `http://localhost:3000` 查看应用。
3. 编辑并保存 `pages/index.tsx` 文件，在浏览器中查看更新后的结果。

## 设置 TypeScript {#set-up-typescript}

> TypeScript 最低版本：`v5.1.0`

Next.js 内置 TypeScript 支持。要向项目添加 TypeScript，请将文件重命名为 `.ts` / `.tsx` 后运行 `next dev`。Next.js 会自动安装必要依赖，并添加具有推荐配置选项的 `tsconfig.json` 文件。

更多信息参见 [TypeScript 参考](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)页面。

## 设置代码检查 {#set-up-linting}

Next.js 支持使用 ESLint 或 Biome 进行代码检查。选择一个代码检查工具，并通过 `package.json` 脚本直接运行。

- 使用 **ESLint**（规则全面）：

```json filename="package.json"
{
  "scripts": {
    "lint": "eslint",
    "lint:fix": "eslint --fix"
  }
}
```

- 或使用 **Biome**（快速的代码检查和格式化工具）：

```json filename="package.json"
{
  "scripts": {
    "lint": "biome check",
    "format": "biome format --write"
  }
}
```

如果项目此前使用 `next lint`，请使用代码迁移工具将脚本迁移至 ESLint CLI：

```bash filename="Terminal"
npx @next/codemod@canary next-lint-to-eslint-cli .
```

如果使用 ESLint，请创建显式配置（推荐 `eslint.config.mjs`）。ESLint 支持[旧版 `.eslintrc.*` 和新版 `eslint.config.mjs` 格式](https://eslint.org/docs/latest/use/configure/configuration-files#configuring-eslint)。推荐配置见 [ESLint API 参考](/zh-doc-nextjs/docs/app/api-reference/config/eslint/#with-core-web-vitals)。

> **须知**：从 Next.js 16 起，`next build` 不再自动运行代码检查工具。可以改为通过 NPM 脚本运行代码检查工具。

更多信息参见 [ESLint 插件](/zh-doc-nextjs/docs/app/api-reference/config/eslint/)页面。

## 设置绝对导入和模块路径别名 {#set-up-absolute-imports-and-module-path-aliases}

Next.js 内置了对 `tsconfig.json` 和 `jsconfig.json` 文件的 `"paths"` 和 `"baseUrl"` 选项的支持。

这些选项允许将项目目录设为绝对路径的别名，使模块导入更简单、清晰。例如：

```jsx
// Before
import { Button } from '../../../components/button'

// After
import { Button } from '@/components/button'
```

要配置绝对导入，请向 `tsconfig.json` 或 `jsconfig.json` 文件添加 `baseUrl` 配置选项。例如：

```json filename="tsconfig.json or jsconfig.json"
{
  "compilerOptions": {
    "baseUrl": "src/"
  }
}
```

除了配置 `baseUrl` 路径，还可以使用 `"paths"` 选项为模块路径设置别名。

例如，以下配置将 `@/components/*` 映射到 `components/*`：

```json filename="tsconfig.json or jsconfig.json"
{
  "compilerOptions": {
    "baseUrl": "src/",
    "paths": {
      "@/styles/*": ["styles/*"],
      "@/components/*": ["components/*"]
    }
  }
}
```

每个 `"paths"` 都相对于 `baseUrl` 所在位置。

## 升级 Next.js 应用 {#upgrade-your-nextjs-app}

保持 Next.js 版本最新。每个发行版本不仅带来新功能，还包含安全补丁、缺陷修复和性能优化；保持最新有助于缩小每次升级的范围。运行 `upgrade` 命令：

```bash package="pnpm"
pnpm next upgrade
```

```bash package="npm"
npx next upgrade
```

```bash package="yarn"
yarn next upgrade
```

```bash package="bun"
bunx next upgrade
```

升级还会更新 `next` 包内位于 `node_modules/next/dist/docs/` 的文档。新功能会附带文档，已有页面会纳入过程中发现的新指导和注意事项。这样，项目中的 [AI 编码智能体](/zh-doc-nextjs/docs/app/guides/ai-agents/)便能依据已安装的版本工作，而不是依赖训练数据。

要让编码智能体执行并验证升级，请运行 `npx next@canary upgrade --agent=latest`。其他策略参见[使用编码智能体升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)。

各版本指南及手动升级步骤参见[升级](/zh-doc-nextjs/docs/app/getting-started/upgrading/)，也可以阅读[预览文档](https://preview.nextjs.org)，提前探索尚未在稳定版本中发布的功能。
