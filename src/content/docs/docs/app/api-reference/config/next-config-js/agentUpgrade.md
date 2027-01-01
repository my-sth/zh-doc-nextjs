---
title: "agentUpgrade"
slug: "docs/app/api-reference/config/next-config-js/agentUpgrade"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/agentUpgrade"
sourceHash: "fc2739972897bc48516cd456804b239d7fe3a3ecdf945426401e2ebb2b90e2c8"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.agentUpgrade` 选项用于选择 [`next upgrade --agent`](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/) 的默认策略，并控制 `next dev` 和 `next build` 执行期间的升级提醒。默认采用 `security` 策略。

```ts filename="next.config.ts" switcher highlight={5}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'latest',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={4}
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: 'latest',
  },
}

module.exports = nextConfig
```

此选项接受以下值：

| 值 | 行为 |
| --- | --- |
| `false` | 禁用升级提醒。 |
| `security`（默认） | 检查稳定版本安装是否存在安全公告，并在安全升级可用时提出建议。 |
| `latest` | 推荐应用所在稳定版或 canary 发布渠道中的更新主版本或次版本。 |
| `experimental-future` | 采用 `latest` 策略，并额外推荐适用的[未来默认设置](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/#adopt-future-defaults)。 |

该选项不会自动升级应用。它只控制提醒，以及未为 `next upgrade --agent` 指定值时采用的策略。

## 提醒行为 {#reminder-behavior}

在交互式终端中，`next dev` 或 `next build` 执行期间符合条件的提醒会提供如下操作。你做出选择期间，命令继续在提示后运行并缓冲输出。

- **Upgrade now（立即升级）**：停止当前命令，按照已配置的策略启动 `next upgrade --agent`。
- **Skip（跳过）**：返回正在运行的命令并重新呈现缓冲的输出。
- **Skip until next version（跳过直至下一版本）**：保存针对已安装版本和策略的忽略状态。

如果十秒内未选择，或缓冲的输出超过约 10 MiB，则自动跳过提醒。

当编程 Agent 运行 `next dev` 或 `next build` 时，第一次符合条件的提醒会停止命令，并给出报告升级的指引。及时重新运行同一命令，会继续原始任务并显示警告。

启用升级提醒后，`next dev` 还会将独立的受管理升级内容块写入 `AGENTS.md`。该内容块委托 Agent 处理已安装 CLI 的提醒：

```md filename="AGENTS.md"
<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
```

设置 `experimental.agentUpgrade: false` 后，下次运行 `next dev` 会移除该内容块。文档规则（`agentRules`）和反馈指引（`experimental.agentFeedback`）仍然独立。`create-next-app` 会为使用默认 `security` 策略的新应用包含升级内容块。

提醒功能要求已安装的 Next.js 版本支持 `experimental.agentUpgrade`。运行当前 canary 版升级 CLI 不会为旧安装版本增加提醒功能。

在 `next dev` 执行期间，当已安装版本受到已知安全漏洞影响时，Next.js DevTools 还可以显示 **Vulnerability Insight（漏洞洞察）**。该洞察提供可复制的提示词，用于让编程 Agent 启动 `security` 升级。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.5.0` | `next dev` 每次启动都会同步受管理升级内容块。 |
| `v16.4.0` | 新增 `experimental.agentUpgrade` 配置选项。 |

- [使用编程 Agent 升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)：使用编程 Agent 升级并验证 Next.js 应用。
- [AI 编程 Agent](/zh-doc-nextjs/docs/app/guides/ai-agents/)：了解 Next.js 如何帮助 AI 编程 Agent 使用当前框架指引、检查应用、验证变更并报告问题。
- [next CLI](/zh-doc-nextjs/docs/app/api-reference/cli/next/)：了解如何使用 Next.js CLI 运行和构建应用。
