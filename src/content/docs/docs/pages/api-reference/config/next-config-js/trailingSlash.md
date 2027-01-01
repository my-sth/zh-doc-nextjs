---
title: "trailingSlash"
slug: "docs/pages/api-reference/config/next-config-js/trailingSlash"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/trailingSlash"
sourceHash: "f78218a23bb7b8774d59c3b6b160fe4d1f7adb7d21603006fd3a80b8b2581c29"
---

默认情况下，Next.js 会将带尾部斜杠的 URL 重定向到不带尾部斜杠的对应 URL。例如，`/about/` 会重定向到 `/about`。你可以反过来配置该行为，将不带尾部斜杠的 URL 重定向到带尾部斜杠的对应 URL。

打开 `next.config.js` 并添加 `trailingSlash` 配置：

```js filename="next.config.js"
module.exports = {
  trailingSlash: true,
}
```

设置此选项后，`/about` 之类的 URL 会重定向到 `/about/`。

使用 `trailingSlash: true` 时，某些 URL 属于例外情况，不会追加尾部斜杠：

- 静态文件 URL，例如包含扩展名的文件。
- `.well-known/` 下的任何路径。

例如，以下 URL 将保持不变：`/file.txt`、`images/photos/picture.png` 和 `.well-known/subfolder/config.json`。

与 [`output: "export"`](/zh-doc-nextjs/docs/app/guides/static-exports/) 配置一起使用时，`/about` 页面会输出为 `/about/index.html`（而非默认的 `/about.html`）。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v9.5.0` | 新增 `trailingSlash`。 |
