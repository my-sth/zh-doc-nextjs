---
title: "output"
slug: "docs/pages/api-reference/config/next-config-js/output"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/output"
sourceHash: "09047a3cd49d1face896d0ff456461ccbcdbf7da1ccbca611de79c784c20b306"
---

构建期间，Next.js 会自动追踪每个页面及其依赖，以确定部署应用生产版本所需的全部文件。

此功能有助于大幅缩减部署产物的体积。以前使用 Docker 部署时，需要安装包的 `dependencies` 中所有文件才能运行 `next start`。从 Next.js 12 开始，可以利用 `.next/` 目录中的输出文件追踪（Output File Tracing），仅包含必要的文件。

此外，这也不再需要已弃用的 `serverless` target，后者可能导致各种问题，并产生不必要的重复内容。

## 工作原理 {#how-it-works}

执行 `next build` 时，Next.js 使用 [`@vercel/nft`](https://github.com/vercel/nft) 静态分析 `import`、`require` 和 `fs` 的用法，确定页面可能加载的全部文件。

Next.js 的生产服务器也会执行所需文件的追踪，结果输出到 `.next/next-server.js.nft.json`，可以在生产环境中利用这一文件。

若要利用输出到 `.next` 目录的 `.nft.json` 文件，可以读取每份追踪结果中相对于该 `.nft.json` 文件的文件列表，再将这些文件复制到部署位置。

### Turbopack NFT 扩展 {#turbopack-nft-extensions}

Turbopack 的 `.nft.json` 文件包含 `fileHashes` 和 `symlinks` 扩展字段：

- `fileHashes` 是与 `files` 长度和顺序相同的并行数组。例如，`fileHashes[0]` 是 `files[0]` 的哈希。使用方可将哈希作为内容标识，用于缓存或对追踪到的资源去重。
- `symlinks` 将同级 `files` 数组中的索引映射到符号链接的直接目标。存在 `symlinks` 时，没有对应条目的文件可视为普通文件或目录。

使用[额外根目录](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#additional-roots-experimental)的追踪结果还包含 `additionalRoots` 扩展字段：

- `additionalRoots` 是一个有序的具名源码根目录列表。每个根目录都有自己的 `files`、`fileHashes` 和 `symlinks` 列表。其 `path` 相对于包含 `.nft.json` 文件的目录，标识构建机器上的源位置。名称保证是有效的目录名。

## 自动复制追踪到的文件 {#automatically-copying-traced-files}

Next.js 可以自动创建 `standalone` 文件夹，仅复制生产部署所必需的文件，包括 `node_modules` 中的部分文件。

要使用此自动复制功能，可以在 `next.config.js` 中启用：

```js filename="next.config.js"
module.exports = {
  output: 'standalone',
}
```

这会在 `.next/standalone` 创建一个文件夹，可单独部署，无需安装 `node_modules`。

在 Windows 上，创建目录符号链接[可能需要提升权限或启用开发者模式](https://blogs.windows.com/windowsdeveloper/2016/12/02/symlinks-windows-10/)。如果 standalone 生成过程必须退回使用目录接合点（junction point），Windows 会存储绝对目标路径，从而使该产物无法迁移。

### 运行 standalone 产物 {#running-standalone-output}

同时还会输出一个最小化的 `server.js` 文件，可以代替 `next start` 使用。默认情况下，此精简服务器不会复制 `public` 和 `.next/static` 文件夹，因为理想情况下应由 CDN 提供这些资源。不过，也可以手动将这些文件夹复制到 `standalone/public` 和 `standalone/.next/static` 中，之后 `server.js` 会自动提供这些资源。

若要手动复制，可以在执行 `next build` 后使用 `cp` 命令行工具：

```bash filename="Terminal"
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
```

要在本地启动精简版 `server.js`，请运行以下命令：

```bash filename="Terminal"
node .next/standalone/server.js
```

> **提示：**
>
> - `next.config.js` 在 `next build` 期间读取，并序列化到 `server.js` 输出文件中。
> - 如果项目需要监听指定端口或主机名，可以在运行 `server.js` 前定义 `PORT` 或 `HOSTNAME` 环境变量。例如，运行 `PORT=8080 HOSTNAME=0.0.0.0 node server.js`，在 `http://0.0.0.0:8080` 启动服务器。

### 环境变量文件 {#environment-variable-files}

当 `next build` 加载 `.env` 或 `.env.production` 文件时，standalone 产物会在 `.next/standalone` 中包含这些文件的副本。运行时，`server.js` 读取这些副本作为默认值：服务器启动时设置的环境变量优先；未设置的变量则回退到复制的值。

构建过程加载的其他文件（例如 `.env.local` 和 `.env.production.local`）不会被复制。它们的值仍会应用于构建时的工作（例如预渲染页面和内联的 `NEXT_PUBLIC_` 变量），但在请求时运行的服务端代码，只有在服务器启动时设置了这些变量才能读取到它们。

由于复制的文件会随 standalone 产物一起发布，请只在其中保留非敏感的默认值，并在启动 `server.js` 时以[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)形式提供密钥，例如通过托管平台的环境配置或密钥管理器。[Docker 示例](https://github.com/vercel/next.js/tree/canary/examples/with-docker) 遵循这种方式，通过 `.dockerignore` 将 `.env` 排除在构建上下文之外。

复制过程与[文件追踪](#caveats)独立，因此 `outputFileTracingExcludes` 不会移除这些文件。要移除它们，请在执行 `next build` 后删除：

```bash filename="Terminal"
rm -f .next/standalone/.env .next/standalone/.env.production
```

> **提示：** 删除这些文件也会移除其中的回退值，因此请在运行时设置服务器所需的每个变量。当 `outputFileTracingRoot` 指向项目目录上层时，文件会相对于该根目录复制，例如 `.next/standalone/packages/web-app/.env`。

## 注意事项 {#caveats}

- 在 monorepo 中追踪时，默认使用项目目录作为追踪根目录。对于 `next build packages/web-app`，`packages/web-app` 就是追踪根目录，该文件夹之外的文件不会被包含。若要包含此文件夹之外的文件，可以在 `next.config.js` 中设置 `outputFileTracingRoot`。

```js filename="packages/web-app/next.config.js"
const path = require('path')

module.exports = {
  // this includes files from the monorepo base two directories up
  outputFileTracingRoot: path.join(__dirname, '../../'),
}
```

- 在某些情况下，Next.js 可能未能包含必要文件，或错误地包含了未用到的文件。这时可以分别使用 `next.config.js` 中的 `outputFileTracingIncludes` 和 `outputFileTracingExcludes`。每个选项接受一个对象，其键是**路由 glob 模式**（通过 [picomatch](https://www.npmjs.com/package/picomatch#basic-globbing) 与路由路径匹配，例如 `/api/hello`），其值是**相对于项目根目录解析的 glob 模式**，指定追踪中要包含或排除的文件。

> **提示：** 在 monorepo 中，`project root`（项目根目录）指 Next.js 项目根目录（包含 next.config.js 的文件夹，例如 packages/web-app），不一定是 monorepo 根目录。

```js filename="next.config.js"
module.exports = {
  outputFileTracingExcludes: {
    '/api/hello': ['./un-necessary-folder/**/*'],
  },
  outputFileTracingIncludes: {
    '/api/another': ['./necessary-folder/**/*'],
    '/api/login/\\[\\[\\.\\.\\.slug\\]\\]': [
      './node_modules/aws-crt/dist/bin/**/*',
    ],
  },
}
```

使用 `src/` 目录不会改变这些选项的写法：

- **键**仍然匹配路由路径（`'/api/hello'`、`'/products/[id]'` 等）。
- **值**可以引用 `src/` 下的路径，因为它们相对于项目根目录解析。

```js filename="next.config.js"
module.exports = {
  outputFileTracingIncludes: {
    '/products/*': ['src/lib/payments/**/*'],
    '/*': ['src/config/runtime/**/*.json'],
  },
  outputFileTracingExcludes: {
    '/api/*': ['src/temp/**/*', 'public/large-logs/**/*'],
  },
}
```

也可以使用 `'/*'` 之类的全局键匹配所有路由：

```js filename="next.config.js"
module.exports = {
  outputFileTracingIncludes: {
    '/*': ['src/i18n/locales/**/*.json'],
  },
}
```

这些选项应用于服务端追踪，不会影响不生成服务端追踪文件的路由：

- Edge Runtime 路由不受影响。
- 完全静态的页面不受影响。

它们也不会影响 standalone 产物所复制的 `.env` 和 `.env.production` 文件。请参阅[环境变量文件](#environment-variable-files)。

Standalone 产物还会复制生产服务器追踪（`.next/next-server.js.nft.json`）中的文件。对于该追踪，排除项的键会与名称 `next-server` 匹配，而非路由路径，因此以斜杠开头的路由 glob（例如 `'/*'`）不适用。若要从此追踪中排除文件，请在 `outputFileTracingExcludes` 中使用 `'next-server'` 键。该键仅支持排除：

```js filename="next.config.js"
module.exports = {
  outputFileTracingExcludes: {
    // Route traces
    '/*': ['./scripts/**/*'],
    // Production server trace
    'next-server': ['./scripts/**/*'],
  },
}
```

在 monorepo 中，或需要包含应用文件夹之外的文件时，可以将 `outputFileTracingRoot` 与包含规则结合使用：

```js filename="next.config.js"
const path = require('path')

module.exports = {
  // Trace from the monorepo root
  outputFileTracingRoot: path.join(__dirname, '../../'),
  outputFileTracingIncludes: {
    '/route1': ['../shared/assets/**/*'],
  },
}
```

> **提示：**
>
> - 为保证跨平台兼容，建议在模式中使用正斜杠（`/`）。
> - 尽量缩小模式的匹配范围以避免过大的追踪结果（避免在仓库根目录使用 `**/*`）。

适用于原生/运行时资源的常见包含模式：

```js filename="next.config.js"
module.exports = {
  outputFileTracingIncludes: {
    '/*': ['node_modules/sharp/**/*', 'node_modules/aws-crt/dist/bin/**/*'],
  },
}
```
