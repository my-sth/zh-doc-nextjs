---
title: "自定义 Webpack 配置"
slug: "docs/pages/api-reference/config/next-config-js/webpack"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/webpack"
sourceHash: "80ca727450c19ca59771a2f46770f3d12e66b31b721a310b3adcccee06723b03"
---

> **提示：** webpack 配置的变更不受语义化版本控制（semver）保障，请自行承担使用风险。

在继续为应用添加自定义 webpack 配置之前，请确保 Next.js 尚未支持你的使用场景：

- [CSS 导入](/zh-doc-nextjs/docs/app/getting-started/css/)
- [CSS Modules](/zh-doc-nextjs/docs/app/getting-started/css/)
- [Sass/SCSS 导入](/zh-doc-nextjs/docs/pages/guides/sass/)
- [Sass/SCSS Modules](/zh-doc-nextjs/docs/pages/guides/sass/)
- [自定义 Babel 配置](/zh-doc-nextjs/docs/pages/guides/babel/)

以下一些常见需求已有可用的插件：

- [@next/mdx](https://github.com/vercel/next.js/tree/canary/packages/next-mdx)
- [@next/bundle-analyzer](https://github.com/vercel/next.js/tree/canary/packages/next-bundle-analyzer)

要扩展我们对 `webpack` 的使用，可以在 `next.config.js` 中定义一个扩展其配置的函数，如下所示：

```js filename="next.config.js"
module.exports = {
  webpack: (
    config,
    { buildId, dev, isServer, defaultLoaders, nextRuntime, webpack }
  ) => {
    // Important: return the modified config
    return config
  },
}
```

> `webpack` 函数会执行三次，两次用于服务端（nodejs / Edge 运行时），一次用于客户端。因此，可以通过 `isServer` 属性区分客户端和服务端配置。

`webpack` 函数的第二个参数是一个包含下列属性的对象：

- `buildId`：`String`，构建 ID，用于在不同的构建之间进行唯一标识。
- `dev`：`Boolean`，表示是否在开发环境中编译。
- `isServer`：`Boolean`，服务端编译时为 `true`，客户端编译时为 `false`。
- `nextRuntime`：`String | undefined`，服务端编译的目标运行时，值为 `"edge"` 或 `"nodejs"`；客户端编译时为 `undefined`。
- `defaultLoaders`：`Object`，Next.js 内部使用的默认 loader：
  - `babel`：`Object`，默认的 `babel-loader` 配置。

`defaultLoaders.babel` 的用法示例：

```js
// Example config for adding a loader that depends on babel-loader
// This source was taken from the @next/mdx plugin source:
// https://github.com/vercel/next.js/tree/canary/packages/next-mdx
module.exports = {
  webpack: (config, options) => {
    config.module.rules.push({
      test: /\.mdx/,
      use: [
        options.defaultLoaders.babel,
        {
          loader: '@mdx-js/loader',
          options: pluginOptions.options,
        },
      ],
    })

    return config
  },
}
```

#### `nextRuntime` {#nextruntime}

请注意，当 `nextRuntime` 为 `"edge"` 或 `"nodejs"` 时，`isServer` 为 `true`。`nextRuntime` 为 `"edge"` 目前仅用于 proxy 和 Edge 运行时中的 Server Components。
