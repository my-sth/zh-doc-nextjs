---
title: "调用入口点"
slug: "docs/pages/api-reference/adapters/invoking-entrypoints"
original: "https://nextjs.org/docs/pages/api-reference/adapters/invoking-entrypoints"
sourceHash: "b43c67588131526e19984ecfac4f29c2ddfb761b65da0ad9d978cf282fe6eabb"
---

Node.js 和 Edge 入口点使用 `handler(..., ctx)` 接口，请求和响应类型因运行时而异。实验性的 Go 入口点则是编译后的 HTTP 服务器。

## Node.js 运行时（`runtime: 'nodejs'`） {#nodejs-runtime-runtime-nodejs}

Node.js 入口点使用以下接口：

```typescript
handler(
  req: IncomingMessage,
  res: ServerResponse,
  ctx: {
    waitUntil?: (promise: Promise<void>) => void
    requestMeta?: RequestMeta
  }
): Promise<void>
```

直接调用 Node.js 入口点时，适配器可以直接通过 `requestMeta` 传入辅助函数，而不必依赖内部实现。部分受支持的字段为 `hostname`、`revalidate` 和 `render404`：

```ts
await handler(req, res, {
  requestMeta: {
    // Relative path from process.cwd() to the Next.js project directory.
    relativeProjectDir: '.',
    // Optional hostname used by route handlers when constructing absolute URLs.
    hostname: '127.0.0.1',
    // Optional internal revalidate function to avoid revalidating over the network
    revalidate: async ({ urlPath, headers, opts }) => {
      // platform-specific revalidate implementation
    },
    // Optional function to render the 404 page for pages router `notFound: true`
    render404: async (req, res, parsedUrl, setHeaders) => {
      // platform-specific 404 rendering implementation
    },
  },
})
```

Next.js 核心中的相关文件：

- [`packages/next/src/build/templates/app-page.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/app-page.ts)
- [`packages/next/src/build/templates/app-route.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/app-route.ts)
- 以及 [`packages/next/src/build/templates/pages-api.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/pages-api.ts)

## Edge 运行时（`runtime: 'edge'`）（已弃用） {#edge-runtime-runtime-edge-deprecated}

> Edge Runtime [已被弃用](https://nextjs.org/docs/messages/edge-runtime-deprecated)。新路由应使用 Node.js 运行时。

Edge 入口点使用以下接口：

```typescript
handler(
  request: Request,
  ctx: {
    waitUntil?: (prom: Promise<void>) => void
    signal?: AbortSignal
    requestMeta?: RequestMeta
  }
): Promise<Response>
```

其结构同样基于 `handler(..., ctx)`，但 Node.js 与 Edge 运行时使用不同的请求和响应基础类型。

对于 `runtime: 'edge'` 的输出，Next.js 还提供 `output.edgeRuntime`，其中包含调用入口点所需的规范元数据：

```typescript
{
  modulePath: string // Absolute path to the module registered in the edge runtime
  entryKey: string // Canonical key used by the edge entry registry
  handlerExport: string // Export name to invoke, currently 'handler'
}
```

Edge 运行时加载并执行 `modulePath` 所指向的代码块后，使用 `entryKey` 从全局 Edge 入口注册表（`globalThis._ENTRIES`）中读取已注册的入口，然后调用该入口中的 `handlerExport`：

```ts
const entry = await globalThis._ENTRIES[output.edgeRuntime.entryKey]
const handler = entry[output.edgeRuntime.handlerExport]
await handler(request, ctx)
```

请使用 `edgeRuntime`，而不是根据文件名推导注册表键或处理器名称。

Next.js 核心中的相关文件：

- [`packages/next/src/build/templates/edge-ssr.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/edge-ssr.ts)
- [`packages/next/src/build/templates/edge-app-route.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/edge-app-route.ts)
- [`packages/next/src/build/templates/pages-edge-api.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/pages-edge-api.ts)
- 以及 [`packages/next/src/build/templates/middleware.ts`](https://github.com/vercel/next.js/blob/canary/packages/next/src/build/templates/middleware.ts)

## Go 运行时（`runtime: 'go'`） {#go-runtime-runtime-go}

对于实验性的 [`route.go`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-go/) 处理器，`output.filePath` 指向原生可执行文件，而不是 JavaScript 模块。请将它与声明的 `assets` 一起打包，以适配目标操作系统和架构，同时保留可执行权限以及资源的目标路径。

该可执行文件面向构建主机的操作系统和架构，禁用了 CGO。请在与部署运行时匹配的环境中构建。Go 路由不支持交叉编译。

不带参数启动可执行文件，将 `PORT` 设置为分配给它的 HTTP 端口，并将打包后的函数目录作为工作目录。每个请求都要根据选中的输出设置 `x-matched-path`，即使进程仅提供一个输出也是如此。该值是匹配路由的路径名，不含 `basePath`，例如动态路由的 `/users/[id]`、静态路由的 `/docs`，以及根路由的 `/` 或 `/index`。使用 UTF-8 字节或百分号编码发送它：`/café` 与 `/caf%C3%A9` 选中相同的输出。与 Next.js 服务器一样，`/index` 被视作 `/`，以 `/index/` 开头的静态路径会移除该前缀，反斜杠被视作正斜杠。如果请求头缺失、重复或未指向任何 Go 输出，请求返回 `404`。在以下不选择任何输出的情况下，该可执行文件与 Next.js 服务器不同：

- 值不是有效的 UTF-8。Node 则会替换无效字节。
- 值包含 `?` 或 `#`。Node 会忽略从该字符起的所有内容。如果 Go 路由的路径包含其中任一字符，适配器构建将失败。
- 值包含编码后的 `/` 或 `\`（`%2F`、`%5C`），或包含无效转义，除非该值本身就是某个输出的 `id`。
- 值在原始读取和解码读取时指向不同输出。当一个 Go 路由的路径是另一个 Go 路由路径的百分号编码形式时，适配器构建会失败。
- 含 `.` 和 `..` 路径段，Node 会解析它们，但任何输出的 `id` 均不会包含它们。

使用 `next start` 时，Next.js 会为每个请求进行路由，移除客户端发送的所有值后，将选中路由的确切 `id` 通过 `x-matched-path` 发送。其可执行文件直接查找该 `id`，不会进行上述规范化。

> **须知**：可执行文件信任 `x-matched-path`。平台必须根据自身路由决策设置该值，并在转发请求前移除客户端发送的所有该请求头（不论大小写），正如 Vercel 所做的，以及 Next.js 服务器在最小模式下所假定的那样。如果平台转发客户端的 `x-matched-path`，客户端便可以选中编译进该可执行文件的任何 Go 输出，从而绕过平台的路由和授权机制。

当 `x-matched-path` 无法选中 Go 路由自身时，适配器构建会失败，例如 `app/index/docs/route.go` 会被读取为 `/docs`。如果文件夹名称以空格结尾或包含控制字符（请求头无法承载），任何构建都会失败。`next dev` 会对这两种情况发出警告。服务器监听 `0.0.0.0`，以使容器和函数的入站流量可以访问它。适配器负责网络隔离。适配器构建的可执行文件独立于自托管的 Next.js 服务器运行：既不需要私有 Next.js 令牌，也不需要由父进程拥有的 stdin 管道。

对于动态 Go 路由，应转发重写和代理处理后的最终目标 URL，包括查询字符串和任何 `basePath`。例如，若对 `/alias?sort=asc` 的请求被重写至 `/users/123`，则必须以 `/users/123?sort=asc` 到达 Go 服务器，使其能为 `/users/[id]` 提取 `id=123`。对于静态 Go 路由，适配器也可以转发原始路径名和已解析的查询参数。处理器中的 `r.URL` 与 `r.RequestURI` 体现适配器转发的内容。开发和自托管部署传递最终目标 URL。

一次适配器构建中的所有 Go 路由输出共享同一个 `filePath`。适配器可以运行共享进程，也可以为每个输出在独立进程中复用该可执行文件。在转发请求前选择输出并进行授权。即使请求路径名能匹配另一条 Go 路由，进程仍然使用已选中的处理器。对于动态路由，它仅解析该处理器对应的参数。转义后的斜杠仍留在原有参数段中。带有格式错误的百分号转义的路径名返回 `400`。对于动态路由，解码结果为无效 UTF-8 的路径名也返回 `400`，与选中路由不匹配的路径名返回 `404`。

平台将请求路由至正确的 Go 函数，并执行自己的重写和代理集成。Node.js 输出继续使用现有处理器接口。无法将 `ctx.waitUntil` 等 JavaScript 回调传给 Go 进程；初版服务器契约不保证响应后的工作能够完成。
