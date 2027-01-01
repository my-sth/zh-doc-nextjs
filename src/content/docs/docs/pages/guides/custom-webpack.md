---
title: "如何在 Next.js 中使用自定义 webpack 版本"
slug: "docs/pages/guides/custom-webpack"
original: "https://nextjs.org/docs/pages/guides/custom-webpack"
sourceHash: "6465bb2cb52b74fa7e534dc763185070d64827d616535224f009e8030a807f6b"
---

默认情况下，`--webpack` 使用 Next.js 内置的 webpack 版本。要改用应用中安装的 webpack，请先在应用中安装 webpack，然后向 `next dev` 或 `next build` 传递 `--custom-webpack`。请分别运行开发命令和生产命令；`next dev` 会持续运行直到被停止：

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

**使用自定义 webpack 版本的风险由你自行承担。** Next.js 不会验证已安装的 webpack 版本，也不保证与其他版本兼容。这些示例使用 `^5.98.0`；此功能已经通过 webpack 5.98.0 和 5.111.0 的测试。

请在应用目录下运行安装命令。Next.js 对 `next.config.js` 求值时，自定义版本已可用，因此 webpack 配置和插件可以导入它。如果应用中没有安装 webpack，`--custom-webpack` 会提示如何安装。

**使用限制提升（hoisting）的 pnpm：** 即使 pnpm 没有提升 webpack，Next.js 也会直接从应用中解析 webpack。然而，自定义 webpack 插件或其他工作区工具可能会从其自身的包位置解析 webpack。如果由于限制了 pnpm 的[依赖提升](https://pnpm.io/settings/node-modules#hoistpattern)而无法找到 webpack，请将 `webpack` 添加到工作区根目录 `pnpm-workspace.yaml` 中现有的 `hoistPattern`：

```yaml filename="pnpm-workspace.yaml"
hoistPattern:
  - '*eslint*' # Example existing pattern; keep your own patterns.
  - webpack
```

保留项目已使用的其他模式。如果使用 pnpm 默认的 `hoistPattern`（`['*']`），则不需要此设置。如果通过 `hoist: false` 完全禁用了提升，使用 `hoistPattern` 前请先启用提升。详情参见 [pnpm 的 node-modules 设置](https://pnpm.io/settings/node-modules)。
