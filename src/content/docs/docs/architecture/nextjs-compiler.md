---
title: "Next.js 编译器"
slug: "docs/architecture/nextjs-compiler"
original: "https://nextjs.org/docs/architecture/nextjs-compiler"
sourceHash: "541836568f4935fc4a045f067c33ab302f21ce6dd11566be0201285e6d886016"
---

Next.js 编译器使用 Rust 和 [SWC](https://swc.rs/) 编写，使 Next.js 能够转换并压缩生产环境的 JavaScript 代码。这取代了 Babel 对单个文件的转换以及 Terser 对输出 bundle 的压缩。

使用 Next.js 编译器进行编译的速度是 Babel 的 17 倍，并且从 Next.js 12 起默认启用。如果已有 Babel 配置或使用了[不支持的特性](#unsupported-features)，应用会退出 Next.js 编译器，继续使用 Babel。

## 为什么选择 SWC？ {#why-swc}

[SWC](https://swc.rs/) 是一个基于 Rust 的可扩展平台，用于构建新一代高性能开发工具。

SWC 可用于编译、压缩、打包等，而且设计上支持扩展。它可以被调用以执行代码转换（内置或自定义）。这些转换的运行由 Next.js 等更高层级的工具负责。

我们选择基于 SWC 构建，原因如下：

- **可扩展性：** 可以将 SWC 作为 Crate 在 Next.js 内部使用，无需 fork 库或绕过设计限制。
- **性能：** 切换到 SWC 后，Next.js 的 Fast Refresh 速度提高到约 3 倍，构建速度提高到约 5 倍，目前仍有进一步优化的空间。
- **WebAssembly：** Rust 对 WASM 的支持对于覆盖所有可能的平台以及让 Next.js 开发无处不在至关重要。
- **社区：** Rust 社区和生态系统令人赞叹，而且仍在成长。

## 支持的特性 {#supported-features}

### Styled Components {#styled-components}

我们正在将 `babel-plugin-styled-components` 移植到 Next.js 编译器。

首先更新到最新版本的 Next.js：`npm install next@latest`。然后更新 `next.config.js` 文件：

```js filename="next.config.js"
module.exports = {
  compiler: {
    styledComponents: true,
  },
}
```

对于高级使用场景，可以单独配置 styled-components 编译的各项属性。

> 注意：`ssr` 和 `displayName` 转换是在 Next.js 中使用 `styled-components` 的主要要求。

```js filename="next.config.js"
module.exports = {
  compiler: {
    // see https://styled-components.com/docs/tooling#babel-plugin for more info on the options.
    styledComponents: {
      // Enabled by default in development, disabled in production to reduce file size,
      // setting this will override the default for all environments.
      displayName?: boolean,
      // Enabled by default.
      ssr?: boolean,
      // Enabled by default.
      fileName?: boolean,
      // Empty by default.
      topLevelImportPaths?: string[],
      // Defaults to ["index"].
      meaninglessFileNames?: string[],
      // Enabled by default.
      minify?: boolean,
      // Enabled by default.
      transpileTemplateLiterals?: boolean,
      // Empty by default.
      namespace?: string,
      // Disabled by default.
      pure?: boolean,
      // Enabled by default.
      cssProp?: boolean,
    },
  },
}
```

### Jest {#jest}

Next.js 编译器会转译测试代码，并简化 Jest 与 Next.js 一起使用的配置，包括：

- 自动 Mock `.css`、`.module.css`（及其 `.scss` 变体）以及图片导入
- 自动使用 SWC 配置 `transform`
- 将 `.env`（及所有变体）加载到 `process.env`
- 测试解析与转换时忽略 `node_modules`
- 测试解析时忽略 `.next`
- 加载 `next.config.js` 以读取启用实验性 SWC 转换的标志

首先更新到最新版本的 Next.js：`npm install next@latest`。然后更新 `jest.config.js` 文件：

```js filename="jest.config.js"
const nextJest = require('next/jest')

// Providing the path to your Next.js app which will enable loading next.config.js and .env files
const createJestConfig = nextJest({ dir: './' })

// Any custom config you want to pass to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
}

// createJestConfig is exported in this way to ensure that next/jest can load the Next.js configuration, which is async
module.exports = createJestConfig(customJestConfig)
```

### Relay {#relay}

要启用 [Relay](https://relay.dev/) 支持：

```js filename="next.config.js"
module.exports = {
  compiler: {
    relay: {
      // This should match relay.config.js
      src: './',
      artifactDirectory: './__generated__',
      language: 'typescript',
      eagerEsModules: false,
    },
  },
}
```

> **提示**：在 Next.js 中，`pages` 目录内的所有 JavaScript 文件均被视作路由。因此，需要在 `pages` 目录之外指定 `relay-compiler` 的 `artifactDirectory` 配置，否则 `relay-compiler` 会在源文件旁边的 `__generated__` 目录中生成文件，而这些文件将被视为路由，导致生产构建失败。

### 移除 React 属性 {#remove-react-properties}

允许移除 JSX 属性，通常用于测试，类似于 `babel-plugin-react-remove-properties`。

移除匹配默认正则表达式 `^data-test` 的属性：

```js filename="next.config.js"
module.exports = {
  compiler: {
    reactRemoveProperties: true,
  },
}
```

移除自定义的属性：

```js filename="next.config.js"
module.exports = {
  compiler: {
    // The regexes defined here are processed in Rust so the syntax is different from
    // JavaScript `RegExp`s. See https://docs.rs/regex.
    reactRemoveProperties: { properties: ['^data-custom$'] },
  },
}
```

### 移除 Console {#remove-console}

此转换可以移除应用代码（不包括 `node_modules`）中所有的 `console.*` 调用，类似于 `babel-plugin-transform-remove-console`。

移除所有 `console.*` 调用：

```js filename="next.config.js"
module.exports = {
  compiler: {
    removeConsole: true,
  },
}
```

移除除 `console.error` 以外的 `console.*` 输出：

```js filename="next.config.js"
module.exports = {
  compiler: {
    removeConsole: {
      exclude: ['error'],
    },
  },
}
```

### 旧版装饰器 {#legacy-decorators}

Next.js 会自动检测 `jsconfig.json` 或 `tsconfig.json` 中的 `experimentalDecorators`。旧版装饰器通常与较早版本的库搭配使用，例如 `mobx`。

此标志仅为兼容已有应用而提供支持。不建议在新应用中使用旧版装饰器。

首先更新到最新版本的 Next.js：`npm install next@latest`。然后更新 `jsconfig.json` 或 `tsconfig.json` 文件：

```js
{
  "compilerOptions": {
    "experimentalDecorators": true
  }
}
```

### importSource {#importsource}

Next.js 会自动检测并应用 `jsconfig.json` 或 `tsconfig.json` 中的 `jsxImportSource`。这通常用于 [Theme UI](https://theme-ui.com) 等库。

首先更新到最新版本的 Next.js：`npm install next@latest`。然后更新 `jsconfig.json` 或 `tsconfig.json` 文件：

```js
{
  "compilerOptions": {
    "jsxImportSource": "theme-ui"
  }
}
```

### Emotion {#emotion}

我们正在将 `@emotion/babel-plugin` 移植到 Next.js 编译器。

首先更新到最新版本的 Next.js：`npm install next@latest`。然后更新 `next.config.js` 文件：

```js filename="next.config.js"

module.exports = {
  compiler: {
    emotion: boolean | {
      // default is true. It will be disabled when build type is production.
      sourceMap?: boolean,
      // default is 'dev-only'.
      autoLabel?: 'never' | 'dev-only' | 'always',
      // default is '[local]'.
      // Allowed values: `[local]` `[filename]` and `[dirname]`
      // This option only works when autoLabel is set to 'dev-only' or 'always'.
      // It allows you to define the format of the resulting label.
      // The format is defined via string where variable parts are enclosed in square brackets [].
      // For example labelFormat: "my-classname--[local]", where [local] will be replaced with the name of the variable the result is assigned to.
      labelFormat?: string,
      // default is undefined.
      // This option allows you to tell the compiler what imports it should
      // look at to determine what it should transform so if you re-export
      // Emotion's exports, you can still use transforms.
      importMap?: {
        [packageName: string]: {
          [exportName: string]: {
            canonicalImport?: [string, string],
            styledBaseImport?: [string, string],
          }
        }
      },
    },
  },
}
```

### 压缩 {#minification}

自 v13 起，Next.js 的 SWC 编译器默认用于压缩。其速度是 Terser 的 7 倍。

> **提示**：从 v15 开始，无法通过 `next.config.js` 自定义压缩。已移除对 `swcMinify` 标志的支持。

### 模块转译 {#module-transpilation}

Next.js 可以自动转译和打包来自本地包（如 monorepo）或外部依赖（`node_modules`）中的依赖项。这取代了 `next-transpile-modules` 包。

```js filename="next.config.js"
module.exports = {
  transpilePackages: ['@acme/ui', 'lodash-es'],
}
```

### 模块化导入 {#modularize-imports}

此选项在 Next.js 13.5 中已被 [`optimizePackageImports`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/optimizePackageImports/) 取代。建议升级后使用无需手动配置导入路径的新选项。

### Define（在构建期间替换变量） {#define-replacing-variables-during-build}

`define` 选项允许在构建时静态替换代码中的变量。该选项接收一个键值对对象，其中键是要替换的变量，值是对应的替换内容。

使用 `next.config.js` 中的 `compiler.define` 字段为所有环境（服务端、Edge 和客户端）定义变量。或者使用 `compiler.defineServer`，仅为服务端（服务端和 Edge）代码定义变量：

```js filename="next.config.js"
module.exports = {
  compiler: {
    define: {
      MY_VARIABLE: 'my-string',
      'process.env.MY_ENV_VAR': 'my-env-var',
    },
    defineServer: {
      MY_SERVER_VARIABLE: 'my-server-var',
    },
  },
}
```

### 构建生命周期钩子 {#build-lifecycle-hooks}

Next.js 编译器支持生命周期钩子，允许在构建过程中的特定时点运行自定义代码。目前支持以下钩子：

#### runAfterProductionCompile {#runafterproductioncompile}

一个在生产构建编译完成后、类型检查和静态页面生成等编译后任务执行前调用的钩子函数。此钩子提供对项目元数据的访问，包括项目目录和构建输出目录，因此第三方工具可以利用它采集构建输出，例如 source map。

```js filename="next.config.js"
module.exports = {
  compiler: {
    runAfterProductionCompile: async ({ distDir, projectDir }) => {
      // Your custom code here
    },
  },
}
```

此钩子接收一个包含以下属性的对象：

- `distDir`：构建输出目录（默认为 `.next`）
- `projectDir`：项目的根目录

## 实验性特性 {#experimental-features}

### SWC 追踪性能分析 {#swc-trace-profiling}

可以将 SWC 内部转换追踪记录生成为 Chromium 的[追踪事件格式](https://docs.google.com/document/d/1CvAClvFfyA5R-PhYUmn5OOQtYMH4h6I0nSsKchNAySU/preview?mode=html#%21=)。

```js filename="next.config.js"
module.exports = {
  experimental: {
    swcTraceProfiling: true,
  },
}
```

启用后，SWC 会在 `.next/` 下生成名为 `swc-trace-profile-${timestamp}.json` 的追踪记录。Chromium 追踪查看器（chrome://tracing/、https://ui.perfetto.dev/）或兼容的火焰图查看器（https://www.speedscope.app/）可以加载并可视化生成的追踪记录。

### SWC 插件（实验性） {#swc-plugins-experimental}

可以配置 SWC 转换，使用 SWC 实验性的 wasm 插件支持，以自定义转换行为。

```js filename="next.config.js"
module.exports = {
  experimental: {
    swcPlugins: [
      [
        'plugin',
        {
          ...pluginOptions,
        },
      ],
    ],
  },
}
```

`swcPlugins` 接收用于配置插件的元组数组。插件元组包含插件路径和一个插件配置对象。插件路径可以是 npm 模块包名，也可以是 `.wasm` 二进制文件本身的绝对路径。

## 不支持的特性 {#unsupported-features}

应用包含 `.babelrc` 文件时，Next.js 会自动回退到使用 Babel 转换单个文件。这确保利用自定义 Babel 插件的现有应用能够向后兼容。

如果使用自定义 Babel 配置，[请分享你的配置](https://github.com/vercel/next.js/discussions/30174)。我们正在尽可能多地移植常用 Babel 转换，并计划未来支持插件。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.1.0` | [模块转译](https://nextjs.org/blog/next-13-1#built-in-module-transpilation-stable)和[模块化导入](https://nextjs.org/blog/next-13-1#import-resolution-for-smaller-bundles)已稳定。 |
| `v13.0.0` | 默认启用 SWC 压缩器。 |
| `v12.3.0` | SWC 压缩器[已稳定](https://nextjs.org/blog/next-12-3#swc-minifier-stable)。 |
| `v12.2.0` | 新增 [SWC 插件](#swc-plugins-experimental)实验性支持。 |
| `v12.1.0` | 新增 Styled Components、Jest、Relay、移除 React 属性、旧版装饰器、移除 Console 和 jsxImportSource 支持。 |
| `v12.0.0` | [引入](https://nextjs.org/blog/next-12) Next.js 编译器。 |
