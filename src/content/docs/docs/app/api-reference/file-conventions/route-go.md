---
title: "route.go"
slug: "docs/app/api-reference/file-conventions/route-go"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-go"
sourceHash: "cbf7f3947bd36b34b805e2bb512fde6f4ae52d7edcd7bd600b23d05cb37b1609"
---

`route.go` 是 App Router 中用于定义 Go 路由处理器（API 端点）的文件约定，它使用 Go 的 `net/http` 请求与响应 API。

```go filename="app/api/hello/route.go" highlight={10}
package route

import (
  "encoding/json"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("Content-Type", "application/json")
  json.NewEncoder(w).Encode(map[string]string{"message": "Hello from Go!"})
}
```

:::info[须知]
- Go 路由处理器需要启用 `experimental.goRoutes`，并使用 Turbopack。不支持 Webpack。
- Go 路由处理器始终动态执行。JavaScript 路由段配置、ISR 和 `generateStaticParams` 不适用。
- Go 处理器以编译后的可执行程序运行。JavaScript 与 TypeScript 处理器、React 渲染以及 Pages Router 页面仍使用 Node.js。
:::

## 设置 {#setup}

在 Next.js 配置中启用该实验性功能：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: { goRoutes: true },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  experimental: { goRoutes: true },
}
```

将 Go 1.24 或更高版本安装到 `PATH` 中，或将 `TURBOPACK_GO` 设置为其可执行文件路径。`next dev` 和 `next build` 需要 Go。`next start` 运行编译后的可执行程序，无须 Go 编译器。不包含 Go 处理器的应用不需要 Go。

要导入 `nextjs.org/go/proxy` 等 SDK 包，项目需要包含一个 Go 模块。必要时使用 `go mod init example.com/app` 创建模块，并在 `go.mod` 中指定 `go 1.21` 或更高版本。`next dev` 和 `next build` 会添加 `nextjs.org/go` 依赖要求，并添加一个指向已安装 `next` 包中 SDK 的本地替换配置。请提交更新后的 `go.mod`。

当已安装 SDK 的位置发生变化时（包括 pnpm 升级后），这两个命令都会刷新替换配置并记录所有更改。这可能会在 CI 构建期间更新已提交的 `go.mod`。

## 参考 {#reference}

### HTTP 方法 {#http-methods}

在 `route.go` 中定义名为 `GET`、`POST`、`PUT`、`PATCH`、`DELETE`、`HEAD` 或 `OPTIONS` 的顶层函数。每个函数处理对应的 HTTP 方法，并遵循与 [`route.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#http-methods) 相同的方法约定。

每个函数都必须依次接收 `http.ResponseWriter` 和 `*http.Request`，且没有返回值。Go 编译器会在编译路由时验证这些签名。

| 方法 | 行为 |
| --- | --- |
| 有匹配函数的方法 | 调用该函数。 |
| 未定义 `HEAD` 函数的 `HEAD` 请求 | 如果定义了 `GET`，就调用它，此时 `r.Method == "HEAD"`。HTTP 服务器不会发送响应体的字节。否则返回 `405`。 |
| 未定义 `OPTIONS` 函数的 `OPTIONS` 请求 | 返回 `204`，并带有按字母顺序列出受支持方法的 `Allow` 标头，其中包括 `OPTIONS`，如果定义了 `GET` 也包括自动回退的 `HEAD`。 |
| 没有匹配函数的其他方法 | 返回 `405`。 |

例如，定义了 `GET` 和 `POST` 的路由会自动响应 `OPTIONS`，并返回 `Allow: GET, HEAD, OPTIONS, POST`。定义 `HEAD` 或 `OPTIONS` 即可覆盖其自动实现。

### 参数 {#parameters}

#### `w http.ResponseWriter` {#w-httpresponsewriter}

使用 `w` 通过 Go 的 `net/http` API 写入响应：

- `w.Header()` 设置响应标头，包括 `Content-Type` 和 `Set-Cookie`。
- `w.WriteHeader(status)` 设置 HTTP 状态码。如果没有显式设置状态码，第一次写入响应体时会发送 `200`。
- `w.Write(body)` 写入响应体字节。

请在调用 `WriteHeader` 或写入响应体前设置标头。使用 `http.Flusher` 进行[流式传输](#streaming)。

#### `r *http.Request` {#r-httprequest}

使用 `r` 读取传入的请求：

| API | 行为 |
| --- | --- |
| `r.Method` | 读取 HTTP 方法。 |
| `r.PathValue("id")` | 读取解码后的动态参数。Catch-all 路由段的值使用 `/` 拼接。 |
| `r.URL.Query()` | 读取查询参数，包括重复的值。 |
| `r.Header`、`r.Cookie()` | 读取经过 Next.js Proxy 处理后的传入标头和 Cookie。 |
| `r.Body` | 读取流式请求体。 |
| `r.Context().Done()` | 在客户端断开连接时监听取消信号。 |

在开发环境和自托管部署中，Next.js 会在路由匹配、重写以及 [`proxy.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 处理完成后选择处理器。处理器接收最终目标 URL，包括其查询参数以及任何 `basePath`。例如，将 `/alias?sort=asc` 重写到 `/users/123` 后，Go 接收到的是 `/users/123?sort=asc`。`r.URL`、`r.RequestURI` 和动态参数反映的都是这一目标地址。

### `ParamValues` {#paramvalues}

Next.js 会在路由包中生成一个辅助函数，以读取逐个解码后的参数值：

```go filename="app/blog/[...slug]/route.go" highlight={10}
package route

import (
  "encoding/json"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("Content-Type", "application/json")
  json.NewEncoder(w).Encode(ParamValues(r, "slug"))
}
```

`ParamValues(r, name)` 返回 `[]string`。对于单一动态路由段返回一个值，对于 Catch-all 路由段返回各个独立的值，缺失参数返回 `nil`。

| 路由 | URL | `r.PathValue("slug")` | `ParamValues(r, "slug")` |
| --- | --- | --- | --- |
| `app/items/[slug]/route.go` | `/items/a` | `"a"` | `[]string{"a"}` |
| `app/blog/[...slug]/route.go` | `/blog/a/b` | `"a/b"` | `[]string{"a", "b"}` |
| `app/blog/[...slug]/route.go` | `/blog/a%2Fb/c` | `"a/b/c"` | `[]string{"a/b", "c"}` |
| `app/blog/[[...slug]]/route.go` | `/blog` | `""` | `nil` |

如果需要区分路由段内部经过编码的斜杠与 Catch-all 路由段之间的分隔符，请使用 `ParamValues`。

### 处理器约定 {#handler-convention}

每个路由目录都是一个普通的 Go 包，例如 `package route`。不能使用 `package main`：Next.js 会生成程序入口点，并将路由目录作为包导入。HTTP 方法函数必须在 `route.go` 中声明；仅在同级 `.go` 文件中声明的函数不会被注册为处理器。Next.js 会在路由包中生成方法分派逻辑。请勿创建 `zz_next_route_*.go` 文件，它们是为生成的代码保留的。

同级 `.go` 文件会与 `route.go` 一起编译，必须使用相同的包名。`route.go` 中的处理器可以调用这些文件中声明的辅助函数。Go 会对路由包应用常规的文件选择规则，包括构建约束、平台文件名后缀以及排除 `_test.go` 文件。被 Go 排除的文件（例如带有 `//go:build ignore` 的生成器）可以使用任意包名，包括 `main`。共享包可以使用普通模块导入，包括从路由目录可见的 `internal` 包，例如 `<module>/internal/...`，或对于 `app` 下的路由使用 `<module>/app/internal/...`。

直接运行 `go run` 和 `go test` 不会注入生成的包装代码或 `ParamValues` 辅助函数。请通过 Next.js 运行路由以测试其集成。路由目录名称中的方括号、圆括号及其他字符不必构成有效的 Go 导入路径：Next.js 从虚拟目录编译路由包，并针对原始文件报告错误与堆栈跟踪信息。基于相同原因，使用 `go:embed` 嵌入路由目录自身的 `.go` 文件时，得到的源码前会带有一个 `//line` 指令。如果路由目录及其位于项目内的父目录均不含 `go.mod`，则使用已安装 Go 工具链的语言版本。

`next build` 会将所有路由目录编译为一个可执行文件，无论是否使用适配器；`next start` 会将它作为一个进程运行，为所有 Go 路由处理器提供服务。这个可执行文件是使用一个主模块的 Go 程序，因此所有路由目录必须属于同一个 Go 模块，或者全部不包含 `go.mod`。任何一个 Go 路由的编译错误都会导致所有路由的构建失败。每个路由目录仍是一个独立的包，因此不同路由的包级名称不会冲突，而且每个路由都能导入与开发时相同的 `internal` 包，包括位于 `internal` 目录内的路由。`next dev` 独立编译每个路由，因此修改时只会重新编译该路由。

由于生产环境中的所有路由共享同一个进程，进程级状态也是共享的。每个路由的包初始化（`init` 函数和包级变量）在 Go 服务进程启动时执行，使用其运行时环境。共享包每个进程只初始化一次。必须在进程中唯一的注册项，例如 `http.DefaultServeMux` 上的模式、`flag` 定义，或全局注册表中的指标，如果两个路由注册了相同的项，就会发生冲突。请把这些状态保留在各路由的处理器内部，或者在共享包中只注册一次。初始化失败会在服务启动时显现，并影响所有 Go 路由。`next build` 编译可执行文件时不执行包初始化，因此仅在初始化期间使用的配置可以在运行时提供。

Go 路由支持 `app`、`src/app`、[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/) 和[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。Go 处理器不能与其他路由处理器或页面共享 URL。

### 开发与错误 {#development-and-errors}

Turbopack 会跟踪路由源码、同级文件、导入的本地包、模块元数据以及嵌入的资源。修改会触发重新编译。编译失败时会产生错误，而不是继续使用上一次成功编译的可执行文件。修复源码后，后续请求即可恢复。

未发生修改时，请求复用已编译的进程。重新构建后，新请求使用替换后的进程，而正在处理的请求可以在有限时间内继续使用之前的进程并完成。如果进程意外退出，正在处理的请求会失败，后续请求则会重启进程。在生产环境中，一个进程服务所有 Go 路由，所以进程退出会影响所有路由。开发环境中的启动失败会被缓存，直至源码发生变化或服务器重启。生产环境中，后续请求会重试失败的启动过程。

处理器发生 panic 时会中止其 HTTP 连接。只有在尚未发送响应标头时，才能发送错误响应。

## 示例 {#examples}

### Cookie {#cookies}

使用 `r.Cookie` 读取 Cookie，在写入响应前使用 `http.SetCookie` 设置 Cookie：

```go filename="app/api/cookies/route.go" highlight={10,17}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  theme := "light"
  if cookie, err := r.Cookie("theme"); err == nil {
    theme = cookie.Value
  }
  fmt.Fprint(w, theme)
}

func POST(w http.ResponseWriter, r *http.Request) {
  http.SetCookie(w, &http.Cookie{
    Name: "theme",
    Value: "dark",
    Path: "/",
    HttpOnly: true,
    SameSite: http.SameSiteLaxMode,
  })
  w.WriteHeader(http.StatusNoContent)
}
```

要删除 Cookie，请设置一个名称和路径均相同、`MaxAge` 为负数的 Cookie。

### 标头 {#headers}

使用 `r.Header.Get` 读取请求标头，并用 `w.Header().Set` 设置响应标头：

```go filename="app/api/headers/route.go" highlight={10,11}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("Content-Type", "text/plain; charset=utf-8")
  w.Header().Set("Vary", "Accept-Language")
  fmt.Fprint(w, r.Header.Get("Accept-Language"))
}
```

使用 `w.Header().Add` 追加多个值，包括多个 `Set-Cookie` 标头。

### 重定向 {#redirects}

使用 `http.Redirect` 并传入目标地址与状态码：

```go filename="app/api/redirect/route.go" highlight={6}
package route

import "net/http"

func GET(w http.ResponseWriter, r *http.Request) {
  http.Redirect(w, r, "/login", http.StatusTemporaryRedirect)
}
```

### 动态路由段 {#dynamic-route-segments}

使用 `r.PathValue` 读取[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)：

```go filename="app/items/[slug]/route.go" highlight={9}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  fmt.Fprintf(w, "Item %s", r.PathValue("slug"))
}
```

对于 `/items/a`，`r.PathValue("slug")` 返回 `"a"`。对于 Catch-all 路由和可选 Catch-all 路由，请参阅 [`ParamValues`](#paramvalues)。

### URL 查询参数 {#url-query-parameters}

使用 `r.URL.Query()` 读取查询参数。`Get` 返回第一个值；通过键索引该 map 可以返回该键的所有值。

```go filename="app/api/search/route.go" highlight={9,12,13}
package route

import (
  "encoding/json"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  query := r.URL.Query()
  w.Header().Set("Content-Type", "application/json")
  json.NewEncoder(w).Encode(map[string]any{
    "query": query.Get("query"),
    "tags": query["tag"],
  })
}
```

对于 `/api/search?query=hello&tag=go&tag=next`，响应包含 `"query": "hello"` 和 `"tags": ["go", "next"]`。

### 流式传输 {#streaming}

使用 `http.Flusher` 写入并刷新每个响应数据块。监听请求上下文，在客户端断开连接时停止工作：

```go filename="app/api/stream/route.go" highlight={10,22,28}
package route

import (
  "fmt"
  "net/http"
  "time"
)

func GET(w http.ResponseWriter, r *http.Request) {
  flusher, ok := w.(http.Flusher)
  if !ok {
    http.Error(w, "Streaming unavailable", http.StatusInternalServerError)
    return
  }

  w.Header().Set("Content-Type", "text/plain; charset=utf-8")
  ticker := time.NewTicker(200 * time.Millisecond)
  defer ticker.Stop()

  for i := 0; i < 3; i++ {
    select {
    case <-r.Context().Done():
      return
    case <-ticker.C:
      if _, err := fmt.Fprintf(w, "Chunk %d\n", i+1); err != nil {
        return
      }
      flusher.Flush()
    }
  }
}
```

部署平台可能施加自己的缓冲和超时限制。

### 请求体 {#request-body}

使用 `json.NewDecoder` 解码 JSON 请求体：

```go filename="app/items/route.go" highlight={13}
package route

import (
  "encoding/json"
  "net/http"
)

func POST(w http.ResponseWriter, r *http.Request) {
  var item struct {
    Name string `json:"name"`
  }
  r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
  if err := json.NewDecoder(r.Body).Decode(&item); err != nil {
    http.Error(w, "Invalid request body", http.StatusBadRequest)
    return
  }
  w.Header().Set("Content-Type", "application/json")
  json.NewEncoder(w).Encode(item)
}
```

`http.MaxBytesReader` 限制处理器可读取的请求体字节数。

### 请求体 FormData {#request-body-formdata}

使用 `r.ParseMultipartForm` 读取 multipart 表单数据。该方法的参数限制保留在内存中的文件数据量；使用 `http.MaxBytesReader` 限制请求体的总大小。

```go filename="app/api/form/route.go" highlight={7,12}
package route

import "net/http"

func POST(w http.ResponseWriter, r *http.Request) {
  r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
  if err := r.ParseMultipartForm(1 << 20); err != nil {
    http.Error(w, "Invalid form data", http.StatusBadRequest)
    return
  }
  defer r.MultipartForm.RemoveAll()
  name := r.FormValue("name")
  w.Header().Set("Content-Type", "text/plain; charset=utf-8")
  w.Write([]byte(name))
}
```

如果是 URL 编码的表单，请改用 `r.ParseForm`。

### CORS {#cors}

在响应上设置 CORS 标头。如果预检响应需要这些标头，请显式定义 `OPTIONS`；自动生成的 `OPTIONS` 响应只提供 `Allow`。

```go filename="app/api/cors/route.go" highlight={9,14}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  setCORSHeaders(w)
  fmt.Fprint(w, "Hello from Go!")
}

func OPTIONS(w http.ResponseWriter, r *http.Request) {
  setCORSHeaders(w)
  w.WriteHeader(http.StatusNoContent)
}

func setCORSHeaders(w http.ResponseWriter) {
  w.Header().Set("Access-Control-Allow-Origin", "*")
  w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
  w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
}
```

要为多个路由设置 CORS 标头，请使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#cors) 或 [`next.config` 中的 headers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/#cors)。

### Webhook {#webhooks}

验证 Webhook 签名前，请读取原始请求体。JSON 解码可能改变提供方签名时使用的数据表示形式。

```go filename="app/api/webhook/route.go" highlight={10}
package route

import (
  "io"
  "net/http"
)

func POST(w http.ResponseWriter, r *http.Request) {
  r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
  body, err := io.ReadAll(r.Body)
  if err != nil {
    http.Error(w, "Invalid webhook body", http.StatusBadRequest)
    return
  }
  // Verify the provider's signature against body before processing the event.
  _ = body
  w.WriteHeader(http.StatusNoContent)
}
```

Go 处理器直接读取 `r.Body`，而不使用 Pages Router 的 `bodyParser` 配置。

### 非 UI 响应 {#non-ui-responses}

设置内容类型并写入响应体，以返回 XML 或其他非 UI 内容：

```go filename="app/rss.xml/route.go" highlight={9}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("Content-Type", "application/rss+xml; charset=utf-8")
  fmt.Fprint(w, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>My Blog</title>
  <link>https://example.com</link>
  <description>Latest posts</description>
</channel></rss>`)
}
```

### 共享响应逻辑 {#sharing-response-logic}

方法函数可以调用未导出的辅助函数，同时设置不同的响应状态码：

```go filename="app/users/[id]/route.go" highlight={9,13}
package route

import (
  "fmt"
  "net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
  writeUser(w, r, http.StatusOK)
}

func POST(w http.ResponseWriter, r *http.Request) {
  writeUser(w, r, http.StatusCreated)
}

func writeUser(w http.ResponseWriter, r *http.Request, status int) {
  w.WriteHeader(status)
  fmt.Fprintf(w, "User %s", r.PathValue("id"))
}
```

### 路由段配置选项 {#segment-config-options}

类似于 `route.ts` 中的 [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/) 导出，`route.go` 可以声明包级 `MaxDuration`：

```go filename="app/api/route.go"
const MaxDuration = 30
```

`MaxDuration` 是以秒为单位的正整数字面量，声明为 `const` 或 `var`，可以无显式类型，也可以使用 `int` 等整数类型。使用 `time.Duration` 类型会造成构建错误，因为 Go 在此会将 `30` 视为 30 纳秒。只静态读取 `route.go` 自身：函数调用、对其他值的引用、算术运算以及读取环境变量都会造成构建错误。不支持已弃用的 `preferredRegion` 选项。

Go 路由处理器始终动态执行。JavaScript 的 `dynamic`、`revalidate`、`fetchCache` 和 `runtime` 等导出项不会配置 Go 处理器。Go 路由不支持 ISR、`generateStaticParams`、Server Actions 和 React 执行。

## 部署 {#deployment}

自托管时，使用 Turbopack 的 `next build` 和 `next start`。若要在相同操作系统和架构下迁移构建结果，请复制完整的 `.next` 输出，并保留 `.next/server` 下的可执行权限。每个原生描述文件都有一个 `.native.json.nft.json` 跟踪文件，其中列出了共享可执行文件。

[`output: 'standalone'`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/) 会将共享的 Go 可执行文件及其权限复制到 `.next/standalone`，因此 `node .next/standalone/server.js` 无须 Go 工具链即可服务 Go 路由。standalone 输出针对构建机器的操作系统与架构。

Go 路由处理器没有构建时预渲染模式，因此无法为 [`output: 'export'`](/zh-doc-nextjs/docs/app/guides/static-exports/#route-handlers) 生成静态响应文件。

适配器部署需要支持 `runtime: 'go'` 的适配器。适配器构建会将所有 Go 路由处理器编译为一个可执行文件，所有 Go 路由输出共享其 `filePath`。平台通过 `x-matched-path` 标头选择每个请求的输出，即使每个输出都有独立的进程也是如此。请求不能通过路径名选择另一个已编译的处理器。平台必须设置 `x-matched-path` 并移除客户端发送的任何原有值，否则客户端就可以选择任意 Go 输出。使用 `next start` 时，Next.js 会为每个请求进行路由匹配，用所选路由的精确路径替换客户端发送的任何 `x-matched-path`，并对发往 Go 进程的请求进行身份验证。请参阅 [Go 适配器输出](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/#app-routes-outputsapproutes) 与[调用 Go 入口点](/zh-doc-nextjs/docs/app/api-reference/adapters/invoking-entrypoints/#go-runtime-runtime-go)，了解打包方式和 HTTP 服务器契约。部署平台负责路由、重写以及 Proxy 执行。响应完成后的工作不保证能够完成。

## 构建和运行时限制 {#build-and-runtime-limitations}

- 不支持 WebSocket 升级和 HTTP trailer。
- 适配器构建会拒绝无法通过 `x-matched-path` 标头选中自身的 Go 路由，例如被读取为 `/docs` 的 `app/index/docs/route.go`、包含 `?` 或 `#` 的路径，以及与表示相同路径的 `[id]` 路由并列的 `%5Bid%5D` 等字面文件夹。所有生产构建都会拒绝以空格结尾或包含控制字符的文件夹名称。`next dev` 会对这两类名称发出警告。
- 不会跟踪运行时文件读取。与 Go 处理器一同交付的资源请使用 `go:embed`。
- Go 处理器读取进程环境变量。`next.config` 的环境变量内联不适用。
- Go 构建针对构建宿主机的操作系统与架构，且禁用 CGO。构建环境必须与部署运行时匹配。
- 依赖项必须能够在禁用 CGO 时构建，并且已下载至所选工具链的模块缓存。构建不会下载依赖项，也不会修改 `go.sum`；Next.js 只管理 `go.mod` 中的 Go SDK 条目。
- 不支持 Go 工作区、带版本的模块替换、位于 `turbopack.root` 之外的目录替换、vendoring、源码符号链接和交叉编译。支持其内部的目录替换，如 `nextjs.org/go` 映射。
- 同一实验性功能也会启用 [`proxy.go`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy-go/)。不支持 Go Pages API 路由、`page.go` 和 `layout.go`。

Go 路由支持 Turbopack 文件系统缓存及 Go 构建缓存。未变化的可执行文件可以在不同服务或构建进程中复用。源码文件、依赖项、嵌入资源、生成的包装代码、工具链设置和编译目标都会参与缓存失效判断。
