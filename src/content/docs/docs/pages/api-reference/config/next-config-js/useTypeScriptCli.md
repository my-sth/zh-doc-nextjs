---
title: "useTypeScriptCli"
slug: "docs/pages/api-reference/config/next-config-js/useTypeScriptCli"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/useTypeScriptCli"
sourceHash: "ef33043020d5de0cd041f364a3536829b527008c968e02b9c5832a1f4cd26afe"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

默认情况下，`next build` 运行项目本地的 `tsc` 命令，而不是加载 TypeScript JavaScript 编译器 API。这支持 TypeScript 6，并允许在 [TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) 的 JavaScript API 尚不可用时使用它。

在项目中安装 TypeScript 7：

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

CLI 检查器默认启用。若要改用 TypeScript JavaScript 编译器 API，请将 `experimental.useTypeScriptCli` 设为 `false`：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    useTypeScriptCli: false,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    useTypeScriptCli: false,
  },
}

module.exports = nextConfig
```

如果使用 TypeScript 7 时选择退出，由于 TypeScript JavaScript 编译器 API 不可用，`next build` 会退出。

## 行为 {#behavior}

- 运行检查器之前，Next.js 仍然会生成 `next-env.d.ts` 和路由类型，并应用推荐的 `tsconfig` 设置。
- TypeScript 诊断信息直接由 `tsc` 打印，不应用 Next.js 特有的代码片段提示与错误改写。
- 检查配置的 `tsconfig` 文件所选定的整个项目，包括其中包含的测试文件和 `.next/dev/types`。[ `--debug-build-paths`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-build-options) 选项不会限制这一集合，与 CLI 检查器一起使用时会产生警告。
- [`typescript.tsconfigPath`](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#custom-tsconfig-path) 选择传递给 `tsc` 的项目。
- [`typescript.ignoreBuildErrors`](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#disabling-typescript-errors-in-production) 跳过类型检查步骤，包括 CLI 检查器。

进一步了解[在 Next.js 中使用 TypeScript 7](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#using-typescript-7)。
