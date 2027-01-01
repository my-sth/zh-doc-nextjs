---
title: "如何优化包打包"
slug: "docs/pages/guides/package-bundling"
original: "https://nextjs.org/docs/pages/guides/package-bundling"
sourceHash: "24dce6d5eb6c8dc3e75b902e4ac17b428101f3212424fe25f0d088b618ca868e"
---

打包是将应用代码及其依赖合并为面向客户端和服务端的优化输出文件的过程。较小的 bundle 加载更快，可以缩短 JavaScript 执行时间、改善 [Core Web Vitals（核心网页指标）](https://web.dev/articles/vitals)，并缩短服务端冷启动时间。

Next.js 会通过代码分割、tree-shaking 等技术自动优化 bundle。不过，在某些情况下可能需要手动优化。

有两种工具可用于分析应用的 bundle：

- [Next.js Bundle Analyzer（适用于 Turbopack）](#nextjs-bundle-analyzer)
- [`@next/bundle-analyzer` 插件（适用于 Webpack）](#nextbundle-analyzer-for-webpack)

本指南将逐一介绍如何使用这两个工具，以及如何[优化较大的 bundle](#optimizing-large-bundles)。

## Next.js Bundle Analyzer {#nextjs-bundle-analyzer}

> 自 v16.1 起可用。你可以在[专门的 GitHub Discussion](https://github.com/vercel/next.js/discussions/86731) 中提供反馈，也可以访问 [turbopack-bundle-analyzer-demo.vercel.sh](https://turbopack-bundle-analyzer-demo.vercel.sh/) 查看演示。

Next.js Bundle Analyzer 与 Turbopack 的模块图集成。你可以利用精确的导入追踪检查服务端和客户端模块，从而更轻松地定位较大的依赖。打开交互式 Bundle Analyzer 演示，探索模块图。

### 第一步：运行 Turbopack Bundle Analyzer {#step-1-run-the-turbopack-bundle-analyzer}

首先运行以下命令，在浏览器中打开交互式视图。

```bash filename="Terminal" package="npm"
npx next analyze
```

```bash filename="Terminal" package="yarn"
yarn next analyze
```

```bash filename="Terminal" package="pnpm"
pnpm next analyze
```

```bash filename="Terminal" package="bun"
bunx next analyze
```

### 第二步：筛选并检查模块 {#step-2-filter-and-inspect-modules}

在 UI 中，可以按照路由、环境（客户端或服务端）和类型（JavaScript、CSS、JSON）筛选，也可以按文件搜索：

:::info[原文视频]
Next.js bundle analyzer 界面操作演示：[在官网观看视频](https://nextjs.org/docs/pages/guides/package-bundling#step-2-filter-and-inspect-modules)。
:::

### 第三步：通过导入链追踪模块 {#step-3-trace-modules-with-import-chains}

矩形树图（treemap）将每个模块显示为矩形，矩形的面积代表模块大小。

点击模块即可查看其大小、检查完整的导入链，并准确了解它在应用中的使用位置：

:::info[原文图示]
Next.js Bundle Analyzer 导入链视图：[查看官网原图（浅色与深色主题）](https://nextjs.org/docs/pages/guides/package-bundling#step-3-trace-modules-with-import-chains)。
:::

### 第四步：将输出写入磁盘以便分享或比较差异 {#step-4-write-output-to-disk-for-sharing-or-diffing}

如果要与队友分享分析结果，或比较优化前后的 bundle 大小，可以跳过交互式视图，使用 `--output` 标志将分析保存为静态文件：

```bash filename="Terminal" package="npm"
npx next analyze --output
```

```bash filename="Terminal" package="yarn"
yarn next analyze --output
```

```bash filename="Terminal" package="pnpm"
pnpm next analyze --output
```

```bash filename="Terminal" package="bun"
bunx next analyze --output
```

此命令将输出写入 `.next/diagnostics/analyze`。可以将该目录复制到其他位置以比较结果：

```bash filename="Terminal"
cp -r .next/diagnostics/analyze ./analyze-before-refactor
```

### 导出分析数据 {#export-analysis-data}

> 自 v16.4 起可用。可以在[专门的 GitHub Discussion](https://github.com/vercel/next.js/discussions/86731) 中提供反馈，也可以访问 [turbopack-bundle-analyzer-demo.vercel.sh](https://turbopack-bundle-analyzer-demo.vercel.sh/) 查看演示。

使用 `next analyze export` 将保存的快照以 JSON Lines 格式流式输出给脚本或 AI 工具，无需重新构建或启动服务端：

```bash filename="Terminal" package="npm"
npx next analyze --output --snapshot before
npx next analyze export --snapshot before > bundle-graph.jsonl
```

```bash filename="Terminal" package="yarn"
yarn next analyze --output --snapshot before
yarn next analyze export --snapshot before > bundle-graph.jsonl
```

```bash filename="Terminal" package="pnpm"
pnpm next analyze --output --snapshot before
pnpm next analyze export --snapshot before > bundle-graph.jsonl
```

```bash filename="Terminal" package="bun"
bunx next analyze --output --snapshot before
bunx next analyze export --snapshot before > bundle-graph.jsonl
```

导出选项参阅 [CLI 参考](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-analyze-export-options)。

> Bundle Analyzer 还提供更多选项，完整列表请查阅 Next.js CLI 参考文档。

### 让 AI Agent 访问 Bundle Analyzer {#give-your-ai-agent-access-to-the-bundle-analyzer}

[`next-bundle-optimizer`](https://www.skills.sh/vercel/next.js/next-bundle-optimizer) Skill 让 AI Agent 可以访问 Turbopack bundle 分析器所用的数据，自动找出影响站点初始加载性能的大型客户端 bundle 的来源。

首先，安装 Skill：

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-bundle-optimizer
```

然后向 Agent 提供提示词。在仅审计模式下，它会生成报告而不作任何修改：

```prompt
Use the next-bundle-optimizer skill to produce a report of the initial load performance of this site.
```

你也可以让 Agent 修复发现的问题，它会根据调查结果优化站点。或者在提示词中指定某个路由，让它集中优化该路由。

## Webpack 的 `@next/bundle-analyzer` {#nextbundle-analyzer-for-webpack}

[`@next/bundle-analyzer`](https://www.npmjs.com/package/@next/bundle-analyzer) 是一个帮助管理应用 bundle 大小的插件。它为各个包及其依赖的大小生成可视化报告。你可以利用这些信息移除较大的依赖、拆分代码或[懒加载](/zh-doc-nextjs/docs/app/guides/lazy-loading/)代码。

### 第一步：安装 {#step-1-installation}

运行以下命令安装插件：

```bash package="pnpm"
pnpm add @next/bundle-analyzer
```

```bash package="npm"
npm install @next/bundle-analyzer
```

```bash package="yarn"
yarn add @next/bundle-analyzer
```

```bash package="bun"
bun add @next/bundle-analyzer
```

然后，将 bundle analyzer 的配置添加到 `next.config.js` 中。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {}

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer(nextConfig)
```

### 第二步：生成报告 {#step-2-generating-a-report}

运行以下命令分析 bundle：

```bash
ANALYZE=true npm run build
# or
ANALYZE=true yarn build
# or
ANALYZE=true pnpm build
```

报告会在浏览器中打开三个新标签页，供你检查。

## 优化较大的 bundle {#optimizing-large-bundles}

找出较大的模块之后，解决方案取决于使用场景。下面介绍常见原因及其修复方式：

### 具有大量导出的包 {#packages-with-many-exports}

如果使用导出数百个模块的包（例如图标库和工具函数库），可以通过 `next.config.js` 文件中的 [`optimizePackageImports`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/optimizePackageImports/) 选项优化这些导入的解析方式。该选项只加载你*实际使用*的模块，同时保留编写包含多个具名导出的 import 语句的便利。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['icon-library'],
  },
}

module.exports = nextConfig
```

> **须知：** Next.js 也会自动优化某些库，因此无需将这些库添加至 `optimizePackageImports` 列表。参阅支持的包的[完整列表](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/optimizePackageImports/)。

### 繁重的客户端工作 {#heavy-client-workloads}

客户端 bundle 过大的常见原因，是在客户端组件中进行开销较高的渲染工作。这通常发生于仅用于将数据转换为 UI 的库，例如语法高亮、图表渲染或 Markdown 解析。

如果这些工作不需要浏览器 API 或用户交互，就可以在服务端组件中运行。

在此示例中，基于 Prism 的高亮器运行在客户端组件中。尽管最终输出只是一个 `<code>` 块，但整个高亮库都会被打包到客户端 JavaScript bundle 中：

```tsx filename="app/blog/[slug]/page.tsx"
'use client'

import Highlight from 'prism-react-renderer'
import theme from 'prism-react-renderer/themes/github'

export default function Page() {
  const code = `export function hello() {
    console.log("hi")
  }`

  return (
    <article>
      <h1>Blog Post Title</h1>

      {/* The prism package and its tokenization logic are shipped to the client */}
      <Highlight code={code} language="tsx" theme={theme}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={className} style={style}>
            <code>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </article>
  )
}
```

这会增大 bundle，因为即使结果是静态 HTML，客户端也必须下载并执行高亮库。

改为将高亮逻辑移到服务端组件，在服务端渲染最终 HTML。客户端只会收到渲染后的标记内容。

```tsx filename="app/blog/[slug]/page.tsx"
import { codeToHtml } from 'shiki'

export default async function Page() {
  const code = `export function hello() {
    console.log("hi")
  }`

  // The Shiki package runs on the server and is never bundled for the client.
  const highlightedHtml = await codeToHtml(code, {
    lang: 'tsx',
    theme: 'github-dark',
  })

  return (
    <article>
      <h1>Blog Post Title</h1>

      {/* Client receives plain markup */}
      <pre>
        <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
      </pre>
    </article>
  )
}
```

### 未预打包的外部包 {#external-packages-that-arent-pre-bundled}

默认情况下，应用导入的包不会被打包。如果外部包没有预打包，例如从 monorepo 或 `node_modules` 中导入，则可能影响性能。

要打包特定的包，可以在 `next.config.js` 中使用 [`transpilePackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/transpilePackages/) 选项。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['package-name'],
}

module.exports = nextConfig
```

要自动打包所有的包，可以在 `next.config.js` 中使用 [`bundlePagesRouterDependencies`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/bundlePagesRouterDependencies/) 选项。该选项默认为 `false`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  bundlePagesRouterDependencies: true,
}

module.exports = nextConfig
```

### 将特定包排除在打包之外 {#opting-specific-packages-out-of-bundling}

如果发现某些包不应该包含在 bundle 中，则可以通过 `next.config.js` 中的 [`serverExternalPackages`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/serverExternalPackages/) 选项将特定包排除在自动打包之外：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Automatically bundle external packages:
  bundlePagesRouterDependencies: true,
  // Opt specific packages out of bundling:
  serverExternalPackages: ['package-name'],
}

module.exports = nextConfig
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 添加 `next analyze export` 和 `next-bundle-optimizer` Skill。 |

**延伸阅读**

进一步了解如何优化生产环境中的应用。

- [生产环境](/zh-doc-nextjs/docs/pages/guides/production-checklist/)：在将 Next.js 应用投入生产之前，确保最佳性能与用户体验的建议。
