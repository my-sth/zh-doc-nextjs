---
title: "proxy.go"
slug: "docs/app/api-reference/file-conventions/proxy-go"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy-go"
sourceHash: "c31c869a9a11514aeb0208b3c9b59119b79a05a250a37a39587022ab91667e70"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`proxy.go` 使用 Go 的 `net/http` API，在请求进行路由处理之前运行 Go 代码。

```go filename="proxy.go" highlight={9,10}
package proxy

import (
  "net/http"
  "nextjs.org/go/proxy"
)

func Proxy(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("x-proxy", "go")
  proxy.Next(w)
}
```

要使用它，请启用 `experimental.goRoutes`，遵循 [Go 安装配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-go/#setup)步骤，在 `app` 同级目录（或者 `src` 内部）创建 `proxy.go`。在 `proxy.go` 中声明具有上述签名的 `Proxy` 函数。它可以调用一同编译的同级 `.go` 文件中的辅助函数。一个项目只能有一个 Proxy 文件，因此不能将 `proxy.go` 与 `proxy.ts` 或 `proxy.js` 一起使用。

## API 参考 {#reference}

导入 `nextjs.org/go/proxy` 来使用 Proxy 辅助函数。这项导入需要一个 Go 模块：如果项目没有 `go.mod`，请使用 `go mod init example.com/app` 创建一个。`next dev` 和 `next build` 会添加 `nextjs.org/go` 依赖项，以及指向已安装的 `next` 包中 SDK 的替换项（replacement）。

| 辅助函数 | 行为 |
| --- | --- |
| `proxy.Next(w, options...)` | 继续处理请求路由。 |
| `proxy.Rewrite(w, destination, options...)` | 将请求路由到其他 URL。 |
| 不调用上述任一函数而直接返回 | 直接发送写入 `w` 的响应。 |

其他所有操作使用 Go 标准 API，例如使用 `http.Redirect` 进行重定向，使用 `http.SetCookie` 设置 Cookie。当请求继续执行或被重写时，使用 `http.SetCookie` 设置的 Cookie 可在处理请求的页面或路由中通过 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 获取。

传入 `http.Redirect` 或 `proxy.Rewrite` 的相对目标路径会相对于传入请求的 URL 解析。

### WithRequestHeaders {#withrequestheaders}

向 `proxy.Next` 或 `proxy.Rewrite` 传入 `proxy.WithRequestHeaders(headers)`，可替换下游请求头。省略该选项或使用 `proxy.WithRequestHeaders(nil)` 会保持不变。空的 `http.Header{}` 会删除所有请求头。

逐跳 HTTP 头（hop-by-hop headers），例如 `Connection`、`Keep-Alive`、`Upgrade`、`Transfer-Encoding`，以及 `Connection` 所指定的 HTTP 头，都会被忽略。克隆 `r.Header` 也会将 `X-Forwarded-Proto` 转发给下游。如果不希望下游请求收到此头，请从副本中删除它。

### Config {#config}

在 `proxy.go` 中声明 `Config`，选择哪些请求会执行 Proxy。没有 matcher 时，每个请求都会执行。静态配置只从 `proxy.go` 中读取，在同级文件中声明的 `Config` 会被忽略，即使同级文件中的函数会与 Proxy 一起编译。

```go
var Config = proxy.Config{
  Matcher: []proxy.Matcher{
    {Source: "/account/:path*"},
    {
      Source: "/special",
      Has: []proxy.Condition{{Type: "header", Key: "x-special"}},
    },
  },
}
```

使用 `Has` 或 `Missing` 测试请求头、Cookie、查询参数或主机名。值必须为字面量，不支持函数调用或计算出的值。

查询条件遵循 `proxy.ts` 的语义：如果某个键重复出现，将测试其每个值。如果任一值匹配，`Has` 条件就匹配；只有每个值都匹配时，`Missing` 条件才认为该键存在。空值始终不匹配。例如对于 `?resource=private&resource=public`，通过 `Key: "resource", Value: "private"` 设置的 `Has` 条件会执行 Proxy，不论处理程序读取的是第一个值（`r.URL.Query().Get`、`URLSearchParams.get`）、最后一个值，还是所有值。下面说明的请求头和 Cookie 歧义检查不涵盖查询参数。使用适配器时，由平台评估查询条件。

自行托管及使用适配器时，均支持请求头与 Cookie 条件。如果条件请求头的值存在歧义，例如出现重复的头字段，而 JavaScript 会将其连接起来，Go 则分别读取，这样的请求将收到 `400` 响应。自行托管的请求会验证所有 source 匹配该路径的条件，即使另一个 matcher 已经选中了 Proxy。调整 matcher 的顺序不会改变这一验证结果。使用适配器构建的 Go 路由，即使某个条件导致平台跳过 Proxy，也会对条件请求头进行验证。

Cookie 条件也会生成一个 matcher，将具有重复 Cookie 名称的请求交给验证，再继续进行路由。这些请求会收到 `400` 响应，即使原始条件原本会跳过 Proxy，并且目标运行的是 JavaScript。

重复的 `Cookie` 请求头字段在转发给 Go 前会合并为一个字段，值之间使用 `; ` 分隔。Go 标准 Cookie 方法支持此格式；直接读取 `r.Header["Cookie"]` 的代码会收到一个元素。

## 示例 {#examples}

### 重写请求 {#rewriting-a-request}

调用 `proxy.Rewrite` 可提供另一条路径的内容，同时保留浏览器中的原始 URL。

```go filename="proxy.go" highlight={10,14}
package proxy

import (
  "net/http"
  "nextjs.org/go/proxy"
)

func Proxy(w http.ResponseWriter, r *http.Request) {
  if r.URL.Path == "/old-path" {
    proxy.Rewrite(w, "/new-path")
    return
  }

  proxy.Next(w)
}
```

### 修改请求头 {#modifying-request-headers}

克隆传入的请求头、修改它们，并通过 `proxy.WithRequestHeaders` 传入。Go 将主机名保存在 `r.Host` 而不是 `r.Header` 中，因此在克隆请求头时需要显式设置主机名。

```go filename="proxy.go" highlight={10-14}
package proxy

import (
  "net/http"
  "nextjs.org/go/proxy"
)

func Proxy(w http.ResponseWriter, r *http.Request) {
  headers := r.Header.Clone()
  headers.Set("Host", r.Host)
  headers.Set("x-proxy", "go")
  headers.Del("x-example")
  proxy.Next(w, proxy.WithRequestHeaders(headers))
}
```

## 了解一下 {#good-to-know}

- 除非 `Config.Matcher` 限制了匹配范围，否则 Go Proxy 将在每个请求上运行。
- 由 Go 在 `proxy.go` 同一目录中选中的其他 `.go` 文件会与它一起编译，并且必须使用相同的可导入包名，例如 `package proxy`。Go 会应用构建约束和平台文件名后缀，并排除 `_test.go` 文件。目录不能使用 `package main`：Next.js 会生成独立的程序入口点来导入它。请勿创建 `zz_next_route_*.go` 文件，这些名称保留给生成的代码。如果项目根目录已包含 Go 代码，请将 Proxy 放入 `src/proxy.go`，并将共享代码放入 `proxy.go` 所导入的包中。
- Go Proxy 仅在 App Router 应用中受支持。如果项目也包含 Pages Router 路由（`pages` 目录中的页面或 API 路由），或设置了 `i18n` 配置，构建将失败。允许存在自定义 `_app`、`_document` 和 `_error` 文件。
- `r.URL` 与 JavaScript Proxy 接收的请求 URL 一致，但存在以下例外，以确保 Go Proxy 授权的是与路由实际使用的相同资源：
  - 以 `.rsc` 结尾的查询参数值按发送时的原样保留。
  - 名称以 `nxtP` 或 `nxtI` 开头的查询参数按发送时的原样保留。
  - 路由片段预取请求使用对应页面的 URL。
  - 如果移除 RSC 后缀后，请求路径仍以 `.rsc` 结尾（包括使用 `%2Ersc` 等百分号编码的情况），将在 Go Proxy 执行前收到 `404` 响应。
- 如果 HTTP 请求目标中任意位置（包括查询字符串）包含字面的 `#`，则在 Go Proxy 执行前收到 `404` 响应。仍支持百分号编码的 `%23`。
- 查询字符串大于 64 KiB 或参数数目超过 4,096 的请求，在 Go Proxy 执行前会收到 `414 URI Too Long` 响应。空参数也计入此限制。
- 仅支持一个 Proxy 文件。Go Proxy 和 JavaScript Proxy 无法组合使用。
- Go Proxy 支持 gzip、采用 zlib 封装的 deflate 以及 Brotli 响应压缩。
- Go Proxy 需要 Turbopack，并以编译后的 Go 可执行文件运行。
- 自行托管使用 `next build` 和 `next start`，或 [`output: 'standalone'`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/) 配合 `node .next/standalone/server.js`。不支持 `output: 'export'`。平台部署需要一个支持 Go 中间件的适配器。
