---
title: "Turbopack 文件系统缓存"
slug: "docs/app/api-reference/config/next-config-js/turbopackFileSystemCache"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache"
sourceHash: "ff5b333887b3c6a5b265d50e9375f1ea9dac74da67ce9ae49da43000ae6a104c"
---

## 用法 {#usage}

Turbopack 文件系统缓存允许 Turbopack 在多次 `next dev` 或 `next build` 命令之间减少重复工作。启用后，Turbopack 会在两次运行之间保存及恢复 `.next` 目录下的数据，可以大幅加速后续构建和开发会话。

两个选项控制缓存，一个针对 `next dev`，另一个针对 `next build`。两者默认均启用：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
  },
}

module.exports = nextConfig
```

## 选项 {#options}

- **`turbopackFileSystemCacheForDev`**（默认：`true`）：将 Turbopack 为 `next dev` 执行的工作缓存到 `.next/dev/cache/turbopack`。重新启动开发服务器时复用之前的编译结果。
- **`turbopackFileSystemCacheForBuild`**（默认：`true`）：将 Turbopack 为 `next build` 执行的工作缓存到 `.next/cache/turbopack`。后续构建以热缓存启动。参阅[构建环境](#build-environments)。

将任一选项设为 `false` 即可退出该缓存功能。

## 构建环境 {#build-environments}

构建缓存位于 `.next/cache`。只有每次构建前恢复该目录，才能加快构建速度。

- **自托管构建**：在多次构建间复用同一工作目录。容器化构建从干净的层开始，除非明确缓存或挂载 `.next/cache`，否则不会保留该目录。
- **CI 供应商**：为 `.next/cache` [配置构建缓存](/zh-doc-nextjs/docs/app/guides/ci-build-caching/)。

如果构建环境从不保留 `.next/cache`，请设置 `turbopackFileSystemCacheForBuild: false`，避免写入不会被读取的缓存。

## Git worktree {#git-worktrees}

每个 [git worktree](https://git-scm.com/docs/git-worktree) 都有自己的 `.next` 目录，因此新 worktree 通常从冷缓存启动。启用 [`turbopackSeedCacheFromWorktree`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackSeedCacheFromWorktree/)，可以使用同一仓库另一个检出工作区中最近使用的缓存，为新 worktree 初始化缓存。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 构建默认启用文件系统缓存 |
| `v16.1.0` | 开发默认启用文件系统缓存 |
| `v16.0.0` | 发布 Beta 版本，构建和开发使用独立标志 |
| `v15.5.0` | 持久化缓存在 canary 版本中作为实验功能发布 |

- [turbopackGc](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackGc/)：配置 Turbopack 从内存和持久化缓存中移除不可达的工作结果。
- [turbopackSeedCacheFromWorktree](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackSeedCacheFromWorktree/)：使用同一仓库的另一个检出工作区初始化新 Git worktree 中的 Turbopack 文件系统缓存，从而热启动。
