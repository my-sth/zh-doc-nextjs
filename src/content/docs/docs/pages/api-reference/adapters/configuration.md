---
title: "配置"
slug: "docs/pages/api-reference/adapters/configuration"
original: "https://nextjs.org/docs/pages/api-reference/adapters/configuration"
sourceHash: "4cb6fb60b9fa984d293d3ac2d5c43dcfe1368e7168d1cd695db00f5ba7c3be4f"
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
