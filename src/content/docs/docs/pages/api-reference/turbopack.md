---
title: "Turbopack"
slug: "docs/pages/api-reference/turbopack"
original: "https://nextjs.org/docs/pages/api-reference/turbopack"
sourceHash: "f61dd821a7f6b3d1376b54a8969f7f8d8c895f8c27323f9cdaa4e693738afed0"
---

Turbopack 是一个使用 Rust 编写、针对 JavaScript 与 TypeScript 优化并内置于 **Next.js** 的**增量打包器**。在 Pages Router 和 App Router 中均可使用 Turbopack，获得**快得多的**本地开发体验。

## 为什么选择 Turbopack？ {#why-turbopack}

我们构建 Turbopack 是为了提升 Next.js 的性能，包括：

- **统一模块图：** Next.js 支持多种输出环境（例如客户端和服务端）。管理多个编译器并将包拼接起来可能十分繁琐。Turbopack 为所有环境使用**单一、统一的模块图**。
- **打包与原生 ESM：** 一些工具在开发时跳过打包，转而依赖浏览器原生 ESM。这对于小型应用效果不错，但大量网络请求可能拖慢大型应用。Turbopack 在开发时也进行**打包**，但采用优化后的方式，使大型应用依然快速。
- **增量计算：** Turbopack 在多个核心之间并行执行工作，并将结果**缓存**到函数级别。一项工作一旦完成，Turbopack 就不会重复执行。结果会在多次运行之间持久化到磁盘。
- **惰性打包：** Turbopack 仅打包开发服务器实际请求的内容。这种惰性方式可以缩短首次编译耗时并减少内存使用。

## 支持的平台 {#supported-platforms}

Turbopack 需要平台特定的原生绑定。目前支持以下平台：

| 平台 | 架构 |
| --- | --- |
| macOS (Darwin) | x64、ARM64 |
| Windows | x64、ARM64 |
| Linux (glibc) | x64、ARM64 |
| Linux (musl) | x64、ARM64 |

在没有原生绑定的平台（例如 FreeBSD、OpenBSD）上，Next.js 回退到 WebAssembly（WASM）绑定。WASM 绑定支持编译、压缩等 SWC 核心功能，但**不支持 Turbopack**。在这些平台上，请使用 `--webpack` 参数：

```bash
next dev --webpack
next build --webpack
```

## 入门 {#getting-started}

Turbopack 现在是 Next.js 的**默认打包器**。无需任何配置即可使用：

```json filename="package.json" highlight={3}
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

### 改用 Webpack {#using-webpack-instead}

如果需要使用 Webpack 代替 Turbopack，可通过 `--webpack` 参数选择启用：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack",
    "start": "next start"
  }
}
```

## 支持的功能 {#supported-features}

对于常见使用场景，Next.js 中的 Turbopack 支持**零配置**。以下是开箱即用的功能概要，以及在需要时进一步配置 Turbopack 的相关参考资料。

### 语言特性 {#language-features}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **JavaScript 和 TypeScript** | **支持** | 底层使用 SWC。Turbopack 不进行类型检查（运行 `tsc --watch`，或依靠 IDE 进行类型检查）。 |
| **ECMAScript (ESNext)** | **支持** | Turbopack 支持最新 ECMAScript 特性，与 SWC 的覆盖范围一致。 |
| **CommonJS** | **支持** | 开箱即用支持 `require()` 语法。 |
| **ESM** | **支持** | 完全支持静态和动态 `import`。 |
| **Babel** | **支持** | 从 Next.js 16 起，检测到[配置文件][babel-config]后 Turbopack 会自动使用 Babel。与 webpack 不同，Next.js 的内部转换和降级到较旧 ECMAScript 版本的处理始终使用 SWC。采用 webpack 的 Next.js 在存在 Babel 配置文件时会禁用 SWC。`node_modules` 中的文件会被排除，除非[手动配置 `babel-loader`][manual-loader]。 |

[babel-config]: https://babeljs.io/docs/config-files
[manual-loader]: /zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders

### 框架与 React 特性 {#framework-and-react-features}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **JSX / TSX** | **支持** | SWC 负责 JSX/TSX 编译。 |
| **Fast Refresh** | **支持** | 无需配置。 |
| **React Server Components (RSC)** | **支持** | 适用于 Next.js App Router。Turbopack 确保服务端和客户端正确打包。 |
| **创建根布局** | 不支持 | 不支持在 App Router 中自动创建根布局。Turbopack 会提示你手动创建。 |

### CSS 和样式 {#css-and-styling}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **全局 CSS** | **支持** | 在应用中直接导入 `.css` 文件。 |
| **CSS Modules** | **支持** | 原生支持 `.module.css` 文件（通过 Lightning CSS）。 |
| **CSS 嵌套** | **支持** | Lightning CSS 支持[现代 CSS 嵌套](https://lightningcss.dev/)。 |
| **@import 语法** | **支持** | 合并多个 CSS 文件。 |
| **PostCSS** | **支持** | 在 Node.js worker 池中自动处理 PostCSS 配置文件（`postcss.config.js`、`.mjs`、`.cjs`、`.ts`、`.mts`、`.cts`）。适用于 Tailwind、Autoprefixer 等。 |
| **Sass / SCSS** | **支持**（Next.js） | 在 Next.js 中开箱即用支持 Sass。不支持自定义 Sass 函数（`sassOptions.functions`），因为与 webpack 的 Node.js 环境不同，Turbopack 基于 Rust 的架构无法直接执行 JavaScript 函数。如果需要，请使用 webpack。未来单独使用 Turbopack 时可能需要 loader 配置。 |
| **Less** | 计划通过插件支持 | 尚未默认支持。自定义 loader 稳定后可能需要 loader 配置。 |
| **Lightning CSS** | **正在使用** | 负责 CSS 转换。部分使用较少的 CSS Modules 特性（例如作为独立伪类的 `:local/:global`）尚不支持。[详情见下文](#unsupported-and-unplanned-features)。 |

### 资源 {#assets}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **静态资源**（图片、字体） | **支持** | 开箱即用支持 `import img from './img.png'` 导入。在 Next.js 中返回供 `<Image />` 组件使用的对象。 |
| **JSON 导入** | **支持** | 支持从 `.json` 进行命名导入或默认导入。 |

### 模块解析 {#module-resolution}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **路径别名** | **支持** | 读取 `tsconfig.json` 的 `paths` 和 `baseUrl`，与 Next.js 的行为一致。 |
| **手动别名** | **支持** | [在 `next.config.js` 中配置 `resolveAlias`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#resolving-aliases)（类似 `webpack.resolve.alias`）。 |
| **自定义扩展名** | **支持** | [在 `next.config.js` 中配置 `resolveExtensions`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#resolving-custom-extensions)。 |
| **AMD** | 部分支持 | 基本转换可用，高级 AMD 用法受限。 |

### 性能和 Fast Refresh {#performance-and-fast-refresh}

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| **Fast Refresh** | **支持** | 无需完整刷新即可更新 JavaScript、TypeScript 和 CSS。 |
| **增量打包** | **支持** | Turbopack 仅惰性构建开发服务器请求的内容，加快大型应用的速度。 |
| **文件系统缓存** | **支持** | 在多次运行之间将编译器产物持久化到磁盘。参见 [`turbopackFileSystemCache`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)。 |

### Magic Comments {#magic-comments}

Turbopack 支持与 webpack 兼容的 magic comments（魔法注释）来控制导入行为。这些注释适用于动态 `import()`、`require()`、`require.resolve()`、`new Worker()` 和 `new URL()` 表达式（不适用于静态 `import` 语句）。

| 注释 | Webpack | Turbopack |
| --- | --- | --- |
| `webpackIgnore: true` | ✓ | ✓ |
| `turbopackIgnore: true` | ✗ | ✓ |
| `turbopackOptional: true` | ✗ | ✓ |
| `webpackOptional: true` | ✗ | ✗ |

使用示例参见[懒加载](/zh-doc-nextjs/docs/app/guides/lazy-loading/#magic-comments)。

## import.meta.env {#importmetaenv}

Turbopack 通过 `import.meta.env` 支持内置环境元数据：

| 属性 | 类型 | 值 |
| --- | --- | --- |
| `DEV` | `boolean` | `MODE` 是否不是 `"production"` |
| `PROD` | `boolean` | `MODE` 是否为 `"production"` |
| `MODE` | `string` | 编译时的 `NODE_ENV`，默认为 `"development"` |
| `BASE_URL` | `string` | Next.js 的 `basePath`，带有尾部斜杠（默认为 `"/"`） |
| `SSR` | `boolean` | 服务端包中为 `true`，浏览器及客户端包中为 `false` |

这些值会被静态分析，因此 Turbopack 可以移除不可达分支：

```ts filename="app/example.ts"
if (import.meta.env.DEV) {
  console.log('development mode')
}
```

还可以读取整个对象、解构它，或使用静态方括号访问：

```ts filename="app/example.ts"
const { MODE, SSR } = import.meta.env
const baseUrl = import.meta.env['BASE_URL']
```

> **须知**：`import.meta.env` 需要 Turbopack。不支持自定义 `VITE_*` 变量、Vite 自定义模式、`envPrefix` 和 `envDir`。`BASE_URL` 反映 Next.js 的 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/) 配置，并包含尾部斜杠以符合 Vite 的格式。

## import.meta.glob {#importmetaglob}

Turbopack 支持 `import.meta.glob()`，它是一个与 Vite 兼容的 API，用 glob 模式一次导入多个模块。结果是一个对象，键为相对于调用文件的文件路径。

```js
const modules = import.meta.glob('./dir/*.js')
// {
//   './dir/foo.js': () => import('./dir/foo.js'),
//   './dir/bar.js': () => import('./dir/bar.js'),
// }
```

> **须知：** `import.meta.glob` 需要 Turbopack。使用 webpack 时不可用。

### 模式 {#patterns}

模式可以是相对于导入文件的路径（`./`、`../`），也可以是从项目根目录算起的绝对路径（`/`）：

```js
// Relative to the importing file
const siblings = import.meta.glob('./dir/*.js')
const parent = import.meta.glob('../docs/*.js')

// Absolute from the project root
const content = import.meta.glob('/content/*.md')
```

结果的键遵循模式：相对模式产生相对键（`'./dir/foo.js'`、`'../docs/intro.js'`），项目根目录绝对模式产生相对于项目根目录的绝对键（`'/content/alpha.md'`）。

`node_modules` 与其他目录一样参与匹配，因此 `import.meta.glob('/**/*.js')` 等范围过广的模式也会遍历依赖，可能耗费数秒。请缩小模式范围，或者使用否定模式排除不需要的内容。构建输出目录（`.next`）永远不会被遍历。

键始终排序，排序结果是确定的，且开发和生产环境完全一致。该排序按键进行逐字节比较，因此不是自然顺序或展示顺序：例如 `'10-ten.js'` 排在 `'2-two.js'` 之前，大写字母排在 `_` 之前、`_` 又排在小写字母之前；子目录中的文件与同级文件交错排列，而不是单独分组。多个模式会合并成一个排序后的对象，而不是按模式顺序拼接。

### 惰性加载（默认） {#lazy-loading-default}

默认情况下，结果对象中的每个值都是一个 thunk，即返回该模块 Promise 的函数。这支持惰性加载：

```js
const modules = import.meta.glob('./dir/*.js')

for (const path in modules) {
  const module = await modules[path]()
  console.log(path, module)
}
```

### 立即加载 {#eager-loading}

传入 `{ eager: true }`，预先导入所有匹配的模块。每个值直接是模块对象，而不是 thunk：

```js
const modules = import.meta.glob('./dir/*.js', { eager: true })

for (const path in modules) {
  console.log(path, modules[path].default)
}
```

### 命名导入 {#named-imports}

使用 `import` 选项，从每个匹配模块中选择特定的命名导出。它在惰性和立即模式中均有效：

```js
// Lazy: each value is () => Promise<exportValue>
const defaults = import.meta.glob('./dir/*.js', { import: 'default' })

// Eager: each value is the export value directly
const setups = import.meta.glob('./dir/*.js', { import: 'setup', eager: true })
```

### 查询字符串 {#query-strings}

使用 `query` 选项为每个导入请求追加查询字符串：

```js
const rawFiles = import.meta.glob('./dir/*.txt', { query: '?raw' })
```

`query` 选项也接受对象。键和值会进行 URL 编码并拼接成查询字符串：

```js
const modules = import.meta.glob('./*.ts', {
  query: { bar: 'foo', raw: true },
})
// equivalent to: { query: '?bar=foo&raw=true' }
```

查询字符串会传递给模块规则，其本身并没有含义。与 Vite 不同，Turbopack 没有内置的 `?raw` 或 `?url` 处理，因此请通过[规则](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#module-types)匹配查询字符串，决定如何加载这些文件：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // `import.meta.glob('./dir/*.txt', { query: '?raw' })` returns the file contents as strings
      '*.txt': { condition: { query: '?raw' }, type: 'text' },
    },
  },
}

export default nextConfig
```

### 多个模式与否定模式 {#multiple-patterns-and-negation}

将 glob 模式数组作为第一个参数传入。在模式前添加 `!` 排除匹配文件：

```js
// Combine multiple directories
const modules = import.meta.glob(['./dir/*.js', './other/*.js'])

// Exclude specific files
const withoutTests = import.meta.glob(['./src/**/*.js', '!**/*.test.js'])
```

### 基础路径 {#base-path}

使用 `base` 选项相对于其他目录解析模式。结果的键相对于 `base` 而不是导入文件：

```js
const modules = import.meta.glob('**/*.md', { base: '../../content' })
// {
//   './alpha.md': () => import('../../content/alpha.md'),
//   './nested/deep.md': () => import('../../content/nested/deep.md'),
// }
```

### TypeScript {#typescript}

Next.js 内置了 `import.meta.glob` 的 TypeScript 类型。在 `tsconfig.json` 中设置 `"moduleResolution": "bundler"`（或 `"node16"` / `"nodenext"`）时，这些类型自动可用。这也是新建 Next.js 项目的默认配置。

返回类型因 `eager` 选项而异：

```ts
// Lazy (default) — Record<string, () => Promise<unknown>>
const lazy = import.meta.glob('./dir/*.ts')

// Eager — Record<string, unknown>
const eager = import.meta.glob('./dir/*.ts', { eager: true })
```

传入模块类型以描述匹配文件的导出内容：

```ts
interface Mod {
  name: string
  default: () => string
}

// Record<string, () => Promise<Mod>>
const lazy = import.meta.glob<Mod>('./dir/*.ts')

// Record<string, Mod>
const eager = import.meta.glob<Mod>('./dir/*.ts', { eager: true })
```

### 选项参考 {#options-reference}

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `eager` | `boolean` | `false` | 同步导入模块，而不是返回 thunk。 |
| `import` | `string` | `undefined` | 从每个匹配模块中选取命名导出（例如 `'default'`）。 |
| `query` | `string \| Record<string, string \| boolean>` | `undefined` | 追加至每次导入的查询字符串（或对象）。 |
| `base` | `string` | `undefined` | 解析模式所依据的目录，相对于导入文件。结果键将相对于此目录。 |
| `caseSensitive` | `boolean` | `true` | 区分大小写匹配 glob 模式。设置为 `false` 以忽略 ASCII 大小写。 |

> **注意：** 不支持 `as` 选项（Vite 5 已弃用）。请改用 `query` 和匹配规则，参见[查询字符串](#query-strings)。也不支持旧版 `import.meta.globEager()` API，请改用 `import.meta.glob('...', { eager: true })`。

## 与 webpack 的已知差异 {#known-gaps-with-webpack}

webpack 和 Turbopack 之间存在若干不容忽视的行为差异，迁移应用时需要了解。对于新应用而言，这些差异通常不那么重要。

### 文件系统根目录 {#filesystem-root}

Turbopack 使用根目录解析模块。项目根目录之外的文件无法解析。

例如，默认情况下不会解析链接到项目根目录之外的依赖（通过 `npm link`、`yarn link`、`pnpm link` 等）。对于通过符号链接引用的依赖，请配置 [`experimental.turbopackAdditionalRoots`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#additional-roots-experimental)。

当应用直接导入检测到的根目录之外的文件，而不是通过符号链接访问它们时，请使用 [`turbopack.root`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#root-directory)。

### CSS Modules 顺序 {#css-module-ordering}

对于未通过其他方式确定顺序的 [CSS Modules](/zh-doc-nextjs/docs/app/getting-started/css/#css-modules)，Turbopack 会按照 JS 导入顺序排列。例如：

```jsx filename="components/BlogPost.jsx"
import utilStyles from './utils.module.css'
import buttonStyles from './button.module.css'
export default function BlogPost() {
  return (
    <div className={utilStyles.container}>
      <button className={buttonStyles.primary}>Click me</button>
    </div>
  )
}
```

在本示例中，Turbopack 确保在生成的 CSS chunk 中，`utils.module.css` 按导入顺序出现在 `button.module.css` 之前。

Webpack 通常也是如此，但在某些情况下会忽略从 JS 推断出的顺序，例如推断该 JS 文件没有副作用时。

如果应用已经依赖某个任意的顺序，采用 Turbopack 时这可能导致细微的渲染变化。解决方法通常很简单，例如让 `button.module.css` 通过 `@import utils.module.css` 强制确定顺序，或者找出冲突的规则并修改它们，使其不针对相同属性。

### Sass node_modules 导入 {#sass-node_modules-imports}

Turbopack 开箱即用支持导入 `node_modules` 中的 Sass 文件。Webpack 支持用于此用途的旧版波浪线 `~` 语法，而 Turbopack 不支持。

将：

```scss filename="styles/globals.scss"
@import '~bootstrap/dist/css/bootstrap.min.css';
```

改为：

```scss filename="styles/globals.scss"
@import 'bootstrap/dist/css/bootstrap.min.css';
```

如果无法更新导入语句，可以添加 `turbopack.resolveAlias` 配置，将 `~` 语法映射到实际路径：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    resolveAlias: {
      '~*': '*',
    },
  },
}
```

### CSS / Sass / SCSS 小数精度 {#css--sass--scss-decimal-precision}

Turbopack 使用 [Lightning CSS](https://lightningcss.dev/) 编译 CSS。Lightning CSS 对 CSS 数值采用 5 位小数精度，而 webpack 使用 10 位。这同时适用于普通 CSS 和 Sass/SCSS 输出。例如，一个求值为 `25/17` 的值产生：

- **Webpack：** `line-height: 1.4705882353`（10 位）
- **Turbopack：** `line-height: 1.47059`（5 位）

从 webpack 迁移至 Turbopack 时，这可能带来细微的渲染差异，尤其是在 `line-height`、`letter-spacing` 或其他高精度很重要的计算值等属性上。

### Webpack 插件 {#webpack-plugins}

Turbopack 不支持 webpack 插件。这影响依靠 webpack 插件系统进行集成的第三方工具。我们支持 [webpack loader](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders)。如果依赖 webpack 插件，需要找到与 Turbopack 兼容的替代方案，或者继续使用 webpack，直到等效功能可用。

## 不支持或不计划支持的功能 {#unsupported-and-unplanned-features}

有些功能尚未实现或不在计划中：

- **旧版 CSS Modules 特性**
  - 独立的 `:local` 和 `:global` 伪类（仅支持函数形式的 `:global(...)`）。
  - `@value` 规则（已被 CSS 变量取代）。
  - `:import` 和 `:export` ICSS 规则。
  - 在 `.module.css` 中使用 `composes` 组合 `.css` 文件。在 webpack 中，这会将 `.css` 文件视为 CSS Module，而 Turbopack 中的 `.css` 文件始终是全局的。这意味着在 CSS Module 中使用 `composes` 时，必须将 `.css` 文件改为 `.module.css` 文件。
  - 在 CSS Modules 中使用 `@import` 将 `.css` 作为 CSS Module 导入。在 webpack 中，这会将 `.css` 文件视为 CSS Module，而 Turbopack 中的 `.css` 文件始终是全局的。这意味着在 CSS Module 中使用 `@import` 时，必须将 `.css` 文件改为 `.module.css` 文件。
- **`sassOptions.functions`**
  不支持在 `sassOptions.functions` 中定义的自定义 Sass 函数。这项功能允许定义可在编译期间从 Sass 代码调用的 JavaScript 函数。与完全在 JavaScript 中运行、基于 Node.js 的 webpack sass-loader 不同，Turbopack 基于 Rust 的架构无法直接执行通过 `sassOptions.functions` 传入的 JavaScript 函数。如果使用了自定义 Sass 函数，则需要使用 webpack 而非 Turbopack。
- **`next.config.js` 中的 `webpack()` 配置**
  Turbopack 替代了 webpack，因此无法识别 `webpack()` 配置。请改用 [`turbopack` 配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。
- **Yarn PnP**
  Next.js 中的 Turbopack 暂无支持计划。
- **`experimental.urlImports`**
  Turbopack 暂无支持计划。
- **`experimental.esmExternals`**
  暂无支持计划。Turbopack 不支持 Next.js 中旧版的 `esmExternals` 配置。
- **某些 Next.js 实验性参数**
  - `experimental.nextScriptWorkers`
  - `experimental.fallbackNodePolyfills`
    我们计划在未来实现这些功能。

每项功能参数及其状态的完整详细说明，见 [Turbopack API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。

## 配置 {#configuration}

可以在 `next.config.js`（或 `next.config.ts`）的 `turbopack` 键下配置 Turbopack。配置选项包括：

- **`rules`**
  定义额外的 [webpack loader](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders)，用于文件转换。
- **`resolveAlias`**
  创建手动别名（类似 webpack 中的 `resolve.alias`）。
- **`resolveExtensions`**
  修改或扩展用于模块解析的文件扩展名。
- **[`ignoreIssue`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackIgnoreIssue/)**
  在 CLI 输出和错误浮层中抑制特定的 Turbopack 错误及警告。

此外，`next.config.js` 的 `experimental` 下提供以下实验性选项：

| 选项 | 说明 | 默认值（dev） |
| --- | --- | --- |
| [`turbopackFileSystemCacheForDev`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/) | 为开发服务器启用文件系统缓存。 | `true` |
| [`turbopackFileSystemCacheForBuild`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/) | 为构建启用文件系统缓存。 | 不适用 |
| [`turbopackGc`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackGc/) | 从内存与持久化缓存中移除不可达的工作。 | `true` |
| [`turbopackLazyDynamicImports`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports/) | 浏览器首次请求客户端动态导入目标时才编译。 | `false` |
| [`turbopackLazyDynamicImportsSSR`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR/) | 服务端渲染首次到达动态导入目标时才编译。 | `false` |
| [`turbopackPluginRuntimeStrategy`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy/) | 选择在子进程还是 worker 线程中执行 Node.js 求值。 | `'childProcesses'` |
| `turbopackMinify` | 启用压缩。接受布尔值或 `{ server, client, edge }`，分别配置各环境。 | `false` |
| `turbopackSourceMaps` | 启用 source map。 | `true` |
| `turbopackInputSourceMaps` | 启用从输入文件提取 source map。 | `true` |
| `turbopackModuleFragments` | 目前正在积极开发。将模块拆分为片段，chunk 只导入模块中实际使用的片段。 | `false` |
| `turbopackRemoveUnusedImports` | 启用移除未使用的导入。需要 `turbopackRemoveUnusedExports`。 | `false` |
| `turbopackRemoveUnusedExports` | 启用移除未使用的导出。 | `false` |
| `turbopackMangleExportNames` | 缩短模块彼此暴露的导出名称，以减少包体积。导出名称可被观察到的模块（逃逸的命名空间对象、动态 `import()`、CommonJS `require()`）保留原始名称。 | `false` |
| `turbopackMangleViaMaterializedNamespaceObject` | 允许通过实体化的命名空间外观进行导出名称混淆。当 `turbopackMangleExportNames` 显式为 `true` 时默认为 `true`。 | `false` |
| `turbopackInferModuleSideEffects` | 启用本地分析以推断无副作用的模块，从而改善 tree shaking。 | `true` |
| `turbopackScopeHoisting` | 启用作用域提升。开发模式始终禁用。 | `false` |
| `turbopackSharedRuntime` | 在各路由之间通过单个 `runtime.js` 资源共享浏览器运行时。仅适用于生产构建。 | 不适用 |
| `turbopackClientSideNestedAsyncChunking` | 启用客户端资源的嵌套异步分块。 | `false` |
| `turbopackServerSideNestedAsyncChunking` | 启用服务端资源的嵌套异步分块。 | `false` |
| `turbopackImportTypeBytes` | 启用 ESM 导入的 `with {type: "bytes"}` 支持。 | `false` |
| `turbopackUseBuiltinBabel` | 存在 Babel 配置文件时自动配置 Babel loader。 | `true` |
| `turbopackUseBuiltinSass` | 启用自动 Sass loader 配置。 | `true` |
| `turbopackModuleIds` | 模块 ID 策略：`'named'` 或 `'deterministic'`。 | `'named'` |
| [`turbopackLocalPostcssConfig`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLocalPostcssConfig/) | 首先从 CSS 文件所在目录查找 `postcss.config.js`，然后从项目根目录查找。 | `false` |
| `turbopackWorkerAssetPrefix` | Web Worker URL（入口点 + 模块 chunk）的自定义资源前缀，覆盖 `assetPrefix`。与 webpack 的 `output.workerPublicPath` 对应。 | `undefined` |

**表格注释：**

1. 默认启用。当构建环境不会在多次构建之间保留 `.next/cache` 目录时，请将选项设为 `false`。

例如，在 `turbopack` 键下配置一个别名和自定义文件扩展名：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    resolveAlias: {
      underscore: 'lodash',
    },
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

更深入的配置示例请参阅 [Turbopack 配置文档](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。

## 生成用于性能调试的跟踪文件 {#generating-trace-files-for-performance-debugging}

如果遇到性能或内存问题，希望帮助 Next.js 团队进行诊断，可以在开发命令中添加 `--internal-trace` 参数来生成跟踪文件：

```bash
next dev --internal-trace
```

这将生成 `.next-profiles/trace-turbopack.bin` 文件。在 [Next.js 仓库](https://github.com/vercel/next.js)中创建 GitHub issue 时，请附上该文件，以帮助我们开展调查。

## 总结 {#summary}

Turbopack 是一个**基于 Rust 的增量打包器**，旨在加快本地开发和构建，尤其是大型应用。它已集成到 Next.js 中，为 CSS、React 和 TypeScript 提供零配置支持。

## 版本变更 {#version-changes}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 使用 [`base`](#base-path) 选项时，`import.meta.glob` 的键相对于 `base`（`'./alpha.md'`），而非导入文件（`'../../content/alpha.md'`）。 |
| `v16.0.0` | Turbopack 对 `build` 的支持已稳定，并成为 Next.js 的默认打包器。找到 Babel 配置文件时自动支持 Babel。 |
| `v15.5.0` | Turbopack 对 `build` 的支持进入 beta 阶段 |
| `v15.3.0` | 实验性支持 `build` |
| `v15.0.0` | Turbopack 对 `dev` 的支持已稳定 |
