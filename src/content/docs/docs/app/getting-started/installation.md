---
title: "安装"
slug: "docs/app/getting-started/installation"
original: "https://nextjs.org/docs/app/getting-started/installation"
sourceHash: "08f2c00bacbbd969aef38b838c5635d8bcccc0de22e2b6ea4e9abd9fe59c7f21"
---

创建一个全新的 Next.js 应用，并在本地运行。

## 快速开始 {#quick-start}

1. 创建一个名为 `my-app` 的 Next.js 应用。
2. 执行 `cd my-app`，再启动开发服务器。
3. 访问 `http://localhost:3000`。

**pnpm**

```bash package="pnpm"
pnpm create next-app@latest my-app --yes
cd my-app
pnpm dev
```

**npm**

```bash package="npm"
npx create-next-app@latest my-app --yes
cd my-app
npm run dev
```

**Yarn**

```bash package="yarn"
yarn create next-app@latest my-app --yes
cd my-app
yarn dev
```

**Bun**

```bash package="bun"
bun create next-app@latest my-app --yes
cd my-app
bun dev
```

- `--yes` 会使用之前保存的偏好设置或默认选项，以跳过交互式提示。默认配置启用 TypeScript、Tailwind CSS、ESLint、App Router 和 Turbopack，使用导入别名 `@/*`，并包含 `AGENTS.md`，以帮助编码代理编写符合最新 Next.js 版本的代码。

## 系统要求 {#system-requirements}

开始之前，请确认你的开发环境符合以下要求：

- Node.js 最低版本：[20.9](https://nodejs.org/)。
- 操作系统：macOS、Windows（包括 WSL）和 Linux。

## 支持的浏览器 {#supported-browsers}

Next.js 无须额外配置即可支持现代浏览器。

- Chrome 111+
- Edge 111+
- Firefox 111+
- Safari 16.4+

进一步了解[浏览器支持](/zh-doc-nextjs/docs/architecture/supported-browsers/)，包括如何配置 polyfill 和指定目标浏览器。

## 使用 CLI 创建项目 {#create-with-the-cli}

创建 Next.js 应用最快的方法是使用 [`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/)，它会自动完成所有配置。创建项目时，运行以下命令：

**pnpm**

```bash package="pnpm"
pnpm create next-app
```

**npm**

```bash package="npm"
npx create-next-app@latest
```

**Yarn**

```bash package="yarn"
yarn create next-app
```

**Bun**

```bash package="bun"
bun create next-app
```

安装时将看到以下提示：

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

交互式提示结束后，[`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 会创建与你的项目名称相同的文件夹，并安装必要的依赖。

## 手动安装 {#manual-installation}

要手动创建一个 Next.js 应用，安装必要的包：

**pnpm**

```bash package="pnpm"
pnpm i next@latest react@latest react-dom@latest
```

**npm**

```bash package="npm"
npm i next@latest react@latest react-dom@latest
```

**Yarn**

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest
```

**Bun**

```bash package="bun"
bun add next@latest react@latest react-dom@latest
```

> **提示：**
>
> - `App Router` 内置 [React Canary 版本](https://react.dev/blog/2023/05/03/react-canaries)，包含 React 19 的全部稳定变更，以及正在框架中验证的新特性。但为保证工具链和生态的兼容性，仍然应该在 `package.json` 中声明 react 和 react-dom。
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
- `next build`：构建适用于生产环境的应用。
- `next start`：启动生产服务器。
- `eslint`：运行 ESLint。

当前默认打包器为 Turbopack。如果想使用 Webpack，可以运行 `next dev --webpack` 或 `next build --webpack`。具体配置请参阅 [Turbopack 文档](/zh-doc-nextjs/docs/app/api-reference/turbopack/)。

### 创建 `app` 目录 {#create-the-app-directory}

Next.js 使用基于文件系统的路由机制，也就是说，应用的路由由文件组织方式决定。

创建一个 `app` 文件夹，然后在其中创建 `layout.tsx` 文件。该文件是[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，必须提供，并且其中必须包含 `<html>` 和 `<body>` 标签。

**TypeScript**

```tsx filename="app/layout.tsx" switcher
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

**JavaScript**

```jsx filename="app/layout.js" switcher
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

创建主页 `app/page.tsx`，并添加一些初始内容：

**TypeScript**

```tsx filename="app/page.tsx" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

**JavaScript**

```jsx filename="app/page.js" switcher
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

当用户访问应用根路径（`/`）时，`layout.tsx` 和 `page.tsx` 都会被渲染。

[查看官方图例：App 文件夹结构](https://nextjs.org/docs/app/getting-started/installation#create-the-app-directory)。

> **提示：**
>
> - 如果忘记创建根布局，Next.js 会在运行 `next dev` 启动开发服务器时自动创建此文件。
> - 可以选择在项目根目录创建 [`src` 文件夹](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/)，让应用代码与配置文件分离。

### 创建 `public` 文件夹（可选） {#create-the-public-folder-optional}

可以在项目根目录创建 [`public` 文件夹](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)，用于存放图片、字体等静态资源。代码可以从根 URL（`/`）开始引用 `public` 中的文件。

之后，就可以使用根路径（`/`）引用这些资源。例如，`public/profile.png` 可以被引用为 `/profile.png`：

**TypeScript**

```tsx filename="app/page.tsx" highlight={4} switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="/profile.png" alt="Profile" width={100} height={100} />
}
```

**JavaScript**

```jsx filename="app/page.js" highlight={4} switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="/profile.png" alt="Profile" width={100} height={100} />
}
```

## 运行开发服务器 {#run-the-development-server}

1. 执行 `npm run dev` 启动开发服务器。
2. 访问 `http://localhost:3000` 查看应用。
3. 编辑 `app/page.tsx` 文件并保存，在浏览器中查看更新后的结果。

## 配置 TypeScript {#set-up-typescript}

> TypeScript 最低版本：`v5.1.0`。

Next.js 内置 TypeScript 支持。要为项目添加 TypeScript 支持，将文件扩展名改为 `.ts` 或 `.tsx`，再运行 `next dev` 即可。Next.js 会自动安装必要的依赖，并生成采用推荐配置的 `tsconfig.json` 文件。

### IDE 插件 {#ide-plugin}

Next.js 包含自定义 TypeScript 插件和类型检查器，VS Code 及其他代码编辑器可以借助它进行更深入的类型检查与自动补全。

在 VS Code 中启用插件的步骤：

1. 打开命令面板（`Ctrl/⌘` + `Shift` + `P`）。
2. 搜索「TypeScript: Select TypeScript Version」。
3. 选择「Use Workspace Version」。

[查看官方图例：TypeScript 命令面板](https://nextjs.org/docs/app/getting-started/installation#ide-plugin)。

更多信息请参阅 [TypeScript 参考资料](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)。

## 配置编辑器 {#set-up-your-editor}

App Router 根据约定来命名文件，例如 `page.tsx`、`layout.tsx` 和 `route.ts`，因此编辑器内很快会出现许多同名标签页。可以为每个标签页添加其所属文件夹的名称（例如 `blog/[id]`），以便区分。

在 VS Code 1.88 及之后的版本或 Cursor 中，可以在 `.vscode/settings.json` 中设置[自定义编辑器标签](https://code.visualstudio.com/updates/v1_88#_customize-editor-labels)。通过将上两层文件夹名称包含到标签中，可以避免 `blog/[id]/page.tsx` 这类动态路由全部显示成同一个 `[id]` 标签：

```json filename=".vscode/settings.json"
{
  "workbench.editor.customLabels.patterns": {
    "**/app/**/page.tsx": "${dirname(1)}/${dirname} - page.tsx",
    "**/app/**/layout.tsx": "${dirname(1)}/${dirname} - layout.tsx",
    "**/app/**/loading.tsx": "${dirname(1)}/${dirname} - loading.tsx",
    "**/app/**/error.tsx": "${dirname(1)}/${dirname} - error.tsx",
    "**/app/**/not-found.tsx": "${dirname(1)}/${dirname} - not-found.tsx",
    "**/app/**/template.tsx": "${dirname(1)}/${dirname} - template.tsx",
    "**/app/**/default.tsx": "${dirname(1)}/${dirname} - default.tsx",
    "**/app/**/route.ts": "${dirname(1)}/${dirname} - route.ts"
  }
}
```

也可以复制以下提示词，让你的编码代理帮你完成配置：

```prompt
Set up custom editor labels so my Next.js App Router files are easy to tell apart. Read https://nextjs.org/docs/app/getting-started/installation#set-up-your-editor and add the workbench.editor.customLabels.patterns config shown there to my .vscode/settings.json, creating the file if it doesn't exist. Adjust the labels to taste. If I use a different editor, apply the equivalent setting or tell me it's automatic, and leave my other settings untouched.
```

> **提示：** JetBrains IDE（WebStorm、IntelliJ）会自动为同名文件显示其所在文件夹，因此不需要进行配置。

## 配置代码检查 {#set-up-linting}

Next.js 支持使用 ESLint 或 Biome 进行代码检查。选择一种检查工具，并通过 `package.json` 脚本直接运行它。

- 使用 **ESLint**（规则全面）：

```json filename="package.json"
{
  "scripts": {
    "lint": "eslint",
    "lint:fix": "eslint --fix"
  }
}
```

- 或使用 **Biome**（快速代码检查与格式化工具）：

```json filename="package.json"
{
  "scripts": {
    "lint": "biome check",
    "format": "biome format --write"
  }
}
```

如果项目之前使用 `next lint`，可以通过 codemod（自动化代码迁移工具）将脚本迁移到 ESLint CLI：

```bash filename="Terminal"
npx @next/codemod@canary next-lint-to-eslint-cli .
```

如果使用 ESLint，请创建显式配置（推荐 `eslint.config.mjs`）。ESLint 支持[旧版的 `.eslintrc.*` 以及新版 `eslint.config.mjs` 配置格式](https://eslint.org/docs/latest/use/configure/configuration-files#configuring-eslint)。关于推荐配置，请参阅 [ESLint API 参考](/zh-doc-nextjs/docs/app/api-reference/config/eslint/#with-core-web-vitals)。

> **提示：** 从 Next.js 16 开始，`next build` 不再自动运行代码检查工具。可以通过 NPM 脚本运行它。

更多信息请参阅 [ESLint 插件](/zh-doc-nextjs/docs/app/api-reference/config/eslint/)文档。

## 设置绝对导入和模块路径别名 {#set-up-absolute-imports-and-module-path-aliases}

Next.js 内置了对 `tsconfig.json` 和 `jsconfig.json` 文件中 `"paths"` 与 `"baseUrl"` 选项的支持。

借助这些选项，可以为项目目录设置绝对路径别名，从而以更简单、清晰的方式导入模块。例如：

```jsx
// Before
import { Button } from '../../../components/button'

// After
import { Button } from '@/components/button'
```

要配置绝对导入，请在 `tsconfig.json` 或 `jsconfig.json` 文件中添加 `baseUrl` 配置项，例如：

```json filename="tsconfig.json or jsconfig.json"
{
  "compilerOptions": {
    "baseUrl": "src/"
  }
}
```

除了配置 `baseUrl`，也可以使用 `"paths"` 选项，为模块路径设置「别名」（alias）。

例如，下面的配置将 `@/components/*` 映射到 `components/*`：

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

每一个 `"paths"` 中的路径都相对于 `baseUrl` 指定的位置。

## 升级 Next.js 应用 {#upgrade-your-nextjs-app}

让 Next.js 保持最新版本。每次发布除了新特性，还会包含安全补丁、缺陷修复和性能优化；持续升级能够让每一次升级的幅度都比较小。运行 `upgrade` 命令：

**pnpm**

```bash package="pnpm"
pnpm next upgrade
```

**npm**

```bash package="npm"
npx next upgrade
```

**Yarn**

```bash package="yarn"
yarn next upgrade
```

**Bun**

```bash package="bun"
bunx next upgrade
```

升级还会更新 `next` 包中位于 `node_modules/next/dist/docs/` 的随包文档。新特性会同时发布对应文档，而现有页面也会纳入开发过程中发现的新指引与常见陷阱。这样，项目中的 [AI 编码代理](/zh-doc-nextjs/docs/app/guides/ai-agents/)就可以依据实际安装的版本工作，而不是依赖自身训练数据。

如果想让编码代理执行并验证升级操作，可以运行 `npx next@canary upgrade --agent=latest`。查看[借助编码代理升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)了解其他策略。

参阅[升级](/zh-doc-nextjs/docs/app/getting-started/upgrading/)文档了解不同版本的升级指南及手动升级步骤，或者在[预览文档](https://preview.nextjs.org)中了解尚未随稳定版发布的新功能。
