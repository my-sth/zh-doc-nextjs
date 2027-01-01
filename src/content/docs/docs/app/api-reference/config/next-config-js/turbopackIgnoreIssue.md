---
title: "turbopack.ignoreIssue"
slug: "docs/app/api-reference/config/next-config-js/turbopackIgnoreIssue"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackIgnoreIssue"
sourceHash: "5cb8bc7106b5ba2d70c00626fd8e859c784d036770f7c23d55304feb73200ddd"
---

`turbopack.ignoreIssue` 选项允许过滤特定的 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 错误和警告，使其不出现在 CLI 输出或错误覆盖层中。这适合屏蔽不会影响应用的已知警告，例如有意不解析的可选依赖。

此选项仅在使用 Turbopack（`next dev --turbopack`）时可用。

## 用法 {#usage}

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/vendor/**',
      },
    ],
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/vendor/**',
      },
    ],
  },
}

module.exports = nextConfig
```

## 选项 {#options}

`ignoreIssue` 数组中的每条规则都是具有以下字段的对象：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| [`path`](#path) | `string \| RegExp` | 是 | 匹配问题的文件路径 |
| [`title`](#title) | `string \| RegExp` | 否 | 匹配问题的标题 |
| [`description`](#description) | `string \| RegExp` | 否 | 匹配问题的描述 |

当某个问题匹配规则的 `path` **以及**所有其他指定字段时，它会被屏蔽。如果仅提供 `path`，则会屏蔽来自匹配文件的所有问题。

> **提示：** 问题标题和描述可能随 Turbopack 版本发生变化。`path` 字段通常较稳定，但不保证所有问题类型都保持一致。如果可能，优先使用更具体的 `path` 模式，而非匹配 `title` 或 `description`。

### `path` {#path}

匹配问题来源文件路径的 **glob 模式**（字符串时）或**正则表达式**。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    ignoreIssue: [
      // Glob pattern: suppress issues from any file under vendor/
      { path: '**/vendor/**' },
      // RegExp: suppress issues from files matching a pattern
      { path: /node_modules\/legacy-lib/ },
    ],
  },
}
```

### `title` {#title}

匹配问题标题的**精确字符串**（字符串时）或**正则表达式**。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/src/**',
        title: /^Module not found/,
      },
    ],
  },
}
```

### `description` {#description}

匹配问题描述的**精确字符串**（字符串时）或**正则表达式**。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/src/**',
        description: /Cannot find module 'optional-dep'/,
      },
    ],
  },
}
```

## 示例 {#examples}

### 屏蔽可选依赖的警告 {#suppressing-warnings-for-optional-dependencies}

如果代码在可选的 `require()` 调用外使用 `try/catch`，Turbopack 可能报告 "Module not found" 警告。可以屏蔽它：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/lib/optional-feature/**',
        title: /^Module not found/,
      },
    ],
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    ignoreIssue: [
      {
        path: '**/lib/optional-feature/**',
        title: /^Module not found/,
      },
    ],
  },
}

module.exports = nextConfig
```

### 组合多个规则 {#combining-multiple-rules}

可以指定多个规则来屏蔽不同的问题：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    ignoreIssue: [
      { path: '**/vendor/**' },
      { path: '**/legacy/**', title: /^Module not found/ },
      { path: /generated\//, description: /expected identifier/ },
    ],
  },
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.2.0` | 引入 `turbopack.ignoreIssue`。 |

## 后续步骤 {#next-steps}

进一步了解 Turbopack 配置。

- [turbopack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)：使用 Turbopack 专用选项配置 Next.js。
- [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)：Turbopack 是内置于 Next.js 中、使用 Rust 编写的增量打包器，针对 JavaScript 和 TypeScript 进行了优化。
