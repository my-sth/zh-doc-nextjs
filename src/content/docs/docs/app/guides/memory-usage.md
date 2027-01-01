---
title: "优化内存使用"
slug: "docs/app/guides/memory-usage"
original: "https://nextjs.org/docs/app/guides/memory-usage"
sourceHash: "11d31cb1485bb69f2c48b77e85a4dfdc66a6cd179d8de139b6b9316cd688bfd2"
---

随着应用不断发展、功能日益丰富，在本地开发或创建生产构建时，它们可能需要更多资源。

下面探讨一些优化内存以及解决 Next.js 中常见内存问题的策略和技巧。

## 减少依赖数量 {#reduce-number-of-dependencies}

拥有大量依赖的应用会使用更多内存。

[Bundle Analyzer（打包分析器）](/zh-doc-nextjs/docs/app/guides/package-bundling/)可以帮助调查应用中可能能够移除的大型依赖，以改善性能和内存使用。

## 尝试 `experimental.webpackMemoryOptimizations` {#try-experimentalwebpackmemoryoptimizations}

从 `v15.0.0` 开始，可以在 `next.config.js` 文件中添加 `experimental.webpackMemoryOptimizations: true`，改变 Webpack 的行为，减少内存峰值使用量，但可能略微增加编译时间。

> **提示**：此功能目前仍处于实验阶段，需要先在更多项目中测试，但被认为风险较低。

## 使用 `--experimental-debug-memory-usage` 运行 `next build` {#run-next-build-with---experimental-debug-memory-usage}

从 `14.2.0` 开始，可运行 `next build --experimental-debug-memory-usage`，使 Next.js 在整个构建过程中持续输出有关内存使用情况的信息，例如堆使用量和垃圾回收统计数据。当内存使用量接近配置的限制时，还会自动生成堆快照。

> **提示**：此功能与 Webpack build worker 选项不兼容。如果没有自定义 Webpack 配置，该选项会自动启用。

## 记录堆内存分析数据 {#record-a-heap-profile}

要查找内存问题，可以使用 Node.js 记录堆内存分析数据（heap profile），然后将其加载至 Chrome DevTools，以识别潜在的内存泄漏来源。

在终端中启动 Next.js 构建时，向 Node.js 传递 `--heap-prof` 标志：

```sh
node --heap-prof node_modules/next/dist/bin/next build
```

构建结束时，Node.js 会创建一个 `.heapprofile` 文件。

在 Chrome DevTools 中，可以打开 Memory 选项卡，点击 “Load Profile” 按钮，将该文件可视化。

## 分析堆快照 {#analyze-a-snapshot-of-the-heap}

你可以使用检查器工具分析应用的内存使用情况。

运行 `next build` 或 `next dev` 命令时，在命令开头添加 `NODE_OPTIONS=--inspect`。这将在默认端口暴露 Inspector Agent。
如果希望在任何用户代码启动之前暂停，可以改为传入 `--inspect-brk`。进程运行时，可以使用 Chrome DevTools 等工具连接调试端口，记录并分析堆快照，查看哪些内存仍被保留。

从 `14.2.0` 开始，还可以带有 `--experimental-debug-memory-usage` 标志运行 `next build`，更方便地获取堆快照。

在该模式下运行时，可以随时向进程发送 `SIGUSR2` 信号，进程将生成一个堆快照。

堆快照会保存到 Next.js 应用的项目根目录，可加载至 Chrome DevTools 等任意堆分析工具，查看哪些内存仍被保留。此模式目前与 Webpack build worker 不兼容。

更多信息请参阅[如何记录并分析堆快照](https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots)。

## Webpack build worker {#webpack-build-worker}

Webpack build worker 允许在独立的 Node.js Worker 中运行 Webpack 编译，从而降低应用在构建期间的内存使用。

从 `v14.1.0` 开始，如果应用没有自定义 Webpack 配置，此选项默认启用。

如果使用较旧版本的 Next.js 或具有自定义 Webpack 配置，可以在 `next.config.js` 中设置 `experimental.webpackBuildWorker: true` 来启用该选项。

> **提示**：此功能可能无法兼容所有自定义 Webpack 插件。

## 禁用 Webpack 缓存 {#disable-webpack-cache}

[Webpack 缓存](https://webpack.js.org/configuration/cache/)会将生成的 Webpack 模块保存到内存中和/或磁盘上，以提高构建速度。这有助于改善性能，但也会增加应用保存缓存数据所需的内存。

你可以通过在应用中添加[自定义 Webpack 配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/webpack/)来禁用这种行为：

```js filename="next.config.mjs"
/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (
    config,
    { buildId, dev, isServer, defaultLoaders, nextRuntime, webpack }
  ) => {
    if (config.cache && !dev) {
      config.cache = Object.freeze({
        type: 'memory',
      })
    }
    // Important: return the modified config
    return config
  },
}

export default nextConfig
```

## 禁用静态分析 {#disable-static-analysis}

类型检查可能需要大量内存，尤其是在大型项目中。
不过，大多数项目都有专门的 CI runner 来处理此类任务。
当构建在 “Running TypeScript” 步骤出现内存不足问题时，可以在构建期间禁用此任务：

```js filename="next.config.mjs"
/** @type {import('next').NextConfig} */
const nextConfig = {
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

- [忽略 TypeScript 错误](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#disabling-typescript-errors-in-production)

请注意，这可能因类型错误而产生有缺陷的部署。
我们强烈建议仅在静态分析完成后，才将构建提升为生产版本。
如果部署到 Vercel，可以参考[预发布部署指南](https://vercel.com/docs/deployments/managing-deployments#staging-and-promoting-a-production-deployment)，了解如何在自定义任务成功完成后将构建提升为生产版本。

## 禁用 source map {#disable-source-maps}

在构建过程中生成 source map（源映射）会消耗额外的内存。

可以在 Next.js 配置中添加 `productionBrowserSourceMaps: false` 和 `experimental.serverSourceMaps: false`，以禁用 source map 的生成。

Next.js 默认会在 `next build` 的预渲染阶段使用 source map。
如果在该阶段持续遇到内存问题（“Generating static pages” 之后），可以尝试在 Next.js 配置中添加 `enablePrerenderSourceMaps: false`，从而禁用该阶段的 source map。

> **提示**：某些插件可能会开启 source map，需要通过自定义配置来关闭。

## Edge 内存问题 {#edge-memory-issues}

Next.js `v14.1.3` 修复了使用 Edge 运行时的一个内存问题。请更新至该版本或更高版本，看看是否能解决你的问题。

## 预加载入口 {#preloading-entries}

当 Next.js 服务器启动时，它会将每个页面的 JavaScript 模块预加载到内存中，而不是在请求时才加载。

这项优化能够加快响应速度，代价是更大的初始内存占用。

要禁用此优化，请将 `experimental.preloadEntriesOnStart` 标志设置为 `false`。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const config: NextConfig = {
  experimental: {
    preloadEntriesOnStart: false,
  },
}

export default config
```

```js filename="next.config.mjs" switcher
/** @type {import('next').NextConfig} */
const config = {
  experimental: {
    preloadEntriesOnStart: false,
  },
}

export default config
```

Next.js 不会卸载这些 JavaScript 模块，这意味着即使禁用该优化，如果最终所有页面都被请求过，你的 Next.js 服务器的内存占用最终也会相同。
