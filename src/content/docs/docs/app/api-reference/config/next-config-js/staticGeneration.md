---
title: "staticGeneration*"
slug: "docs/app/api-reference/config/next-config-js/staticGeneration"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/staticGeneration"
sourceHash: "35294c91035f15640dd235543ebb3a993f607101c6985244e4d48cfeb87158c9"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`staticGeneration*` 选项允许为高级用例配置静态生成（Static Generation）过程。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    staticGenerationRetryCount: 1,
    staticGenerationMaxConcurrency: 8,
    staticGenerationMinPagesPerWorker: 25,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
const nextConfig = {
  experimental: {
    staticGenerationRetryCount: 1,
    staticGenerationMaxConcurrency: 8,
    staticGenerationMinPagesPerWorker: 25,
  },
}

module.exports = nextConfig
```

## 配置选项 {#config-options}

可以使用以下选项：

- `staticGenerationRetryCount`：页面生成失败后，在使构建失败前进行重试的次数。
- `staticGenerationMaxConcurrency`：每个 worker 处理的最大页面数量。
- `staticGenerationMinPagesPerWorker`：启动新 worker 前需要处理的最少页面数量。
