---
title: "agentRules"
slug: "docs/app/api-reference/config/next-config-js/agentRules"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/agentRules"
sourceHash: "0b4571adddfa60f635f0cf8a85e4efcdc33363432febaf4a9dda9e01bd2c5a98"
---

`agentRules` 选项控制 `next dev` 是否为 AI 编程 Agent 创建和更新与当前版本匹配的文档指引。默认启用。

将 `agentRules` 设置为 `false` 即可禁用此行为：

```ts filename="next.config.ts" switcher highlight={4}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={3}
/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
}

module.exports = nextConfig
```

## 生成的 Agent 指引 {#generated-agent-instructions}

启用 `agentRules` 时，`next dev` 会在 `AGENTS.md` 中创建或更新如下受管理内容块：

```md filename="AGENTS.md"
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
```

该受管理内容块引导 Agent 查阅随已安装的 Next.js 版本附带的文档。Next.js 只更新标记之间的内容，保留文件其余内容。

## 禁用 Agent 规则 {#disable-agent-rules}

将 `agentRules` 设置为 `false`，即可停止 `next dev` 创建或更新受管理内容块。下次运行 `next dev` 时会移除现有的 Agent 规则内容块，并保留其余所有内容。如果文件中只有该受管理内容块，Next.js 会删除文件，而不是留下空文件。

如需禁止 [`create-next-app`](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 在新项目中创建 Agent 文件，请传入 `--no-agents-md` 选项。还需要在生成项目的 Next.js 配置中设置 `agentRules: false`，以防之后的 `next dev` 添加受管理规则内容块。

`agentRules` 和 [`experimental.agentFeedback`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentFeedback/) 独立工作。改变一个选项不会影响另一个。

升级指引同样独立，且默认启用。为了避免 `next dev` 创建任何受管理内容块，还需设置 [`experimental.agentUpgrade: false`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/)，并保持 `experimental.agentFeedback` 禁用。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | `next dev` 每次启动都会同步受管理内容块。 |
| `v16.4.0` | 将 `agentRules` 设置为 `false` 后，运行 `next dev` 会移除现有受管理内容块。 |
| `v16.3.0` | 新增 `agentRules` 配置选项。 |

- [AI 编程 Agent](/zh-doc-nextjs/docs/app/guides/ai-agents/)：了解 Next.js 如何帮助 AI 编程 Agent 使用当前框架指引、检查应用、验证变更并报告问题。
- [agentFeedback](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentFeedback/)：为 AI 编程 Agent 准备的 Next.js 问题报告启用审阅流程。
