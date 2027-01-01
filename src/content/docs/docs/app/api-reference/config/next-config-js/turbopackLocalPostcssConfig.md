---
title: "turbopackLocalPostcssConfig"
slug: "docs/app/api-reference/config/next-config-js/turbopackLocalPostcssConfig"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackLocalPostcssConfig"
sourceHash: "1b56c6501839e38d5ec8f5ae00078c1a7681c8d65e0779446224f11cacdc7397"
---

`turbopackLocalPostcssConfig` 选项更改 Turbopack 解析 `postcss.config.js` 文件的方式。启用时，Turbopack 首先从 CSS 文件自身所在目录开始查找配置，然后回退到项目根目录。默认情况下，Turbopack 首先检查项目根目录，这意味着根目录级别的 `postcss.config.js` 始终优先于子目录中的配置。

此选项仅在使用 Turbopack（`next dev` 或 `next build`）时相关。

## 用法 {#usage}

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackLocalPostcssConfig: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackLocalPostcssConfig: true,
  },
}

module.exports = nextConfig
```

## 行为 {#behavior}

| 设置 | 配置解析顺序 |
| --- | --- |
| `false`（默认） | 项目根目录 → CSS 文件所在目录 |
| `true` | CSS 文件所在目录 → 项目根目录 |

默认行为下，项目根目录中的 `postcss.config.js` 用于所有 CSS 文件，只有不存在根目录配置时才会应用各目录的配置。启用 `turbopackLocalPostcssConfig` 会反转此行为：各目录的配置优先，根目录的配置作为回退。

## 示例 {#example}

这对于不同目录需要不同 PostCSS 转换的项目很有用，例如包含多个应用或设计系统包的 monorepo：

```
my-app/
├── postcss.config.js          ← fallback (applied if no local config is found)
├── app/
│   └── page.module.css        ← uses root config
└── packages/
    └── ui/
        ├── postcss.config.js  ← takes precedence for files in this directory
        └── button.module.css  ← uses packages/ui/postcss.config.js
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 引入 `turbopackLocalPostcssConfig`。 |
