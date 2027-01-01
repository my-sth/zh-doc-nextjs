---
title: "expireTime"
slug: "docs/app/api-reference/config/next-config-js/expireTime"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/expireTime"
sourceHash: "b8248b3ff7967ebcd2540471a8772e14ae8257a4a8cebb39036292bda3be8596"
---

对于启用了 ISR 的页面，你可以在 `Cache-Control` 响应头中指定自定义的 `stale-while-revalidate` 过期时间，供 CDN 使用。

打开 `next.config.js` 并添加 `expireTime` 配置：

```js filename="next.config.js"
module.exports = {
  // one hour in seconds
  expireTime: 3600,
}
```

之后发送 `Cache-Control` 响应头时，会根据具体的重新验证周期计算过期时间。

例如，如果一个路径的重新验证周期为 15 分钟，而过期时间为 1 小时，则生成的 `Cache-Control` 响应头为 `s-maxage=900, stale-while-revalidate=2700`，这样内容可保持陈旧的时间就比配置的过期时间短 15 分钟。
