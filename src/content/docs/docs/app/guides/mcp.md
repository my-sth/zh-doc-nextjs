---
title: "Next.js MCP Server"
slug: "docs/app/guides/mcp"
original: "https://nextjs.org/docs/app/guides/mcp"
sourceHash: "a14fe0468f3ce7f35fbd0ba4e7c995bf202ae9ee416ac8131b768b2a6b24111e"
---

[Model Context Protocol（MCP，模型上下文协议）](https://modelcontextprotocol.io)是一项开放标准，使 AI Agent 和编码助手能够通过统一的接口与你的应用交互。

Next.js 16 及更高版本的开发服务器在 `/_next/mcp` 提供一个 MCP 端点。它让编码 Agent 可以从正在运行的应用的角度查看错误、路由、日志以及编译问题。要将 Agent 客户端连接到该端点，请安装 [`next-devtools-mcp`](https://www.npmjs.com/package/next-devtools-mcp) 包。

[`next-dev-loop`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-dev-loop) 等技能会直接调用 `/_next/mcp`，因此不需要这套配置也能工作。

## 开始使用 {#getting-started}

通过 [`add-mcp`](https://www.npmjs.com/package/add-mcp)，为计算机上的编码 Agent 安装 `next-devtools-mcp`：

```bash filename="Terminal"
npx add-mcp next-devtools-mcp@latest
```

或者将其添加到项目根目录下的 `.mcp.json` 文件中：

```json filename=".mcp.json"
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

当你启动开发服务器时，`next-devtools-mcp` 会发现正在运行的 Next.js 实例并与其建立连接。关于各个客户端的具体配置，请参阅 [next-devtools-mcp 仓库](https://github.com/vercel/next-devtools-mcp)。

## 功能 {#capabilities}

`next-devtools-mcp` 将 Agent 客户端连接到 Next.js 开发服务器，为 Agent 提供以下工具：

- **`nextjs_index`**：发现正在运行的 Next.js 开发服务器，列出每个服务器暴露的运行时工具。
- **`nextjs_call`**：在发现的开发服务器上调用运行时工具。
- **`nextjs_docs`**：告知 Agent 安装的 Next.js 在 `node_modules/next/dist/docs/` 中随包附带的、与版本匹配的文档位置。
- **`browser_eval`**：告知 Agent 使用 [`agent-browser`](https://github.com/vercel-labs/agent-browser) CLI，以便在真实浏览器中验证页面。

`nextjs_docs` 和 `browser_eval` 自身并不执行这些工作。它们会告知 Agent 文档位于何处或如何运行 CLI，然后由 Agent 直接使用它们。

### 运行时工具 {#runtime-tools}

Agent 可以通过 `nextjs_call` 使用 Next.js 开发服务器在 `/_next/mcp` 暴露的工具：

- **`get_errors`**：获取当前的错误状态，包括 `next.config` 校验等 Next.js 全局错误、浏览器运行时错误以及包含源映射堆栈追踪的构建错误。
- **`get_logs`**：获取开发日志文件的路径，该文件包含浏览器控制台日志和服务端输出。
- **`get_page_metadata`**：获取当前页面渲染所涉及内容的运行时元数据。需要在浏览器中打开页面。
- **`get_project_metadata`**：获取项目路径和开发服务器 URL。
- **`get_routes`**：扫描文件系统，获取将作为入口点的所有路由。返回的路由按路由器类型（`appRouter`、`pagesRouter`）分组。动态路由段表现为 `[param]` 或 `[...slug]` 模式。
- **`get_server_action_by_id`**：按 ID 查询 Server Action，找到其源文件和导出名称。
- **`get_compilation_issues`**：为所有路由构建模块图，并返回编译问题，如解析错误、模块缺失和转换错误。不需要浏览器会话。仅适用于 Turbopack。
- **`compile_route`**：编译特定路由，而无须向其发起 HTTP 请求。接受 `routeSpecifier`（例如 `get_routes` 返回的 `/blog/[slug]`）或 `path`（例如 `/blog/hello-world`，将解析到对应路由）。返回该路由的所有编译问题。仅适用于 Turbopack。
- **`get_request_insights`**：获取本地 Span 记录器捕获的近期 App Router 请求时间线、服务端 fetch 以及缓存行为。需要启用 `experimental.requestInsights`。

借助编译工具，Agent 在编辑过程中就可以通过正在运行的开发服务器检查代码能否编译，而无须运行 `next build`。

## 开发工作流程 {#development-workflow}

1. 启动 Next.js 开发服务器：

```bash package="pnpm"
pnpm dev
```

```bash package="npm"
npm run dev
```

```bash package="yarn"
yarn dev
```

```bash package="bun"
bun dev
```

2. 编码 Agent 通过 `next-devtools-mcp` 连接到正在运行的 Next.js 实例。

3. 在浏览器中打开正在开发的页面。`get_errors` 和 `get_page_metadata` 等工具会从活动的浏览器会话中读取信息。

4. 如下方示例所示，向 Agent 询问有关正在运行的应用的问题。

## 示例 {#examples}

### 错误检测与诊断 {#error-detection-and-diagnosis}

向 Agent 询问正在运行的应用中的错误：

```prompt
What errors are currently in my application?
```

Agent 将会：

- 使用 `nextjs_index` 发现正在运行的开发服务器。
- 通过 `nextjs_call` 调用 `get_errors`，获取当前错误。
- 分析错误并提出修复建议。

:::details[Agent 的回答（点击展开）]

```txt
> fix errors on the page

⏺ I'll check which errors the running app reports before changing anything.

⏺ next-devtools - nextjs_index (MCP)
⏺ next-devtools - nextjs_call (MCP)(port: 3000, toolName: "get_errors")
  ⎿ # Found errors in 1 browser session(s)

    ## Session: /about

    **1 error(s) found**

    ### Runtime Errors

    #### Error 1 (Type: recoverable)

    **Error**: Hydration failed because the server rendered text didn't match the client.

⏺ The /about page renders "server" on the server and "client" in the browser,
  which causes a hydration mismatch. I'll fix the component and check again.
```

:::

### 概念与最佳实践 {#concepts-and-best-practices}

提出关于概念的问题：

```prompt
When should I use 'use client' in the App Router?
```

Agent 会读取项目随包附带的、与版本匹配的 Next.js 文档，并结合代码库中的示例给出回答。

## 工作原理 {#how-it-works}

Next.js 16 及更高版本的开发服务器在 `/_next/mcp` 运行一个内置 MCP 端点。`next-devtools-mcp` 包会发现这些端点并与其通信，从而能够：

- 连接多个运行于不同端口的 Next.js 实例。
- 将工具调用转发至正确的 Next.js 开发服务器。
- 向 Agent 提供适用于每个实例的同一套工具。

通过 `next-devtools-mcp` 连接的 Agent 可以在不同 Next.js 项目和版本中使用同一套配置。

该端点默认启用。若要禁用它，请在 `next.config` 中将 `experimental.mcpServer` 设置为 `false`。

## 故障排查 {#troubleshooting}

### MCP Server 无法连接 {#mcp-server-not-connecting}

- 使用 Next.js 16 或更高版本。
- 确认 Agent 客户端已配置 `next-devtools-mcp`，例如在 `.mcp.json` 中。
- 检查 `next.config` 中的 `experimental.mcpServer` 未设置为 `false`。
- 通过 `npm run dev` 启动开发服务器；如果它已经在运行，请重新启动。
- 检查编码 Agent 是否已加载 MCP Server 配置。

## 相关文档

- [AI 编码 Agent](/zh-doc-nextjs/docs/app/guides/ai-agents/)
