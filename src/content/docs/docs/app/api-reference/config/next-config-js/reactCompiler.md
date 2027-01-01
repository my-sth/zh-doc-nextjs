---
title: "reactCompiler"
slug: "docs/app/api-reference/config/next-config-js/reactCompiler"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler"
sourceHash: "fd73bcf729013c8726327c8ee9021bb591e37560ac018e8d034aeb859b05200a"
---

Next.js 支持 [React Compiler](https://react.dev/learn/react-compiler/introduction)，该工具旨在通过自动优化组件渲染来提升性能，从而减少使用 `useMemo` 和 `useCallback` 进行手动记忆化的需要。

Next.js 包含一个用 SWC 编写的自定义性能优化机制，使 React Compiler 更高效。Next.js 不会对每个文件运行编译器，而是分析项目，仅将 React Compiler 应用于相关文件。与单独使用 Babel 插件相比，这避免了不必要的工作，使构建更快。

## 工作原理 {#how-it-works}

React Compiler 通过 Babel 插件运行。为保持构建速度，Next.js 使用自定义 SWC 优化，仅将 React Compiler 应用于相关文件，例如包含 JSX 或 React Hooks 的文件。

这样不必编译所有内容，性能开销也保持在最低限度。与默认基于 Rust 的编译器相比，你可能仍会发现构建略慢，但影响较小，且仅限局部。

要使用它，请安装 `babel-plugin-react-compiler`：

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

然后在 `next.config.js` 中添加 `reactCompiler` 选项：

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

## 注解 {#annotations}

可以将编译器配置为主动选择加入（opt-in）模式：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: {
    compilationMode: 'annotation',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: {
    compilationMode: 'annotation',
  },
}

module.exports = nextConfig
```

然后，使用 React 提供的 `"use memo"` 指令标记特定组件或 Hook，选择加入优化：

```ts filename="app/page.tsx" switcher
export default function Page() {
  'use memo'
  // ...
}
```

```js filename="app/page.js" switcher
export default function Page() {
  'use memo'
  // ...
}
```

> **注意：** 也可以使用 React 提供的 `"use no memo"` 指令实现相反的效果，使组件或 Hook 退出优化。

## 现有记忆化保证 {#existing-memoization-guarantees}

可以配置编译器是否保留 `useMemo`、`useCallback` 和 `React.memo` 提供的现有记忆化保证：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: {
    environment: {
      enablePreserveExistingMemoizationGuarantees: false,
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: {
    environment: {
      enablePreserveExistingMemoizationGuarantees: false,
    },
  },
}

module.exports = nextConfig
```

省略该配置时，Next.js 会使用当前 React Compiler 实现的默认值。由于不同编译器实现和版本的默认值可能不同，请显式设置此选项，以确保行为一致。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.0.0` | `reactCompiler` 成为稳定功能，从 `experimental.reactCompiler` 移至顶层 `reactCompiler` 选项。 |
