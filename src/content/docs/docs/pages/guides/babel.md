---
title: "如何在 Next.js 中配置 Babel"
slug: "docs/pages/guides/babel"
original: "https://nextjs.org/docs/pages/guides/babel"
sourceHash: "0b5bd881037764373296e9d5ca3439e14ec00b3e4dd136e93f1b876f7a5ee25b"
---

:::details[示例]

- [自定义 Babel 配置](https://github.com/vercel/next.js/tree/canary/examples/with-custom-babel-config)

:::

Next.js 为应用内置了 `next/babel` 预设，其中包含编译 React 应用和服务端代码所需的全部内容。如果想扩展默认 Babel 配置，也可以实现。

## 添加预设和插件 {#adding-presets-and-plugins}

首先，只需在项目根目录定义 `.babelrc` 文件（或 `babel.config.js`）。如果发现此类文件，它便会被视为**权威配置来源**，因此也需要定义 Next.js 所需的配置，即 `next/babel` 预设。

下面是一个 `.babelrc` 文件示例：

```json filename=".babelrc"
{
  "presets": ["next/babel"],
  "plugins": []
}
```

可以[查看此文件](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/babel/preset.ts)，了解 `next/babel` 所包含的预设。

要添加预设/插件而**不对其进行配置**，可以这样做：

```json filename=".babelrc"
{
  "presets": ["next/babel"],
  "plugins": ["@babel/plugin-proposal-do-expressions"]
}
```

## 自定义预设和插件 {#customizing-presets-and-plugins}

要添加**具有自定义配置**的预设/插件，可以这样设置 `next/babel` 预设：

```json filename=".babelrc"
{
  "presets": [
    [
      "next/babel",
      {
        "preset-env": {},
        "transform-runtime": {},
        "styled-jsx": {},
        "class-properties": {}
      }
    ]
  ],
  "plugins": []
}
```

有关各项配置的可用选项，参见 Babel 的[文档](https://babeljs.io/docs/)网站。

> **须知**：
>
> - Next.js 使用 [**当前** Node.js 版本](https://github.com/nodejs/release#release-schedule)进行服务端编译。
> - `"preset-env"` 的 `modules` 选项应保持为 `false`，否则会关闭 webpack 的代码分割。
