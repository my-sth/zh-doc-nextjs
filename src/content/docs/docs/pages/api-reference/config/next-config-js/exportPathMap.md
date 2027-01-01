---
title: "exportPathMap"
slug: "docs/pages/api-reference/config/next-config-js/exportPathMap"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/exportPathMap"
sourceHash: "55c14e2b6227ad067823133edda0684ee24351bdcd7a6f643abb394e68040c84"
---

> **旧版功能：** 此功能已过时，不再推荐使用。为了向后兼容，仍然提供支持。

> 此功能仅适用于 `next export`，目前已**弃用**，请在 `pages` 中使用 `getStaticPaths` 或在 `app` 中使用 `generateStaticParams` 取代它。

`exportPathMap` 允许指定请求路径与目标页面之间的映射，供导出时使用。使用 [`next dev`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-dev-options) 时，`exportPathMap` 中定义的路径也可以访问。

我们先用一个例子，为包含以下页面的应用创建自定义 `exportPathMap`：

- `pages/index.js`
- `pages/about.js`
- `pages/post.js`

打开 `next.config.js` 并添加以下 `exportPathMap` 配置：

```js filename="next.config.js"
module.exports = {
  exportPathMap: async function (
    defaultPathMap,
    { dev, dir, outDir, distDir, buildId }
  ) {
    return {
      '/': { page: '/' },
      '/about': { page: '/about' },
      '/p/hello-nextjs': { page: '/post', query: { title: 'hello-nextjs' } },
      '/p/learn-nextjs': { page: '/post', query: { title: 'learn-nextjs' } },
      '/p/deploy-nextjs': { page: '/post', query: { title: 'deploy-nextjs' } },
    }
  },
}
```

> **提示：** `exportPathMap` 中的 `query` 字段不能用于[自动静态优化的页面](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)或使用 [`getStaticProps` 的页面](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)，因为这些页面会在构建时渲染成 HTML 文件，而执行 `next export` 时无法提供额外的查询信息。

这些页面随后会导出为 HTML 文件，例如 `/about` 会变成 `/about.html`。

`exportPathMap` 是一个接收两个参数的 `async` 函数：第一个参数为 `defaultPathMap`，即 Next.js 使用的默认映射。第二个参数是包含以下字段的对象：

- `dev`：在开发环境调用 `exportPathMap` 时为 `true`，运行 `next export` 时为 `false`。在开发环境中，`exportPathMap` 用于定义路由。
- `dir`：项目目录的绝对路径。
- `outDir`：`out/` 目录的绝对路径（[可通过 `-o` 配置](#customizing-the-output-directory)）。当 `dev` 为 `true` 时，`outDir` 的值为 `null`。
- `distDir`：`.next/` 目录的绝对路径（可通过 [`distDir`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/distDir/) 配置）。
- `buildId`：生成的构建 ID。

返回的对象是一个页面映射，其中 `key` 为 `pathname`，`value` 是接受以下字段的对象：

- `page`：`String`，即 `pages` 目录中要渲染的页面。
- `query`：`Object`，即预渲染时传递给 `getInitialProps` 的 `query` 对象。默认为 `{}`。

> 导出的 `pathname` 也可以是文件名（例如 `/readme.md`），但如果扩展名不是 `.html`，在提供内容时可能需要将 `Content-Type` 响应头设置为 `text/html`。

## 添加尾部斜杠 {#adding-a-trailing-slash}

可以配置 Next.js 将页面导出为 `index.html` 文件，并要求 URL 带有尾部斜杠。`/about` 变为 `/about/index.html`，可通过 `/about/` 路由访问。这是 Next.js 9 之前的默认行为。

要恢复此行为并添加尾部斜杠，请打开 `next.config.js` 并启用 `trailingSlash` 配置：

```js filename="next.config.js"
module.exports = {
  trailingSlash: true,
}
```

## 自定义输出目录 {#customizing-the-output-directory}

[`next export`](/zh-doc-nextjs/docs/pages/guides/static-exports/) 使用 `out` 作为默认输出目录，你可以通过 `-o` 参数自定义该目录，例如：

```bash filename="Terminal"
next export -o outdir
```

> **警告：** `exportPathMap` 已弃用，并且会被 `pages` 中的 `getStaticPaths` 覆盖。不建议同时使用二者。
