---
title: "next.config.js"
slug: "docs/app/api-reference/config/next-config-js"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js"
sourceHash: "b8d6c1313cb9f298883ca39cf4574579f835362dbf13d1d05edbf9f94143513a"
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

- [adapterPath](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)：配置自定义 Next.js 适配器，使其接入构建流程。
- [agentFeedback](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentFeedback/)：为 AI 编程 Agent 准备的 Next.js 问题报告启用审阅流程。
- [agentRules](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentRules/)：配置 Next.js 是否为 AI 编程 Agent 创建指引。
- [agentUpgrade](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/)：配置编程 Agent 升级和提醒。
- [allowedDevOrigins](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/allowedDevOrigins/)：使用 `allowedDevOrigins` 配置可以请求开发服务器的额外来源。
- [appDir](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/appDir/)：启用 App Router 以使用布局、流式传输等功能。
- [assetPrefix](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/)：了解如何使用 assetPrefix 配置选项来配置 CDN。
- [authInterrupts](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/)：了解如何启用实验性的 `authInterrupts` 配置选项，以使用 `forbidden` 和 `unauthorized`。
- [basePath](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)：使用 `basePath` 将 Next.js 应用部署到域名的子路径下。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [cacheHandlers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)：为 Next.js 中的 use cache 指令配置自定义缓存处理器。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/)：了解如何在 Next.js 中设置 cacheLife 配置。
- [cacheMaxMemorySize](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheMaxMemorySize/)：配置 Next.js 在每个服务端实例中维持的内存缓存大小。
- [compress](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/compress/)：Next.js 提供 gzip 压缩来压缩渲染内容和静态文件，仅适用于服务端目标。进一步了解此功能。
- [crossOrigin](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/crossOrigin/)：使用 `crossOrigin` 选项为 `next/script` 生成的 `script` 标签添加 crossOrigin 属性。
- [cssChunking](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cssChunking/)：使用 `cssChunking` 选项控制 Next.js 应用中的 CSS 文件如何分块。
- [deploymentId](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/)：配置部署标识符，用于防止版本偏差和使旧缓存失效。
- [devIndicators](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/)：使用 devIndicators 配置 Next.js 开发指示器的位置和可见性。
- [distDir](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/distDir/)：设置自定义构建目录，替代默认的 .next 目录。
- [enablePrerenderSourceMaps](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/enablePrerenderSourceMaps/)：为 next build 期间的预渲染错误启用源映射。
- [env](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/env/)：了解如何在构建时为 Next.js 应用添加和访问环境变量。
- [expireTime](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/expireTime/)：自定义已启用 ISR 的页面的 stale-while-revalidate 过期时间。
- [exportPathMap](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/exportPathMap/)：自定义使用 `next export` 时将导出为 HTML 文件的页面。
- [exposeTestingApiInProductionBuild](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/exposeTestingApiInProductionBuild/)：在生产构建中公开 Instant Navigation 测试 API，以进行端到端测试。
- [generateBuildId](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/generateBuildId/)：配置构建 ID，用于标识当前正在提供服务的应用构建版本。
- [generateEtags](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/generateEtags/)：Next.js 默认会为每个页面生成 ETag。进一步了解如何禁用 ETag 生成。
- [headers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/)：为 Next.js 应用添加自定义 HTTP 响应头。
- [htmlLimitedBots](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/)：指定需要在初始 HTML 响应中包含元数据的 user agent。
- [httpAgentOptions](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/httpAgentOptions/)：Next.js 默认自动使用 HTTP Keep-Alive。进一步了解如何禁用 HTTP Keep-Alive。
- [images](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/images/)：自定义 next/image loader 配置。
- [cacheHandler](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/)：配置 Next.js 用于存储及重新验证数据的缓存，以使用 Redis、Memcached 等外部服务。
- [inlineCss](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/inlineCss/)：启用内联 CSS 支持。
- [instrumentationClientInject](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/instrumentationClientInject/)：在用户的 <code v-pre>instrumentation-client.&#123;js,ts&#125;</code> 文件之前注入额外的客户端监测模块。
- [instrumentationInject](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/instrumentationInject/)：在项目的 <code v-pre>instrumentation.&#123;js,ts&#125;</code> 文件之前注入额外的服务端监测模块。
- [logging](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)：配置 Next.js 以开发模式运行时终端的日志行为，包括 fetch 日志、传入请求和将浏览器控制台日志转发到终端。
- [mdxRs](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/mdxRs/)：在 App Router 中使用新的 Rust 编译器编译 MDX 文件。
- [onDemandEntries](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/onDemandEntries/)：配置 Next.js 如何清理及保留开发期间在内存中创建的页面。
- [optimizePackageImports](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/optimizePackageImports/)：Next.js 的 optimizePackageImports 配置选项 API 参考。
- [output](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/)：Next.js 自动追踪每个页面所需的文件，以便轻松部署应用。了解其工作原理。
- [outputHashSalt](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/outputHashSalt/)：了解如何将自定义盐字符串加入内容寻址的输出文件名中。
- [pageExtensions](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/pageExtensions/)：扩展 Next.js 在 Pages Router 解析页面时使用的默认页面扩展名。
- [partialPrefetching](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)：配置默认的链接预取行为，使其仅获取各路由的静态部分。
- [poweredByHeader](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/poweredByHeader/)：Next.js 默认添加 `x-powered-by` 响应头。了解如何禁用它。
- [prefetchInlining](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/prefetchInlining/)：覆盖 App Router 将较小的预取响应打包在一起的方式。
- [productionBrowserSourceMaps](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps/)：在生产构建期间启用浏览器源映射的生成。
- [proxyClientMaxBodySize](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/proxyClientMaxBodySize/)：配置使用 Proxy 时请求体的最大大小。
- [reactCompiler](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactCompiler/)：启用 React Compiler，自动优化组件渲染。
- [reactMaxHeadersLength](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactMaxHeadersLength/)：React 生成并添加到响应中的响应头的最大长度。
- [reactStrictMode](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/reactStrictMode/)：完整的 Next.js 运行时现已兼容严格模式，了解如何启用。
- [redirects](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/)：为 Next.js 应用添加重定向。
- [rewrites](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)：为 Next.js 应用添加重写规则。
- [sassOptions](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/sassOptions/)：配置 Sass 选项。
- [serverActions](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/)：配置 Next.js 应用中 Server Actions 的行为。
- [serverComponentsHmrCache](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache/)：配置服务端组件中的 fetch 响应是否在 HMR 刷新请求之间缓存。
- [serverExternalPackages](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverExternalPackages/)：将指定的依赖排除在服务端组件打包之外，改用原生 Node.js `require`。
- [skipProxyUrlNormalize](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/skipProxyUrlNormalize/)：让 Proxy 获得原始请求，而不是 Next.js 规范化后的版本。以前称为 skipMiddlewareUrlNormalize。
- [skipTrailingSlashRedirect](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/skipTrailingSlashRedirect/)：禁用自动尾部斜杠重定向，以便自行在 Proxy 中处理尾部斜杠。
- [staleTimes](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/)：了解如何覆盖客户端缓存的失效时间。
- [staticGeneration*](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staticGeneration/)：了解如何在 Next.js 应用中配置静态生成。
- [supportsImmutableAssets](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/supportsImmutableAssets/)：配置不可变静态资源支持。
- [taint](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/taint/)：启用对对象和值的污染标记（tainting）。
- [trailingSlash](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/trailingSlash/)：配置 Next.js 页面是否使用尾部斜杠进行解析。
- [transpilePackages](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/transpilePackages/)：转译及打包 monorepo 工作区包或 `node_modules` 中包含 TypeScript、JSX 或现代语法的库依赖。
- [turbopack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)：使用 Turbopack 专用选项配置 Next.js。
- [turbopackChunking](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackChunking/)：配置 Turbopack 在生产环境中如何将客户端和服务端 JavaScript 拆分为多个 chunk。
- [turbopackFileSystemCache](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache/)：了解如何为 Turbopack 构建启用和配置文件系统缓存。
- [turbopackGc](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackGc/)：配置 Turbopack 从内存和持久化缓存中移除不可达的工作数据。
- [turbopack.ignoreIssue](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackIgnoreIssue/)：在 CLI 输出和错误遮罩层中抑制特定 Turbopack 错误与警告。
- [turbopackLazyDynamicImports](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImports/)：在开发期间首次请求客户端动态 import 时进行编译。
- [turbopackLazyDynamicImportsSSR](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLazyDynamicImportsSSR/)：在开发期间服务端渲染首次遇到动态 import 时进行编译。
- [turbopackLocalPostcssConfig](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackLocalPostcssConfig/)：在 Turbopack 中启用按目录查找 PostCSS 配置，使最接近各 CSS 文件的配置优先于项目根目录配置。
- [turbopackMemoryEviction](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackMemoryEviction/)：了解如何控制 Turbopack 针对持久化缓存的内存逐出策略。
- [turbopackPluginRuntimeStrategy](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy/)：选择 Turbopack 为 webpack loader、Babel 和 PostCSS 执行 Node.js 求值的方式。
- [turbopackRustReactCompiler](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackRustReactCompiler/)：在 Turbopack 中使用原生 Rust 版 React Compiler，取代 Babel 转换。
- [turbopackSeedCacheFromWorktree](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopackSeedCacheFromWorktree/)：通过从同一仓库的另一份检出中填充缓存，让新 git worktree 中的 Turbopack 文件系统缓存实现热启动。
- [typedRoutes](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/typedRoutes/)：启用静态类型化链接支持。
- [typescript](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/typescript/)：配置 Next.js 如何处理生产构建期间的 TypeScript 错误，并指定自定义 tsconfig 文件。
- [urlImports](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/urlImports/)：配置 Next.js 允许从外部 URL 导入模块。
- [useLightningcss](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useLightningcss/)：启用 Lightning CSS 的实验性支持。
- [useOffline](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/)：了解如何启用实验性的 `useOffline` 配置选项以检测连接状态和自动重试失败的请求。
- [useTypeScriptCli](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useTypeScriptCli/)：在生产构建期间运行项目本地的 TypeScript CLI 进行类型检查。
- [webVitalsAttribution](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/webVitalsAttribution/)：了解如何使用 webVitalsAttribution 选项准确定位 Web Vitals 问题的来源。
- [webpack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/webpack/)：了解如何自定义 Next.js 使用的 webpack 配置。
