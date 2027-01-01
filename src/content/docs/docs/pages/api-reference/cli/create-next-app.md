---
title: "create-next-app CLI"
slug: "docs/pages/api-reference/cli/create-next-app"
original: "https://nextjs.org/docs/pages/api-reference/cli/create-next-app"
sourceHash: "e34a88827dc2edd75b21cba7b1b18567195f5c727f5c8e4a3eb742a5260eef98"
---

`create-next-app` CLI 允许你使用默认模板或 GitHub 公开仓库中的[示例](https://github.com/vercel/next.js/tree/canary/examples)创建新的 Next.js 应用。这是开始使用 Next.js 最简单的方式。

基本用法：

```bash package="pnpm"
pnpm create next-app [project-name] [options]
```

```bash package="npm"
npx create-next-app@latest [project-name] [options]
```

```bash package="yarn"
yarn create next-app [project-name] [options]
```

```bash package="bun"
bun create next-app [project-name] [options]
```

## 参考 {#reference}

可用选项如下：

| 选项 | 说明 |
| --- | --- |
| `-h` 或 `--help` | 显示所有可用选项 |
| `-v` 或 `--version` | 输出版本号 |
| `--no-*` | 禁用默认选项，例如 `--no-ts` |
| `--ts` 或 `--typescript` | 初始化 TypeScript 项目（默认） |
| `--js` 或 `--javascript` | 初始化 JavaScript 项目 |
| `--tailwind` | 初始化时包含 Tailwind CSS 配置（默认） |
| `--react-compiler` | 初始化时启用 React Compiler |
| `--cache-components` | 初始化时启用 Cache Components（App Router 默认启用） |
| `--eslint` | 初始化时包含 ESLint 配置 |
| `--biome` | 初始化时包含 Biome 配置 |
| `--no-linter` | 跳过代码检查工具配置 |
| `--app` | 初始化 App Router 项目 |
| `--api` | 初始化仅包含路由处理器的项目 |
| `--src-dir` | 将项目代码初始化到 `src/` 目录 |
| `--rspack` | 启用 Rspack 作为打包器 |
| `--import-alias <alias-to-configure>` | 指定导入别名（默认 "@/\*"） |
| `--empty` | 初始化空项目 |
| `--use-npm` | 明确指定 CLI 使用 npm 初始化应用 |
| `--use-pnpm` | 明确指定 CLI 使用 pnpm 初始化应用 |
| `--use-yarn` | 明确指定 CLI 使用 Yarn 初始化应用 |
| `--use-bun` | 明确指定 CLI 使用 Bun 初始化应用 |
| `-e` 或 `--example [name] [github-url]` | 指定用于初始化应用的示例 |
| `--example-path <path-to-example>` | 单独指定示例路径 |
| `--reset-preferences` | 明确指定 CLI 重置已保存的偏好设置 |
| `--skip-install` | 明确指定 CLI 跳过安装依赖包 |
| `--disable-git` | 明确指定 CLI 禁止初始化 Git |
| `--agents-md` | 包含用于指导编码智能体的 `AGENTS.md`（默认） |
| `--agent-feedback` | 准备匿名的 Next.js 反馈以供你审核 |
| `--no-agent-feedback` | 不准备供你审核的匿名 Next.js 反馈 |
| `--yes` | 所有选项均采用之前的偏好设置或默认值 |

## 示例 {#examples}

### 使用默认模板 {#with-the-default-template}

要使用默认模板创建新应用，请在终端中运行以下命令：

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

安装时，你将看到以下提示：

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

完成这些提示后，`create-next-app` 会创建以项目名称命名的文件夹，并安装所需依赖。

### 代码检查工具选项 {#linter-options}

**ESLint**：传统且最流行的 JavaScript 代码检查工具，包含来自 `@next/eslint-plugin-next` 的 Next.js 专用规则。

**Biome**：快速、现代的代码检查和格式化工具，结合了 ESLint 和 Prettier 的功能。内置对 Next.js 和 React 领域的支持，以实现最佳性能。

**None**：完全跳过代码检查工具的配置。你随时可以在之后添加代码检查工具。

回答完提示问题后，将按照你选择的配置创建新项目。

### 使用 Next.js 官方示例 {#with-an-official-nextjs-example}

要使用 Next.js 官方示例创建新应用，请使用 `--example` 参数。例如：

```bash package="pnpm"
pnpm create next-app --example [example-name] [your-project-name]
```

```bash package="npm"
npx create-next-app@latest --example [example-name] [your-project-name]
```

```bash package="yarn"
yarn create next-app --example [example-name] [your-project-name]
```

```bash package="bun"
bun create next-app --example [example-name] [your-project-name]
```

你可以在 [Next.js 仓库](https://github.com/vercel/next.js/tree/canary/examples)中查看所有可用示例及其设置说明。

### 使用任意 GitHub 公开示例 {#with-any-public-github-example}

要使用任意 GitHub 公开示例创建新应用，请将 GitHub 仓库的 URL 传给 `--example` 选项。例如：

```bash package="pnpm"
pnpm create next-app --example "https://github.com/.../" [your-project-name]
```

```bash package="npm"
npx create-next-app@latest --example "https://github.com/.../" [your-project-name]
```

```bash package="yarn"
yarn create next-app --example "https://github.com/.../" [your-project-name]
```

```bash package="bun"
bun create next-app --example "https://github.com/.../" [your-project-name]
```
