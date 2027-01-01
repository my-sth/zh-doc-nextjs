---
title: "agentFeedback"
slug: "docs/app/api-reference/config/next-config-js/agentFeedback"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/agentFeedback"
sourceHash: "6288d931a70c4c0f40fb70700d022a6f2af3a5d4d129b1c30e53e595bdb6df6e"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.agentFeedback` 选项控制 `next dev` 是否创建和更新指引，使 AI 编程 Agent 能准备 Next.js 问题报告供你审阅。该选项默认禁用，且要求启用 [Next.js 遥测](https://nextjs.org/telemetry)。Agent 反馈功能不会在 CI 中运行。

使用 `create-next-app` 推荐设置创建的新应用，会在生成的 Next.js 配置中启用 Agent 反馈。其他应用需要手动设置此选项：

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
  },
}

module.exports = nextConfig
```

## 生成的 Agent 指引 {#generated-agent-instructions}

当在 CI 之外启用 `experimental.agentFeedback` 和 Next.js 遥测后，`next dev` 会在 `AGENTS.md` 中创建或更新以下受管理内容块：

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

Next.js 只更新标记之间的内容，保留文件其余内容。

当 Agent 规则和 Agent 反馈均已启用时，Next.js 会在 `AGENTS.md` 中保留两个受管理内容块。

## 审阅并发送 Agent 反馈 {#review-and-send-agent-feedback}

生成的指引允许 Agent 在不中断当前用户请求的情况下保留候选反馈。在给出最终响应之前，Agent 会执行一次报告流程，为每个符合条件且互不相同的问题分别准备报告草稿。

每份报告草稿包含通用环境设置、复现步骤、观察到的事实、预期结果以及可选的对照验证或变通方法。

Agent 会尝试在默认浏览器中为每份报告草稿分别打开一次审阅表单。你可以编辑报告、删除细节、直接关闭表单而不发送，或选择 **Send feedback（发送反馈）**。表单打开时不会发送任何内容。

打开表单之前，Agent 会尝试对报告进行匿名化处理，用通用描述替换客户和项目细节，并省略源代码、日志、路径、URL、密钥及个人信息。发送前请审阅草稿，删除任何不希望包含的信息。

提交表单会发送你已审阅的内容、Agent 名称和 Next.js 版本。表单不会自动附加项目文件或机器元数据。

## 禁用 Agent 反馈 {#disable-agent-feedback}

将 `experimental.agentFeedback` 设置为 `false`，或移除此选项，即可停止 `next dev` 创建或更新受管理内容块。下次运行 `next dev` 时会移除现有的 Agent 反馈内容块，并保留其余所有内容。如果文件中只有该受管理内容块，Next.js 会删除文件，而不是留下空文件。

通过 `next telemetry disable` 禁用 Next.js 遥测后，下次在 CI 之外运行 `next dev` 时也会移除受管理反馈内容块。在 CI 中，`next dev` 不会修改反馈内容块。当 `experimental.agentFeedback` 保持启用时，设置 `NEXT_TELEMETRY_DISABLED` 也会保留内容块。在 CI 之外，将 `experimental.agentFeedback` 设置为 `false` 或移除此选项，即使设置了 `NEXT_TELEMETRY_DISABLED`，仍会移除内容块。

反馈命令在 CI 中或禁用遥测时不会返回报告指引。

`experimental.agentFeedback` 和顶层 [`agentRules`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentRules/) 独立工作。改变一个选项不会影响另一个。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | 在 CI 之外启用反馈和遥测时，`next dev` 每次启动都会同步受管理内容块。 |
| `v16.4.0` | 新增 `experimental.agentFeedback` 配置选项。 |

- [AI 编程 Agent](/zh-doc-nextjs/docs/app/guides/ai-agents/)：了解 Next.js 如何帮助 AI 编程 Agent 使用当前框架指引、检查应用、验证变更并报告问题。
- [agentRules](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentRules/)：配置 Next.js 是否为 AI 编程 Agent 创建指引。
