---
title: "env"
slug: "docs/pages/api-reference/config/next-config-js/env"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/env"
sourceHash: "cc6102e1b0884b70364273836782cab97390af272cb09c6794d7d696a2f9dd4a"
---

> **旧版功能：** 此功能已过时，不再推荐使用。为了向后兼容，仍然提供支持。

> 自 [Next.js 9.4](https://nextjs.org/blog/next-9-4) 发布以来，我们提供了更加直观、易用的[环境变量添加方式](/zh-doc-nextjs/docs/pages/guides/environment-variables/)。不妨尝试一下！

> **提示：** 通过这种方式指定的环境变量**始终**会被包含在 JavaScript bundle 中。只有[通过环境或 .env 文件指定环境变量](/zh-doc-nextjs/docs/pages/guides/environment-variables/)时，给变量名称加上 `NEXT_PUBLIC_` 前缀才有效。

要将环境变量添加到 JavaScript bundle 中，请打开 `next.config.js`，添加 `env` 配置：

```js filename="next.config.js"
module.exports = {
  env: {
    customKey: 'my-value',
  },
}
```

现在你可以在代码中访问 `process.env.customKey`。例如：

```jsx
function Page() {
  return <h1>The value of customKey is: {process.env.customKey}</h1>
}

export default Page
```

Next.js 会在构建时将 `process.env.customKey` 替换为 `'my-value'`。由于 webpack [DefinePlugin](https://webpack.js.org/plugins/define-plugin/) 的工作方式，尝试解构 `process.env` 中的变量不起作用。

例如，下面这行代码：

```jsx
return <h1>The value of customKey is: {process.env.customKey}</h1>
```

最终会变成：

```jsx
return <h1>The value of customKey is: {'my-value'}</h1>
```
