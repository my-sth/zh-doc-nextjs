---
title: "turbopack"
slug: "docs/pages/api-reference/config/next-config-js/turbopack"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/turbopack"
sourceHash: "b3eca5361615205da344633b74c5e91a658ca05bfb233dbd60e209fd27c51838"
---

`turbopack` 选项允许自定义 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)，以转换不同文件并改变模块解析方式。

> **提示：** 在 Next.js 13.0.0 至 15.2.x 版本中，`turbopack` 选项以前名为 `experimental.turbo`，它仍作为别名有效，但新配置应使用顶层 `turbopack` 选项。
>
> 如果使用较旧版本的 Next.js，请运行 `npx @next/codemod@latest next-experimental-turbo-to-turbopack .` 自动迁移配置。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    // ...
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    // ...
  },
}

module.exports = nextConfig
```

> **提示：**
>
> - Next.js 的 Turbopack 对内置功能无需 loader 或 loader 配置。Turbopack 内置支持 CSS 和现代 JavaScript 编译，因此如果使用 `@babel/preset-env`，也就不需要 `css-loader`、`postcss-loader` 或 `babel-loader`。

## 参考 {#reference}

### 选项 {#options}

`turbopack` 配置可以使用以下选项：

| 选项 | 说明 |
| --- | --- |
| `root` | 设置应用根目录，应为绝对路径。 |
| `rules` | 使用 Turbopack 时要应用的受支持 webpack loader 列表。 |
| `resolveAlias` | 将带别名的导入映射到要代替它们加载的模块。 |
| `resolveExtensions` | 导入文件时要解析的扩展名列表。 |
| `debugIds` | 在 JavaScript bundle 和 source map 中启用 [调试 ID（debug ID）](https://github.com/tc39/ecma426/blob/main/proposals/debug-id.md) 生成。 |

### 受支持的 loader {#supported-loaders}

以下 loader 已在 Turbopack 的 webpack loader 实现中测试可用，不过许多未列出的其他 webpack loader 也应该能够工作：

- [`babel-loader`](https://www.npmjs.com/package/babel-loader) [（找到 Babel 配置文件时自动配置）](/zh-doc-nextjs/docs/app/api-reference/turbopack/#language-features)
- [`@svgr/webpack`](https://www.npmjs.com/package/@svgr/webpack)
- [`svg-inline-loader`](https://www.npmjs.com/package/svg-inline-loader)
- [`yaml-loader`](https://www.npmjs.com/package/yaml-loader)
- [`string-replace-loader`](https://www.npmjs.com/package/string-replace-loader)
- [`raw-loader`](https://www.npmjs.com/package/raw-loader)
- [`sass-loader`](https://www.npmjs.com/package/sass-loader) [（自动配置）](/zh-doc-nextjs/docs/app/api-reference/turbopack/#css-and-styling)
- [`graphql-tag/loader`](https://www.npmjs.com/package/graphql-tag)

#### 尚不支持的 Webpack loader 功能 {#missing-webpack-loader-features}

Turbopack 使用 [`loader-runner`](https://github.com/webpack/loader-runner) 库执行 webpack loader，该库提供了标准 loader API 的大部分能力。不过，部分功能尚不受支持：

**模块加载：**

- [`importModule`](https://webpack.js.org/api/loaders/#thisimportmodule)：部分支持，忽略 `options` 参数。
- [`loadModule`](https://webpack.js.org/api/loaders/#thisloadmodule)：不支持。

**文件系统和输出：**

- [`fs`](https://webpack.js.org/api/loaders/#thisfs)：部分支持，已实现异步 `fs.readFile` 和 `fs.stat`。其他方法（包括同步文件系统方法）不受支持。
- [`emitFile`](https://webpack.js.org/api/loaders/#thisemitfile)：不支持。

如果你的 loader 严重依赖这些功能中的某一项，请提交 issue。

## 示例 {#examples}

### 根目录 {#root-directory}

Turbopack 使用根目录解析模块，不会解析项目根目录之外的文件。

不解析项目根目录之外的文件是为了提高缓存校验效率、减少文件系统监听开销，以及减少所需的[解析步骤](https://nodejs.org/api/esm.html#resolution-algorithm)。

Next.js 会自动检测项目的根目录，方式是查找以下任一文件：

- `pnpm-lock.yaml`
- `package-lock.json`
- `yarn.lock`
- `bun.lock`
- `bun.lockb`

如果使用其他项目结构，例如没有使用 workspace，可以手动设置 `root` 选项：

```js filename="next.config.js"
const path = require('path')
module.exports = {
  turbopack: {
    root: path.join(__dirname, '..'),
  },
}
```

若要解析项目根目录之外的链接依赖中的文件（例如 [`npm link`](https://docs.npmjs.com/cli/commands/npm-link)），必须将 `turbopack.root` 配置为项目和链接依赖的共同父目录，或者配置额外根目录。

在 monorepo 中工作时，使用此选项配置根目录。不要将根目录扩展得过于宽泛（例如你的用户主目录）。Turbopack 可能监听所有根目录中的全部文件，因此过于宽泛的根目录配置可能导致明显的性能问题。

### 额外根目录（实验性） {#additional-roots-experimental}

`experimental.turbopackAdditionalRoots` 允许 Turbopack 跟踪目标位于 `turbopack.root` 之外的符号链接。

这对位于项目外部的链接包很有用（例如 [`npm link`](https://docs.npmjs.com/cli/commands/npm-link) 或[全局虚拟存储](https://pnpm.io/global-virtual-store)）。

只能在符号链接边界跨越额外根目录。不支持跳出根目录的直接相对导入。

```js filename="next.config.js"
const path = require('path')

module.exports = {
  experimental: {
    turbopackAdditionalRoots: {
      linkedPackages: { path: path.join(__dirname, '../packages') },
    },
  },
}
```

每个键标识一个根目录。`path` 可以是绝对路径，也可以是相对于运行 Next.js 的目录的路径。

> **提示：**
>
> - 在 `next dev` 或 `next build` 开始之前，符号链接及其目标都必须在构建机器上可用。
> - 部署工具和 CI 系统可能会将仓库复制到另一台构建机器。这些工具可能不知道额外根目录的存在，从而未能复制所需文件。
> - 在 Windows 上，构建时[创建符号链接需要开发者模式或提升权限](https://blogs.windows.com/windowsdeveloper/2016/12/02/symlinks-windows-10/)。创建输出产物可能需要创建符号链接。在某些情况下，不允许创建符号链接时，Turbopack 可以回退到[目录接合点（junction）](https://learn.microsoft.com/en-us/windows/win32/fileio/hard-links-and-junctions#junctions)，但这些接合点使用绝对路径，因此生成的产物可能不可迁移。

如果 `next build` 或 `next dev` 启动时找不到根目录路径，将发出警告，除非将 `ignoreIfMissing` 设置为 `true`（默认为 `false`）。

为确保配置在 Windows 等不同平台上的可移植性，根目录名称必须满足以下所有要求：

- 包含 1 至 40 个字符。
- 每个字符必须为 ASCII 字母（`a-z` 或 `A-Z`）、数字（`0-9`）、下划线（`_`）或连字符（`-`）。
- 不是 Windows 设备名称。
- 不会在 ASCII 不区分大小写的比较中与之前的名称重复。

为避免文件引用产生歧义，额外根目录不得与 `turbopack.root` 或其他额外根目录重叠。也就是说，额外根目录不能位于 `turbopack.root` 内部，也不能包含它。例如，同时将 `foo/` 和 `foo/bar/` 配置为额外根目录会产生警告，重叠的额外根目录会被忽略。

额外根目录会改变 Next.js 的[追踪格式](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/#turbopack-nft-extensions)。

使用 [`output: "standalone"`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/#automatically-copying-traced-files) 时，存储在这些额外根目录中的未打包文件将复制到输出目录内以根目录命名的子目录中。对于在 `next.config.js` 中配置的根目录，该名称为配置名称加上 `@` 前缀（例如 `next_additional_roots/@linkedPackages`）。

#### 全局虚拟存储 {#global-virtual-store}

某些包管理器可以将包安装到项目外的全局虚拟存储中。设置 `experimental.turbopackDetectGlobalVirtualStore` 为 `true` 可以检测存储，并将其添加为名为 `gvs` 的额外根目录。目前只支持启用了[全局虚拟存储](https://pnpm.io/global-virtual-store)的 pnpm 11 或更高版本。

```js filename="next.config.js"
module.exports = {
  experimental: {
    turbopackDetectGlobalVirtualStore: true,
  },
}
```

Next.js 从项目目录向上搜索至 `turbopack.root`，读取 `node_modules/.modules.yaml` 中的 `virtualStoreDir`。只有存储位于 `turbopack.root` 之外时，才会添加该根目录。

### 配置 webpack loader {#configuring-webpack-loaders}

如果需要内置支持之外的 loader 功能，许多 webpack loader 已可与 Turbopack 配合使用。目前存在一些限制：

- 仅实现 webpack loader API 的核心子集。目前足以支持部分常用 loader，未来会扩展 API 支持。
- 传给 webpack loader 的选项必须为普通 JavaScript 原始值、对象和数组。例如，不能将 `require()` 得到的插件模块作为选项值传递。

要配置 loader，请在 `next.config.js` 中添加已安装的 loader 名称及相应选项，将文件扩展名映射到 loader 列表。规则按顺序求值。

下面是使用 [`@svgr/webpack`](https://www.npmjs.com/package/@svgr/webpack) loader 的示例，它允许导入 `.svg` 文件并将其渲染为 React 组件。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
}
```

> **提示：** `rules` 对象中的 glob 模式按文件名匹配，除非 glob 包含 `/` 字符，此时会按相对于项目的完整文件路径匹配。Windows 文件路径会被规范化为 Unix 风格的 `/` 路径分隔符。
>
> Turbopack 使用经过修改的 [Rust `globset` 库](https://docs.rs/globset/latest/globset/)。
>
> `as` 为规则匹配重命名文件。`*` 代表原始文件名，因此 `as: '*.js'` 会将 `icon.svg` 视为 `icon.svg.js`。当 `as` 有一个前导 `*`，后接文件名已有的后缀时，名称保持不变。例如，`'*.css'` 规则上的 `as: '*.css'` 会让 `styles.module.css` 保持不变，因此仍按 [CSS Module](/zh-doc-nextjs/docs/app/getting-started/css/#css-modules) 处理。

可以不使用 `loaders` 而仅使用 `as`。例如，像 `'*.custom': { as: '*.js' }` 这样的规则允许 Turbopack 根据新的文件名匹配规则，而不更改文件内容。

对于需要配置选项的 loader，可以使用对象格式而非字符串：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              icon: true,
            },
          },
        ],
        as: '*.js',
      },
    },
  },
}
```

> **提示：** Next.js 13.4.4 之前，`turbopack.rules` 名为 `turbo.loaders`，仅接受 `.mdx` 等文件扩展名，而不是 `*.mdx`。

### 高级 webpack loader 条件 {#advanced-webpack-loader-conditions}

可以使用高级 `condition` 语法进一步限制 loader 运行的范围：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      // '*' will match all file paths, but we restrict where our
      // rule runs with a condition.
      '*': {
        condition: {
          all: [
            // 'foreign' is a built-in condition.
            { not: 'foreign' },
            // 'path' can be a RegExp or a glob string. A RegExp matches
            // anywhere in the full project-relative file path.
            { path: /^img\/[0-9]{3}\// },
            {
              any: [
                { path: '*.svg' },
                // 'query' matches anywhere in the full query string,
                // which can be empty, or start with `?`.
                { query: /[?&]svgr(?=&|$)/ },
                // 'content' is always a RegExp, and can match
                // anywhere in the file.
                { content: /\<svg\W/ },
              ],
            },
          ],
        },
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
}
```

- 支持的布尔运算符为 `{all: [...]}`、`{any: [...]}` 和 `{not: ...}`。
- 支持可自定义的运算符 `{path: string | RegExp}`、`{content: RegExp}`、`{query: string | RegExp}` 和 `{contentType: string | RegExp}`。如果在同一对象中指定多个运算符，则相当于隐式的 and。
  - `path` 匹配相对于项目的文件路径。字符串作为 glob 模式处理，而 RegExp 可用于部分匹配路径。
  - `content` 匹配文件内容中的任意位置。
  - `query` 匹配导入的查询字符串（例如 `import './file?foo'` 中的 `?foo`）。字符串必须完全匹配，而 RegExp 可用于部分匹配查询字符串。
  - `contentType` 匹配资源的 MIME 内容类型（例如来自 `data:text/plain,...` 之类的 data URL）。字符串作为 glob 模式（例如 `text/*`、`image/*`）处理，而 RegExp 可用于部分匹配内容类型。

此外，还支持多种内置条件：

- `browser`：匹配将在客户端执行的代码。可使用 `{not: 'browser'}` 匹配服务端代码。
- `foreign`：匹配 `node_modules` 中的代码，以及部分 Next.js 内部代码。通常希望将 loader 限制为 `{not: 'foreign'}`。这可以减少调用 loader 的文件数量，从而提升性能。
- `development`：使用 `next dev` 时匹配。
- `production`：使用 `next build` 时匹配。
- `node`：匹配将在默认 Node.js 运行时中执行的代码。
- `edge-light`：匹配将在 [Edge 运行时](/zh-doc-nextjs/docs/app/api-reference/edge/)（已弃用）中执行的代码。

规则可以是对象或对象数组。数组通常适合描述互斥条件：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      '*.svg': [
        {
          condition: 'browser',
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
        {
          condition: { not: 'browser' },
          loaders: [require.resolve('./custom-svg-loader.js')],
          as: '*.js',
        },
      ],
    },
  },
}
```

> **提示：** 匹配的规则按顺序执行，直到 Turbopack 确定模块类型。

### 模块类型 {#module-types}

可以不使用 loader，直接设置模块类型。这对改变文件处理方式很有用，类似 webpack 的 [`type`](https://webpack.js.org/configuration/module/#ruletype) 选项。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      '*.svg': {
        type: 'asset',
      },
    },
  },
}
```

使用 `type: 'asset'` 时，导入文件会返回其 URL：

```tsx filename="app/page.tsx"
import svgUrl from './icon.svg'

export default function Page() {
  return <img src={svgUrl} alt="Icon" />
}
```

将 `type` 与 `loaders` 结合使用时，该规则中的 loader 会先运行。若要将文件或 loader 输出作为 JavaScript 处理，请根据是否还需要应用其他规则进行选择：

- `as: '*.js'` 为规则匹配重命名文件。Turbopack 会使用新的文件名重新开始规则匹配，从而使其他匹配规则可以运行。
- `type: 'ecmascript'` 直接选择 JavaScript 模块类型。Turbopack 不会再为该模块求值其他规则。

可用的模块类型：

| 类型 | 说明 |
| --- | --- |
| `asset` | 输出文件并返回 URL（类似 webpack 的 `asset/resource`） |
| `ecmascript` | 作为 JavaScript 处理 |
| `typescript` | 作为 TypeScript 处理 |
| `css` | 作为 CSS 处理 |
| `css-module` | 作为 CSS Module 处理 |
| `json` | 解析为 JSON 并将其导出 |
| `wasm` | 作为 WebAssembly 处理 |
| `node` | 作为原生 Node.js addon 处理 |
| `raw` | 将内容导出为字符串（`text` 的别名） |
| `text` | 将内容导出为字符串 |
| `bytes` | 将内容导出为 `Uint8Array` |

### 使用导入属性内联配置 loader {#inline-loader-configuration-with-import-attributes}

可以使用 `with` 子句（导入属性），将 Turbopack loader 应用到单个导入。它针对每次导入进行指定，而不是通过 `turbopack.rules` 全局指定。

当希望为特定导入应用 loader，而不影响该类型的所有文件时，这很有用。

```tsx filename="app/page.tsx"
// Apply a raw loader to import a .txt file as a JavaScript module
import rawText from '../data.txt' with { turbopackLoader: 'raw-loader', turbopackAs: '*.js' }

export default function Page() {
  return <p>{rawText}</p>
}
```

支持以下导入属性：

| 属性 | 说明 |
| --- | --- |
| `turbopackLoader` | 要应用的 loader（例如 `'raw-loader'`）。 |
| `turbopackLoaderOptions` | loader 选项的 JSON 字符串（例如 `'{"search":"X","replace":"Y"}'`）。 |
| `turbopackAs` | 输出的重命名模式（与 `turbopack.rules[].as` 相同）。例如，`'*.js'` 将 loader 输出视为 JavaScript。 |
| `turbopackModuleType` | 为输出设置模块类型（与 `turbopack.rules[].type` 相同）。 |

带有选项的 loader 通过 `turbopackLoaderOptions` 传递 JSON 编码的字符串：

```tsx filename="app/page.tsx"
import value from '../data.js' with { turbopackLoader: 'string-replace-loader', turbopackLoaderOptions: '{"search":"PLACEHOLDER","replace":"replaced value"}' }
```

> **提示：** 带有 `turbopackLoader` 的导入属性是 Turbopack 特有的，webpack 不支持。该功能要求 import 语句使用 `with` 关键字，而不是 `assert`。

### 解析别名 {#resolving-aliases}

可以通过别名配置 Turbopack 修改模块解析，类似 webpack 的 [`resolve.alias`](https://webpack.js.org/configuration/resolve/#resolvealias) 配置。

要配置解析别名，请在 `next.config.js` 中将导入模式映射到新目标：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    resolveAlias: {
      underscore: 'lodash',
      mocha: { browser: 'mocha/browser-entry.js' },
    },
  },
}
```

这会将对 `underscore` 包的导入映射到 `lodash` 包。换句话说，`import underscore from 'underscore'` 将加载 `lodash` 模块，而不是 `underscore`。

Turbopack 也支持通过此字段设置条件别名，类似 Node.js 的[条件导出](https://nodejs.org/docs/latest-v18.x/api/packages.html#conditional-exports)。目前只支持 `browser` 条件。在上述情况下，当 Turbopack 面向浏览器环境时，`mocha` 模块的导入将映射到 `mocha/browser-entry.js`。

### 解析自定义扩展名 {#resolving-custom-extensions}

可以配置 Turbopack 使用自定义扩展名解析模块，类似 webpack 的 [`resolve.extensions`](https://webpack.js.org/configuration/resolve/#resolveextensions) 配置。

要配置解析扩展名，请使用 `next.config.js` 中的 `resolveExtensions` 字段：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    resolveExtensions: [
      '.mdx',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
      '.mjs',
      '.node',
      '.json',
    ],
  },
}
```

这会使用所提供的列表覆盖默认解析扩展名，因此请包含仍需要的每个扩展名。默认值为 `.tsx`、`.ts`、`.jsx`、`.js`、`.mjs` 和 `.json`，服务端解析还会为原生模块添加 `.node`。在客户端列出 `.node` 不会有影响，因此一个列表即可覆盖两端。

> **提示：** 这适用于你的源文件。在 `node_modules` 内部解析的导入保留自己的扩展名列表，不受此选项影响。

有关从 webpack 将应用迁移至 Turbopack 的更多信息和指导，请参阅 [Turbopack 关于 webpack 兼容性的文档](https://turbo.build/pack/docs/migrating-from-webpack)。

### 调试 ID {#debug-ids}

可以配置 Turbopack 在 JavaScript bundle 和 source map 中生成[调试 ID](https://github.com/tc39/ecma426/blob/main/proposals/debug-id.md)。

要配置调试 ID，请使用 `next.config.js` 中的 `debugIds` 字段：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    debugIds: true,
  },
}
```

此选项会自动为 JavaScript bundle 添加调试 ID 的 polyfill 以保证兼容性。调试 ID 可通过 `globalThis._debugIds` 全局变量获取。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `16.5.0` | 新增 `experimental.turbopackDetectGlobalVirtualStore` |
| `16.5.0` | 支持 Webpack loader 的 `utils` 和 `fs.stat`。 |
| `16.4.0` | 新增 `experimental.turbopackAdditionalRoots` |
| `16.2.0` | 新增 `turbopackLoader` 导入属性。 |
| `16.2.0` | 新增 `turbopack.rules.*.type`。 |
| `16.2.0` | 新增 `turbopack.rules.*.condition.contentType`。 |
| `16.2.0` | 新增 `turbopack.rules.*.condition.query`。 |
| `16.0.0` | 新增 `turbopack.debugIds`。 |
| `16.0.0` | 新增 `turbopack.rules.*.condition`。 |
| `15.3.0` | `experimental.turbo` 改为 `turbopack`。 |
| `13.0.0` | 引入 `experimental.turbo`。 |
