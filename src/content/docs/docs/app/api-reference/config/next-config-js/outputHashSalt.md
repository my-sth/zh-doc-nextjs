---
title: "outputHashSalt"
slug: "docs/app/api-reference/config/next-config-js/outputHashSalt"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/outputHashSalt"
sourceHash: "cf4d5bf788426d84ce12508e85ec93305303aefcc85ff5d555059348cdfe4de5"
---

`outputHashSalt` 选项可将可配置的盐值字符串（salt）加入每个基于内容寻址的输出文件名（chunk、资源）。更改该值会强制改变所有输出哈希，因此无需修改源文件即可使不同部署之间的缓存资源失效。

要配置输出哈希的盐值，请在 `next.config.js` 中设置 `outputHashSalt`：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  outputHashSalt: 'my-deployment-salt',
}

module.exports = nextConfig
```

Webpack 和 Turbopack 打包器均支持此选项。

也可以使用 `NEXT_HASH_SALT` 环境变量达到相同目的。当同时设置二者时，两个值会**拼接**（`outputHashSalt + NEXT_HASH_SALT`），形成实际生效的盐值。这样便可以将固化在配置中的项目级盐值，与构建时通过环境变量注入的部署级盐值结合使用。

```bash filename="Terminal"
NEXT_HASH_SALT=my-deployment-salt next build
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `16.3.0` | 新增 `outputHashSalt`。 |
