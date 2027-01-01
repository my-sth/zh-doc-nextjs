---
title: "turbopackGc"
slug: "docs/app/api-reference/config/next-config-js/turbopackGc"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackGc"
sourceHash: "d3f9e5dd633f3d9ff035fbc95dc7fc2d76da83b919714db1c1955f4c85e33232"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackGc` 选项控制 Turbopack 内存缓存及[持久化缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)的垃圾回收。垃圾回收默认启用。要禁用，请将选项设为 `false`：

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackGc: false,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackGc: false,
  },
}

module.exports = nextConfig
```

## 参考 {#reference}

`turbopackGc` 默认为 `true`，接受布尔值或对象：

| 值 | 说明 |
| --- | --- |
| `false` | 禁用垃圾回收。 |
| `true` | 按默认时间参数启用垃圾回收。 |
| `{ minProgressMs?, rootTtlMs? }` | 启用垃圾回收，并覆盖一个或多个默认时间参数。 |

启用后，Turbopack 会从内存和持久化缓存中移除不可达的工作结果。当 `next dev` 和 `next build` 使用 Turbopack 时，该选项均适用。

> **提示：**
>
> - 垃圾回收需要 [Turbopack 文件系统缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)。当前命令禁用缓存时，该选项不起作用。
> - 在长期运行的读写会话中，当 [`turbopackMemoryEviction`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackMemoryEviction/) 设为 `false` 时，Turbopack 会禁用垃圾回收。

### 选项 {#options}

对象形式接受以下属性：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `minProgressMs` | 非负 `number` | `100` | 一轮垃圾回收需要运行的最短时间，之后才会响应中断。 |
| `rootTtlMs` | 非负 `number` | `259200000`（3 天） | 垃圾回收根在未锚定状态下可保留的时长，之后 Turbopack 会将其移除。 |

以下配置让一轮垃圾回收在让出执行权之前至少运行 200 毫秒，并在一天后使未锚定的根过期：

```ts filename="next.config.ts" switcher highlight={5-8}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackGc: {
      minProgressMs: 200,
      rootTtlMs: 24 * 60 * 60 * 1000,
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4-7}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackGc: {
      minProgressMs: 200,
      rootTtlMs: 24 * 60 * 60 * 1000,
    },
  },
}

module.exports = nextConfig
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.5.0` | `experimental.turbopackGc` 默认启用。 |
| `v16.4.0` | 新增 `experimental.turbopackGc` 配置选项。 |

- [turbopackFileSystemCache](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)：了解如何启用和配置 Turbopack 构建的文件系统缓存。
- [turbopackMemoryEviction](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackMemoryEviction/)：了解如何控制 Turbopack 持久化缓存的内存淘汰策略。
