---
title: "配置"
slug: "docs/app/api-reference/adapters/configuration"
original: "https://nextjs.org/docs/app/api-reference/adapters/configuration"
sourceHash: "1a9082afd0c6494c4e81e8f54b0c8a710014f67f94ca50cffc356a457443db32"
---

要使用适配器，请在 `adapterPath` 中指定适配器模块的路径：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  adapterPath: require.resolve('./my-adapter.js'),
}

module.exports = nextConfig
```

也可以设置 `NEXT_ADAPTER_PATH`，以便在部署平台上实现零配置使用。
