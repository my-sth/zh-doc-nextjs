---
title: "Turbopack 内存淘汰"
slug: "docs/app/api-reference/config/next-config-js/turbopackMemoryEviction"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackMemoryEviction"
sourceHash: "47a680b67eb471384b40d2475a7dc8a710daa13b6f469d76a7c4f1e86fd948ca"
---

## 用法 {#usage}

`turbopackMemoryEviction` 控制 Turbopack 在启用持久化（文件系统）缓存时是否回收内存。Turbopack 将缓存快照写入磁盘后，可以「淘汰」这些数据的内存副本，并在需要时从磁盘重新加载。

目前有三个选项：

- `false`：从不淘汰。缓存数据在整个进程生命周期内保留在内存中。
- `'auto'`（默认值）：只有距离上次淘汰以来分配了足够多的内存，使本次淘汰值得执行时，才在保存快照后淘汰数据。它利用阈值及操作系统反馈的内存压力。
- `'full'`：每次保存到磁盘时，都从内存中淘汰所有可以淘汰的数据。

> **提示：** 该选项仅在 `next dev` 会话启用了[文件系统缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)时生效，因为淘汰依赖数据已经持久化到磁盘。目前处于实验阶段，正在积极开发中。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackMemoryEviction: 'auto',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackMemoryEviction: 'auto',
  },
}

module.exports = nextConfig
```

## 版本变化 {#version-changes}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | `turbopackMemoryEviction` 作为实验功能发布。 |
