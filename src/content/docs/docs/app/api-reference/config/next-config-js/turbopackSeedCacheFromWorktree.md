---
title: "turbopackSeedCacheFromWorktree"
slug: "docs/app/api-reference/config/next-config-js/turbopackSeedCacheFromWorktree"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackSeedCacheFromWorktree"
sourceHash: "0a33b582e1262eac175fdcc59fec1768efc317f59c809f7d0a18bf20998713f4"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackSeedCacheFromWorktree` 选项允许新的 [git worktree](https://git-scm.com/docs/git-worktree) 使用热的 [Turbopack 文件系统缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/) 启动。对于尚无缓存的 worktree，当 `next dev` 或 `next build` 启动时，Next.js 会使用同一仓库另一个检出工作区中最近使用的缓存进行初始化，从而避免该 worktree 的首次运行从冷缓存开始。

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackSeedCacheFromWorktree: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackSeedCacheFromWorktree: true,
  },
}

module.exports = nextConfig
```

## 参考 {#reference}

`turbopackSeedCacheFromWorktree` 为布尔值，默认 `false`。当 `next dev` 和 `next build` 使用 Turbopack 时，该选项均适用。

## 工作原理 {#how-it-works}

缓存初始化是在开发服务器或构建启动时执行的一次性复制操作。它不会使各 worktree 共享同一份缓存。

1. **仅在关联 worktree 中运行。** Next.js 查找只有关联 worktree 才有的 `.git` 文件（而不是 `.git` 目录），再根据其中的 `gitdir:` 行找到主仓库。在主要检出工作区中，该选项无作用。
2. **仅在 worktree 尚无缓存时运行。** 如果该 worktree 对应当前 Next.js 版本的缓存已有条目，则跳过初始化。
3. **选择最近使用的缓存。** Next.js 在主检出工作区和该仓库的其他每个关联 worktree 中检查相同项目路径、相同缓存版本的缓存，使用最近写入的缓存进行初始化。
4. **通过链接代替复制。** 不可变缓存文件使用硬链接，因此初始化后的 worktree 起初与源缓存共享磁盘空间。随着缓存不断更新，两份副本会逐渐分化。

> **提示：**
>
> - 只有通过 `turbopackFileSystemCacheForDev` 或 `turbopackFileSystemCacheForBuild` 为当前命令启用文件系统缓存，该选项才有用。
> - 初始化之后，两份缓存彼此独立。不再同步，随着时间推移，两份副本会逐渐分化，共享的部分越来越少。
> - 源缓存必须由相同版本的 Next.js 写入，其他版本的缓存会被忽略。
> - 硬链接无法跨文件系统。如果 worktree 和源检出工作区位于不同卷，初始化会失败并发出警告，worktree 从冷缓存启动。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 新增 `experimental.turbopackSeedCacheFromWorktree` 配置。 |

- [turbopackFileSystemCache](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)：了解如何启用和配置 Turbopack 构建的文件系统缓存。
- [turbopackGc](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackGc/)：配置 Turbopack 从内存及持久化缓存中移除不可达的工作结果。
