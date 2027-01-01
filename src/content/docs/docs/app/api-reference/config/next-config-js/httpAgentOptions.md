---
title: "httpAgentOptions"
slug: "docs/app/api-reference/config/next-config-js/httpAgentOptions"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/httpAgentOptions"
sourceHash: "ce5a90bab0632a249b6ec76f72868c16b30dc5fb57805761a3922a8aa96260ba"
---

在 Node.js 18 之前的版本中，Next.js 会自动使用 [undici](/zh-doc-nextjs/docs/architecture/supported-browsers/#polyfills) 为 `fetch()` 提供 polyfill，并默认启用 [HTTP Keep-Alive](https://developer.mozilla.org/docs/Web/HTTP/Headers/Keep-Alive)。

要为服务端的所有 `fetch()` 调用禁用 HTTP Keep-Alive，请打开 `next.config.js` 并添加 `httpAgentOptions` 配置：

```js filename="next.config.js"
module.exports = {
  httpAgentOptions: {
    keepAlive: false,
  },
}
```
