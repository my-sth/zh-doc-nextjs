---
title: "authInterrupts"
slug: "docs/app/api-reference/config/next-config-js/authInterrupts"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/authInterrupts"
sourceHash: "ba5c966a8e32f057aceb4efb33c4ac80e208b61d9200ada15097b7a8985e5c8f"
---

> **Canary 功能：** 此功能目前在 canary 发布渠道中可用，可能发生变化。可以通过[升级 Next.js](/zh-doc-nextjs/docs/app/getting-started/upgrading/#canary-version)来尝试，并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`authInterrupts` 配置选项允许在应用中使用 [`forbidden`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/) 和 [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) API。这些函数仍处于实验阶段，因此必须在 `next.config.js` 文件中启用 `authInterrupts` 选项才能使用它们：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    authInterrupts: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  experimental: {
    authInterrupts: true,
  },
}
```

- [forbidden](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)：forbidden 函数的 API 参考。
- [unauthorized](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/)：unauthorized 函数的 API 参考。
- [forbidden.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/forbidden/)：forbidden.js 特殊文件的 API 参考。
- [unauthorized.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/unauthorized/)：unauthorized.js 特殊文件的 API 参考。
