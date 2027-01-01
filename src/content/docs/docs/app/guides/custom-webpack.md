---
title: "如何在 Next.js 中使用自定义 webpack 版本"
slug: "docs/app/guides/custom-webpack"
original: "https://nextjs.org/docs/app/guides/custom-webpack"
sourceHash: "db5a53b0e4a61cd3e466bbbf6873050eaa34aa39e61d8a0b8161a67c5e603441"
---

默认情况下，`--webpack` 使用 Next.js 内置的 webpack 版本。要改用应用内安装的 webpack，请在应用中安装 webpack，并在 `next dev` 或 `next build` 时传入 `--custom-webpack`。开发和生产命令应分别运行；`next dev` 会持续运行，直到被停止：

```bash package="pnpm"
pnpm add -D webpack@^5.98.0
pnpm next dev --custom-webpack
pnpm next build --custom-webpack
```

```bash package="npm"
npm install -D webpack@^5.98.0
npx next dev --custom-webpack
npx next build --custom-webpack
```

```bash package="yarn"
yarn add -D webpack@^5.98.0
yarn next dev --custom-webpack
yarn next build --custom-webpack
```

```bash package="bun"
bun add -D webpack@^5.98.0
bunx next dev --custom-webpack
bunx next build --custom-webpack
```

**使用自定义 webpack 版本的风险由你自行承担。** Next.js 不会校验所安装的 webpack 版本，也不保证与其他版本兼容。示例使用 `^5.98.0`；该特性已经在 webpack 5.98.0 和 5.111.0 上测试过。

在应用目录中运行安装命令。Next.js 求值 `next.config.js` 时，自定义版本已可使用，因此 webpack 配置和插件可以导入该版本。如果应用中未安装 webpack，`--custom-webpack` 会提示如何安装。

**使用限制提升（hoisting）的 pnpm：** 即使 pnpm 未提升 webpack，Next.js 仍会直接从应用中解析 webpack。不过，自定义 webpack 插件或其他工作区工具可能会从它们自身的包位置解析 webpack。如果因为你限制了 pnpm 的[依赖提升](https://pnpm.io/settings/node-modules#hoistpattern)而找不到它，请将 `webpack` 添加到工作区根目录 `pnpm-workspace.yaml` 中现有的 `hoistPattern`：

```yaml filename="pnpm-workspace.yaml"
hoistPattern:
  - '*eslint*' # Example existing pattern; keep your own patterns.
  - webpack
```

保留项目已有的其他匹配模式。如果使用 pnpm 默认的 `hoistPattern`（`['*']`），则无需此设置。如果此前使用 `hoist: false` 完全禁用了依赖提升，请先启用提升再使用 `hoistPattern`。详情参阅 [pnpm 的 node-modules 设置](https://pnpm.io/settings/node-modules)。
