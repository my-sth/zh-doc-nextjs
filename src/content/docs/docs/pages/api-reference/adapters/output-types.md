---
title: "输出类型"
slug: "docs/pages/api-reference/adapters/output-types"
original: "https://nextjs.org/docs/pages/api-reference/adapters/output-types"
sourceHash: "615304f3ed0e026be4e597959182bb8aa77f454b2cbbd517651bd2864fed0373"
---

`outputs` 对象包含各构建输出类型的数组：

- `outputs.pages`：来自 `pages/` 目录的 React 页面
- `outputs.pagesApi`：来自 `pages/api/` 的 API 路由
- `outputs.appPages`：来自 `app/` 目录的 React 页面
- `outputs.appRoutes`：来自 `app/` 的 API 和元数据路由
- `outputs.prerenders`：支持 ISR 的路由和静态预渲染产物
- `outputs.staticFiles`：静态资源与自动静态优化后的页面
- `outputs.middleware`：中间件函数（如存在）

> **注意：** 当 `config.output` 设置为 `'export'` 时，仅填充 `outputs.staticFiles`。其他所有数组（`pages`、`appPages`、`pagesApi`、`appRoutes`、`prerenders`）均为空，因为整个应用被导出为静态文件。

对于任何 `runtime: 'edge'` 的路由输出，都会包含 `edgeRuntime`，其中包括在 Edge 运行时调用该输出的规范入口元数据。注意 Edge Runtime [已被弃用](https://nextjs.org/docs/messages/edge-runtime-deprecated)。

## Pages（`outputs.pages`） {#pages-outputspages}

来自 `pages/` 目录的 React 页面：

```typescript
{
  type: 'PAGES'
  id: string           // Route identifier
  filePath: string     // Path to the built file
  pathname: string     // URL pathname
  sourcePage: string   // Original source file path in pages/ directory
  runtime: 'nodejs' | 'edge'
  assets: Record<string, string>  // Traced dependencies (key: relative path from repo root, value: absolute path)
  assetsHashes: Record<string, string>  // Content hashes of each `assets` entry (key: same as `assets`, value: content hash)
  wasmAssets?: Record<string, string>  // Bundled wasm files (key: name, value: absolute path)
  edgeRuntime?: {
    modulePath: string    // Absolute path to the module registered in the edge runtime
    entryKey: string      // Canonical key used by the edge entry registry
    handlerExport: string // Export name to invoke, currently 'handler'
  }
  config: {
    maxDuration?: number  // Maximum duration of the route in seconds
    preferredRegion?: string | string[]  // Preferred deployment region (deprecated)
    env?: Record<string, string>  // Environment variables (edge runtime only)
  }
}
```

## API 路由（`outputs.pagesApi`） {#api-routes-outputspagesapi}

来自 `pages/api/` 的 API 路由：

```typescript
{
  type: 'PAGES_API'
  id: string           // Route identifier
  filePath: string     // Path to the built file
  pathname: string     // URL pathname
  sourcePage: string   // Original relative source file path
  runtime: 'nodejs' | 'edge'
  assets: Record<string, string>  // Traced dependencies (key: relative path from repo root, value: absolute path)
  assetsHashes: Record<string, string>  // Content hashes of each `assets` entry (key: same as `assets`, value: content hash)
  wasmAssets?: Record<string, string>  // Bundled wasm files (key: name, value: absolute path)
  edgeRuntime?: {
    modulePath: string    // Absolute path to the module registered in the edge runtime
    entryKey: string      // Canonical key used by the edge entry registry
    handlerExport: string // Export name to invoke, currently 'handler'
  }
  config: {
    maxDuration?: number  // Maximum duration of the route in seconds
    preferredRegion?: string | string[]  // Preferred deployment region (deprecated)
    env?: Record<string, string>  // Environment variables (edge runtime only)
  }
}
```

## App Pages（`outputs.appPages`） {#app-pages-outputsapppages}

来自 `app/` 目录的 React 页面：

```typescript
{
  type: 'APP_PAGE'
  id: string           // Route identifier
  filePath: string     // Path to the built file
  pathname: string     // URL pathname. Includes .rsc suffix for RSC routes
  sourcePage: string   // Original relative source file path
  runtime: 'nodejs' | 'edge' // Runtime the route is built for
  assets: Record<string, string>  // Traced dependencies (key: relative path from repo root, value: absolute path)
  assetsHashes: Record<string, string>  // Content hashes of each `assets` entry (key: same as `assets`, value: content hash)
  wasmAssets?: Record<string, string>  // Bundled wasm files (key: name, value: absolute path)
  edgeRuntime?: {
    modulePath: string    // Absolute path to the module registered in the edge runtime
    entryKey: string      // Canonical key used by the edge entry registry
    handlerExport: string // Export name to invoke, currently 'handler'
  }
  config: {
    maxDuration?: number  // Maximum duration of the route in seconds
    preferredRegion?: string | string[]  // Preferred deployment region (deprecated)
    env?: Record<string, string>  // Environment variables (edge runtime only)
  }
}
```

## App 路由（`outputs.appRoutes`） {#app-routes-outputsapproutes}

来自 `app/` 目录的 API 和元数据路由：

```typescript
{
  type: 'APP_ROUTE'
  id: string           // Route identifier
  filePath: string     // Path to the built file
  pathname: string     // URL pathname
  sourcePage: string   // Original relative source file path
  runtime: 'nodejs' | 'edge' | 'go' // Runtime the route is built for
  assets: Record<string, string>  // Traced dependencies (key: relative path from repo root, value: absolute path)
  assetsHashes: Record<string, string>  // Content hashes of each `assets` entry (key: same as `assets`, value: content hash)
  wasmAssets?: Record<string, string>  // Bundled wasm files (key: name, value: absolute path)
  edgeRuntime?: {
    modulePath: string    // Absolute path to the module registered in the edge runtime
    entryKey: string      // Canonical key used by the edge entry registry
    handlerExport: string // Export name to invoke, currently 'handler'
  }
  config: {
    maxDuration?: number  // Maximum duration of the route in seconds
    preferredRegion?: string | string[]  // Preferred deployment region (deprecated)
    env?: Record<string, string>  // Environment variables (edge runtime only)
  }
}
```

采用实验性的 [`route.go`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-go/) 约定时，App Router 的 Go 处理器使用 `runtime: 'go'`。现有的 `filePath` 指向编译后的 HTTP 服务器可执行文件，而 `sourcePage` 保持与 Node.js 输出相同的源路由身份标识。没有引入新的输出键。Go 输出的 `assets` 不包含共享的 Node.js 运行时文件。

适配器构建将所有 Go 路由处理器编译进一个可执行文件。每个 Go 处理器仍有各自的输出，以及各自的 `id`、`pathname`、`sourcePage` 和 `config`，但所有 Go `APP_ROUTE` 输出共享同一个 `filePath`，且其 `assets` 和 `assetsHashes` 完全相同。适配器可以将该可执行文件部署为一个服务所有 Go 输出的函数，在各个输出专用的进程之间复用它，或者为每个输出分别打包它。各输出的 `config.maxDuration` 和 `config.preferredRegion` 仍只适用于该输出：如果适配器为每个输出部署一个函数，即使函数共享一个可执行文件或镜像，也应按各自输出的配置来配置每个函数。如果适配器使用一个函数服务多个输出，就必须选择满足所有输出的设置，例如最大的 `maxDuration` 和所有输出均允许的区域，或者将不同设置的输出分组到运行同一可执行文件的独立函数中。

支持 Go 的适配器必须为兼容的操作系统和架构打包可执行文件及声明的资源，然后设置 `PORT` 并启动服务器。服务器根据 `x-matched-path` 请求头为每个请求选择输出，即便进程仅服务一个输出也是如此。平台必须根据路由决策设置该请求头，并移除客户端发送的任何值；否则客户端可能选中该可执行文件中的任何 Go 输出。Go 页面和预渲染父级不属于本次实验。参见[调用入口点](/zh-doc-nextjs/docs/app/api-reference/adapters/invoking-entrypoints/#go-runtime-runtime-go)。

## 预渲染产物（`outputs.prerenders`） {#prerenders-outputsprerenders}

支持 ISR 的路由和静态预渲染产物：

```typescript
{
  type: 'PRERENDER'
  id: string           // Route identifier
  pathname: string     // URL pathname
  parentOutputId: string  // ID of the source page/route
  groupId: number        // Revalidation group identifier (prerenders with same groupId revalidate together)
  route: string           // Source route matcher aligned with the filesystem route, keeping dynamic segments (e.g. /blog/[slug] for the prerendered path /blog/first)
  routeType?: 'route' | 'fallback' | 'shell' | 'page'  // Kind of canonical response
  response?: 'empty' | 'initial' | 'complete'  // Completeness before request-time work
  compute?: 'blocking' | 'dynamic' | 'resuming' | 'static'  // Request-time compute mode for serving the output
  htmlSize?: number       // Byte size of the prerendered App Router HTML shell
  pprChain?: {
    headers: Record<string, string>  // PPR chain headers (e.g., 'next-resume': '1')
  }
  parentFallbackMode?: false | null | string  // false: no additional paths (fallback: false), null: blocking render, string: path to HTML fallback
  fallback?: {
    filePath: string | undefined  // Path to the fallback file (HTML, JSON, or RSC)
    initialStatus?: number  // Initial status code
    initialHeaders?: Record<string, string | string[]>  // Initial headers
    initialExpiration?: number  // Initial expiration time in seconds
    initialRevalidate?: number | false  // Initial revalidate time in seconds, or false for fully static
    postponedState: string | undefined  // Serialized PPR state used for resuming rendering
  }
  config: {
    allowQuery?: string[]     // Allowed query parameters considered for the cache key
    allowHeader?: string[]    // Allowed headers for ISR
    bypassFor?: Array<RouteHas | { type: 'method'; value: string }>  // Cache bypass conditions
    renderingMode?: 'STATIC' | 'PARTIALLY_STATIC'  // STATIC: fully static, PARTIALLY_STATIC: PPR-enabled
    partialFallback?: boolean  // Serves a partial fallback shell that should be upgraded to a full route in the background
    bypassToken?: string      // Generated token that signals the prerender cache should be bypassed
  }
}
```

默认情况下，`config.bypassFor` 列表包含 `RouteHas` 条件。仅当适配器在 [`getCapabilities`](/zh-doc-nextjs/docs/app/api-reference/adapters/api-reference/#getcapabilitiescontext) 中声明 `supportsPrerenderMethodBypass` 时，才会生成 `method` 条件。

### 预渲染分类 {#prerender-classification}

`routeType`、`response` 和 `compute` 会一起出现在预渲染组中的主响应及 App Router 完整路由 RSC 输出上。HTML 和 RSC 输出各自独立分类。Pages Router 数据输出和静态路由段预取输出省略这些字段。采用 `fallback: false` 的动态路由模式的预渲染输出同样省略分类，因为它们不为构建时未预渲染的路径提供响应。

`routeType` 标识规范响应的种类：

- `route`：非 UI 路由，例如 Route Handler
- `page`：其 URL 不缺少可预渲染参数的页面
- `shell`：对于该类别 URL 最具体的可复用页面外壳
- `fallback`：可以通过补充更多可预渲染参数而进一步具体化的可复用页面响应

`response` 描述在请求时工作开始之前，响应的完整程度：

- `empty`：无法提供初始页面响应
- `initial`：可以提供初始响应，但它不是完整的页面 UI。实际中仅适用于部分可预渲染的 UI 路由
- `complete`：响应完整；可以包含零字节响应体，例如 Route Handler 的 `204` 响应

`empty` 响应不意味着缓存未命中。预渲染产物可以没有初始 HTML，但仍然提供供请求时渲染使用的已缓存延后状态。

`compute` 描述提供输出时在请求阶段进行计算的模式：

- `blocking`：当没有可用的缓存预渲染产物时，响应必须等待预渲染或重新验证。生成的输出可能仍需在请求时进行服务端工作
- `dynamic`：请求时渲染会产生响应的首批字节，无需先完成预渲染。响应可在渲染继续进行时流式传输
- `resuming`：服务端恢复延后工作，同时提供初始响应
- `static`：生成的输出无需逐请求进行服务端渲染。缺失或过期的预渲染产物仍可能需要生成或重新验证

当服务器无需等待单独的预渲染过程便能渲染请求时，空的 PPR 外壳使用 `response: 'empty'` 和 `compute: 'dynamic'`。这既适用于构建时生成的具体路径，也适用于动态路由模式。平台可以使用此分类，在后台预渲染的同时动态渲染缓存未命中的响应。例如，`instant = false` 允许空外壳，但不要求阻塞式预渲染。

显式的阻塞式参数匹配策略会为处理构建时未生成路径的匹配器使用 `response: 'empty'` 和 `compute: 'blocking'`。当按需预渲染产物过期或被逐出时，此策略也适用，即使缓存的结果只是部分预渲染产物。仍然可用的过期预渲染产物遵循已有的 stale-while-revalidate 行为。构建时生成的具体路径则使用自身预渲染输出的分类。

经过分类的完整路由 RSC 输出，如果包含完整、可复用的 RSC 载荷，则采用 `response: 'complete'` 和 `compute: 'static'`。需要请求时 RSC 渲染的输出通常采用 `response: 'empty'` 和 `compute: 'dynamic'`。渲染在完成之前即可流式传输。已缓存的延后状态可以为该渲染提供数据，但它不是初始 RSC 响应，也不会使输出成为 `resuming`。

采用 `ensureStatic = 'navigation'` 的路由，对于覆盖构建时未生成路径的 HTML 和完整路由 RSC 输出（例如 `/products/[slug]` 和 `/products/[slug].rsc`），均使用 `response: 'empty'` 和 `compute: 'static'`。这些输出没有后备响应。平台在提供新路径的响应前，必须等待 Next.js 预渲染该路径。生成的输出不需要逐请求进行服务端渲染。如果路径需要动态服务端工作，预渲染将无法通过验证。构建时生成的具体路径同样使用 `compute: 'static'`，并具有 `complete` 的完整路由 RSC 响应。其 HTML 响应可以是 `complete`，或者在 UI 在浏览器中完成渲染时为 `initial`。

对于显式阻塞式参数匹配器，完整路由 RSC 输出使用 `response: 'empty'` 和 `compute: 'blocking'`。平台必须生成可用的预渲染产物后才能提供响应，包括按需生成的结果过期或被逐出时。生成的结果可能仍需请求时 RSC 渲染。构建时生成的具体路径使用自身分类，而不是继承未知参数策略。

HTML 响应可以为 `initial` 而其 RSC 输出为 `complete`，例如当客户端组件在浏览器中完成 Suspense 边界时。如果 Flight 路由树仍然需要具体的路由参数，完整的通用 HTML 外壳也可以具有 `empty` 的 RSC 输出。

`htmlSize` 仅包含在 App Router 的主 HTML 输出上。值为 `0` 表示 HTML 外壳为空。Pages Router 预渲染产物、Route Handler 及相关的 RSC、数据和路由段输出均省略该字段。

## 静态文件（`outputs.staticFiles`） {#static-files-outputsstaticfiles}

静态资源和自动静态优化后的页面：

```typescript
{
  type: 'STATIC_FILE'
  id: string // Unique identifier for this static file output
  filePath: string // Absolute filesystem path to the built file
  pathname: string // The routable URL pathname for this static file
  immutableHash: string | undefined // Content hash when the filename contains a hash, indicating the file is immutable
}
```

有关 `immutableHash` 的更多信息，请参阅[支持不可变静态资源](/zh-doc-nextjs/docs/app/api-reference/adapters/immutable-static-assets/)。

## 中间件（`outputs.middleware`） {#middleware-outputsmiddleware}

`middleware.ts`（`.js`/`.ts`）或 `proxy.ts`（`.js`/`.ts`）函数（如存在）：

```typescript
{
  type: 'MIDDLEWARE'
  id: string           // Route identifier
  filePath: string     // Path to the built file
  pathname: string      // Always '/_middleware'
  sourcePage: string    // 'middleware', or the proxy source for a Go proxy
  runtime: 'nodejs' | 'edge' | 'go' // Runtime the route is built for
  assets: Record<string, string>  // Traced dependencies (key: relative path from repo root, value: absolute path)
  assetsHashes: Record<string, string>  // Content hashes of each `assets` entry (key: same as `assets`, value: content hash)
  wasmAssets?: Record<string, string>  // Bundled wasm files (key: name, value: absolute path)
  edgeRuntime?: {
    modulePath: string    // Absolute path to the module registered in the edge runtime
    entryKey: string      // Canonical key used by the edge entry registry
    handlerExport: string // Export name to invoke, currently 'handler'
  }
  config: {
    maxDuration?: number  // Maximum duration of the route in seconds
    preferredRegion?: string | string[]  // Preferred deployment region (deprecated)
    env?: Record<string, string>  // Environment variables (edge runtime only)
    matchers?: Array<{
      source: string  // Source pattern
      sourceRegex: string  // Compiled regex for matching requests
      has: RouteHas[] | undefined  // Positive matching conditions
      missing: RouteHas[] | undefined  // Negative matching conditions
    }>
  }
}
```

采用实验性的 [`proxy.go`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy-go/) 约定时，中间件输出使用 `runtime: 'go'`。`filePath` 指向编译后的可执行文件，`sourcePage` 为 `/proxy` 或 `/src/proxy`。
