---
title: "在 Next.js 应用中调用 AI 模型"
slug: "docs/app/guides/ai-models"
original: "https://nextjs.org/docs/app/guides/ai-models"
sourceHash: "cb70558fe839d19ba0d1d418ba783535052f4aad4107cf743b636a94dfb159d4"
---

使用[路由处理函数](/zh-doc-nextjs/docs/app/getting-started/route-handlers/)从服务端接口调用语言模型，并在文本生成时流式返回响应。将模型调用留在服务端，可以保护凭据，并且适用于所有支持 [Next.js 流式传输](/zh-doc-nextjs/docs/app/guides/streaming/#streaming-in-route-handlers)的托管环境。

本指南使用 [AI SDK](https://ai-sdk.dev)，它是 Next.js 背后团队创建的开源 TypeScript 工具包，也是构建 AI 应用时最广泛使用的软件包之一。它提供统一的跨模型供应商 API，用于生成及流式输出文本、结构化输出、工具调用和聊天界面。

## 安装 AI SDK {#install-the-ai-sdk}

在 Next.js 项目中安装 `ai` 包。AI SDK 7 要求 Node.js 22 或更高版本。

```bash
npm install ai@7
```

## 从路由处理函数流式返回响应 {#stream-a-response-from-a-route-handler}

在 `/api/generate` 创建一个接收提示词的端点，并使用 `streamText` 返回纯文本流。

```ts filename="app/api/generate/route.ts" switcher
import { createTextStreamResponse, streamText, toTextStream } from 'ai'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const prompt = body?.prompt

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return Response.json({ error: 'A prompt is required' }, { status: 400 })
  }

  const result = streamText({
    model: 'anthropic/claude-sonnet-5',
    prompt,
  })

  return createTextStreamResponse({
    stream: toTextStream({ stream: result.stream }),
  })
}
```

```js filename="app/api/generate/route.js" switcher
import { createTextStreamResponse, streamText, toTextStream } from 'ai'

export async function POST(request) {
  const body = await request.json().catch(() => null)
  const prompt = body?.prompt

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return Response.json({ error: 'A prompt is required' }, { status: 400 })
  }

  const result = streamText({
    model: 'anthropic/claude-sonnet-5',
    prompt,
  })

  return createTextStreamResponse({
    stream: toTextStream({ stream: result.stream }),
  })
}
```

## 接入模型并测试端点 {#connect-a-model-and-test-your-endpoint}

运行路由处理函数时，AI SDK 需要用于调用模型的凭据。AI SDK 支持第一方、OpenAI 兼容及社区供应商。若希望直接接入专用供应商包或自托管模型，参见 [AI SDK 供应商](https://ai-sdk.dev/providers/ai-sdk-providers) 或[选择供应商](https://ai-sdk.dev/docs/getting-started/choosing-a-provider)。

传入如上所示的 `'provider/model'` 字符串时，AI SDK 默认使用 [Vercel AI Gateway](https://vercel.com/docs/ai-gateway)。AI Gateway 内置于 `ai` 包中，允许通过同一个端点调用不同供应商的模型，无需安装独立供应商 SDK 或管理多个 API Key。

### 设置 AI Gateway {#set-up-ai-gateway}

通过 AI Gateway 发送的模型请求会计费，需要 Vercel 账户具有可用额度或付款方式。

- **在 Vercel 上**，未设置 `AI_GATEWAY_API_KEY` 时，AI SDK 会自动使用部署的短期 OpenID Connect（OIDC）令牌。
- **在使用 Vercel 项目进行本地开发时**，使用 Vercel CLI 关联项目并拉取其开发环境变量（包括 `VERCEL_OIDC_TOKEN`）到 `.env.local`：

  ```bash
  vercel link
  vercel env pull .env.local
  ```

本地 OIDC 令牌在 12 小时后过期。再次运行 `vercel env pull .env.local` 并重启开发服务器即可刷新令牌。如果本地环境也存在 `AI_GATEWAY_API_KEY`，AI SDK 将使用该 Key 而非 OIDC。

- **在其他托管环境或未关联的本地项目中**，通过设置服务端的 `AI_GATEWAY_API_KEY` 环境变量，使用 [AI Gateway API Key](https://vercel.com/docs/ai-gateway/authentication-and-byok/api-keys) 完成身份认证。

### 发送测试请求 {#send-a-test-request}

使用 `npm run dev` 启动开发服务器，然后从另一终端发送请求：

```bash
curl -N http://localhost:3000/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"Explain what a Next.js Route Handler does in one sentence."}'
```

响应将以纯文本打印。`-N` 参数禁用 curl 的输出缓冲，使文本在到达时立即显示。

在 Vercel 控制台的 [AI Gateway Logs](https://vercel.com/docs/ai-gateway/observability-and-spend/logs) 中，可以查看每个请求使用的模型和供应商、消耗的 token 数量及费用。

> **警告：**不要将无需身份认证的公共端点部署到计费模型之前。在向用户暴露此路由处理函数前，添加[身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)和[速率限制](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#rate-limiting)，控制谁能够调用它以及调用频率。

## 尝试其他模型 {#try-another-model}

使用 AI Gateway，可以将 `model` 改为 `'google/gemini-3.5-flash'` 并重复请求，从而比较同一提示词的响应。端点、SDK 和凭据保持不变。也可以在同一应用中的不同任务中使用不同模型 ID。在 [模型目录](https://vercel.com/ai-gateway/models)中查看各模型支持的功能。

## 添加备用模型 {#add-a-fallback-model}

如果主模型不可用时希望请求回退至其他模型，在 `providerOptions.gateway.models` 中列出备用模型。请选择支持请求所使用功能（比如工具调用或结构化输出）的备用模型。

```ts filename="app/api/generate/route.ts"
const result = streamText({
  model: 'anthropic/claude-sonnet-5',
  prompt,
  providerOptions: {
    gateway: {
      models: ['google/gemini-3.5-flash'],
    },
  },
})
```

AI Gateway 先尝试主模型，如果主模型失败，则依次尝试各备用模型。参见[模型回退](https://vercel.com/docs/ai-gateway/models-and-providers/model-fallbacks)。

## 接下来 {#next-steps}

- **构建聊天界面。** 使用 AI SDK 的 UI Message 流及 `useChat` Hook 管理会话历史，并处理工具调用等内容部分。参见 [AI SDK App Router 指南](https://ai-sdk.dev/docs/getting-started/nextjs-app-router)或 [Next.js Chatbot 模板](https://github.com/vercel/chatbot)。
- **探索 AI SDK。** 在 [AI SDK 文档](https://ai-sdk.dev/docs/introduction)中了解结构化输出、工具调用和 Agent。
- **接入现有 SDK。** AI Gateway 还通过其 API 端点支持兼容的供应商 SDK。参见[受支持的 SDK 及 API](https://vercel.com/docs/ai-gateway/sdks-and-apis)。

相关指南：

- [路由处理函数](/zh-doc-nextjs/docs/app/getting-started/route-handlers/)
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)
- [环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)
