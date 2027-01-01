---
title: "useLightningcss"
slug: "docs/pages/api-reference/config/next-config-js/useLightningcss"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/useLightningcss"
sourceHash: "e5b558f6733ccf15fd46a9c2827349bf23e077a9c22523991addac36ebe0eb02"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

实验性支持在 webpack 中使用 [Lightning CSS](https://lightningcss.dev)。Lightning CSS 是使用 Rust 编写的快速 CSS 转换器和最小化工具。

如果未设置此选项，使用 webpack 的 Next.js 默认采用 [PostCSS](https://postcss.org/) 和 [`postcss-preset-env`](https://www.npmjs.com/package/postcss-preset-env)。

从 Next.js 14.2 开始，Turbopack 默认使用 Lightning CSS。此配置选项对 Turbopack 无效，Turbopack 始终使用 Lightning CSS。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    useLightningcss: false, // default, ignored on Turbopack
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    useLightningcss: true, // disables PostCSS on webpack
  },
}

module.exports = nextConfig
```

## `lightningCssFeatures` {#lightningcssfeatures}

默认情况下，Lightning CSS 根据 [browserslist](https://browsersl.ist/) 目标决定转换哪些 CSS 特性。`lightningCssFeatures` 选项可以覆盖该行为，强制始终转换（`include`）或从不转换（`exclude`）特定特性，而不考虑浏览器支持情况。

这既适用于 webpack（启用 `useLightningcss` 时），也适用于 Turbopack。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    useLightningcss: true,
    lightningCssFeatures: {
      // Always transpile these features, even if targets support them
      include: ['light-dark', 'oklab-colors'],
      // Never transpile these features, even if targets don't support them
      exclude: ['nesting'],
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    useLightningcss: true,
    lightningCssFeatures: {
      // Always transpile these features, even if targets support them
      include: ['light-dark', 'oklab-colors'],
      // Never transpile these features, even if targets don't support them
      exclude: ['nesting'],
    },
  },
}

module.exports = nextConfig
```

### 选项 {#options}

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `include` | `string[]` | 始终转换的特性，不考虑浏览器目标。 |
| `exclude` | `string[]` | 从不转换的特性，即使浏览器目标需要转换。 |

### 可用特性 {#available-features}

单独的特性：

| 特性名称 | 说明 |
| --- | --- |
| `nesting` | [CSS 嵌套](https://drafts.csswg.org/css-nesting/) |
| `not-selector-list` | 包含多个选择器的 `:not` |
| `dir-selector` | `:dir()` 选择器 |
| `lang-selector-list` | 包含多种语言的 `:lang()` |
| `is-selector` | `:is()` 选择器 |
| `text-decoration-thickness-percent` | `text-decoration-thickness` 中的百分比值 |
| `media-interval-syntax` | 媒体查询范围区间语法 |
| `media-range-syntax` | 媒体查询范围语法（`width >= 600px`） |
| `custom-media-queries` | `@custom-media` 规则 |
| `clamp-function` | `clamp()` 函数 |
| `color-function` | `color()` 函数 |
| `oklab-colors` | `oklab()` 和 `oklch()` 色彩 |
| `lab-colors` | `lab()` 和 `lch()` 色彩 |
| `p3-colors` | Display P3 色彩 |
| `hex-alpha-colors` | 含 alpha 通道的 4 位和 8 位十六进制颜色 |
| `space-separated-color-notation` | 空格分隔的颜色表示法（`rgb(0 0 0)`） |
| `font-family-system-ui` | `system-ui` 字体族 |
| `double-position-gradients` | 双位置渐变色标 |
| `vendor-prefixes` | 带厂商前缀的属性和值 |
| `logical-properties` | 逻辑属性和值 |
| `light-dark` | `light-dark()` 颜色函数 |

组合分组（一次启用多个特性的简写）：

| 分组名称 | 包含 |
| --- | --- |
| `selectors` | `nesting`、`not-selector-list`、`dir-selector`、`lang-selector-list`、`is-selector` |
| `media-queries` | `media-interval-syntax`、`media-range-syntax`、`custom-media-queries` |
| `colors` | `color-function`、`oklab-colors`、`lab-colors`、`p3-colors`、`hex-alpha-colors`、`space-separated-color-notation`、`light-dark` |

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `16.2.0` | 新增 `lightningCssFeatures`。 |
| `15.1.0` | Turbopack 移除对 `useSwcCss` 的支持。 |
| `14.2.0` | Turbopack 的默认 CSS 处理器由 `@swc/css` 改为 Lightning CSS。Turbopack 开始忽略 `useLightningcss`，并添加旧版 `experimental.turbo.useSwcCss` 选项。 |
