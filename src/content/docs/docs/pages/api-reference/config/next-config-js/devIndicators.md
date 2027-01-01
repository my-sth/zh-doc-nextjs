---
title: "devIndicators"
slug: "docs/pages/api-reference/config/next-config-js/devIndicators"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/devIndicators"
sourceHash: "d40f4cdb94520ee5737d2e3bf5603bf383bf969ab721267d2b34b975753eaa3e"
---

使用 `next.config` 中的 `devIndicators` 设置 Next.js 开发指示器的初始位置，或在空闲时隐藏它。

参见 [Next.js DevTools 指南](/zh-doc-nextjs/docs/app/guides/devtools/)，了解如何打开 DevTools、移动指示器及折叠诊断徽标。

## 位置 {#position}

在 `next.config.ts` 中设置 `devIndicators.position`，选择指示器最初出现的位置。默认为 `bottom-left`。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: {
    position: 'bottom-right', // 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
  },
}

export default nextConfig
```

若要在浏览器中切换到其他角落，请拖动徽标或使用 [Position（位置）偏好设置](/zh-doc-nextjs/docs/app/guides/devtools/#position)。

## 隐藏指示器 {#hide-the-indicator}

要在空闲时隐藏指示器，请将 `devIndicators` 设置为 `false`。编译错误、运行时错误和 Insights 仍会显示，而且只要诊断徽标可见，就能打开 DevTools 菜单。若要在浏览器中暂时隐藏指示器，请使用偏好设置中的 [Show indicator（显示指示器）](/zh-doc-nextjs/docs/app/guides/devtools/#show-indicator)。

```ts filename="next.config.ts"
const nextConfig: NextConfig = {
  devIndicators: false,
}

export default nextConfig
```

## 故障排查 {#troubleshooting}

### 指示器未将路由标记为静态 {#indicator-not-marking-a-route-as-static}

关于 Static/Dynamic（静态/动态）标签及其与 Cache Components 的关系，参见 [DevTools 中的路由信息](/zh-doc-nextjs/docs/app/guides/devtools/#route-information)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | 移除 `appIsrStatus`、`buildActivity` 和 `buildActivityPosition` 选项。 |
| `v15.2.0` | 改进屏幕指示器，新增 `position` 选项。弃用 `appIsrStatus`、`buildActivity` 和 `buildActivityPosition` 选项。 |
| `v15.0.0` | 通过 `appIsrStatus` 选项新增静态路由屏幕指示器。 |
