---
title: "如何使用 OpenTelemetry 为 Next.js 应用添加埋点"
slug: "docs/pages/guides/open-telemetry"
original: "https://nextjs.org/docs/pages/guides/open-telemetry"
sourceHash: "b45282df119e7798b510e460bc0646058fd19accc7019cf6dc10bf5b13f2abd5"
---

可观测性（Observability）对于理解和优化 Next.js 应用的行为及性能至关重要。

随着应用日益复杂，识别和诊断可能出现的问题也变得越来越困难。借助日志、指标等可观测性工具，开发者能够深入了解应用的行为，发现可优化的地方。有了可观测性，开发者可以主动处理问题，在其演变成重大问题之前加以解决，并提供更好的用户体验。因此，我们强烈推荐在 Next.js 应用中使用可观测性来改善性能、优化资源和提升用户体验。

我们推荐使用 OpenTelemetry 对应用进行埋点（instrumentation）。这是一种与平台无关的应用埋点方式，允许你在不更改代码的情况下切换可观测性供应商。有关 OpenTelemetry 及其工作原理的更多信息，请参阅 [OpenTelemetry 官方文档](https://opentelemetry.io/docs/)。

本文档中会使用 *Span*、*Trace* 和 *Exporter* 等术语，均可在 [OpenTelemetry 可观测性入门](https://opentelemetry.io/docs/concepts/observability-primer/)中找到相关说明。

Next.js 开箱即用地支持 OpenTelemetry 埋点，这意味着我们已经为 Next.js 本身进行了埋点。

启用 OpenTelemetry 后，我们会自动将 `getStaticProps` 等代码包裹在带有实用属性的 Span 中。

## 快速开始 {#getting-started}

OpenTelemetry 具有良好的可扩展性，但要正确配置它可能比较繁琐。为此，我们准备了 `@vercel/otel` 包，帮助你快速上手。

### 使用 `@vercel/otel` {#using-vercelotel}

首先，安装以下软件包：

```bash package="pnpm"
pnpm add @vercel/otel @opentelemetry/sdk-logs @opentelemetry/api-logs @opentelemetry/instrumentation
```

```bash package="npm"
npm install @vercel/otel @opentelemetry/sdk-logs @opentelemetry/api-logs @opentelemetry/instrumentation
```

```bash package="yarn"
yarn add @vercel/otel @opentelemetry/sdk-logs @opentelemetry/api-logs @opentelemetry/instrumentation
```

```bash package="bun"
bun add @vercel/otel @opentelemetry/sdk-logs @opentelemetry/api-logs @opentelemetry/instrumentation
```

接下来，在项目的**根目录**（或者如果使用 `src` 文件夹，就放在该文件夹内）创建自定义的 [`instrumentation.ts`](/zh-doc-nextjs/docs/pages/guides/instrumentation/)（或 `.js`）文件：

```ts filename="your-project/instrumentation.ts" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel({ serviceName: 'next-app' })
}
```

```js filename="your-project/instrumentation.js" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel({ serviceName: 'next-app' })
}
```

更多配置选项，请参阅 [`@vercel/otel` 文档](https://www.npmjs.com/package/@vercel/otel)。

:::info[值得了解]
- `instrumentation` 文件应该位于项目根目录，而不是 `app` 或 `pages` 目录中。如果使用 `src` 文件夹，则将该文件放在 `src` 中，与 `pages` 和 `app` 并列。
- 如果使用 [`pageExtensions` 配置项](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/pageExtensions/)添加后缀，也需要更新 `instrumentation` 的文件名以保持一致。
- 我们提供了一个基本的 [with-opentelemetry](https://github.com/vercel/next.js/tree/canary/examples/with-opentelemetry) 示例供你使用。
:::

### 手动配置 OpenTelemetry {#manual-opentelemetry-configuration}

`@vercel/otel` 包提供了很多配置选项，应该能满足大部分常见用例。但如果它无法满足你的需求，也可以手动配置 OpenTelemetry。

首先需要安装 OpenTelemetry 软件包：

```bash package="pnpm"
pnpm add @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/semantic-conventions @opentelemetry/sdk-trace-node @opentelemetry/exporter-trace-otlp-http
```

```bash package="npm"
npm install @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/semantic-conventions @opentelemetry/sdk-trace-node @opentelemetry/exporter-trace-otlp-http
```

```bash package="yarn"
yarn add @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/semantic-conventions @opentelemetry/sdk-trace-node @opentelemetry/exporter-trace-otlp-http
```

```bash package="bun"
bun add @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/semantic-conventions @opentelemetry/sdk-trace-node @opentelemetry/exporter-trace-otlp-http
```

现在就可以在 `instrumentation.ts` 中初始化 `NodeSDK` 了。与 `@vercel/otel` 不同，`NodeSDK` 不兼容 Edge Runtime，因此需要确保仅当 `process.env.NEXT_RUNTIME === 'nodejs'` 时才导入它们。我们建议新建一个 `instrumentation.node.ts` 文件，仅在使用 Node.js 时有条件地导入它：

```ts filename="instrumentation.ts" switcher
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation.node.ts')
  }
}
```

```js filename="instrumentation.js" switcher
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation.node.js')
  }
}
```

```ts filename="instrumentation.node.ts" switcher
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace-node'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'next-app',
  }),
  spanProcessor: new SimpleSpanProcessor(new OTLPTraceExporter()),
})
sdk.start()
```

```js filename="instrumentation.node.js" switcher
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace-node'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'next-app',
  }),
  spanProcessor: new SimpleSpanProcessor(new OTLPTraceExporter()),
})
sdk.start()
```

这种做法等同于使用 `@vercel/otel`，但可以修改和扩展 `@vercel/otel` 没有暴露的某些功能。如果必须支持 Edge Runtime，就需要使用 `@vercel/otel`。

## 测试埋点 {#testing-your-instrumentation}

要在本地测试 OpenTelemetry Trace，需要一个配有兼容后端的 OpenTelemetry Collector。我们建议使用 [OpenTelemetry 开发环境](https://github.com/vercel/opentelemetry-collector-dev-setup)。

如果一切正常，你应该能够看到标记为 `GET /requested/pathname` 的根服务端 Span。这个 Trace 中的其他所有 Span 都会嵌套在它下面。

Next.js 实际追踪的 Span 数量比默认发出的更多。若要看到更多 Span，必须设置 `NEXT_OTEL_VERBOSE=1`。

## 部署 {#deployment}

### 使用 OpenTelemetry Collector {#using-opentelemetry-collector}

使用 OpenTelemetry Collector 部署时，可以使用 `@vercel/otel`。无论在 Vercel 上还是自托管环境中，它都可以工作。

#### 部署到 Vercel {#deploying-on-vercel}

我们已经确保 OpenTelemetry 在 Vercel 上开箱即用。

依据 [Vercel 文档](https://vercel.com/docs/tracing/instrumentation)将你的项目连接到一个可观测性供应商。

#### 自托管 {#self-hosting}

部署到其他平台也很简单。你需要启动自己的 OpenTelemetry Collector，接收并处理来自 Next.js 应用的遥测数据。

为此，请遵循 [OpenTelemetry Collector 快速入门指南](https://opentelemetry.io/docs/collector/getting-started/)，它将引导你设置 Collector 并配置它接收 Next.js 应用的数据。

Collector 启动运行后，就可以按照所选平台各自的部署指南部署 Next.js 应用了。

### 自定义 Exporter {#custom-exporters}

OpenTelemetry Collector 并非必需。你可以使用 [`@vercel/otel`](#using-vercelotel) 或[手动配置 OpenTelemetry](#manual-opentelemetry-configuration) 来接入自定义 OpenTelemetry Exporter。

## 自定义 Span {#custom-spans}

你可以使用 [OpenTelemetry API](https://opentelemetry.io/docs/instrumentation/js/instrumentation) 添加自定义 Span。

```bash package="pnpm"
pnpm add @opentelemetry/api
```

```bash package="npm"
npm install @opentelemetry/api
```

```bash package="yarn"
yarn add @opentelemetry/api
```

```bash package="bun"
bun add @opentelemetry/api
```

以下示例展示了一个获取 GitHub Star 数量的函数，并添加自定义的 `fetchGithubStars` Span，以追踪该 fetch 请求的结果：

```ts
import { trace } from '@opentelemetry/api'

export async function fetchGithubStars() {
  return await trace
    .getTracer('nextjs-example')
    .startActiveSpan('fetchGithubStars', async (span) => {
      try {
        return await getValue()
      } finally {
        span.end()
      }
    })
}
```

`register` 函数会在代码于新环境中运行之前执行。此后，你在处理请求时创建的 Span 都会被添加到该请求的 Trace 中。

:::info[值得了解]
加载 `instrumentation` 文件时或在 `register` 函数内部创建的 Span，不会自动加入某个请求的 Trace。在安装 Tracer Provider 之前启动的 Span（例如，在 `registerOTel` 运行之前、文件顶层启动的 Span）不会被记录；在 `register` 内部、`registerOTel`（或你的 OpenTelemetry SDK）启动之后创建的 Span 通常会成为独立的根 Trace。若要将工作作为请求的一部分进行追踪，请在处理请求时执行的代码中创建 Span，例如在渲染页面、Route Handler 或 API Route 时创建。
:::

## Next.js 中的默认 Span {#default-spans-in-nextjs}

Next.js 会自动为你创建多个 Span，从而帮助你深入了解应用性能。

Span 上的属性遵循 [OpenTelemetry 语义约定](https://opentelemetry.io/docs/reference/specification/trace/semantic_conventions/)。我们还在 `next` 命名空间下添加了一些自定义属性：

- `next.span_name`：重复记录 Span 名称。
- `next.span_type`：每种 Span 类型都有唯一标识符。
- `next.route`：请求的路由模式（例如 `/[param]/user`）。
- `next.rsc`（true/false）：请求是否为 RSC 请求，例如预取请求。
- `next.page`
  - App Router 使用的内部值。
  - 可以将它理解为某个特殊文件的路由（例如 `page.ts`、`layout.ts`、`loading.ts` 等）。
  - 只有与 `next.route` 一同使用时，它才可作为唯一标识符，因为 `/layout` 既可以标识 `/(groupA)/layout.ts`，也可以标识 `/(groupB)/layout.ts`。

### `[http.method] [next.route]` {#httpmethod-nextroute}

- `next.span_type`：`BaseServer.handleRequest`

这个 Span 代表 Next.js 应用收到的每个传入请求的根 Span。它追踪请求的 HTTP 方法、路由、目标以及状态码。

属性：

- [通用 HTTP 属性](https://opentelemetry.io/docs/reference/specification/trace/semantic_conventions/http/#common-attributes)
  - `http.method`
  - `http.status_code`
- [服务端 HTTP 属性](https://opentelemetry.io/docs/reference/specification/trace/semantic_conventions/http/#http-server-semantic-conventions)
  - `http.route`
  - `http.target`
- `next.span_name`
- `next.span_type`
- `next.route`

### `render route (app) [next.route]` {#render-route-app-nextroute}

- `next.span_type`：`AppRender.getBodyResult`。

这个 Span 表示在 App Router 中渲染路由的过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `validate route (app) [next.route]` {#validate-route-app-nextroute}

- `next.span_type`：`AppRender.devValidation`

这个 Span 表示在使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 渲染路由之后，`next dev` 在后台运行的校验。它在响应结束后运行，因此它自身是一个独立 Trace 的根 Span，并通过一个 Link 关联到它所校验的渲染过程的 `render route (app) [next.route]` Span。校验渲染中的 Span 都是它的子 Span。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `fetch [http.method] [http.url]` {#fetch-httpmethod-httpurl}

- `next.span_type`：`AppRender.fetch`

这个 Span 表示代码中执行的 fetch 请求。

属性：

- [通用 HTTP 属性](https://opentelemetry.io/docs/reference/specification/trace/semantic_conventions/http/#common-attributes)
  - `http.method`
- [客户端 HTTP 属性](https://opentelemetry.io/docs/reference/specification/trace/semantic_conventions/http/#http-client)
  - `http.url`
  - `net.peer.name`
  - `net.peer.port`（仅在指定端口时）
- `next.span_name`
- `next.span_type`

设置环境变量 `NEXT_OTEL_FETCH_DISABLED=1` 可以关闭这个 Span。当你想要使用自定义的 fetch 埋点库时，这很有用。

### `executing api route (app) [next.route]` {#executing-api-route-app-nextroute}

- `next.span_type`：`AppRouteRouteHandlers.runHandler`。

这个 Span 表示 App Router 中 API Route Handler 的执行过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `getServerSideProps [next.route]` {#getserversideprops-nextroute}

- `next.span_type`：`Render.getServerSideProps`。

这个 Span 表示特定路由的 `getServerSideProps` 执行过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `getStaticProps [next.route]` {#getstaticprops-nextroute}

- `next.span_type`：`Render.getStaticProps`。

这个 Span 表示特定路由的 `getStaticProps` 执行过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `render route (pages) [next.route]` {#render-route-pages-nextroute}

- `next.span_type`：`Render.renderDocument`。

这个 Span 表示渲染特定路由文档的过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `generateMetadata [next.page]` {#generatemetadata-nextpage}

- `next.span_type`：`ResolveMetadata.generateMetadata`。

这个 Span 表示为特定页面生成元数据的过程（一条路由可以有多个这样的 Span）。

属性：

- `next.span_name`
- `next.span_type`
- `next.page`

### `resolve page components` {#resolve-page-components}

- `next.span_type`：`NextNodeServer.findPageComponents`。

这个 Span 表示解析特定页面的页面组件的过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.route`

### `resolve segment modules` {#resolve-segment-modules}

- `next.span_type`：`NextNodeServer.getLayoutOrPageModule`。

这个 Span 表示加载布局或页面代码模块的过程。

属性：

- `next.span_name`
- `next.span_type`
- `next.segment`

### `middleware [http.method]` {#middleware-httpmethod}

- `next.span_type`：`Middleware.execute`。

这个 Span 表示针对请求执行 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 的过程。

属性：

- `http.method`
- `http.target`
- `next.span_name`
- `next.span_type`

### `[http.method]` {#httpmethod}

- `next.span_type`：`Next.request`。

当 Proxy 与渲染分开运行，而且请求没有传入 Trace Context 时，这个 Span 是该请求的根 Span。Next.js 将它的上下文转发给渲染过程，因此 Proxy Span 和各个渲染 Span 会出现在同一个 Trace 中。

属性：

- `http.method`
- `http.target`
- `next.span_name`
- `next.span_type`

### `start response` {#start-response}

- `next.span_type`：`NextNodeServer.startResponse`。

这个时长为零的 Span 表示响应中首个字节被发送的时间点。
