---
title: "distDir"
slug: "docs/pages/api-reference/config/next-config-js/distDir"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/distDir"
sourceHash: "7941846e22d09e0d8b8a4356ca06179d053088befa036a5901ddc9705b2b64be"
---

你可以指定自定义构建目录的名称，用来替代默认的 `.next` 目录。

打开 `next.config.js` 并添加 `distDir` 配置：

```js filename="next.config.js"
module.exports = {
  distDir: 'build',
}
```

现在运行 `next build` 时，Next.js 将使用 `build` 目录，而不是默认的 `.next` 文件夹。

> **提示：** Next.js 会接管 `distDir`，有时会删除其中的内容。请将其指向 Next.js 专用目录。

`distDir` 相对于存放 `next.config.js` 的目录解析，可以指向包含该应用的工作区内的专用目录。在 monorepo 中，位于 `apps/web` 的应用可以构建到 `../.next`。

为了防止数据丢失，如果 `distDir` 解析到应用和工作区之外，或者指向应用目录本身或其任何祖先目录，Next.js 会拒绝使用该目录，并报出 [Invalid distDir](https://nextjs.org/docs/messages/invalid-dist-dir) 错误。

`distDir` 也不能解析到 Next.js 通过 HTTP 提供的目录或这些目录的子目录，否则构建产物将可以被下载。指向 `public`、`static` 或 `public/build` 之类的路径会报出 [Cannot output to /public](https://nextjs.org/docs/messages/can-not-output-to-public) 或 [Cannot output to /static](https://nextjs.org/docs/messages/can-not-output-to-static) 错误。
