---
title: "next.config.js 选项"
slug: "docs/pages/api-reference/config/next-config-js"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js"
sourceHash: "f50ea6ddd9c6ee130cfb0814403687170288a040481e2c7fb435dc09c947de58"
---

Next.js 可以通过项目根目录（例如与 `package.json` 同级）中包含默认导出的 `next.config.js` 文件来配置。

```js filename="next.config.js"
// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
}

module.exports = nextConfig
```

## ECMAScript 模块 {#ecmascript-modules}

`next.config.js` 是普通的 Node.js 模块，而不是 JSON 文件。它由 Next.js 服务端及构建阶段使用，不会包含在浏览器端构建产物中。

如果需要 [ECMAScript 模块](https://nodejs.org/api/esm.html)，可以使用 `next.config.mjs`：

```js filename="next.config.mjs"
// @ts-check

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  /* config options here */
}

export default nextConfig
```

> **值得了解：** 当前**不支持**使用带有 `.cjs` 或 `.cts` 扩展名的 `next.config` 文件。

## 将配置定义为函数 {#configuration-as-a-function}

还可以使用函数：

```js filename="next.config.mjs"
// @ts-check

export default (phase, { defaultConfig }) => {
  /**
   * @type {import('next').NextConfig}
   */
  const nextConfig = {
    /* config options here */
  }
  return nextConfig
}
```

### 异步配置 {#async-configuration}

从 Next.js 12.1.0 起，可以使用异步函数：

```js filename="next.config.js"
// @ts-check

module.exports = async (phase, { defaultConfig }) => {
  /**
   * @type {import('next').NextConfig}
   */
  const nextConfig = {
    /* config options here */
  }
  return nextConfig
}
```

### 阶段（Phase） {#phase}

`phase` 表示加载配置时的当前上下文。可以查看[可用阶段](https://github.com/vercel/next.js/blob/5e6b008b561caf2710ab7be63320a3d549474a5b/packages/next/shared/lib/constants.ts#L19-L23)。可以从 `next/constants` 导入这些阶段：

```js filename="next.config.js"
// @ts-check

const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

module.exports = (phase, { defaultConfig }) => {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      /* development only config options here */
    }
  }

  return {
    /* config options for all phases except development here */
  }
}
```

## TypeScript {#typescript}

如果项目使用 TypeScript，可以使用 `next.config.ts`，以 TypeScript 编写配置：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
}

export default nextConfig
```

注释所在的位置可以填入 `next.config.js` 允许的配置项，这些配置项[定义于此文件](https://github.com/vercel/next.js/blob/canary/packages/next/src/server/config-shared.ts)。

不过，没有任何配置项是必填的，也没有必要了解每个配置项的作用。只需在本节中搜索想要启用或修改的功能，即可找到相应的操作方法。

> 避免使用目标 Node.js 版本中尚不可用的新 JavaScript 功能。`next.config.js` 不会由 Webpack 或 Babel 解析。

本页记录所有可用的配置选项：

## 单元测试（实验性） {#unit-testing-experimental}

从 Next.js 15.1 开始，`next/experimental/testing/server` 包中包含辅助工具，用于对 `next.config.js` 文件进行单元测试。

`unstable_getResponseFromNextConfig` 函数使用提供的请求信息运行 `next.config.js` 中的 [`headers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/)、[`redirects`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/) 和 [`rewrites`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/) 函数，并返回包含路由结果的 `NextResponse`。

> `unstable_getResponseFromNextConfig` 的响应只考虑 `next.config.js` 中的字段，不考虑 Proxy 或文件系统路由，因此生产环境中的结果可能与单元测试不同。

```js
import {
  getRedirectUrl,
  unstable_getResponseFromNextConfig,
} from 'next/experimental/testing/server'

const response = await unstable_getResponseFromNextConfig({
  url: 'https://nextjs.org/test',
  nextConfig: {
    async redirects() {
      return [{ source: '/test', destination: '/test2', permanent: false }]
    },
  },
})
expect(response.status).toEqual(307)
expect(getRedirectUrl(response)).toEqual('https://nextjs.org/test2')
```

- [adapterPath](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/adapterPath/)：配置自定义 Next.js 适配器，使其接入构建流程。
- [allowedDevOrigins](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/allowedDevOrigins/)：使用 `allowedDevOrigins` 配置可以请求开发服务器的额外来源。
- [assetPrefix](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/assetPrefix/)：了解如何使用 assetPrefix 配置选项来配置 CDN。
- [basePath](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/basePath/)：使用 `basePath` 将 Next.js 应用部署到域名的子路径下。
- [bundlePagesRouterDependencies](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/bundlePagesRouterDependencies/)：为 Pages Router 启用自动依赖打包。
- [compress](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/compress/)：Next.js 提供 gzip 压缩来压缩渲染内容和静态文件，仅适用于服务端目标。进一步了解此功能。
- [crossOrigin](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/crossOrigin/)：使用 `crossOrigin` 选项为 `next/script` 与 `next/head` 生成的 `script` 标签添加 crossOrigin 属性。
- [deploymentId](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/deploymentId/)：配置部署标识符，用于防止版本偏差和使旧缓存失效。
- [devIndicators](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/devIndicators/)：经过优化的页面包含指示器，以便了解页面是否经过静态优化。了解如何禁用它。
- [distDir](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/distDir/)：设置自定义构建目录，替代默认的 .next 目录。
- [enablePrerenderSourceMaps](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/enablePrerenderSourceMaps/)：为 next build 期间的预渲染错误启用源映射。
- [env](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/env/)：了解如何在构建时为 Next.js 应用添加和访问环境变量。
- [exportPathMap](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/exportPathMap/)：自定义使用 `next export` 时将导出为 HTML 文件的页面。
- [generateBuildId](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/generateBuildId/)：配置构建 ID，用于标识当前正在提供服务的应用构建版本。
- [generateEtags](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/generateEtags/)：Next.js 默认会为每个页面生成 ETag。进一步了解如何禁用 ETag 生成。
- [headers](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/headers/)：为 Next.js 应用添加自定义 HTTP 响应头。
- [httpAgentOptions](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/httpAgentOptions/)：Next.js 默认自动使用 HTTP Keep-Alive。进一步了解如何禁用 HTTP Keep-Alive。
- [images](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/images/)：自定义 next/image loader 配置。
- [logging](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/logging/)：配置 Next.js 以开发模式运行时的终端日志行为。
- [onDemandEntries](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/onDemandEntries/)：配置 Next.js 如何清理及保留开发期间在内存中创建的页面。
- [optimizePackageImports](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/optimizePackageImports/)：Next.js 的 optimizePackageImports 配置选项 API 参考。
- [output](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/output/)：Next.js 自动追踪每个页面所需的文件，以便轻松部署应用。了解其工作原理。
- [pageExtensions](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/pageExtensions/)：扩展 Next.js 在 Pages Router 解析页面时使用的默认页面扩展名。
- [poweredByHeader](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/poweredByHeader/)：Next.js 默认添加 `x-powered-by` 响应头。了解如何禁用它。
- [productionBrowserSourceMaps](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/productionBrowserSourceMaps/)：在生产构建期间启用浏览器源映射的生成。
- [experimental.proxyClientMaxBodySize](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/proxyClientMaxBodySize/)：配置使用 Proxy 时请求体的最大大小。
- [reactStrictMode](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/reactStrictMode/)：完整的 Next.js 运行时现已兼容严格模式，了解如何启用。
- [redirects](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/redirects/)：为 Next.js 应用添加重定向。
- [rewrites](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/rewrites/)：为 Next.js 应用添加重写规则。
- [serverExternalPackages](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/serverExternalPackages/)：将指定依赖排除在 `bundlePagesRouterDependencies` 所启用的依赖打包之外。
- [skipProxyUrlNormalize](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/skipProxyUrlNormalize/)：让 Proxy 获得原始请求，而不是 Next.js 规范化后的版本。以前称为 skipMiddlewareUrlNormalize。
- [skipTrailingSlashRedirect](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/skipTrailingSlashRedirect/)：禁用自动尾部斜杠重定向，以便自行在 Proxy 中处理尾部斜杠。
- [trailingSlash](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/trailingSlash/)：配置 Next.js 页面是否使用尾部斜杠进行解析。
- [transpilePackages](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/transpilePackages/)：自动转译和打包本地包（例如 monorepo）或外部依赖（`node_modules`）中的依赖项。
- [turbopack](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/turbopack/)：使用 Turbopack 专用选项配置 Next.js。
- [turbopackChunking](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/turbopackChunking/)：配置 Turbopack 在生产环境中如何将客户端 JavaScript 拆分为 chunk。
- [typescript](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/typescript/)：Next.js 默认报告 TypeScript 错误。了解如何禁用此行为。
- [urlImports](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/urlImports/)：配置 Next.js 允许从外部 URL 导入模块。
- [useLightningcss](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/useLightningcss/)：启用 Lightning CSS 的实验性支持。
- [useTypeScriptCli](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/useTypeScriptCli/)：在生产构建期间运行项目本地的 TypeScript CLI 进行类型检查。
- [webVitalsAttribution](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/webVitalsAttribution/)：了解如何使用 webVitalsAttribution 选项准确定位 Web Vitals 问题的来源。
- [webpack](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/webpack/)：了解如何自定义 Next.js 使用的 webpack 配置。
