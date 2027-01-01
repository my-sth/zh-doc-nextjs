---
title: "turbopackPluginRuntimeStrategy"
slug: "docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy"
sourceHash: "ff7b9435a82cd2ab8ce73e40c676f7bdeea50fd17c66bfd0046bc8a7b26386b9"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackPluginRuntimeStrategy` 选项用于选择 Turbopack 在子进程还是工作线程中执行 Node.js 求值。

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
}

module.exports = nextConfig
```

该运行时执行基于 Node.js 的工具，包括 [webpack loader](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders)、Babel 和 PostCSS。

## 参考 {#reference}

| 值 | 是否默认 | 说明 |
| --- | --- | --- |
| `'childProcesses'` | 是 | 在子进程池中执行 Node.js 求值，并通过 socket 与它们通信。 |
| `'workerThreads'` | 否 | 在 Next.js 进程内的工作线程中执行 Node.js 求值。与子进程池相比，这可能减少内存和 CPU 开销。 |
| `'forceWorkerThreads'` | 否 | 即使当前 Node.js 版本受到下文所述工作线程退出问题的影响，也使用工作线程。这可能导致进程异常终止。 |

## Node.js 兼容性 {#nodejs-compatibility}

在 Node.js 24.13.1 及更高版本上，存在一个 [Node.js 工作线程退出清理问题](https://github.com/nodejs/node/issues/65100)：当工作线程退出时，如果原生 addon 仍有活跃的 Node-API 线程安全函数，进程可能异常终止。

在受影响的 Node.js 版本中，将 `turbopackPluginRuntimeStrategy` 设为 `'workerThreads'` 时，Next.js 会打印警告并回退到 `'childProcesses'`。设为 `'forceWorkerThreads'` 可绕过回退，但存在进程异常终止的风险。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.4.0` | 新增 `experimental.turbopackPluginRuntimeStrategy` 配置选项。 |

- [turbopack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)：使用 Turbopack 专用选项配置 Next.js。
