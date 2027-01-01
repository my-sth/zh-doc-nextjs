---
title: "next CLI"
slug: "docs/pages/api-reference/cli/next"
original: "https://nextjs.org/docs/pages/api-reference/cli/next"
sourceHash: "9be9c9057653d452134b3a5c6b96ee512b485fec63447f02f60cc020b26f61db"
---

Next.js CLI 支持开发、构建、启动应用等操作。

基本用法：

```bash package="pnpm"
pnpm next [command] [options]
```

```bash package="npm"
npx next [command] [options]
```

```bash package="yarn"
yarn next [command] [options]
```

```bash package="bun"
bunx next [command] [options]
```

> **须知**：使用 `npm run` 时，要在 CLI 参数前使用 `--`，以便 npm 将这些参数转发给 `next`。使用 `pnpm`、`yarn` 或 `bun` 时则不需要。

## 参考 {#reference}

可用选项如下：

| 选项 | 说明 |
| --- | --- |
| `-h` 或 `--help` | 显示所有可用选项 |
| `-v` 或 `--version` | 输出 Next.js 版本号 |

### 命令 {#commands}

可用命令如下：

| 命令 | 说明 |
| --- | --- |
| [`dev`](#next-dev-options) | 以开发模式启动 Next.js，支持模块热替换、错误报告等。 |
| [`build`](#next-build-options) | 为应用生成优化后的生产构建产物，并显示各个路由的信息。 |
| [`start`](#next-start-options) | 以生产模式启动 Next.js。应先使用 `next build` 编译应用。 |
| [`info`](#next-info-options) | 打印当前系统的相关详细信息，可用于报告 Next.js 的缺陷。 |
| [`telemetry`](#next-telemetry-options) | 启用或禁用 Next.js 完全匿名的遥测数据收集。 |
| [`typegen`](#next-typegen-options) | 不运行完整构建，为路由、页面、布局和路由处理器生成 TypeScript 类型定义。 |
| [`upgrade`](#next-upgrade-options) | 将 Next.js 应用升级到最新版本。 |
| [`analyze`](#next-analyze-options) | 使用 Turbopack 分析打包输出，不生成构建产物。 |
| [`experimental-request-insights`](#next-experimental-request-insights-options) | 检查正在运行的开发服务器中最近的 App Router 请求时间线。 |

> **须知**：运行不带命令的 `next` 等同于 `next dev`。

### `next dev` 选项 {#next-dev-options}

`next dev` 以开发模式启动应用，支持模块热替换（HMR）、错误报告等。

> **须知**：开发构建的输出目录为 `.next/dev` 而非 `.next`。因此可以同时运行 `next dev` 和 `next build`，而不会发生冲突。

运行 `next dev` 时支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `[directory]` | 构建应用所在的目录。未指定时使用当前目录。 |
| `--turbopack` | 强制启用 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)（默认启用）。也可使用 `--turbo`。 |
| `--webpack` | 开发时使用内置 Webpack 代替默认的 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 打包器。 |
| `--custom-webpack` | 开发时使用[项目中安装的 webpack](/zh-doc-nextjs/docs/app/guides/custom-webpack/)。 |
| `-p` 或 `--port <port>` | 指定应用启动端口。默认：3000，环境变量：PORT |
| `-H` 或 `--hostname <hostname>` | 指定应用启动的主机名，便于网络中的其他设备访问应用。默认：0.0.0.0 |
| `--experimental-https` | 使用 HTTPS 启动服务器，并生成自签名证书。 |
| `--experimental-https-key <path>` | HTTPS 私钥文件路径。 |
| `--experimental-https-cert <path>` | HTTPS 证书文件路径。 |
| `--experimental-https-ca <path>` | HTTPS 证书颁发机构文件路径。 |
| `--experimental-upload-trace <traceUrl>` | 将调试跟踪信息的一个子集报告到远程 HTTP URL。 |
| `--experimental-cpu-prof` | 使用 V8 的 inspector 启用 CPU 性能分析。退出时将分析文件保存至 `.next-profiles/`。 |

### `next build` 选项 {#next-build-options}

`next build` 为应用生成优化后的生产构建产物。输出中会显示各个路由的信息。例如：

```bash filename="Terminal"
Route (app)
┌ ○ /_not-found
└ ƒ /products/[id]

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

参阅[构建指南](/zh-doc-nextjs/docs/app/guides/building/)，了解如何阅读输出、预渲染动态路由以及调试构建错误。

`next build` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `[directory]` | 构建应用所在的目录。未指定时使用当前目录。 |
| `--turbopack` | 强制启用 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)（默认启用）。也可使用 `--turbo`。 |
| `--webpack` | 使用内置 Webpack 进行构建。 |
| `--custom-webpack` | 使用[项目中安装的 webpack](/zh-doc-nextjs/docs/app/guides/custom-webpack/) 进行构建。 |
| `--analyze` | 在 Turbopack 构建期间，为交互式分析器生成打包分析数据。 |
| `-d` 或 `--debug` | 启用更详细的构建输出。启用后将显示重写、重定向、响应头等额外构建信息。 |
| `--profile` | 启用生产环境的 [React 性能分析](https://react.dev/reference/react/Profiler)。 |
| `--no-mangling` | 禁用[名称混淆（mangling）](https://en.wikipedia.org/wiki/Name_mangling)。这可能影响性能，因此仅用于调试。 |
| `--experimental-app-only` | 仅构建 App Router 路由。 |
| `--experimental-build-mode [mode]` | 使用实验性的构建模式。（可选值："compile"、"generate"，默认："default"） |
| `--debug-prerender` | 在开发期间调试预渲染错误。 |
| `--debug-build-paths=<patterns>` | 仅构建指定路由，用于调试。 |
| `--experimental-cpu-prof` | 使用 V8 的 inspector 启用 CPU 性能分析。退出时分析文件保存至 `.next-profiles/`。 |

### `next start` 选项 {#next-start-options}

`next start` 以生产模式启动应用。应先使用 [`next build`](#next-build-options) 编译应用。

`next start` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h` 或 `--help` | 显示所有可用选项。 |
| `[directory]` | 启动应用所在的目录。未指定则使用当前目录。 |
| `-p` 或 `--port <port>` | 指定启动应用的端口。（默认：3000，环境变量：PORT） |
| `-H` 或 `--hostname <hostname>` | 指定启动应用的主机名（默认：0.0.0.0）。 |
| `--keepAliveTimeout <keepAliveTimeout>` | 指定关闭非活跃连接之前最多等待多少毫秒。 |
| `--experimental-cpu-prof` | 使用 V8 的 inspector 启用 CPU 性能分析。退出时分析文件保存至 `.next-profiles/`。 |
| `--experimental-new-server` | 使用实验性 Switchyard 服务器。需要 Switchyard 二进制文件。 |

### `next info` 选项 {#next-info-options}

`next info` 打印当前系统的相关详细信息，可在创建 [GitHub issue](https://github.com/vercel/next.js/issues) 时用于报告 Next.js 缺陷。这些信息包括操作系统平台、架构、版本，二进制程序（Node.js、npm、Yarn、pnpm），包版本（`next`、`react`、`react-dom`）等。

输出应类似如下：

```bash filename="Terminal"
Operating System:
  Platform: darwin
  Arch: arm64
  Version: Darwin Kernel Version 23.6.0
  Available memory (MB): 65536
  Available CPU cores: 10
Binaries:
  Node: 20.12.0
  npm: 10.5.0
  Yarn: 1.22.19
  pnpm: 9.6.0
Relevant Packages:
  next: 15.0.0-canary.115 // Latest available version is detected (15.0.0-canary.115).
  eslint-config-next: 14.2.5
  react: 19.0.0-rc
  react-dom: 19.0.0
  typescript: 5.5.4
Next.js Config:
  output: N/A
```

`next info` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h` 或 `--help` | 显示所有可用选项 |
| `--verbose` | 收集额外的调试信息。 |

### `next telemetry` 选项 {#next-telemetry-options}

Next.js 会收集有关常规使用情况的**完全匿名**遥测数据。参与这个匿名计划是自愿的，如果不希望共享信息，可以选择退出。

`next telemetry` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `--enable` | 启用 Next.js 的遥测数据收集。 |
| `--disable` | 禁用 Next.js 的遥测数据收集。 |

详细了解[遥测](https://nextjs.org/telemetry)。

### `next typegen` 选项 {#next-typegen-options}

`next typegen` 无需进行完整构建即可为应用的路由生成 TypeScript 类型定义。它有助于 IDE 自动补全以及在 CI 中对路由用法进行类型检查。

以前，只有在运行 `next dev` 或 `next build` 时才会生成路由类型，因此直接运行 `tsc --noEmit` 不会验证路由类型。现在可以单独生成类型，并在外部验证这些类型：

```bash filename="Terminal"
# Generate route types first, then validate with TypeScript
next typegen && tsc --noEmit

# Or in CI workflows for type checking without building
next typegen && npm run type-check
```

`next typegen` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `[directory]` | 生成类型所在的目录。未指定时使用当前目录。 |

输出文件写入 `<distDir>/types`（通常是 `.next/types`）。`next dev` 将自己的类型写入 `.next/dev/types`。当没有 `next dev` 服务器运行时，`next typegen` 会移除 `.next/dev/types`，从而避免已移动或删除的路由的类型导致类型检查失败。`next dev` 启动时会重新生成它们。

```bash filename="Terminal"
next typegen
# or for a specific app
next typegen ./apps/web
```

此外，`next typegen` 会生成一个 `next-env.d.ts` 文件。我们建议将 `next-env.d.ts` 添加到 `.gitignore` 中。

`next-env.d.ts` 文件被包含在 `tsconfig.json` 中，以便在项目中使用 Next.js 类型。

要确保类型检查之前存在 `next-env.d.ts`，请运行 `next typegen`。`next dev` 和 `next build` 命令也会生成 `next-env.d.ts` 文件，但通常不希望仅为了类型检查而运行这些命令，例如在 CI/CD 环境中。

> **须知**：`next typegen` 使用生产构建阶段加载 Next.js 配置（`next.config.js`、`next.config.mjs` 或 `next.config.ts`）。请确保所需环境变量和依赖均可用，使配置能够正确加载。

### `next upgrade` 选项 {#next-upgrade-options}

`next upgrade` 将 Next.js 应用升级到最新版本。

`next upgrade` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `[directory]` | 要升级的 Next.js 应用所在的目录。未指定时使用当前目录。 |
| `--revision <revision>` | 指定升级目标的 Next.js 版本或标签（例如 `latest`、`canary`、`15.0.0`）。默认为当前安装的发布渠道。 |
| `--verbose` | 升级过程中显示详细输出。 |
| `--agent [type]` | [使用编码智能体升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)，可选 `security`、`latest` 或 `experimental-future`。默认为 [`experimental.agentUpgrade`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/) 的值，或者 `security`。不能与 `--revision` 同时使用。 |
| `--ci [policy]` | [在 GitHub 上设置定时升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/#run-scheduled-upgrades-on-github)。未指定策略时会提示选择 `security` 或 `latest`，通过编码智能体运行时则使用 `security`。不能与 `--agent` 或 `--revision` 同时使用。 |

### `next analyze` 选项 {#next-analyze-options}

`next analyze` 使用 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 分析应用的打包输出。此命令有助于理解包的大小和组成，包括 JavaScript、CSS 和其他资源。此命令不会生成应用构建产物。

```bash package="pnpm"
pnpm next analyze
```

```bash package="npm"
npx next analyze
```

```bash package="yarn"
yarn next analyze
```

```bash package="bun"
bunx next analyze
```

默认情况下，命令在分析完成后启动本地服务器，你可以在浏览器中探索打包组成。分析器允许你：

- 按路由筛选包，并在客户端和服务端视图之间切换
- 查看完整导入链，了解某个模块为何被包含
- 跨越服务端到客户端组件边界和动态导入追踪导入路径

有关优化策略，参阅[包的打包](/zh-doc-nextjs/docs/app/guides/package-bundling/#optimizing-large-bundles)。

要将分析输出写入磁盘而不启动服务器，请使用 `--output`。快照和交互式 UI 文件将写入 `<distDir>/diagnostics/analyze`（通常是 `.next/diagnostics/analyze`）。

```bash filename="Terminal"
# Build and save a snapshot without starting the UI server
npx next analyze --output --snapshot audit-1

# Stream that saved graph as one JSON object per line, without rebuilding
npx next analyze export --snapshot audit-1 > graph.jsonl
```

`next analyze` 命令支持以下选项：

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |
| `[directory]` | 分析应用所在的目录。未指定时使用当前目录。 |
| `--no-mangling` | 禁用[名称混淆](https://en.wikipedia.org/wiki/Name_mangling)。可能影响性能，仅用于调试。 |
| `--profile` | 启用生产环境的 [React 性能分析](https://react.dev/reference/react/Profiler)。可能影响性能。 |
| `-o, --output` | 将二进制分析数据和 UI 文件构建并保存至 `<distDir>/diagnostics/analyze`，不启动服务器。 |
| `--snapshot <name>` | 保存命名快照，替换先前同名的快照。 |
| `--port <port>` | 指定分析器的服务端口。（默认：4000，环境变量：PORT） |

### `next analyze export` 选项 {#next-analyze-export-options}

`export` 子命令将现有快照以 JSON Lines 序列流式输出。它本身不会运行分析，也不会启动 Web UI。

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用的导出选项。 |
| `[directory]` | 包含已保存分析数据的应用目录。默认为当前目录。 |
| `--snapshot <name>` | 按名称选择已保存的快照。默认选择保留的最新快照。 |
| `--route <route>` | 将导出限制为一个路由（仍包含完整模块图）。 |
| `--dist-dir <directory>` | 明确选择相对或绝对构建目录，不读取 `next.config`。 |

### `next experimental-request-insights` 选项 {#next-experimental-request-insights-options}

`next experimental-request-insights` 检查正在运行的开发服务器中最近的 App Router 请求时间线。需要启用 `experimental.requestInsights`。参阅[诊断慢请求](/zh-doc-nextjs/docs/app/guides/request-insights/)，了解诊断工作流程。

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示所有可用选项。 |

### `next experimental-request-insights list` 选项 {#next-experimental-request-insights-list-options}

`list` 子命令（别名 `ls`）列出最近的请求。

| 选项 | 说明 |
| --- | --- |
| `[directory]` | 包含 Next.js 应用的目录。默认为当前目录。 |
| `--url <url>` | 使用正在运行的开发服务器 URL 覆盖自动发现。 |
| `--json` | 以 JSON 形式输出请求摘要。 |
| `--route <route>` | 匹配路由模板或请求 URL 的路径名。 |
| `--sort <order>` | 按 `newest`（默认）或 `start` 时间排序。两者都保留最近的请求。 |
| `--limit <count>` | 最多返回的请求数量。默认为 10。 |

### `next experimental-request-insights get` 选项 {#next-experimental-request-insights-get-options}

`get` 子命令检查单个请求。

| 选项 | 说明 |
| --- | --- |
| `<request-id>` | 完整请求 ID 或无歧义的前缀。 |
| `[directory]` | 包含 Next.js 应用的目录。默认为当前目录。 |
| `--url <url>` | 使用正在运行的开发服务器 URL 覆盖自动发现。 |
| `--json` | 以 JSON 形式输出完整请求，包括 span 属性。 |
| `--kind <kind>` | 当两者共享 ID 时，选择 `request` 或 `instant-insights`。 |

## 示例 {#examples}

### 调试预渲染错误 {#debugging-prerender-errors}

如果在 `next build` 期间遇到预渲染错误，可以传入 `--debug-prerender` 参数获取更详细的输出：

```bash filename="Terminal"
next build --debug-prerender
```

这会启用若干实验性选项，使调试更轻松：

- 禁用服务端代码压缩：
  - `experimental.serverMinification = false`
  - `experimental.turbopackMinify = false`
- 为服务端包生成 source map：
  - `experimental.serverSourceMaps = true`
- 即使遇到第一个预渲染错误也继续构建，以便一次查看所有问题：
  - `experimental.prerenderEarlyExit = false`

这有助于在构建输出中呈现更易读的堆栈跟踪和代码片段。

> **警告**：`--debug-prerender` 仅用于开发环境中的调试。不要将使用 `--debug-prerender` 生成的产物部署到生产环境，因为这可能影响性能。

### 构建特定路由 {#building-specific-routes}

可以使用 `--debug-build-paths` 选项仅构建 App Router 和 Pages Router 中的特定路由。这在大型应用中进行快速调试时很有用。`--debug-build-paths` 接受以逗号分隔的文件路径，支持 glob 模式，并排除以 `!` 为前缀的任何路径：

```bash filename="Terminal"
# Build a specific route
next build --debug-build-paths="app/page.tsx"

# Build more than one route
next build --debug-build-paths="app/page.tsx,pages/index.tsx"

# Include route group folders in the path
next build --debug-build-paths="app/(marketing)/about/page.tsx"

# Use glob patterns
next build --debug-build-paths="app/**/page.tsx"
next build --debug-build-paths="pages/*.tsx"

# Exclude routes with a ! prefix
next build --debug-build-paths="app/**/page.tsx,!app/admin/**"
```

可以将 `--debug-build-paths` 与 `--debug-prerender` 结合使用，以获得更详细的预渲染诊断信息。

对于将路由放在 `src/` 下的项目，解析路径时无论是否包含 `src/` 前缀均可，因此 `app/page.tsx` 和 `src/app/page.tsx` 匹配同一个路由。

路由表中只会显示匹配的路由。当选择 App Router 路由时，Next.js 还会包含内置的 `/_not-found` 路由。

### 修改默认端口 {#changing-the-default-port}

默认情况下，Next.js 在开发期间和使用 `next start` 时采用 `http://localhost:3000`。可以用 `-p` 选项修改默认端口，如下所示：

```bash filename="Terminal"
next dev -p 4000
```

或者使用 `PORT` 环境变量：

```bash filename="Terminal"
PORT=4000 next dev
```

> **须知**：不能在 `.env` 中设置 `PORT`，因为启动 HTTP 服务器发生在初始化其他任何代码之前。

### 开发期间使用 HTTPS {#using-https-during-development}

对于 webhook 或身份验证等特定用例，可以使用 [HTTPS](https://developer.mozilla.org/en-US/docs/Glossary/HTTPS) 在 `localhost` 上建立安全环境。Next.js 可以通过 `next dev` 的 `--experimental-https` 参数生成自签名证书：

```bash filename="Terminal"
next dev --experimental-https
```

使用生成的证书，Next.js 开发服务器将位于 `https://localhost:3000`。除非使用 `-p`、`--port` 或 `PORT` 指定端口，否则使用默认端口 `3000`。

还可以使用 `--experimental-https-key` 和 `--experimental-https-cert` 提供自定义证书和私钥。也可以选择通过 `--experimental-https-ca` 提供自定义 CA 证书。

```bash filename="Terminal"
next dev --experimental-https --experimental-https-key ./certificates/localhost-key.pem --experimental-https-cert ./certificates/localhost.pem
```

`next dev --experimental-https` 仅用于开发，并使用 [`mkcert`](https://github.com/FiloSottile/mkcert) 创建本地受信任的证书。生产环境应使用由受信任机构正确签发的证书。

### 为下游代理配置超时 {#configuring-a-timeout-for-downstream-proxies}

将 Next.js 部署在下游代理之后（例如 AWS ELB/ALB 等负载均衡器）时，务必将 Next.js 底层 HTTP 服务器的 [keep-alive 超时](https://nodejs.org/api/http.html#http_server_keepalivetimeout) 设置得**大于**下游代理的超时。否则，当某个 TCP 连接达到 keep-alive 超时时间时，Node.js 会立即终止该连接，而不会通知下游代理。这会导致代理在尝试复用 Node.js 已经终止的连接时出错。

要配置生产环境 Next.js 服务器的超时值，请向 `next start` 传递 `--keepAliveTimeout`（单位为毫秒），如下所示：

```bash filename="Terminal"
next start --keepAliveTimeout 70000
```

### 传递 Node.js 参数 {#passing-nodejs-arguments}

可以将任意 [Node.js 参数](https://nodejs.org/api/cli.html#cli_node_options_options) 传给 `next` 命令。例如：

```bash filename="Terminal"
NODE_OPTIONS='--throw-deprecation' next
NODE_OPTIONS='-r esm' next
NODE_OPTIONS='--inspect' next
```

### CPU 性能分析 {#cpu-profiling}

可以采集 CPU 性能分析数据，以分析 Next.js 应用中的性能瓶颈。`--experimental-cpu-prof` 参数启用 V8 内置的 CPU 分析器，并在进程退出时将分析文件保存至 `.next-profiles/`：

```bash filename="Terminal"
# Profile the build process
next build --experimental-cpu-prof

# Profile the dev server (profile saved on Ctrl+C or SIGTERM)
next dev --experimental-cpu-prof

# Profile the production server
next start --experimental-cpu-prof
```

生成的 `.cpuprofile` 文件可在 Chrome DevTools（Performance 面板 → Load profile）或其他 V8 兼容的性能分析工具中打开。

> **须知**：分析文件以描述性前缀、时间戳和进程 ID 命名。生成哪些分析文件取决于所使用的命令：
>
> **`next dev`：**
>
> - `dev-main-*`：父进程（开发服务器的流程协调）
> - `dev-server-*`：子服务器进程（请求处理和渲染），通常这是你需要分析的部分
>
> **`next build`（Turbopack）：**
>
> - `build-main-*`：主构建协调进程，包括 Turbopack 编译
> - `build-static-worker-*`：静态生成 worker，每个 worker 对应一个分析文件
>
> **`next build`（Webpack）：**
>
> - `build-main-*`：主构建协调进程
> - `build-webpack-client-*`：客户端包编译 worker
> - `build-webpack-server-*`：服务端包编译 worker
> - `build-webpack-edge-server-*`：Edge Runtime 编译 worker
> - `build-static-worker-*`：静态生成 worker，每个 worker 对应一个分析文件
>
> **`next start`：**
>
> - `start-main-*`：生产服务器进程

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 新增 `next analyze export` 命令。 |
| `v16.1.0` | 新增 `next upgrade` 命令。 |
| `v16.1.0` | 新增 `next experimental-analyze` 命令。 |
| `v16.0.0` | 从 `next build` 中移除 JS 包大小指标。 |
| `v15.5.0` | 新增 `next typegen` 命令。 |
| `v15.4.0` | 为 `next build` 新增 `--debug-prerender` 选项，帮助调试构建期间的预渲染错误。 |
