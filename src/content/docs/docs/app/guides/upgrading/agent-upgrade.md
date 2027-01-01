---
title: "使用编码 Agent 升级"
slug: "docs/app/guides/upgrading/agent-upgrade"
original: "https://nextjs.org/docs/app/guides/upgrading/agent-upgrade"
sourceHash: "bae48f70a6a73e68af6d0fbd7bb9ac54cf8f2ebe833b653bdacbe5968fbc6b19"
---

:::info[实验性功能]
此功能目前处于实验阶段。
:::

使用 `next upgrade --agent`，让编码 Agent 升级并验证应用。该命令根据已配置的策略确定目标版本，准备相关迁移指南和 Skills，并将任务交给 Agent。

该命令支持 App Router 和 Pages Router 项目。单独运行 [`next upgrade`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-upgrade-options)，会启动交互式 Codemod 工作流。

## 开始升级 {#start-an-upgrade}

在应用目录中运行最新的升级 CLI：

```bash filename="Terminal"
npx next@canary upgrade --agent=latest
```

如果在工作区根目录运行，请传入应用目录：

```bash filename="Terminal"
npx next@canary upgrade apps/web --agent=latest
```

使用 `next@canary` 可以运行最新的升级工具，即使应用正在使用较旧的 Next.js 版本。CLI 会读取应用中安装的版本，仅在应用已经使用 Canary 版本时才选择 Canary 升级目标。如果项目的包管理器设置了最低发布时长，CLI 会使用该策略所允许的最新 Canary 版本。

## 选择策略 {#choose-a-policy}

| 策略 | 行为 |
| --- | --- |
| `security` | 对于受影响的稳定版本，选择最早符合条件的主版本系列中最新的安全版本。 |
| `latest` | 将稳定版、RC、Beta 和 Preview 应用升级到 npm 的 `latest` 稳定版本，或将 Canary 应用升级到 `canary` 版本。 |
| `experimental-future` | 应用 `latest` 策略，然后采用适用的[未来默认功能（Future Defaults）](#adopt-future-defaults)。 |

省略策略时，使用 [`experimental.agentUpgrade`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/) 的字符串值。否则，该命令使用 `security`：

```bash filename="Terminal"
npx next@canary upgrade --agent
```

`--agent` 不能与 `--revision` 组合使用。

`security` 支持稳定版安装。Canary 版安装可以使用 `latest` 或 `experimental-future`。RC、Beta 和 Preview 版安装可以使用 `latest` 升级至较新的稳定版本。不支持其他预发布渠道。

### 采用未来默认功能 {#adopt-future-defaults}

Future Defaults 是 Next.js 计划默认启用的功能，例如 Cache Components 和 Partial Prefetching。`experimental-future` 策略提供了升级流程如何帮助应用采用这些功能的早期实现，即使应用已经使用最新的 Next.js 版本也能使用。这样，采用新的默认功能便成为升级过程的一部分，而不是单独的迁移任务。

对于使用 Next.js 16.3 或更新版本的 App Router 项目，该策略目前会准备 Cache Components 指南和采用该功能的 Skill：

```bash filename="Terminal"
npx next@canary upgrade --agent=experimental-future
```

Pages Router 项目可以用它进行版本升级，但只有项目采用 App Router 后才会提供 Cache Components。

若想立即采用新功能，请直接使用对应的采用 Skill。参见[迁移至 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#use-the-adoption-skill-recommended)和[采用 Partial Prefetching](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/#use-the-adoption-skill-recommended)。

## 命令的工作过程 {#what-the-command-does}

在启动 Agent 会话之前，CLI 会检查已安装版本、发布元数据，以及选定策略所需的安全数据。当无需升级或无法确定升级目标时，它会说明原因并停止。

如果升级条件已满足，CLI 会将相关迁移指南复制到临时目录，准备适用的 Skills，并为选定目标创建任务。对于主版本升级，任务包含所有跨越的主版本的指南。它还会要求 Agent 检查是否存在重复工作，在可用时使用独立的 Git worktree，运行相关检查并验证结果。

任务还会要求 Agent 将选定策略保存为 `next.config` 中的 `experimental.agentUpgrade`，以便将来发送升级提醒。若要禁用提醒，请将该选项设为 `false`。

在编码 Agent 内运行此命令时，CLI 会输出供当前 Agent 执行的任务。在交互式终端中，它可以启动已安装的 Codex 或 Claude Code 会话，也可以复制任务以交给其他 Agent。在非交互终端中，它会直接输出任务。

## 选择 Agent 的运行方式 {#choose-how-to-run-the-agent}

从交互式终端启动此命令时，它会询问要使用哪个已安装的 Agent。创建新的 Agent 会话时，还可以选择模型、推理强度、是否使用 Auto 权限，以及是否使用独立的 Git worktree。可用选项取决于所选择的 Agent 和 CLI 版本。

终端会显示类似下列提示：

```txt filename="Terminal"
Multiple coding agents detected. Which one would you like to use?
Use ↑/↓ to choose, then press Enter.

❯ Continue with Codex
  Continue with Claude Code
  Copy prompt for another coding agent
  Cancel

Which Codex model should run the upgrade?
❯ Terra
  Sol
  Cancel

Which reasoning effort should the upgrade use?
  low
  medium
❯ high
  xhigh
  max
  ultra
  Cancel

Use Auto permission mode for Codex?
❯ Yes
  No, ask for approval
  Cancel

Open the upgrade in a separate Git worktree?
❯ Yes
  No
```

如果从现有编码 Agent 内部运行此命令，则会将准备好的任务直接提供给该 Agent。Agent 会保留其会话中已经配置的模型、推理强度和权限。

## 在 GitHub 上运行定时升级 {#run-scheduled-upgrades-on-github}

Agent 升级也可以通过 GitHub Actions 在 CI 中自动运行。要配置工作流，请在应用目录中运行带有 `--ci` 的升级 CLI：

```bash filename="Terminal"
npx next@canary upgrade --ci
```

此命令使用 [GitHub CLI](https://cli.github.com) 创建 Pull Request，将工作流添加到仓库。如果已有配置 PR 处于打开状态，或工作流已经安装，CLI 会提供相应链接。

配置要求：

- 指向 GitHub.com 的 `origin`，以及已登录且能够向仓库推送代码、添加工作流文件的 GitHub CLI 账号。
- 使用 npm、pnpm 或 Yarn 1 的单个应用，在默认分支上提交了一个与 `package.json` 位于同一目录的锁文件。不支持 Workspaces、Yarn 2 及后续版本和 Bun。

CLI 会询问要检查哪些升级、要使用哪个托管 Agent 和模型，以及是否创建配置 PR。传入 `--ci security` 或 `--ci latest` 可以跳过策略选择。下面是终端中的配置示例：

```txt filename="Terminal"
Choose the upgrade policy:
❯ Security updates (only for security advisories)
  Latest stable release (every new stable release)

Choose the hosted agent for the scheduled GitHub workflow:
❯ Codex with an OpenAI API key
  Claude Code with an Anthropic API key
  Codex with a Vercel AI Gateway API key
  Claude Code with a Vercel AI Gateway API key
  Claude Code with a Claude subscription

Which Codex model should run the upgrade?
❯ Terra
  Sol

Which reasoning effort should the upgrade use?
❯ Model default
  high

Open a setup pull request against acme/web (main)?
❯ Open pull request
  Cancel
```

创建配置 PR 后，CLI 会引导你配置两个 GitHub Actions 仓库 Secret。对于每个 Secret，它都可以打开创建该值的页面，然后在不显示你所粘贴值的情况下读取它，并通过 GitHub CLI 保存。也可以跳过某个 Secret，稍后使用 `gh secret set` 或在 **Settings > Secrets and variables > Actions** 中添加。

| Secret | 值 |
| --- | --- |
| `NEXT_UPGRADE_AGENT_CREDENTIAL` | 用于 Codex 的 OpenAI API 密钥、用于 Claude Code 的 Anthropic API 密钥、适用于两者的 [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) API 密钥，或者通过 `claude setup-token` 获取的 Claude 订阅令牌。 |
| `NEXT_UPGRADE_PUBLISH_TOKEN` | 此仓库的细粒度个人访问令牌，拥有 Contents 和 Pull requests 的读写权限。 |

配置 PR 会添加 `.github/workflows/next-upgrade.yml` 文件。该文件将可复用工作流固定到特定的提交，并记录配置时使用的 Next.js CLI 版本。下方是采用 Codex 与 `security` 策略的应用的配置片段：

```yaml filename=".github/workflows/next-upgrade.yml"
on:
  schedule:
    - cron: '0 0 * * *' # daily
  workflow_dispatch:

jobs:
  upgrade:
    uses: vercel/next-upgrade-action/.github/workflows/next-upgrade.yml@<commit>
    with:
      policy: security
      agent: codex
      # ...
    secrets:
      agent-credential: ${{ secrets.NEXT_UPGRADE_AGENT_CREDENTIAL }}
      publish-token: ${{ secrets.NEXT_UPGRADE_PUBLISH_TOKEN }}
```

合并配置 PR 后，工作流默认每天运行。可以编辑 cron 表达式来调整计划。如需手动启动一次运行，请前往 **Actions > Next.js upgrade > Run workflow**。

每次 CI 运行在启动托管 Agent 之前都会检查是否需要升级：

1. 如果以前运行创建的升级 PR 仍处于打开状态，工作流将停止。
2. 否则，工作流会根据选定的策略检查应用。如果应用已经符合该策略的最新要求，工作流在此停止。
3. 如果有可用升级，托管 Agent 会升级并验证应用。随后工作流会创建包含改动的 PR，供你评审。

## 配置升级提醒 {#configure-upgrade-reminders}

默认启用基于 `security` 策略的升级提醒。设置 [`experimental.agentUpgrade`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/) 可以选择其他策略，或者禁用提醒：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'latest',
  },
}

export default nextConfig
```

将此选项设为 `false` 可禁用提醒。

该选项不会自动升级应用。在交互式终端中，提醒弹出时，`next dev` 或 `next build` 仍会继续执行，并缓冲其输出。**Upgrade now（立即升级）** 会先停止当前命令，再开始升级。**Skip（跳过）** 会返回正在运行的命令，并重新输出缓冲的内容。**Skip until next version（跳过直到下个版本）** 会关闭当前已安装版本的提醒。详情请参见[提醒行为](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/#reminder-behavior)。

当编码 Agent 遇到提醒时，它会报告可用的升级，并可在重试命令后继续原始任务。

运行 `next dev` 期间，如果已安装版本受到已知安全漏洞影响，Next.js DevTools 还可以显示 **Vulnerability Insight（漏洞洞察）**。该洞察提供可复制的提示词，用于通过编码 Agent 启动 `security` 升级。

CLI 需要访问发布元数据；对于稳定版目标，还需要访问安全公告数据。如果无法确定目标版本，它会报告原因，而不会启动 Agent 会话。

## 相关资源

- [升级](/zh-doc-nextjs/docs/app/getting-started/upgrading/)：了解如何将 Next.js 应用升级至最新版本或 Canary 版本。
- [next CLI](/zh-doc-nextjs/docs/app/api-reference/cli/next/)：了解如何使用 Next.js CLI 运行和构建应用。
- [agentUpgrade](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/agentUpgrade/)：配置编码 Agent 升级和提醒。
- [AI 编码 Agent](/zh-doc-nextjs/docs/app/guides/ai-agents/)：了解 Next.js 如何帮助 AI 编码 Agent 使用最新框架指南、检查应用、验证修改和报告问题。
