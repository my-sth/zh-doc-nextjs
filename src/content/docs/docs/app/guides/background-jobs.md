---
title: "后台任务"
slug: "docs/app/guides/background-jobs"
original: "https://nextjs.org/docs/app/guides/background-jobs"
sourceHash: "ee8151b1561743b4aeeb95fddc1b071cc4ada2516cf8dd48ad0284f0b840678c"
---

有些工作不应让用户等待，例如记录分析数据、发送邮件、处理上传、调用 AI 模型或与另一服务同步数据。Next.js 提供两种方式在请求响应之外运行这些工作：

- [`after`](/zh-doc-nextjs/docs/app/api-reference/functions/after/) 在同一次请求中，于响应发送之后运行回调。
- [Workflow SDK](https://workflow-sdk.dev) 通过队列运行后台任务，重试失败步骤并保存进度，使任务即使经历崩溃和部署也能完成。

本指南介绍何时使用这两种方式，以及如何在 Next.js 应用中配置 Workflow SDK。

关于将工作流进度以流的方式发送到页面的完整应用，参见 [Workflow 示例](https://github.com/vercel/next.js/tree/canary/examples/workflow)。

## 选择方案 {#choosing-an-approach}

| | `after` | Workflow SDK |
| --- | --- | --- |
| **运行位置** | 同一次请求内，发送响应之后 | 在队列中运行，位于启动它的请求之外 |
| **可运行时长** | 不超过路由的 [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/) | 数分钟、数天或数月，分成多个步骤 |
| **发生故障时** | 回调失败，工作丢失 | 重试失败步骤，不重复已完成步骤 |
| **崩溃与部署** | 未完成的工作丢失 | 任务从上次完成的步骤继续 |
| **可观测性** | 自行记录日志 | 记录每次运行、步骤和重试，均可检查 |
| **适用场景** | 日志、分析及其他尽力而为的副作用 | 邮件、支付、数据处理、AI Agent 和多步骤流程 |

一个实用的判断原则：如果丢失这项工作会构成 Bug，那就使用工作流。

## 使用 `after` 执行尽力而为的工作 {#best-effort-work-with-after}

对于不应延迟响应的小型副作用操作，使用 [`after`](/zh-doc-nextjs/docs/app/api-reference/functions/after/)：

```ts filename="app/api/posts/route.ts" switcher
import { after } from 'next/server'
import { db } from '@/lib/db'
import { logEvent } from '@/lib/analytics'

export async function POST(request: Request) {
  const post = await db.post.create({ data: await request.json() })

  after(async () => {
    await logEvent('post_created', { postId: post.id })
  })

  return Response.json(post)
}
```

```js filename="app/api/posts/route.js" switcher
import { after } from 'next/server'
import { db } from '@/lib/db'
import { logEvent } from '@/lib/analytics'

export async function POST(request) {
  const post = await db.post.create({ data: await request.json() })

  after(async () => {
    await logEvent('post_created', { postId: post.id })
  })

  return Response.json(post)
}
```

`after` 采用尽力而为的方式。回调在与请求相同的进程中执行，不会重试，也不会保存到任何地方。以下情况会导致工作丢失：

- 回调抛出错误。
- 请求达到其 [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/)。
- 服务器或无服务器实例崩溃、缩容或被新部署替换。

## 使用 Workflow SDK 执行持久化任务 {#durable-work-with-workflow-sdk}

[Workflow SDK](https://workflow-sdk.dev) 是一个用于持久化后台任务的开源库。你可以将任务写成普通的异步函数，并用两个指令标记：

- `'use workflow'` 标记协调任务的函数。
- `'use step'` 标记各个工作单元。步骤具有完整的 Node.js 访问能力，其结果会在完成后保存。

步骤失败时，Workflow SDK 会重试该步骤。进程停止后，任务从上一个完成的步骤继续，而不是重新开始。

### 第 1 步：安装 Workflow SDK {#step-1-install-workflow-sdk}

安装 `workflow` 包：

```bash package="pnpm"
pnpm add workflow
```

```bash package="npm"
npm install workflow
```

```bash package="yarn"
yarn add workflow
```

```bash package="bun"
bun add workflow
```

然后使用 `withWorkflow` 包装 Next.js 配置：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'
import { withWorkflow } from 'workflow/next'

const nextConfig: NextConfig = {
  // Your Next.js config
}

export default withWorkflow(nextConfig)
```

```js filename="next.config.js" switcher
const { withWorkflow } = require('workflow/next')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your Next.js config
}

module.exports = withWorkflow(nextConfig)
```

`withWorkflow` 编译工作流，并在 `/.well-known/workflow/` 下添加执行这些工作流的路由。如果应用存在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)，请从其匹配器中排除这些路由：

```ts filename="proxy.ts"
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.well-known/workflow/).*)',
  ],
}
```

:::info[提示]
`withWorkflow` 在构建阶段处理 `"use workflow"` 和 `"use step"` 指令，输出的产物与其他路由处理函数一样运行。因此，你可以在任何支持 Next.js 的环境中部署应用。关于 Workflow SDK 在各平台存储运行记录的位置，参见[部署](#deploying)。
:::

### 第 2 步：编写工作流 {#step-2-write-a-workflow}

创建一个工作流，用于注册用户、发送欢迎邮件，并在三天后发送跟进邮件：

```ts filename="workflows/onboarding.ts" switcher
import { sleep } from 'workflow'
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/email'

export async function onboardUser(email: string) {
  'use workflow'

  const user = await createUser(email)
  await sendWelcomeEmail(user.email)

  // Pauses the workflow without using any compute
  await sleep('3d')

  await sendFollowUpEmail(user.email)

  return { userId: user.id }
}

async function createUser(email: string) {
  'use step'
  // Upsert, so a retry after a lost result reuses the same user
  return db.user.upsert({
    where: { email },
    create: { email },
    update: {},
  })
}

async function sendWelcomeEmail(email: string) {
  'use step'
  // If the email provider fails, this step is retried
  await sendEmail({ to: email, template: 'welcome' })
}

async function sendFollowUpEmail(email: string) {
  'use step'
  await sendEmail({ to: email, template: 'follow-up' })
}
```

```js filename="workflows/onboarding.js" switcher
import { sleep } from 'workflow'
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/email'

export async function onboardUser(email) {
  'use workflow'

  const user = await createUser(email)
  await sendWelcomeEmail(user.email)

  // Pauses the workflow without using any compute
  await sleep('3d')

  await sendFollowUpEmail(user.email)

  return { userId: user.id }
}

async function createUser(email) {
  'use step'
  // Upsert, so a retry after a lost result reuses the same user
  return db.user.upsert({
    where: { email },
    create: { email },
    update: {},
  })
}

async function sendWelcomeEmail(email) {
  'use step'
  // If the email provider fails, this step is retried
  await sendEmail({ to: email, template: 'welcome' })
}

async function sendFollowUpEmail(email) {
  'use step'
  await sendEmail({ to: email, template: 'follow-up' })
}
```

:::info[提示]
- 工作流函数在应用内部的确定性 Node.js VM 中运行，而不是在独立机器上运行，其状态通过重放工作流恢复。数据库调用、网络请求等副作用应放在步骤中。参见[工作流与步骤](https://workflow-sdk.dev/docs/how-it-works/understanding-directives#workflows-and-steps-primer)。
- 每个步骤在单次函数调用内执行。因此，如果工作时长超过平台允许的最大函数运行时长，请拆分为多个步骤。
- 工作流参数和步骤结果会保存，因此必须可序列化。
- 一个步骤可能执行不止一次，例如写入数据库之后、结果保存之前发生故障。编写步骤时要确保重复执行是安全的。参见[幂等性](https://workflow-sdk.dev/docs/foundations/idempotency)。
- 要停止步骤重试，抛出 [`FatalError`](https://workflow-sdk.dev/docs/foundations/errors-and-retries)。
:::

### 第 3 步：启动工作流 {#step-3-start-the-workflow}

从[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)或[服务端函数（Server Function）](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)中调用 `start`。它将任务添加到队列并立即返回，而不等待工作流完成：

```ts filename="app/api/signup/route.ts" switcher
import { start } from 'workflow/api'
import { onboardUser } from '@/workflows/onboarding'

export async function POST(request: Request) {
  const { email } = await request.json()
  const run = await start(onboardUser, [email])

  return Response.json({ runId: run.runId })
}
```

```js filename="app/api/signup/route.js" switcher
import { start } from 'workflow/api'
import { onboardUser } from '@/workflows/onboarding'

export async function POST(request) {
  const { email } = await request.json()
  const run = await start(onboardUser, [email])

  return Response.json({ runId: run.runId })
}
```

```ts filename="app/actions.ts" switcher
'use server'

import { start } from 'workflow/api'
import { onboardUser } from '@/workflows/onboarding'

export async function signUp(formData: FormData) {
  const email = formData.get('email') as string
  await start(onboardUser, [email])
}
```

```js filename="app/actions.js" switcher
'use server'

import { start } from 'workflow/api'
import { onboardUser } from '@/workflows/onboarding'

export async function signUp(formData) {
  const email = formData.get('email')
  await start(onboardUser, [email])
}
```

### 第 4 步：检查运行状态 {#step-4-check-a-runs-status}

使用 `start` 返回的 `runId`，通过 `getRun` 查询运行记录。例如，创建页面可以轮询的路由处理函数：

```ts filename="app/api/runs/[runId]/route.ts" switcher
import { getRun } from 'workflow/api'

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/runs/[runId]'>
) {
  const { runId } = await params
  const run = getRun(runId)

  if (!(await run.exists)) {
    return Response.json({ error: 'Run not found' }, { status: 404 })
  }

  return Response.json({ status: await run.status })
}
```

```js filename="app/api/runs/[runId]/route.js" switcher
import { getRun } from 'workflow/api'

export async function GET(request, { params }) {
  const { runId } = await params
  const run = getRun(runId)

  if (!(await run.exists)) {
    return Response.json({ error: 'Run not found' }, { status: 404 })
  }

  return Response.json({ status: await run.status })
}
```

工作流运行过程中，要将进度发送到 UI，可以在步骤中写入该次运行的流，再通过 `run.getReadable()` 读取。参见[流式传输](https://workflow-sdk.dev/docs/foundations/streaming)。

### 第 5 步：等待事件 {#step-5-wait-for-an-event}

工作流可以暂停，直至外部事件发生，例如收到审批或 Webhook。使用之后能够重新构造的令牌创建一个 Hook，并等待它：

```ts filename="workflows/refund.ts" switcher
import { createHook } from 'workflow'
import { refundOrder } from '@/lib/payments'

export async function refundRequest(orderId: string) {
  'use workflow'

  const hook = createHook<{ approved: boolean }>({
    token: `refund:${orderId}`,
  })

  // Pauses until the hook is resumed, without using any compute
  const { approved } = await hook

  if (approved) {
    await issueRefund(orderId)
  }
}

async function issueRefund(orderId: string) {
  'use step'
  await refundOrder(orderId)
}
```

```js filename="workflows/refund.js" switcher
import { createHook } from 'workflow'
import { refundOrder } from '@/lib/payments'

export async function refundRequest(orderId) {
  'use workflow'

  const hook = createHook({
    token: `refund:${orderId}`,
  })

  // Pauses until the hook is resumed, without using any compute
  const { approved } = await hook

  if (approved) {
    await issueRefund(orderId)
  }
}

async function issueRefund(orderId) {
  'use step'
  await refundOrder(orderId)
}
```

从服务端函数中通过 `resumeHook` 恢复工作流。令牌用于标识运行记录，但并不授予调用者访问权限，因此应先验证用户身份：

```ts filename="app/actions.ts" switcher
'use server'

import { resumeHook } from 'workflow/api'
import { verifyAdmin } from '@/lib/auth'

export async function reviewRefund(orderId: string, approved: boolean) {
  await verifyAdmin()
  await resumeHook(`refund:${orderId}`, { approved })
}
```

```js filename="app/actions.js" switcher
'use server'

import { resumeHook } from 'workflow/api'
import { verifyAdmin } from '@/lib/auth'

export async function reviewRefund(orderId, approved) {
  await verifyAdmin()
  await resumeHook(`refund:${orderId}`, { approved })
}
```

如果希望接收来自其他服务的 HTTP 请求，则使用 [Webhook](https://workflow-sdk.dev/docs/foundations/hooks#understanding-webhooks)。

## 检查运行记录 {#inspecting-runs}

Workflow SDK 会记录每次运行、步骤、重试和休眠。开发时，运行 `next dev` 并打开本地仪表盘：

```bash filename="Terminal"
npx workflow web
```

部署到 Vercel 后，运行记录会出现在项目的仪表盘中。托管供应商也可能提供专门的工作流仪表盘。

## 部署 {#deploying}

Workflow SDK 在称为 World 的可插拔后端中存储运行记录并安排任务队列。World 独立于[部署适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters)：适配器像部署其他路由处理函数一样部署工作流路由；World 负责存储运行记录，并在工作进入队列时调用这些路由。

- **Vercel**：无需配置。工作流运行于 [Vercel Workflow](https://vercel.com/docs/workflows)。
- **Node.js 服务器或 Docker 容器**：[自托管](/zh-doc-nextjs/docs/app/guides/self-hosting/)时，使用 [Postgres World](https://workflow-sdk.dev/worlds/postgres)。它的 Worker 需要一个长期运行的进程，通过 [`instrumentation.ts`](/zh-doc-nextjs/docs/app/guides/instrumentation/) 启动。其工作流执行路由默认不需要身份验证，因此在将应用暴露给公网前，请[在入口或反向代理层限制访问](https://workflow-sdk.dev/worlds/postgres#security)。
- **无服务器平台**：使用队列通过 HTTP 调用应用的 World。参见 [Worlds](https://workflow-sdk.dev/worlds)。

使用 `WORKFLOW_TARGET_WORLD` 环境变量选择 World。在 Vercel 之外，除非显式设置，否则 Workflow SDK 使用本地 World。本地 World 将运行记录保存在服务端文件系统中，仅用于开发。

## 接下来 {#next-steps}

本指南涵盖基础知识。完整应用参见 [Workflow 示例](https://github.com/vercel/next.js/tree/canary/examples/workflow)。进一步了解，请阅读 [Workflow SDK 文档](https://workflow-sdk.dev/docs)：

- [工作流与步骤](https://workflow-sdk.dev/docs/foundations/workflows-and-steps)
- [错误与重试](https://workflow-sdk.dev/docs/foundations/errors-and-retries)
- [Hook 与 Webhook](https://workflow-sdk.dev/docs/foundations/hooks)
- [幂等性](https://workflow-sdk.dev/docs/foundations/idempotency)
- [`withWorkflow` 选项](https://workflow-sdk.dev/docs/api-reference/workflow-next/with-workflow)，包括 `basePath` 与路由前缀

## API 参考 {#api-reference}

进一步了解本指南使用的 API：

- [after](/zh-doc-nextjs/docs/app/api-reference/functions/after/)
- [maxDuration](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/)
