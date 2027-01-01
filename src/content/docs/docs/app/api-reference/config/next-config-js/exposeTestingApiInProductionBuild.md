---
title: "exposeTestingApiInProductionBuild"
slug: "docs/app/api-reference/config/next-config-js/exposeTestingApiInProductionBuild"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/exposeTestingApiInProductionBuild"
sourceHash: "cf3dc60c6e97591f9d0a29f1c42a1ba4f0bae2b35f5ffb7931e34169e88e931f"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

使用 `experimental.exposeTestingApiInProductionBuild` 可以在生产构建中包含 Instant Navigation（即时导航）测试 API。[`@next/playwright` 中的 `instant()` 辅助函数](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 使用该 API 暂停请求时生成的内容，以便端到端测试对立即可用的 UI 进行断言。

请仅在专用测试构建中启用该选项：

```ts filename="next.config.ts" switcher highlight={3,8}
import type { NextConfig } from 'next'

const exposeTestingApi = process.env.EXPOSE_TESTING_API === '1'

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={1,7}
const exposeTestingApi = process.env.EXPOSE_TESTING_API === '1'

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
}

module.exports = nextConfig
```

构建并启动测试服务器时，请设置 `EXPOSE_TESTING_API=1`。

```bash filename="Terminal"
EXPOSE_TESTING_API=1 pnpm build
EXPOSE_TESTING_API=1 pnpm start
```

服务器启动时会重新加载 `next.config`，因此运行 `next start` 时也要保持该选项启用。如果启动时禁用该选项，`instant()` 会允许初始页面加载渲染请求时生成的内容，同时继续暂停客户端导航。

仅为 `next start` 设置条件不会向已有构建添加测试 API。

## 参考 {#reference}

| 值 | 行为 |
| --- | --- |
| `false` 或未设置 | 从生产构建中排除测试 API。这是默认行为。 |
| `true` | 在生产构建中包含测试 API。 |

此选项要求启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。启用 Cache Components 时，开发构建会自动公开测试 API。

> **提示：** 不要在面向用户的生产部署中启用此选项。请仅用于本地生产构建、预览部署或其他端到端测试环境。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.2.0` | 引入 `experimental.exposeTestingApiInProductionBuild`。 |

## 相关内容 {#related}

了解如何检查和测试即时导航。

- [instant](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)：配置路由片段的即时导航验证。
- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：了解如何组织应用以预取和预渲染更多内容，实现即时页面加载和客户端导航。
- [Playwright](/zh-doc-nextjs/docs/app/guides/testing/playwright/)：了解如何在 Next.js 中配置 Playwright 进行端到端（E2E）测试。
