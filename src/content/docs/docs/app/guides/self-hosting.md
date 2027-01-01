---
title: "自行托管 Next.js 应用"
slug: "docs/app/guides/self-hosting"
original: "https://nextjs.org/docs/app/guides/self-hosting"
sourceHash: "99c0861ecac13e454816b2279ea3e558d4812f5d016fbc504fd6f071bab7349d"
---

在[部署](/zh-doc-nextjs/docs/app/getting-started/deploying/) Next.js 应用时，你可能希望根据自身的基础设施配置不同功能的处理方式。

> **🎥 视频：** 进一步了解如何自行托管 Next.js → [YouTube（45 分钟）](https://www.youtube.com/watch?v=sIVL4JMqRfc)。

## 反向代理 {#reverse-proxy}

自行托管时，建议在 Next.js 服务器前部署反向代理（如 nginx），而不是将其直接暴露到互联网。反向代理可以处理格式错误的请求、慢速连接攻击、请求体大小限制、限流及其他安全问题，将这些工作从 Next.js 服务器中分离出去。这样，服务器就能将资源专门用于渲染，而不是请求校验。

## 图片优化 {#image-optimization}

使用 `next start` 部署时，`next/image` 提供的[图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)功能无需配置即可在自行托管环境中使用。如果你更希望使用独立的图片优化服务，可以[配置图片加载器](/zh-doc-nextjs/docs/app/api-reference/components/image/#loader)。

在 `next.config.js` 中定义自定义图片加载器，也能在[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/#image-optimization)时使用图片优化。注意，图片是在运行时优化，而不是在构建期间优化。

> **须知：**
>
> - 在基于 glibc 的 Linux 系统上，图片优化可能需要[额外配置](https://sharp.pixelplumbing.com/install#linux-memory-allocator)，以防止内存占用过高。
> - 进一步了解[优化后图片的缓存行为](/zh-doc-nextjs/docs/app/api-reference/components/image/#minimumcachettl)及 TTL 的配置方法。
> - 如果你愿意，也可以[禁用图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/#unoptimized)，同时保留使用 `next/image` 的其他优势。例如，你已经另外自行优化了图片。

## Proxy {#proxy}

通过 `next start` 部署时，[Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 无需配置即可在自行托管环境中工作。由于它需要访问传入的请求，因此[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)不支持此功能。

如果你希望添加需要完整 Node.js API 的逻辑（或使用这类外部包），或许可以将这部分逻辑移入作为[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)的[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)中。例如，检查[请求头](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)并[重定向](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)。也可以通过 `next.config.js`，根据请求头、Cookie 或查询参数执行[重定向](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/#header-cookie-and-query-matching)或[重写](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/#header-cookie-and-query-matching)。如果这也无法满足需求，可以使用[自定义服务器](/zh-doc-nextjs/docs/pages/guides/custom-server/)。

## 环境变量 {#environment-variables}

Next.js 同时支持构建时和运行时环境变量。

**默认情况下，环境变量仅在服务器上可用**。要将环境变量暴露给浏览器，必须使用 `NEXT_PUBLIC_` 前缀。不过，这些公开环境变量会在 `next build` 期间内联到 JavaScript 包中。

你可以在动态渲染期间安全地在服务器上读取环境变量。

```tsx filename="app/page.tsx" switcher
import { connection } from 'next/server'

export default async function Component() {
  await connection()
  // cookies, headers, and other Request-time APIs
  // will also opt into dynamic rendering, meaning
  // this env variable is evaluated at runtime
  const value = process.env.MY_VALUE
  // ...
}
```

```jsx filename="app/page.js" switcher
import { connection } from 'next/server'

export default async function Component() {
  await connection()
  // cookies, headers, and other Request-time APIs
  // will also opt into dynamic rendering, meaning
  // this env variable is evaluated at runtime
  const value = process.env.MY_VALUE
  // ...
}
```

这使你能够使用唯一的 Docker 镜像，将其逐级部署到多个环境中，并为不同环境提供不同的变量值。

> **须知：**
>
> - 可以使用 [`register` 函数](/zh-doc-nextjs/docs/app/guides/instrumentation/)在服务器启动时运行代码。

## 缓存与 ISR {#caching-and-isr}

Next.js 可以缓存响应、生成的静态页面、构建产物，以及图片、字体、脚本等其他静态资源。

页面缓存和重新验证（通过[增量静态再生](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)）使用**同一个 Next.js 服务端缓存**。默认情况下，该缓存存储于每个 Next.js 服务器实例的本地文件系统（磁盘）。

对于具有持久化本地磁盘的单个自行托管的 `next start` 实例，这会自动生效。如果运行多个实例或使用临时计算环境，请参阅[配置缓存](#configuring-caching)。如果使用 CDN 或反向代理，请检查 [Next.js 设置的缓存响应头](#automatic-caching)。

另请参阅[多实例缓存协调](#multi-instance-cache-coordination)与[配合 CDN 使用](#usage-with-cdns)。

如果你希望将缓存的页面和数据持久化到耐久存储中，或者在多个容器或 Next.js 应用实例之间共享缓存，可以配置 Next.js 的缓存位置。

### 自动缓存 {#automatic-caching}

- 对真正不可变的资源，Next.js 会设置 `Cache-Control` 响应头为 `public, max-age=31536000, immutable`，无法覆盖。这些不可变文件的文件名包含 SHA 哈希，因此可以安全地无限期缓存，例如[静态图片导入](/zh-doc-nextjs/docs/app/getting-started/images/#local-images)。你可以[配置图片的 TTL](/zh-doc-nextjs/docs/app/api-reference/components/image/#minimumcachettl)。
- 增量静态再生（ISR）将 `Cache-Control` 响应头设为 `s-maxage: <revalidate in getStaticProps>, stale-while-revalidate`。重新验证时间由 [`getStaticProps` 函数](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)定义，单位为秒。如果设置 `revalidate: false`，默认缓存有效期为一年。要在 CDN 层利用此功能，CDN 或反向代理必须遵守这些指令和缓存键的变化规则（参见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)）；否则响应可能绕过 CDN 缓存，或者在客户端导航期间返回过期、不匹配的变体。
- 动态渲染的页面会设置 `Cache-Control` 响应头为 `private, no-cache, no-store, max-age=0, must-revalidate`，防止用户专属数据被缓存。这适用于 App Router 与 Pages Router，也包括[草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)。

### 静态资源 {#static-assets}

如果希望在另一个域名或 CDN 上托管静态资源，可以在 `next.config.js` 中使用 [`assetPrefix` 配置项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/)。Next.js 会在获取 JavaScript 或 CSS 文件时使用这一资源前缀。将资源分离到不同域名也有缺点，即 DNS 解析和 TLS 建连需要额外时间。

[进一步了解 `assetPrefix`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/)。

### 配置缓存 {#configuring-caching}

默认情况下，生成的缓存资源会存储在内存中（默认为 50 MB）和磁盘上。在临时计算平台上（常见的无服务器部署），本地磁盘通常不持久或不可用，因此缓存实际上是短暂且每个实例独有的。如果通过 Kubernetes 等容器编排平台托管 Next.js，每个 Pod 都会拥有自己的缓存副本。由于 Pod 默认不共享缓存，为避免显示过期数据，可以配置 Next.js 使用自定义缓存处理器，并禁用内存缓存。

要在自行托管时配置缓存位置，请在 `next.config.js` 文件中设置自定义处理器：

```jsx filename="next.config.js"
module.exports = {
  cacheHandler: require.resolve('./cache-handler.js'),
  cacheMaxMemorySize: 0, // disable default in-memory caching
}
```

处理器文件导出一个类，该类实现 `get`、`set`、`revalidateTag` 和 `resetRequestCache`。请参阅 [`cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/) 了解各方法的签名，以及 [Redis `cacheHandler` 示例](https://github.com/vercel/next.js/tree/canary/examples/cache-handler-redis)了解一个可运行的实现。

对于生产环境部署，处理器必须满足以下要求：

- **将条目存放在所有实例都能访问的位置**，例如 [Redis](https://github.com/vercel/next.js/tree/canary/examples/cache-handler-redis) 或 AWS S3。如果使用 `Map` 等进程内存储，每个 Pod 又会拥有各自的缓存副本。
- **限制存储大小。** 使用 TTL 或基于容量的淘汰机制，移除不再被请求的路径和 `fetch` 键对应的条目。
- **序列化条目。** 任何进程外存储都需要这样做。条目中可能含有 `Buffer`（如 `rscData`）和 `Map`（如 `segmentData`）类型的值，仅靠 `JSON.stringify` / `JSON.parse` 无法序列化并还原它们。如果不处理这些序列化操作，客户端导航或预取（RSC）请求可能出现 `segmentData.get is not a function` 或 `failed to pipe response` 等错误。
- **按标签索引条目。** `APP_PAGE`、`APP_ROUTE` 和 `PAGES` 条目在 `x-next-cache-tags` 响应头（`data.headers`）中携带标签，而 `fetch` 条目的标签由 `ctx.tags` 携带。将索引保存在共享存储中，使一个实例调用 `revalidateTag` 时能让所有实例上的条目失效。
- **处理存储错误**，如超时和连接断开。

> **须知：**
>
> - `revalidatePath` 是基于缓存标签的便捷封装。调用 `revalidatePath` 将使用针对指定页面的特殊默认标签调用 `revalidateTag` 函数。
> - 如果要为 `'use cache'` 指令配置后端，请使用 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)。
> - 面向生产环境的社区 Redis 处理器（GET 超时、内存中请求合并、多实例标签协调）列于 [Redis 示例 README](https://github.com/vercel/next.js/blob/canary/examples/cache-handler-redis/README.md#production-community-handlers)，包括 [`@trieb.work/nextjs-turbo-redis-cache`](https://github.com/trieb-work/nextjs-turbo-redis-cache) 与 [`@mrjasonroy/cache-components-cache-handler`](https://github.com/mrjasonroy/cache-components-cache-handler)。

## 构建缓存 {#build-cache}

Next.js 会在 `next build` 期间生成一个 ID，用于标识正在提供服务的应用版本。应当使用同一份构建产物启动多个容器。

如果在每个环境阶段都重新构建，需要生成一致的构建 ID，以供各容器使用。在 `next.config.js` 中使用 `generateBuildId`：

```jsx filename="next.config.js"
module.exports = {
  generateBuildId: async () => {
    // This could be anything, using the latest git hash
    return process.env.GIT_HASH
  },
}
```

> **须知：** 设置 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/) 后，除非显式配置 `generateBuildId`，否则 Next.js 使用固定的构建 ID。此时会根据部署 ID 检测[版本偏差](#version-skew)。

## 多服务器部署 {#multi-server-deployments}

在多个服务器实例上运行 Next.js 时（例如负载均衡器后面的多个容器），还需要注意一些事项，以确保行为一致。

### Server Functions 加密密钥 {#server-functions-encryption-key}

Next.js 会在将[Server Function](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 的闭包变量发送给客户端之前对其加密。默认情况下，每次构建都会生成独立的加密密钥。

运行多个服务器实例时，所有实例必须使用同一加密密钥。否则一个实例加密的 Server Function 无法由另一个实例解密，造成 "Failed to find Server Action" 错误。

使用 `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` 环境变量设置一致的加密密钥。密钥必须为 Base64 编码值，且符合 AES 密钥长度要求（16、24 或 32 字节）。Next.js 默认生成 32 字节密钥。

```bash
NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=your-generated-key next build
```

密钥嵌入构建产物中，在运行时自动使用。更多信息请参阅[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/#overwriting-encryption-keys-advanced)。

### 部署标识符 {#deployment-identifier}

配置 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/)，可以在滚动部署期间启用版本偏差保护，确保客户端始终获得来自一致部署版本的资源。

### 共享缓存 {#shared-cache}

默认情况下，Next.js 使用不在实例间共享的内存缓存。要保持缓存行为一致，请使用 [`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 并配合将数据保存在外部存储中的[自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)。

## 版本偏差 {#version-skew}

跨多个实例自行托管或执行滚动部署时，[版本偏差](/zh-doc-nextjs/docs/app/glossary/#version-skew)可能导致以下问题：

- **资源缺失**：客户端请求服务器上已不存在的 JavaScript 或 CSS 文件。
- **Server Function 不匹配**：客户端使用旧构建中的 ID 调用 Server Function，而服务器已无法识别该 ID。
- **导航失败**：旧部署中预取的页面数据与新服务器不兼容。

Next.js 使用 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/) 检测并处理版本偏差。配置部署 ID 后：

- 静态资源包含 `?dpl=<deploymentId>` 查询参数。
- 客户端导航请求包含 `x-deployment-id` 请求头。
- 服务器比较客户端的部署 ID 与自身的 ID。

如果检测到不匹配，Next.js 就会触发硬导航（重新加载整个页面），而不是客户端导航。这确保客户端获取来自一致部署版本的资源。

```js filename="next.config.js"
module.exports = {
  deploymentId: process.env.DEPLOYMENT_VERSION,
}
```

> **须知：** 如果应用未被设计为在页面导航之间持久化状态，那么重新加载应用时可能丢失应用状态。URL 状态或本地存储会保留，但 `useState` 等组件状态会丢失。

### 不可变资源 {#immutable-assets}

使用[不可变静态资源](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/supportsImmutableAssets/)时，防止版本偏差会容易得多：

资源可以跨部署共享，因此，只要不断将它们添加到已有静态文件目录（或 CDN 存储桶），就不会有版本偏差（无需在反向代理中跟踪部署 ID 或执行蓝绿部署）。

## 流式传输和 Suspense {#streaming-and-suspense}

自行托管时，Next.js App Router 支持[流式响应](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)。如果使用 nginx 或类似的代理，需要将其配置为禁用缓冲，以启用流式传输。

例如，可以通过将 `X-Accel-Buffering` 设为 `no`，禁用 nginx 的缓冲：

```js filename="next.config.js"
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*{/}?',
        headers: [
          {
            key: 'X-Accel-Buffering',
            value: 'no',
          },
        ],
      },
    ]
  },
}
```

除了 nginx 之外，还要确保整个基础设施支持端到端流式传输：

- **负载均衡器**必须支持分块传输编码或 HTTP/2 流式传输。某些云负载均衡器（例如集成 Lambda 的 AWS ALB）可能默认缓冲响应。
- 负载均衡器和 Next.js 之间的**反向代理**也必须直接转发分块响应而不进行缓冲。
- 如果使用[部分预渲染](/zh-doc-nextjs/docs/app/guides/ppr-platform-guide/)，必须支持流式传输。否则，静态外壳和动态内容会在完整渲染结束后一起发送，从而失去 PPR 在首字节时间方面的优势。

## 多实例缓存协调 {#multi-instance-cache-coordination}

除上述[多服务器配置](#multi-server-deployments)（加密密钥、部署 ID、共享缓存）外，包含多个实例的 App Router 部署还需要协调缓存标签。

默认情况下，在一个实例上调用 [`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 只会让该实例上的缓存失效。其他实例会继续提供过期内容，直到它们自行发现失效。

要在实例间协调标签失效，请在[自定义缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)中实现 [`refreshTags()`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/#refreshtags) 方法。该方法在每次请求之前调用，应从 Redis 等共享存储同步标签状态，以便所有实例及时得知失效信息。

有关标签架构的详细说明，请参阅[重新验证的工作原理](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。

## Cache Components {#cache-components}

[Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 在 Next.js 中默认可用，并非 CDN 专属功能。这包括作为 Node.js 服务器（通过 `next start`）部署，以及在 Docker 容器中使用的情况。

## 配合 CDN 使用 {#usage-with-cdns}

在 Next.js 应用前部署 CDN 时，如果页面访问动态 API，响应中会包含 `Cache-Control: private` 响应头。这确保所生成的 HTML 页面被标记为不可缓存。如果将页面完全预渲染为静态内容，则会包含 `Cache-Control: public`，允许在 CDN 上缓存页面。

如果不需要混用静态和动态组件，可以将整个路由变为静态内容，并在 CDN 上缓存输出的 HTML。在未使用动态 API 的情况下，执行 `next build` 时默认采用这种自动静态优化行为。

关于 CDN 缓存行为、优雅降级和缓存变体的详细指南，请参阅 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。关于不同平台对部分预渲染的支持，请参阅 [PPR 平台指南](/zh-doc-nextjs/docs/app/guides/ppr-platform-guide/)和[部署适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)。

## `after` {#after}

通过 `next start` 自行托管时，完全支持 [`after`](/zh-doc-nextjs/docs/app/api-reference/functions/after/)。

停止服务器时，请发送 `SIGINT` 或 `SIGTERM` 信号并等待，以确保优雅关闭。Next.js 服务器会在退出之前完成尚在进行的请求，并执行所有待处理的 `after()` 回调。平台应允许配置排空等待期（建议 10–30 秒），确保所有后台工作完成。

排空期结束时仍在运行的回调会丢失。对于必须完成的任务，请参阅[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)。
