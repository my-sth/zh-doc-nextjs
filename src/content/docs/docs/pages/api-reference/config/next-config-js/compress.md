---
title: "compress"
slug: "docs/pages/api-reference/config/next-config-js/compress"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/compress"
sourceHash: "ffb220c26448e0a35e907698c721126371a5b3877a7ca7e4059de32d1289a629"
---

默认情况下，使用 `next start` 或自定义服务器时，Next.js 采用 `gzip` 压缩渲染后的内容和静态文件。这是针对尚未配置压缩的应用的一项优化。如果应用已经通过自定义服务器配置了压缩，Next.js 不会再添加压缩。

可以通过查看 [`Accept-Encoding`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept-Encoding)（浏览器接受的选项）和 [`Content-Encoding`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Encoding)（当前使用的编码）头来检查压缩是否启用以及使用了哪种算法。

## 禁用压缩 {#disabling-compression}

要禁用**压缩**，请将 `compress` 配置选项设置为 `false`：

```js filename="next.config.js"
module.exports = {
  compress: false,
}
```

除非已经在服务器上配置了压缩，否则**不建议禁用压缩**，因为压缩可以降低带宽使用量并提高应用性能。例如，如果使用 [nginx](https://nginx.org/) 并希望切换到 `brotli`，请将 `compress` 设置为 `false`，让 nginx 负责压缩。
