---
title: "从 webpack 迁移到 Turbopack"
slug: "docs/app/guides/migrating/turbopack"
original: "https://nextjs.org/docs/app/guides/migrating/turbopack"
sourceHash: "6cd37ca4f3c63c6570901fce2a5216a1658eb6a302388a2e0987b1a839e3b704"
---

从 Next.js 16 开始，Turbopack 是 `next dev` 与 `next build` 的默认打包工具。所有新应用都将使用 Turbopack，但如果现有应用使用了自定义 webpack 配置，本指南将帮助你更新配置文件，采用 Turbopack 的快速增量构建与框架新功能。

本指南适用于 Next.js 16 及之后的版本，同时涵盖 App Router 与 Pages Router。某些选项可能需要更新的 16.x 版本，下文会分别注明。

## 找出你的 webpack 自定义配置 {#find-your-webpack-customizations}

- 检查 `package.json`、CI 与部署构建命令是否包含 `--webpack` 参数，以及诸如包体分析、资源和声明文件生成之类的辅助脚本。
- 如果有自定义 Node.js 或 Express 服务端，也需要检查。`next({ dev, webpack })` 等编程式选项可独立于 CLI 参数选择 webpack。
- 阅读 `next.config.js`、`next.config.mjs` 或 `next.config.ts` 中的 `webpack()` 回调。追踪添加或修改该回调的所有辅助函数或配置包装器。即使配置对象自身未定义 webpack 回调，包装器也可能添加回调、安装 `enforce: 'pre'` 或 `'post'` 规则，或改变之前的规则与插件。
- 对于每项自定义配置，确定受影响的导入或构建选项。记录基于 `dev`、`isServer` 或 `nextRuntime` 的任何条件，并检查应用如何使用最终生成的模块或资源。
- 编辑前，使用 `next dev --webpack` 与 `next build --webpack` 或现有 webpack 脚本记录基准行为，以区分迁移引发的回归问题与原本就存在的问题。

如果 `next build` 报告找到了 webpack 配置，请先检查导出的配置及其包装器，再移除回调。

## 替换 webpack 配置 {#replace-webpack-configuration}

Turbopack 可以通过 [`turbopack.rules`](/zh-doc-nextjs/docs/app/api-reference/turbopack/#configuration) 运行大多数 webpack loader。webpack 插件的行为通常可通过 Next.js 功能、Turbopack 选项或更新后的第三方集成实现。Turbopack 不支持 webpack 插件 API。

### 模块解析与 loader {#module-resolution-and-loaders}

| webpack 配置 | 作用 | Turbopack 替代方案 | 如何验证 |
| --- | --- | --- | --- |
| `resolve.alias` | 重映射模块说明符 | 使用 `turbopack.resolveAlias`。对本地源码别名，使用 `tsconfig.json` 或 `jsconfig.json` 中的 `paths`。 | 检查精确匹配与通配符匹配，也要检查条件别名。Turbopack 裸键仅匹配完全一致的说明符，因此对子路径导入添加 `'@content/*': './content/*'` 或 `'@content/': './content/'`，如果还导入 `'@content'` 本身，保留裸键。 |
| `resolve.extensions` | 解析无扩展名的导入 | 设置 `turbopack.resolveExtensions`。 | 它会替换默认列表。按照预期优先顺序保留仍需要的扩展名。 |
| `resolve.fallback: { fs: false }` | 在浏览器中将仅适用于 Node.js 的模块替换为空桩 | 将依赖移入仅服务端使用的代码。如果某个依赖存在未使用的浏览器代码路径，在 16.4+ 中设置 `resolveAlias: { fs: { browser: false } }`，或在较早的 16.x 版本中将 `browser` 指向一个空模块文件。 | 如果服务端代码仍需要 Node.js 模块，不要无条件对它设置别名。检查服务端执行及浏览器路由。空模块无法提供 Node.js API。 |
| `ts-loader`、`swc-loader`、`esbuild-loader`、`cache-loader`、`thread-loader` | 转译 JS/TS 或加快 webpack 构建 | 对于标准 JS/TS 文件，移除普通转译器、缓存与线程 loader，改用 Next.js 内置编译器和缓存。如果 `ts-loader` 运行自定义 TypeScript AST 转换器，保留限定作用域的规则，设置 `transpileOnly: true`、用于 `getCustomTransformers` 的绝对路径字符串，以及 `as: '*.js'`。保留 `ts-loader@9.x` 需要 Next.js 16.4+ 支持 `addBuildDependency`；对于较早的 16.x 版本，使用调用 `typescript.transpileModule` 的小型本地 loader。这里不包含依赖类型信息的转换器与项目引用。 | 不要认为内置的类型擦除等同于自定义 TypeScript 转换器并将其删除。验证转换结果，并确认普通 `.ts`/`.tsx` 文件仍由内置编译器处理。 |
| `css-loader`、`style-loader`、`MiniCssExtractPlugin` | 加载、注入或提取普通 CSS | 使用内置全局 CSS 与 `.module.css` 导入。如果 CSS Modules 有作为契约的自定义 `localIdentName` 或 `exportLocalsConvention`，保留限定作用域的 loader 适配器。 | 检查样式及层叠顺序，尤其当你更改了 CSS Modules 的命名或顺序时。查阅[已知 CSS Modules 差异](/zh-doc-nextjs/docs/app/api-reference/turbopack/#unsupported-and-unplanned-features)，例如 `:import`/`:export`、`@value`、独立 `:local`/`:global` 与指向 `.css` 的 `composes`。 |
| `postcss-loader`、Tailwind、Autoprefixer | 使用 PostCSS 处理 CSS | 将插件保留在 `postcss.config.*` 中，移除 webpack loader 规则。 | 检查此前以内联方式传给 loader 的任何选项。 |
| `sass-loader` | 编译 Sass 或 SCSS | 安装 Sass 包，使用内置 Sass 支持。将受支持的选项移至 `sassOptions`。 | 移除导入中的旧式 `~` 前缀，或在 `turbopack.resolveAlias` 中设别名 `'~*': '*'`。不支持 `sassOptions.functions` 中的自定义 JavaScript 函数。通过 `@use` 或 `sassOptions.additionalData` 将纯辅助函数重写为 Sass `@function` 规则。 |
| `babel-loader` | 转换 JavaScript 或 TypeScript | 标准转换使用内置编译器。Next.js 16+ 中 Turbopack 自动检测 Babel 配置。如果需要转换检测到的 Babel 配置之外的文件，保留限定作用域的 loader 规则。 | 确认自定义插件仍在所需位置运行。自动检测 Babel 时会排除外部 `node_modules`，但仍包含 `transpilePackages` 中的包。手动添加 `babel-loader` 规则会产生警告，除非设置 `experimental.turbopackUseBuiltinBabel` 为 `true` 来关闭警告，或为 `false` 来禁用自动 Babel。 |
| `@svgr/webpack` | 将 SVG 导入转为 React 组件 | 在 `turbopack.rules` 中复用该 loader，并设置 `as: '*.js'`。参见下文示例。 | 区分 URL 导入和组件导入，验证其类型与运行时值。如果传入自定义 `template` 函数，将其移入本地 loader 包装器或 SVGR 配置文件。 |
| `raw-loader`、`asset/source` | 将文件内容作为字符串导入 | 在 Turbopack 规则上设 `type: 'text'`（16.4+），或使用 `with { type: 'text' }` 导入（16.3+）。对于较早的 16.x 版本，或 CommonJS `require()` 通过 `esModule: false` 期望获得普通字符串时，保留 `raw-loader`，设置 `as: '*.js'`。在 `"type": "module"` 项目中，CommonJS 输出使用 `as: '*.cjs'`。 | 确认值与期望的原始内容一致。在 16.4 之前，配置 schema 会拒绝 `type: 'text'`，且它对 CommonJS `require()` 返回的是 `{ default: string }`，而不是普通字符串。 |
| `file-loader`、`asset/resource` | 输出文件并导入其 URL | 在 Turbopack 规则上设置 `type: 'asset'`（16.2+）。如果调用方本就期望 Next.js 静态图片对象，保留内置图片导入。如果服务端代码向浏览器返回资源 URL，而部署未公开提供此资源，应通过 `public/` 等显式公共路径发布该资源。 | 从浏览器与服务端调用方分别验证 URL 字符串和资源请求。 |
| `url-loader`、`asset/inline`、自动 `asset` 内联 | 生成 data URL，有时根据文件大小决定 | 需要内联时使用显式 data URL，或生成导出该 URL 的模块。仅需要 URL 时使用 `type: 'asset'`。 | 检查生成的 URL 与任何内联大小限制。 |
| `json-loader`、`node-loader` | 导入 JSON 文件或原生 `.node` 扩展 | 非 `.json` 扩展名的 JSON 文件在 16.4+ 中设 `type: 'json'`，或在 16.2+ 中使用 `type: 'bytes'` 得到 `Uint8Array` 二进制内容。对于原生 `.node` 扩展，应从 [`serverExternalPackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverExternalPackages/) 中列出的仅 Node.js 包加载它们，而不是直接导入 `.node` 文件。 | 在生产构建中验证导出与原生扩展的加载。 |
| `yaml-loader`、`graphql-tag/loader` | 将文档编译成 JS 模块 | 在 `turbopack.rules` 中复用 loader，并设置 `as: '*.js'`。 | 检查导出及任何二级导入。 |
| `null-loader`、`ignore-loader` | 将匹配的模块替换成空模块 | 在 16.4+ 中，优先使用 `resolveAlias: { pkg: false }` 或 `resolveAlias: { pkg: { browser: false } }` 为模块说明符设置空桩。对于基于路径或条件的规则，由一个小型 loader 适配器返回 `export {}`，并设置 `as: '*.mjs'`，使 Turbopack 输出没有合成 `default` 导出的空 ES 模块。 | 验证 `Object.keys(ns)`、`require()` 返回值结构、被丢弃的副作用，以及另一种运行时是否仍保留原始模块。 |
| `resourceQuery`、`oneOf`、`include`、`exclude` | 限定或选择 loader 规则 | 使用路径 glob 与规则条件。为目录 glob 添加 `./` 前缀，使其相对于项目目录匹配。资源查询使用 `condition.query`（16.2+）。Turbopack 不支持 `oneOf`。通过让规则条件互斥获得同样的首个匹配行为，因为匹配的规则会按顺序运行，直到确定模块类型。 | 检查 Turbopack 是否运行全部预期规则，保留作用域、顺序及兜底行为。当匹配含多个参数的查询时，为 `condition.query` 使用 `RegExp`。 |
| `require.context`、`import.meta.webpackContext`、`ContextReplacementPlugin` | 从目录动态发现模块 | 静态字面量及正则表达式形式的 `require.context` 调用已经在 Turbopack 中可用，但不支持 webpack 的第 4 个 `mode` 参数。16.3+ 优先使用 [`import.meta.glob`](/zh-doc-nextjs/docs/app/api-reference/turbopack/#importmetaglob)，同步加载时使用 `{ eager: true }`。若原生发现功能不可用或无法保留约定，例如 `ContextReplacementPlugin` 或自定义筛选，使用生成的导入注册表配合开发环境 watcher。 | 在服务端与浏览器包中验证新增、删除、重命名、排除的文件以及重复的基本文件名。 |
| `TsConfigPathsPlugin` | 读取 TypeScript 路径别名 | 移除该插件。Next.js 会自动读取 `paths` 与 `baseUrl`。 | 检查应用中的别名导入。 |

有关[规则条件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#advanced-webpack-loader-conditions)、[模块类型](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#module-types)、[内联导入属性](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#inline-loader-configuration-with-import-attributes)与 [loader API 兼容性](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#missing-webpack-loader-features)，请参阅 [Turbopack 配置参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。

### 插件及构建行为 {#plugins-and-build-behavior}

| webpack 插件 | 作用 | Turbopack 替代方案 | 如何验证 |
| --- | --- | --- | --- |
| `DefinePlugin` | 在编译时替换常量 | 对字面量使用 [`compiler.define`](/zh-doc-nextjs/docs/architecture/nextjs-compiler/#define-replacing-variables-during-build)，对仅服务端使用的字面量采用 `compiler.defineServer`。对于环境变量，使用 [Next.js 环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。 | 移除 `DefinePlugin` 字符串中的 `JSON.stringify(...)` 包裹，因为 `compiler.define` 接收字面量，提前字符串化的值在运行时会被再次加引号。检查编译结果中的字面量值，确认仅服务端的值没有在客户端被替换。 |
| `EnvironmentPlugin`、`dotenv-webpack` | 加载或内联环境变量 | 使用 [Next.js 环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。明确设置默认值，并对要提供给浏览器的值使用 `NEXT_PUBLIC_`。 | 检查默认值、必需变量及值是在构建时还是运行时读取。 |
| `ProvidePlugin` | 为自由标识符注入导入 | 在使用标识符的位置添加显式导入。 | 检查依赖是否被注入浏览器代码。 |
| `NormalModuleReplacementPlugin` | 重定向模块请求 | 对简单请求替换使用 `turbopack.resolveAlias`。尽可能将依赖上下文的替换移至显式导入或包入口。 | 检查哪些请求被替换，包括任何浏览器专属行为。 |
| `webpack-node-externals` 或 `externals` 中的包条目 | 在服务端打包产物中排除依赖 | 对有名称的 Node.js 服务端包使用 [`serverExternalPackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverExternalPackages/)。 | 检查已部署应用中的运行时解析。 |
| `next-transpile-modules` 或工作区包的自定义转译规则 | 转译与打包依赖 | 使用 [`transpilePackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/transpilePackages/)。如果导入范围超出检测到的根目录，检查 [`turbopack.root`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#root-directory)。 | 从 CI 所用的同一应用目录与工作区布局执行构建。 |
| `webpack-bundle-analyzer`、`@next/bundle-analyzer` | 检查打包内容与大小 | 使用 [Next.js Bundle Analyzer](/zh-doc-nextjs/docs/app/guides/package-bundling/#nextjs-bundle-analyzer)。16.4 或更新版本使用 `next analyze` 或 `next build --analyze`。较早的 v16 版本提供 `next experimental-analyze`。 | 更新 CI 命令，检查报告是否生成。 |
| 自定义 Service Worker 编译或 `childCompiler` 配置 | 打包应用拥有的 Service Worker | 使用 `navigator.serviceWorker.register(new URL('./service-worker.js', import.meta.url), { scope: '/' })` 注册源码。如果需要 `/sw.js` 等固定 URL，将脚本构建到 `public/` 中并直接注册其字符串 URL。参阅[迁移 Service Worker](#migrate-a-service-worker)。 | 检查 Worker 脚本 URL、响应头、实际作用域及任何需要更新的现有注册记录。 |
| `workbox-webpack-plugin`（`GenerateSW`、`InjectManifest`）、基于 Workbox 的 `next-pwa` 配置 | 生成 Worker 或注入预缓存清单 | 对应用拥有的 Worker 使用原生 Worker 打包。如果依赖 Workbox 生成或清单注入，则以其需要的资源为输入执行[独立的 Workbox 构建步骤](https://developer.chrome.com/docs/workbox/precaching-with-workbox)。 | 检查预缓存 URL 与 revision、离线导航及新构建部署后的行为。 |
| 用于 source map 的 `@sentry/webpack-plugin` | 向 Sentry 上传 source map | 使用 [`@sentry/nextjs` 与 `withSentryConfig`](https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/#add-readable-stack-traces-with-source-maps)。SDK 与 Turbopack 搭配时默认使用 Next.js 的编译后 Hook。 | 确认 CI 中的上传日志，以及已部署客户端与服务端生成可读的堆栈跟踪信息。 |
| 用于生产浏览器映射的 `SourceMapDevToolPlugin` 或 `devtool` | 生成浏览器 source map | 如果应公开提供映射，使用 [`productionBrowserSourceMaps`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps/)。私有上传使用供应商集成或下文的工作流程。 | 检查映射的可见性、覆盖范围，以及是否需要单独上传。 |
| `ESLintWebpackPlugin` | 在编译期间对文件进行 lint 检查 | 将 [ESLint CLI](/zh-doc-nextjs/docs/app/api-reference/config/eslint/) 作为独立的 CI 步骤或包脚本运行。如果需要开发期间的反馈，使用现有 lint 工具运行 watch 模式。 | 确认相同规则仍应用于相同的文件集合。 |
| `ForkTsCheckerWebpackPlugin` | 在编译同时执行 TypeScript 检查 | 使用 Next.js 的[生产类型检查](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/typescript/)。如果 lint 或类型检查在 CI 中独立运行，保留相关检查。 | 检查故意引入的类型错误是否会导致预期命令失败。 |
| 含导入的 remark 或 rehype 插件的 `@next/mdx` | 编译 MDX 并应用内容转换 | 保留 `@next/mdx`，并[按包名配置插件](/zh-doc-nextjs/docs/app/guides/mdx/#using-plugins-with-turbopack)，使用可序列化选项。当插件需要函数或回调时，用执行 MDX 编译的本地 loader 模块替换这些文件的 `withMDX` 规则。 | 渲染一个实际使用每个插件的页面。内联插件函数可能需要不同的集成方式。 |
| `CopyWebpackPlugin` | 将独立文件复制到输出 | 将通过固定应用 URL 提供的文件放在 [`public/`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)，或在构建前将生成的文件复制到那里。 | 检查部署后的 URL 与复制步骤提供的任何版本管理或缓存行为。 |
| `webpack-virtual-modules` | 让生成的模块可以被导入 | 如果预先可获得输入，先在磁盘上生成模块，再运行 `next dev` 或 `next build`。在开发中输入变化时重新生成。 | 从干净的检出版本检查导入，确认生成的变化在开发时可见。 |
| WyW-in-JS 或 Linaria 等 CSS-in-JS webpack 插件 | 从 JS 模块提取静态 CSS | 查找持续维护的 Next.js 与 Turbopack 适配器，例如 `@wyw-in-js/nextjs`。它具有独立的 Turbopack 选项，而非直接照搬 webpack 的连接方式。 | 验证源码修改前后生成的类名以及实际浏览器计算样式。 |
| `optimization.splitChunks`、自定义 minimizer | 控制分块或压缩 | 从 Turbopack 默认值开始并测量打包行为。针对特定生产 JavaScript 分块问题，参见[实验性分块选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackChunking/)。 | 比较路由级体积与加载行为。检查依赖特定文件名或 chunk 边界的外部调用者。 |

## 示例 {#examples}

### 迁移包含 loader、别名及包体分析器的配置 {#migrate-a-config-with-a-loader-an-alias-and-a-bundle-analyzer}

该应用将 `src/home.banner` 作为字符串导入，将标题格式化器以 `app-title` 导入，并使用配置包装器进行包体分析。

```js filename="next.config.js"
const path = require('node:path')
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    config.resolve.alias['app-title'] = path.resolve(
      __dirname,
      'src/format-title.js'
    )

    config.module.rules.push({
      test: /\.banner$/,
      include: path.resolve(__dirname, 'src'),
      use: [require.resolve('./loaders/banner-loader.cjs')],
    })

    return config
  },
}

module.exports = withBundleAnalyzer(nextConfig)
```

自定义的 `.banner` loader 接收文件内容，去掉两端空白，并返回带默认导出的 JS 模块。它只需要 loader runner 传入的源码。

```js filename="loaders/banner-loader.cjs"
module.exports = function bannerLoader(source) {
  return `export default ${JSON.stringify(source.trim())}`
}
```

这个 loader 可以在 Turbopack 中原样使用，因此不需要修改。要更新剩余配置，先将别名移至 `turbopack.resolveAlias`，再把 loader 注册为一条规则，使其 glob 匹配与旧 `test` 和 `include` 相同的文件。目录 glob 通过开头的 `./` 相对于项目目录匹配，因此使用 `'./src/**/*.banner'`。添加 `as: '*.js'` 告知 Turbopack 将 loader 输出视为 JavaScript。移除分析器包装器并卸载 `@next/bundle-analyzer`。需要报告时，改为运行 `next analyze`（16.4 之前使用 `next experimental-analyze`）。参阅 [Next.js Bundle Analyzer](/zh-doc-nextjs/docs/app/guides/package-bundling/#nextjs-bundle-analyzer) 指南。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    resolveAlias: {
      'app-title': './src/format-title.js',
    },
    rules: {
      './src/**/*.banner': {
        loaders: [require.resolve('./loaders/banner-loader.cjs')],
        as: '*.js',
      },
    },
  },
}

module.exports = nextConfig
```

如果 `src/home.banner` 文件包含 `Hello from Next.js`，以下页面无论在哪种打包工具下都应该渲染 `HELLO FROM NEXT.JS`。

```js filename="src/format-title.js"
export default function formatTitle(title) {
  return title.toUpperCase()
}
```

```jsx filename="app/page.js"
import formatTitle from 'app-title'
import banner from '../src/home.banner'

export default function Page() {
  return <h1>{formatTitle(banner)}</h1>
}
```

完成这些修改后，可移除 `package.json` 脚本中任何剩余的 `--webpack` 参数。运行 `next dev` 或 `next build` 时，应该在日志开头看到 `(Turbopack)`。

```bash filename="Terminal"
> next dev

▲ Next.js 16.5.1 (Turbopack)
- Local:         http://localhost:3000
- Network:       http://192.168.0.11:3000
✓ Ready in 122ms
✓ Running next.config.js took 43ms
- Cache Components enabled
- Partial Prefetching enabled
```

### 使用 `compiler.define` 替换 `DefinePlugin` 常量 {#replace-defineplugin-constants-with-compilerdefine}

webpack 的 `DefinePlugin` 期望包含原始 JavaScript 表达式的字符串，因此通常会用 `JSON.stringify(...)` 包裹字符串值。Next.js 的 `compiler.define` 和 `compiler.defineServer` 直接接收字面量值，所以保留 `JSON.stringify(...)` 会在运行时悄悄给字符串重复加引号。Next.js 16.2.4 起支持数字与布尔值，之前的 16.x 配置 schema 只接受字符串。

```js filename="next.config.js (before)"
module.exports = {
  webpack(config, { webpack }) {
    config.plugins.push(
      new webpack.DefinePlugin({
        __APP_VERSION__: JSON.stringify('1.4.0'),
        'process.env.RELEASE_CHANNEL': JSON.stringify('stable'),
        __MAX_ITEMS__: 25,
      })
    )
    return config
  },
}
```

```js filename="next.config.js (after)"
module.exports = {
  compiler: {
    define: {
      __APP_VERSION__: '1.4.0',
      'process.env.RELEASE_CHANNEL': 'stable',
      __MAX_ITEMS__: 25,
    },
  },
}
```

对只应在服务端与 Edge 打包产物中替换的常量使用 `compiler.defineServer`。在服务端与浏览器调用方中同时验证其值与运行时 JavaScript 类型，例如 `typeof __MAX_ITEMS__ === 'number'`。

### 将不可序列化的 loader 选项移至本地包装器 {#move-non-serializable-loader-options-into-a-local-wrapper}

Turbopack 通过严格的 JSON 序列化再反序列化检查验证 loader 选项。函数、正则表达式、类或插件实例、`Date`、`Map`、`Set`、`BigInt` 与显式的 `undefined` 属性值均无法通过检查，包括嵌套在 `['my-plugin', { callback }]` 等插件选项元组中的情况。

如果工具支持可执行配置文件或模块路径字符串，例如 `.svgrrc.js`、`postcss.config.js`、`babel.config.js` 或 `ts-loader` 的 `getCustomTransformers` 路径，将不可序列化选项移到那里。否则，仅在 `next.config.*` 中传入可序列化的值，再在本地 `.cjs` loader 包装器内构造可执行选项，按照已发布 loader 原有选项约定将工作委托给它。

```js filename="next.config.js (before)"
module.exports = {
  webpack(config) {
    config.module.rules.push({
      test: /\.custom\.js$/,
      use: [
        {
          loader: 'string-replace-loader',
          options: {
            search: /__TOKEN_([a-z]+)__/g,
            replace: (_match, key) => `app:${key.toUpperCase()}`,
          },
        },
      ],
    })
    return config
  },
}
```

```js filename="loaders/token-replace-wrapper.cjs"
const stringReplaceLoader = require('string-replace-loader')

module.exports = function tokenReplaceWrapper(source, map, meta) {
  const { prefix } = this.getOptions()
  const context = Object.create(this, {
    getOptions: {
      value: () => ({
        search: /__TOKEN_([a-z]+)__/g,
        replace: (_match, key) => `${prefix}:${key.toUpperCase()}`,
      }),
    },
  })
  return stringReplaceLoader.call(context, source, map, meta)
}
```

```js filename="next.config.js (after)"
module.exports = {
  turbopack: {
    rules: {
      '*.custom.js': {
        loaders: [
          {
            loader: './loaders/token-replace-wrapper.cjs',
            options: { prefix: 'app' },
          },
        ],
      },
    },
  },
}
```

覆盖 `getOptions` 对通过 `this.getOptions()` 读取选项的 loader 有效，包括 `string-replace-loader` 3.x。直接读取 `this.query` 的较旧 loader，也需要在委托上下文中覆盖 `query`。如果输入已经是 JavaScript，请省略 `as: '*.js'`，以保持依赖文件名的规则不变。向 loader 委托工作时应保留完整约定：如果它期望接收二进制 `Buffer`，导出 `module.exports.raw = true`；转发 `source`、`map` 和 `meta`；如果存在异步回调及 pitch 函数则保留它们，并用 `this.addDependency(...)` 注册包装器读取的任何辅助文件。

### 在浏览器中以空桩替代仅 Node.js 模块 {#stub-nodejs-only-modules-in-the-browser}

如果某个依赖在未使用的浏览器代码路径中引用 `fs` 等 Node.js 内置模块，请优先将依赖移入仅服务端的代码。如果需要保留空桩，请在 `turbopack.resolveAlias` 中使用浏览器条件条目，使服务端代码保留真实 Node 模块。

```js filename="next.config.js"
module.exports = {
  turbopack: {
    resolveAlias: {
      // Next.js 16.4+: resolves to an empty stub in browser bundles only
      fs: { browser: false },
      // On Next.js 16.0–16.3, point to a local empty file instead:
      // fs: { browser: './lib/empty.js' },
    },
  },
}
```

### SVG 组件与 URL 导入 {#svg-components-and-url-imports}

如果 webpack 配置对普通 SVG 导入使用 SVGR，而对 `?url` 导入使用资源规则，在 Next.js 16.2 或之后的版本中可以同时保留这两种导入形式。保留已安装的 `@svgr/webpack`，并用互斥条件匹配两种导入方式。该示例将规则限定在 `src/icons` 下的 SVG 文件，相对于 Next.js 项目目录；由于 glob 包含 `/`，因此以 `./` 开头。

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      './src/icons/**/*.svg': [
        {
          condition: { query: '?url' },
          type: 'asset',
        },
        {
          condition: { not: { query: '?url' } },
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      ],
    },
  },
}

export default nextConfig
```

应用这些规则后，在 `src/` 下某个文件中使用 `import Logo from './icons/logo.svg'` 会得到一个 React 组件，而 `import logoUrl from './icons/logo.svg?url'` 会得到 URL 字符串。查询条件精确匹配 `?url`。如果此前规则也匹配含多个参数的查询，可以通过正则表达式保留这一行为。保留或更新两种导入形式的 TypeScript 声明。

### 迁移 Service Worker {#migrate-a-service-worker}

Next.js 16.3 及以上版本的 Turbopack 可以直接从 Service Worker 的注册调用编译并打包现有 Worker。将注册移入客户端代码，在 `new URL(..., import.meta.url)` 中传入静态相对路径。本示例假定应用在源站根路径提供服务，且 Worker 源码位于注册模块旁边：

```js filename="app/register-service-worker.js"
export async function registerServiceWorker() {
  return navigator.serviceWorker.register(
    new URL('./service-worker.js', import.meta.url),
    { scope: '/' }
  )
}
```

在浏览器中调用 `registerServiceWorker()`。如果应用使用 `basePath`，Turbopack 会自动为 `scope` 添加 `basePath` 前缀，因此对应用根路径保留 `scope: '/'`，或使用类似 `'/shop/'` 的应用相对路径，而不是重复添加 `basePath`。Turbopack 将编译后的 Worker 输出到 `/_next/static/service-worker/` 下，文件名由 scope 派生，Next.js 自动添加 `Service-Worker-Allowed` 响应头。如果通过自定义托管或 CDN 提供静态资源，要确认部署后的响应保留了 `Service-Worker-Allowed`。由于原生打包会将 `new URL(...)` 重写成生成的 URL，需要 `/sw.js` 等固定 URL 的应用应将脚本构建至 [`public/`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/)，并通过 `navigator.serviceWorker.register('/sw.js')` 直接注册字符串 URL。`public/` 中的文件也在 `basePath` 下提供服务，因此若要使用源站根路径的 `/sw.js`，需要单独的路由或托管。完整配置详情请参阅[渐进式 Web 应用指南](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)。

如果 webpack 插件会生成 Worker 或插入预缓存清单，请在 Worker 或独立的生成步骤中保留此行为。使用 Workbox 时，请针对已部署应用实际提供的文件运行 `generateSW` 或 `injectManifest`。如果清单包含带哈希的构建资源，在这些资源生成后再生成清单，并在注册 URL 发布最终 Worker。

利用浏览器的 Service Worker 工具验证已部署的 Worker 脚本与 scope。如果应用预缓存资源，请测试首次访问、离线导航以及从上一版部署更新的过程。

### 在生产构建中保留 source map 上传 {#keep-source-map-uploads-in-the-production-build}

某些第三方监控服务已提供 Turbopack 集成。继续之前，请查阅你的供应商文档。

对于自定义上传器，如果仅需要编译输出，使用 [`compiler.runAfterProductionCompile`](/zh-doc-nextjs/docs/architecture/nextjs-compiler/#runafterproductioncompile)。如果上传器应当只在构建成功之后运行，或依赖更晚产生的输出，则在 `next build` 完成后运行它。上传工作流需要映射文件和构建或调试标识符（通过 `turbopack.debugIds: true` 启用），供应商借此将映射与已部署代码匹配起来。

验证来自已部署构建的测试错误是否能在供应商系统中解析至预期源文件与行号。如果映射是为了私有上传，也需要检查部署的公共资源中没有这些文件。`productionBrowserSourceMaps` 会启用生产浏览器映射的公开提供。

## 自定义 webpack loader {#custom-webpack-loaders}

阅读 loader 实现与调用位置。如果 loader 将源文件转换为模块并使用受支持的 loader API，请尝试在 `turbopack.rules` 中复用它。在 CommonJS 配置中，用 `require.resolve('./path/to/loader.cjs')` 引用本地 loader。保持选项可序列化，保留 loader 链，并用 `as` 或 Next.js 16.2+ 支持的模块类型对应的 `type` 声明结果：

- **`as: '*.js'`** 重命名输出，并在路径改变时重新运行匹配的 JS 规则。如果项目 `package.json` 中有 `"type": "module"`，通过 `module.exports` 输出 CommonJS 的 loader 应改用 **`as: '*.cjs'`**，以免 Turbopack 把输出当作 ESM 并因缺少默认导出而报错。
- **省略 `as`**：当文件本身就是 JavaScript 或 TypeScript，且 loader 依赖原始文件名（例如 JSX 文件名注释）时使用。
- **`type: 'ecmascript'`** 在 16.2+ 中直接选用 JavaScript，而不再运行其他规则。不要在同一规则中同时使用 `as` 与 `type`。
- **内联导入属性**：仅少量导入需要特殊处理时，可以取代全局规则。在 16.2+ 中使用 `with { turbopackLoader: '...', turbopackAs: '*.js' }` 为单个导入运行 loader；或在 16.6+ 中使用独立的 `with { turbopackModuleType: 'text' }` / `with { turbopackAs: '*.js' }` 无需 loader 即可覆盖单个导入。独立使用 `turbopackModuleType` 会对该导入绕过已配置的 `turbopack.rules` 与内置处理。

将每条 loader 规则的作用域限定在它真正需要的最小文件集合。Turbopack 中 webpack loader 的单文件开销远大于 webpack，包括那些检查文件后原样返回的 loader。一个提前退出的宽泛规则在 webpack 中开销较小，但可能明显拖慢 Turbopack 构建。使用范围较窄的 glob 及 [`condition`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#advanced-webpack-loader-conditions)，后者通常包含 `{ not: 'foreign' }` 以跳过 `node_modules`：

```js filename="next.config.js"
module.exports = {
  turbopack: {
    rules: {
      '*.md': {
        condition: { not: 'foreign' },
        loaders: [require.resolve('./loaders/markdown-loader.cjs')],
        as: '*.js',
      },
    },
  },
}
```

检查 loader 读取的依赖项，以及这些文件在开发时发生变化会触发什么行为。依赖跟踪与执行时使用最新内容是两个独立的问题：调用 `this.addDependency(file)` 会在配置或辅助文件变化时触发重新构建，但如果包装器通过 `require()` 加载该辅助文件，Node 模块缓存仍会返回旧模块，除非之后运行时清除或绕过缓存。如果调用了 `this.emitFile` 或 `this.loadModule`，检查相关工作能否放到预构建步骤中，生成供应用导入的文件。如果带选项调用 `this.importModule` 或使用 `this.fs`，请检查当前安装版本的[受支持子集](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#missing-webpack-loader-features)。16.5 加入了对 `this.fs.stat` 与 loader `utils` 的支持。

## 自定义 webpack 插件 {#custom-webpack-plugins}

虽然 Turbopack 不支持 webpack 插件 API，但大部分插件使用场景仍可通过其他手段实现。阅读插件的 `apply(compiler)` 方法，追踪其注册的 Hook。记录插件读取什么、产生什么，以及应用或部署在何时需要结果。

- **逐文件转换。** 当转换可独立地对每个源文件执行时，使用受支持的 loader。
- **生成模块或静态文件。** 如果输入可预先获得，在 `next dev` 与 `next build` 之前生成。如果输入可能在开发期间变化，运行 watcher 或在变化时重新生成。
- **辅助入口或输出。** 对于独立浏览器脚本、Module Federation 远程模块，或其他不改变 Next.js 自身模块图的构建产物，保留独立构建与 watch 步骤，并将其连接到 `dev`、`build` 与 CI 脚本。明确辅助步骤是否继续使用 webpack：将 Next.js 自身迁移到 Turbopack、同时保留独立的 webpack 构建用于辅助产物，是混合工具链工作流，而不是 Turbopack 原生插件支持。
- **报告或输出处理。** 对于仅需编译产物的工作，考虑使用 [`compiler.runAfterProductionCompile`](/zh-doc-nextjs/docs/architecture/nextjs-compiler/#runafterproductioncompile) 或 `next build` 之后的脚本。编译器 Hook 会在类型检查及静态页面生成结束前运行。如果任务必须等待构建成功或需要这些之后的输出，请使用构建后脚本。
- **对模块图或 chunk 的改动。** 查找能够提供所需行为的受支持集成或 Next.js 功能。若不可行，考虑采用与标准 ES Modules 或 Turbopack 受支持扩展兼容的不同方式。

## 验证迁移 {#verify-the-migration}

仅仅构建通过不能证明运行时行为一致。在移除旧 webpack 工具之前，请对应用进行端到端验证：

1. **确认 Turbopack 在每种模式下都已运行。** 检查 `next dev` 与 `next build` 的日志中是否存在 `(Turbopack)`，验证任何自定义服务端或辅助脚本（例如 `analyze`、生成器与类型检查）都能在不回退到 webpack 的情况下工作。
2. **测试真实调用方，而不仅是构建成功。** 检查渲染后的 HTML、浏览器水合、计算后的 CSS 样式、解码后的二进制与图片资源，以及包含 `basePath` 和 `assetPrefix` 的资源 URL 的实际 HTTP 响应。如果应用混用 ESM 与 CommonJS，应验证直接调用 `require()` 时的返回值结构以及 ESM `import`。
3. **测试开发中的实时编辑。** 当 `next dev` 在运行时修改源文件、loader 配置、导入片段及包含项，还有本地包装器的辅助文件，确认变化能传播且不会受到陈旧缓存或意外重启影响。在相关情况下测试无效输入错误及恢复。
4. **测试打包后的部署产物。** 如果使用 [`output: 'standalone'`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/#automatically-copying-traced-files) 或自定义发布组装器，请在原始源码检出目录不可访问的隔离环境中运行组装后的产物，确认跟踪到的运行时资源、原生扩展与 Worker 不会回退到构建时路径。
