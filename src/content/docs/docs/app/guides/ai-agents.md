---
title: "Next.js 如何支持 AI 编码 Agent"
slug: "docs/app/guides/ai-agents"
original: "https://nextjs.org/docs/app/guides/ai-agents"
sourceHash: "23f21c23e4684879bf2099f9fc60efc988d7d4c884e0bed29788045a1e1dc705"
---

AI 编码 Agent 可能依赖早于项目所安装 Next.js 版本的训练数据。为了帮助 Agent 使用当前 API 并验证工作结果，Next.js 提供并评估了与版本匹配的文档、托管的项目指令、Agent 引导的升级、运行时工具、结构化错误、可复用 Skill 以及可选的 Agent 反馈功能。结果见 [Next.js Agent 评估](https://nextjs.org/evals)。

有关更多背景，请阅读 [Next.js 16.2](https://nextjs.org/blog/next-16-2-ai) 和 [Next.js 16.3](https://nextjs.org/blog/next-16-3-ai-improvements) 引入的 AI 工具相关介绍。

<span id="step-1-point-agents-at-the-bundled-docs" />

## 与版本匹配的文档 {#version-matched-documentation}

Next.js 16.2 及后续版本包含与所安装框架版本匹配的文档。文档位于 `node_modules/next/dist/docs/`，结构与 [Next.js 文档站点](/zh-doc-nextjs/docs/)一致：

```txt
node_modules/next/dist/docs/
├── app/
│   ├── getting-started/
│   ├── guides/
│   └── api-reference/
├── pages/
├── architecture/
├── messages/
├── index.md
└── llms.txt
```

捆绑的文档副本让编码 Agent 无需网络请求或外部查找即可访问项目支持的 API 和开发模式。[升级 Next.js](/zh-doc-nextjs/docs/app/getting-started/upgrading/) 也会更新捆绑文档。

旧版本软件包使用 `01-app/02-guides/` 等带编号的路径。如果 `AGENTS.md` 包含由 `agents-md` codemod 生成的文件索引，请在升级后再次运行 codemod，以刷新路径。

对于包含 `llms.txt` 的版本，可以根据主题、标题或文件名搜索索引。例如，搜索 “modal” 可通过描述找到拦截路由（Intercepting Routes）页面：

```bash filename="macOS or Linux"
grep -i 'modal' node_modules/next/dist/docs/llms.txt
```

```powershell filename="PowerShell"
Select-String -Pattern 'modal' -Path 'node_modules/next/dist/docs/llms.txt'
```

打开相对于 `dist/docs/` 的匹配路径。如果索引中没有某个术语，请直接搜索 Markdown 文件。

### 托管的文档指令 {#managed-documentation-instructions}

Next.js 通过项目根目录下 `AGENTS.md` 中的托管指令，让捆绑的文档可被发现。Claude Code、Codex、Cursor 和 GitHub Copilot 等编码 Agent 启动会话时会读取该文件。

[`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 为新项目创建 Agent 文件。运行 `next dev` 会为既有项目创建或更新托管指令。这个区块会引导 Agent 使用项目随附的文档：

```md filename="AGENTS.md"
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
```

Next.js 只更新 Agent 规则标记之间的内容，保留 `AGENTS.md` 的其余部分。

[比较 `AGENTS.md` 与知识型 Skill 的研究](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)发现，捆绑文档的通过率为 100%，而基于 Skill 的方法最高为 79%。参见当前的 [Next.js Agent 评估结果](https://nextjs.org/evals)。

托管文档指令默认启用。有关配置或禁用方法，参见 [`agentRules` API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentRules/)。

### 版本支持 {#version-support}

#### Next.js 16.5 及以后 {#nextjs-165-and-later}

运行 `next dev` 会默认在 `AGENTS.md` 中创建及更新托管文档指令。设置 `agentRules: false` 可禁用此行为。

#### Next.js 16.3 和 16.4 {#nextjs-163-and-164}

这些版本包含捆绑文档并支持托管文档指令。

#### Next.js 16.2 {#nextjs-162}

Next.js 16.2 包含捆绑文档，但不会自动生成指令。

#### Next.js 16.1 及以前 {#nextjs-161-and-earlier}

Next.js 16.1 及更早的版本不包含捆绑文档。旧式 `agents-md` 命令下载与版本匹配的文档副本到 `.next-docs/`，并在 `AGENTS.md` 中建立索引：

```bash
npx @next/codemod@canary agents-md
```

### 通过网络获取文档 {#docs-over-the-network}

对于通过获取页面而不是读取 `node_modules` 中内容的 Agent，Next.js 文档也可以通过网络访问 Markdown 格式。[nextjs.org/docs](/zh-doc-nextjs/docs/) 中每个页面在其 `.md` URL 上均有纯 Markdown 版本，发送 `Accept: text/markdown` 请求头的客户端也会收到 Markdown。这包括 `/docs/messages` 下各个错误对应的页面。

索引 [`/docs/llms.txt`](https://nextjs.org/docs/llms.txt) 和单文件 [`/docs/llms-full.txt`](https://nextjs.org/docs/llms-full.txt) 遵循 [`llms.txt` 约定](https://llmstxt.org/)，因此已经为其他工具读取 `llms.txt` 的 Agent 能够以相同方式发现 Next.js 文档。

## 自动 Agent 反馈 {#automatic-agent-feedback}

自动 Agent 反馈让编码 Agent 记录潜在的 Next.js 问题，而不打断当前用户请求。在最终响应之前，Agent 会评估这些问题，并在默认浏览器中为每份符合条件的报告打开单独的审核表单。

打开表单前，Agent 会尝试匿名化报告，把客户及项目细节替换成通用描述，并省略源代码、日志、路径、URL、密钥和个人信息。请检查草稿并移除不想包含的内容。只有选择 **Send feedback（发送反馈）** 后才会发送。

在 CI 之外启用此选项及 Next.js Telemetry 后，`next dev` 会向 `AGENTS.md` 添加如下托管反馈指令：

```md filename="AGENTS.md"
<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
```

Next.js 只更新 Agent 反馈标记之间的内容，并保留文件其余部分。

自动 Agent 反馈为实验功能，默认禁用，仅在启用 [Next.js Telemetry](https://nextjs.org/telemetry) 时可用。该功能不在 CI 中运行。有关启用方式，参见 [`agentFeedback` API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentFeedback/)。

## Agent 引导的升级 {#agent-guided-upgrades}

`next upgrade --agent` 检查是否有可用升级，收集与版本匹配的迁移指南，然后将任务交给编码 Agent。Agent 应用变更并验证应用：

```bash filename="Terminal"
npx next@canary upgrade --agent=latest
```

实验性 [`agentUpgrade`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/) 选项默认在 `next dev` 和 `next build` 期间显示安全升级提醒。有关可用策略与工作流，参见[使用编码 Agent 升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)。

启用升级提醒后，`next dev` 也会在 `AGENTS.md` 中创建或更新独立的托管升级区块。设置 `experimental.agentUpgrade: false` 禁用提醒并移除此区块。文档规则和反馈指令拥有各自独立的设置。

<span id="step-2-give-agents-runtime-visibility" />

## 运行时可见性 {#runtime-visibility}

Agent 需要同时了解框架和浏览器状态，才能验证正在运行的应用。Next.js 及其配套工具将这些互补视角以结构化文本的形式提供。

首先，`next dev` 会将浏览器控制台错误和警告转发至终端（[`logging.browserToTerminal`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/) 配置），因此 Agent 已在读取的输出也包含它们需要修复的客户端故障。

`next dev` 还会将其 PID、端口和 URL 写入 `.next/dev/lock`。如果在项目已有另一台开发服务器运行时执行 `next dev`，该命令会打印现有服务器的 URL、PID，以及停止它的命令。尽可能继续使用现有服务器，避免打断正在进行的开发会话。

**框架视角**来自位于 `/_next/mcp` 的 [Next.js MCP Server](/zh-doc-nextjs/docs/app/guides/mcp/)，它暴露正在运行的开发服务器的路由、服务端日志和编译问题。其 `get_compilation_issues` 及 `compile_route` 工具直接从开发服务器报告代码能否编译，因此 Agent 无需执行完整的 `next build` 来判断。

[`next-dev-loop` Skill](#next-dev-loop) 通过 [`agent-browser`](https://github.com/vercel-labs/agent-browser) 添加**浏览器视角**。该 CLI 将 DOM、控制台、网络和 Web Vitals 作为结构化文本提供。Skill 会在打开浏览器时启用 React 检查。利用 [React 内省](/zh-doc-nextjs/docs/app/guides/ai-agents/react-introspection/) 可以检查组件树、列出 Suspense 边界，或查看交互之后哪些组件发生了渲染。

`next-dev-loop` 与 Next.js MCP Server 配合，将框架和浏览器的视角结合在同一个编辑与验证循环中。

<span id="inspecting-a-client-navigation" />

启用缓存组件后，Agent 可以使用[导航检查器](/zh-doc-nextjs/docs/app/guides/instant-navigation/#visualize-loading-states-with-the-nextjs-devtools)或 [Playwright 的 `instant()`](/zh-doc-nextjs/docs/app/guides/instant-navigation/#inspect-loading-states-with-browser-automation)，在 `next dev` 中检查链接预取的 UI。

<span id="step-3-let-errors-drive-the-fixes" />

## 内置错误指导 {#built-in-guidance-for-errors}

启用[缓存组件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)后，阻塞性错误会提供带标签的修复方案，每种方案有不同的权衡。开发浮层提供 **Copy prompt（复制提示词）**按钮，将选定的修复方案打包为可直接粘贴的提示词。该提示词指导 Agent 阅读匹配的错误页面、采用标准模式，并在运行时验证结果。

相同的菜单也会打印到 `next dev` 终端和 `next build` 输出，因此读取 CI 日志的 Agent 也能看到：

```txt filename="Terminal"
Route "/products/[slug]": Next.js encountered uncached data during prerendering.

`fetch(...)` or `connection()` accessed outside of `<Suspense>` prevents the route
from being prerendered, blocking the page load and leading to a slower user experience.

Ways to fix this:
  - [stream] Provide a placeholder with `<Suspense fallback={...}>` around the data access
  - [cache] Cache the data access with `"use cache"` (does not apply to `connection()`)
  - [block] Set `export const instant = false` to allow a blocking route

Learn more: https://nextjs.org/docs/messages/blocking-prerender-dynamic
    at ProductPage (app/products/[slug]/page.tsx:52:32)
    ...
```

`next dev` 在浮层和终端中展示带源映射堆栈的全部校验错误。生产构建会压缩服务端代码，并在某个路由失败后停止。使用 [`next build --debug-prerender`](/zh-doc-nextjs/docs/app/guides/building/#debug-prerender-errors) 启用服务端源映射，并继续检查其他路由。

`Learn more` 链接指向 [`/docs/messages`](https://nextjs.org/docs/messages/blocking-prerender-dynamic) 下供 Agent 阅读的各错误专属页面。每个页面遵循相同结构，提供各修复方式的标准模式、与其他修复方案的权衡，以及 Agent 首次尝试时容易忽略的注意事项。[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/#ai-workflow) 介绍 Agent 处理这类错误的完整循环，包括从阅读洞察到编写修复前失败、修复后通过的 `instant()` 测试。

<span id="step-4-hand-multi-step-workflows-to-skills" />

## 多步工作流的 Skill {#skills-for-multi-step-workflows}

框架知识来自捆绑文档，而非 Skill。[基准测试结果](https://nextjs.org/evals)表明，始终可访问的上下文表现优于按需检索。Skill 覆盖的是工作流类任务而不是查询类任务，例如在整个应用中采用缓存组件或局部预取。Next.js Skill 将这些任务打包为 Agent 安装和遵循的结构化指令，按顺序组织工作，并在过程中引向相关文档和[运行时工具](#runtime-visibility)。

可以在 Next.js 仓库中[浏览这些 Skill 的源码](https://github.com/vercel/next.js/tree/canary/skills)，并在 [skills.sh](https://www.skills.sh/vercel/next.js) 上找到它们。

这些 Skill 服务于三种不同的工作流：

- **运行时基础能力**，例如 `next-dev-loop`，为任意编码任务提供可重复执行的检查、编辑与验证循环。
- **交互式工作流**：在用户检查点之间开展更广泛的变更，例如在整个应用中采用缓存组件或局部预取。
- **无人值守循环**：朝向可验证的目标推进，只在真正需要决策时停止。

### `next-dev-loop` {#next-dev-loop}

[`next-dev-loop`](https://www.skills.sh/vercel/next.js/next-dev-loop) 运行时基础能力使用 [MCP Server](/zh-doc-nextjs/docs/app/guides/mcp/) 和浏览器，对正在运行的开发服务器验证变更。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-dev-loop
```

然后向 Agent 提供这一提示词：

```prompt
After every edit, verify the page still works at runtime using the next-dev-loop Skill.
```

### `next-performance` {#next-performance}

[`next-performance`](https://www.skills.sh/vercel/next.js/next-performance) Skill 诊断性能下降源于 App Router 服务端请求还是浏览器端 JavaScript。它使用 [Request Insights](/zh-doc-nextjs/docs/app/guides/request-insights/) 检查服务端延迟，并将浏览器 bundle 问题转交给 [`next-bundle-optimizer`](#next-bundle-optimizer)。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-performance
```

让 Agent 在修改应用前先诊断：

```prompt
Diagnose why this Next.js app is slow using the next-performance Skill.
```

### `next-bundle-optimizer` {#next-bundle-optimizer}

[`next-bundle-optimizer`](https://www.skills.sh/vercel/next.js/next-bundle-optimizer) Skill 使用 Turbopack 的 bundle 分析器找出影响站点首屏加载性能的大型客户端 bundle 的来源。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-bundle-optimizer
```

在仅审计模式下，它会生成报告而不修改任何内容：

```prompt
Use the next-bundle-optimizer skill to produce a report of the initial load performance of this site.
```

也可以让 Agent 修复问题，它会依据发现优化站点。还可以在提示词中指定路由，使它专注于特定路由。

### `next-cache-components-adoption` {#next-cache-components-adoption}

[`next-cache-components-adoption`](https://www.skills.sh/vercel/next.js/next-cache-components-adoption) Skill 将应用迁移至[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)：

1. 启用开关，找到无法预渲染的路由。
2. 每次修复一个功能，继续前与你确认。
3. 离开该功能前，通过 `next dev` 和 `next build` 进行确认。

Skill 同时支持一系列 Pull Request 以及单分支迁移。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-cache-components-adoption
```

然后向 Agent 提供这个提示词：

```prompt
Adopt Cache Components in this project using the next-cache-components-adoption Skill.
```

### `next-cache-components-optimizer` {#next-cache-components-optimizer}

[`next-cache-components-optimizer`](https://www.skills.sh/vercel/next.js/next-cache-components-optimizer) Skill 扩展目标路由的静态外壳，让你希望在初始加载时可用的有用 UI 包含其中：

1. 针对指定的静态外壳 UI 编写一个失败的 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 测试。
2. 重构路由直至测试通过，通常通过将数据读取移至 `<Suspense>` 边界内部。
3. 将通过的测试与重构共同提交，以捕获未来回归。

在采用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)后使用它，优化初始加载或客户端导航。若要针对已经实现即时导航的目标页面预取 URL 特定内容，请改用 [`next-partial-prefetching-optimizer`](#next-partial-prefetching-optimizer)。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-cache-components-optimizer
```

然后向 Agent 提供类似这样的提示词：

```prompt
Optimize the static shell for /dashboard using the next-cache-components-optimizer Skill. On an initial load, the header and project list should be available immediately.
```

### `next-partial-prefetching-adoption` {#next-partial-prefetching-adoption}

[`next-partial-prefetching-adoption`](https://www.skills.sh/vercel/next.js/next-partial-prefetching-adoption) Skill 将应用迁移至[局部预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，使链接共享同一个 App Shell：

1. 审计现有 `<Link prefetch={true}>` 导航，确定需要保留的预取 UI。
2. 启用局部预取前，将该 UI 记录为通过的 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 测试，然后迁移各目标页面，确保无需修改这些测试便能通过。
3. 启用开关，解决它呈现的 URL 数据洞察，并标记之后可选的逐链接预取候选项。

它要求应用已经采用[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)，且有可运行的、近似生产环境的构建，以验证预取。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-partial-prefetching-adoption
```

然后向 Agent 提供此提示词：

```prompt
Adopt Partial Prefetching in this project using the next-partial-prefetching-adoption Skill.
```

### `next-partial-prefetching-optimizer` {#next-partial-prefetching-optimizer}

[`next-partial-prefetching-optimizer`](https://www.skills.sh/vercel/next.js/next-partial-prefetching-optimizer) Skill 接受一个目标导航或一组导航，朝向每次点击前都准备好所需 UI 的目标推进：

1. 将每个导航的预期行为转换为契约，明确预取什么、什么要等待导航，以及何时开始预取。
2. 将每个契约记录在 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 测试中。
3. 应用[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)模式，并保留通过的测试以覆盖回归。

它要求应用已采用缓存组件及局部预取。

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-partial-prefetching-optimizer
```

然后向 Agent 提供类似这样的提示词：

```prompt
Make the product title instant when navigating from /products to /products/[id]. Use the next-partial-prefetching-optimizer Skill.
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.4.0` | 新增 `next-bundle-optimizer` Skill。 |

## 接下来 {#next-steps}

进一步了解本指南描述的 API 和工具：

- [Next.js MCP Server](/zh-doc-nextjs/docs/app/guides/mcp/)
- [升级](/zh-doc-nextjs/docs/app/getting-started/upgrading/)
- [agentRules](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentRules/)
- [agentFeedback](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentFeedback/)
- [agentUpgrade](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/)
