---
title: "route.js"
slug: "docs/app/api-reference/file-conventions/route"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route"
sourceHash: "eab9d6fac6f1bc155107bd871f487643266a5badf6285ea939325943823b39d5"
---

Route Handler 允许使用 Web [Request](https://developer.mozilla.org/docs/Web/API/Request) 与 [Response](https://developer.mozilla.org/docs/Web/API/Response) API，为给定路由创建自定义请求处理程序。

```ts filename="route.ts" switcher
export async function GET() {
  return Response.json({ message: 'Hello World' })
}
```

```js filename="route.js" switcher
export async function GET() {
  return Response.json({ message: 'Hello World' })
}
```

## API 参考 {#reference}

### HTTP 方法 {#http-methods}

**route** 文件允许为给定路由创建自定义请求处理程序。支持以下 [HTTP 方法](https://developer.mozilla.org/docs/Web/HTTP/Methods)：`GET`、`POST`、`PUT`、`PATCH`、`DELETE`、`HEAD` 和 `OPTIONS`。

```ts filename="route.ts" switcher
export async function GET(request: Request) {}

export async function HEAD(request: Request) {}

export async function POST(request: Request) {}

export async function PUT(request: Request) {}

export async function DELETE(request: Request) {}

export async function PATCH(request: Request) {}

// If `OPTIONS` is not defined, Next.js will automatically implement `OPTIONS` and set the appropriate Response `Allow` header depending on the other methods defined in the Route Handler.
export async function OPTIONS(request: Request) {}
```

```js filename="route.js" switcher
export async function GET(request) {}

export async function HEAD(request) {}

export async function POST(request) {}

export async function PUT(request) {}

export async function DELETE(request) {}

export async function PATCH(request) {}

// If `OPTIONS` is not defined, Next.js will automatically implement `OPTIONS` and set the appropriate Response `Allow` header depending on the other methods defined in the Route Handler.
export async function OPTIONS(request) {}
```

### 参数 {#parameters}

#### `request`（可选） {#request-optional}

`request` 对象是 [NextRequest](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/) 对象，它扩展了 Web [Request](https://developer.mozilla.org/docs/Web/API/Request) API。`NextRequest` 提供对传入请求的更多控制能力，包括便捷地访问 `cookies`，以及访问经过扩展和解析的 URL 对象 `nextUrl`。

```ts filename="route.ts" switcher
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const url = request.nextUrl
}
```

```js filename="route.js" switcher
export async function GET(request) {
  const url = request.nextUrl
}
```

#### `context`（可选） {#context-optional}

- **`params`**：一个 Promise，兑现为包含当前路由的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。

```ts filename="app/dashboard/[team]/route.ts" switcher
export async function GET(
  request: Request,
  { params }: { params: Promise<{ team: string }> }
) {
  const { team } = await params
}
```

```js filename="app/dashboard/[team]/route.js" switcher
export async function GET(request, { params }) {
  const { team } = await params
}
```

| 示例 | URL | `params` |
| --- | --- | --- |
| `app/dashboard/[team]/route.js` | `/dashboard/1` | `Promise<{ team: '1' }>` |
| `app/shop/[tag]/[item]/route.js` | `/shop/1/2` | `Promise<{ tag: '1', item: '2' }>` |
| `app/blog/[...slug]/route.js` | `/blog/1/2` | `Promise<{ slug: ['1', '2'] }>` |

### Route Context 辅助类型 {#route-context-helper}

可以使用 `RouteContext` 对 Route Handler 的 context 标注类型，从路由字面量中获得强类型的 `params`。`RouteContext` 是一个全局可用的辅助类型。

```ts filename="app/users/[id]/route.ts"
import type { NextRequest } from 'next/server'

export async function GET(_req: NextRequest, ctx: RouteContext<'/users/[id]'>) {
  const { id } = await ctx.params
  return Response.json({ id })
}
```

> **了解一下：**
>
> - 类型在运行 `next dev`、`next build` 或 `next typegen` 时生成。
> - 类型生成后，`RouteContext` 辅助类型全局可用，无需导入。
> - 路由字面量不包含[路由组](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/)文件夹。`app/(api)/users/[id]/route.ts` 的 context 类型应标注为 `RouteContext<'/users/[id]'>`。

## 示例 {#examples}

### Cookie {#cookies}

可以使用 `next/headers` 中的 [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/) 读取或设置 Cookie。

```ts filename="route.ts" switcher
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()

  const a = cookieStore.get('a')
  const b = cookieStore.set('b', '1')
  const c = cookieStore.delete('c')
}
```

```js filename="route.js" switcher
import { cookies } from 'next/headers'

export async function GET(request) {
  const cookieStore = await cookies()

  const a = cookieStore.get('a')
  const b = cookieStore.set('b', '1')
  const c = cookieStore.delete('c')
}
```

也可以返回一个设置了 [`Set-Cookie`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Set-Cookie) 响应头的新 `Response` 对象。

```ts filename="app/api/route.ts" switcher
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')

  return new Response('Hello, Next.js!', {
    status: 200,
    headers: { 'Set-Cookie': `token=${token.value}` },
  })
}
```

```js filename="app/api/route.js" switcher
import { cookies } from 'next/headers'

export async function GET(request) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')

  return new Response('Hello, Next.js!', {
    status: 200,
    headers: { 'Set-Cookie': `token=${token.value}` },
  })
}
```

还可以使用底层 Web API，从请求（[`NextRequest`](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/)）读取 Cookie：

```ts filename="app/api/route.ts" switcher
import { type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')
}
```

```js filename="app/api/route.js" switcher
export async function GET(request) {
  const token = request.cookies.get('token')
}
```

### HTTP 头 {#headers}

可以使用 `next/headers` 中的 [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 读取 HTTP 头。

```ts filename="route.ts" switcher
import { headers } from 'next/headers'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const headersList = await headers()
  const referer = headersList.get('referer')
}
```

```js filename="route.js" switcher
import { headers } from 'next/headers'

export async function GET(request) {
  const headersList = await headers()
  const referer = headersList.get('referer')
}
```

此 `headers` 实例为只读。要设置 HTTP 头，需要返回一个包含新 `headers` 的新 `Response` 对象。

```ts filename="app/api/route.ts" switcher
import { headers } from 'next/headers'

export async function GET(request: Request) {
  const headersList = await headers()
  const referer = headersList.get('referer')

  return new Response('Hello, Next.js!', {
    status: 200,
    headers: { referer: referer },
  })
}
```

```js filename="app/api/route.js" switcher
import { headers } from 'next/headers'

export async function GET(request) {
  const headersList = await headers()
  const referer = headersList.get('referer')

  return new Response('Hello, Next.js!', {
    status: 200,
    headers: { referer: referer },
  })
}
```

还可以使用底层 Web API，从请求（[`NextRequest`](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/)）读取 HTTP 头：

```ts filename="app/api/route.ts" switcher
import { type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
}
```

```js filename="app/api/route.js" switcher
export async function GET(request) {
  const requestHeaders = new Headers(request.headers)
}
```

### 重新验证缓存数据 {#revalidating-cached-data}

可以使用 [`revalidate` 路由片段配置](#segment-config-options)[重新验证缓存数据](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)。

```ts filename="app/posts/route.ts" switcher
export const revalidate = 60

export async function GET() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()

  return Response.json(posts)
}
```

```js filename="app/posts/route.js" switcher
export const revalidate = 60

export async function GET() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()

  return Response.json(posts)
}
```

#### 与 Cache Components 配合使用 {#with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，在单独的辅助函数中通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存数据，并利用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置重新验证的间隔。移除 Route Handler 中不受支持的 `revalidate` 导出项。

示例请参见[将 GET Route Handler 迁移至 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#route-handlers-get)。

### 重定向 {#redirects}

```ts filename="app/api/route.ts" switcher
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  redirect('https://nextjs.org/')
}
```

```js filename="app/api/route.js" switcher
import { redirect } from 'next/navigation'

export async function GET(request) {
  redirect('https://nextjs.org/')
}
```

### 动态路由段 {#dynamic-route-segments}

Route Handler 可以使用[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)从动态数据创建请求处理程序。

```ts filename="app/items/[slug]/route.ts" switcher
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params // 'a', 'b', or 'c'
}
```

```js filename="app/items/[slug]/route.js" switcher
export async function GET(request, { params }) {
  const { slug } = await params // 'a', 'b', or 'c'
}
```

| 路由 | 示例 URL | `params` |
| --- | --- | --- |
| `app/items/[slug]/route.js` | `/items/a` | `Promise<{ slug: 'a' }>` |
| `app/items/[slug]/route.js` | `/items/b` | `Promise<{ slug: 'b' }>` |
| `app/items/[slug]/route.js` | `/items/c` | `Promise<{ slug: 'c' }>` |

#### 使用 `generateStaticParams` 静态生成 {#static-generation-with-generatestaticparams}

可以将 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 与动态 Route Handler 配合使用，在构建时为指定 params 静态生成响应，同时在请求时动态处理其他 params。

使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，可以将 `generateStaticParams` 与 `use cache` 组合使用，从而同时为预渲染和运行时 params 启用数据缓存。

有关示例及详细信息，请参见[在 Route Handler 中使用 generateStaticParams](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/#with-route-handlers) 文档。

### URL 查询参数 {#url-query-parameters}

传给 Route Handler 的请求对象是一个 `NextRequest` 实例，其中包含[一些额外的便捷方法](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/#nexturl)，例如便于处理查询参数的方法。

```ts filename="app/api/search/route.ts" switcher
import { type NextRequest } from 'next/server'

export function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('query')
  // query is "hello" for /api/search?query=hello
}
```

```js filename="app/api/search/route.js" switcher
export function GET(request) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('query')
  // query is "hello" for /api/search?query=hello
}
```

### 流式传输 {#streaming}

流式传输常用于大语言模型（LLM）生成的 AI 内容。以下示例使用 AI SDK 接收 UI 消息并流式传输聊天响应。该示例需要 `ai` 和 `@ai-sdk/openai` 包，以及 `OPENAI_API_KEY` 环境变量。

```ts filename="app/api/chat/route.ts" switcher
import { openai } from '@ai-sdk/openai'
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()
  const result = streamText({
    model: openai('gpt-6-astra'),
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
```

```js filename="app/api/chat/route.js" switcher
import { openai } from '@ai-sdk/openai'
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from 'ai'

export async function POST(req) {
  const { messages } = await req.json()
  const result = streamText({
    model: openai('gpt-6-astra'),
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
```

> **了解一下：** 请求达到 [`maxDuration`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/maxDuration/) 后，流式响应会结束；如果客户端断开连接，将丢失响应的剩余部分。对于运行时间更长，或输出必须在崩溃或页面刷新后得到保留的 AI Agent，请将 Agent 作为[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)运行。参见 Workflow SDK 文档中的 [AI Agent](https://workflow-sdk.dev/docs/ai)。

有关配置与完整聊天 UI，请参见 [AI SDK Next.js App Router 指南](https://ai-sdk.dev/docs/getting-started/nextjs-app-router)。

如果希望通过 Vercel AI Gateway 从模型流式获取纯文本响应，请参见[如何调用 AI 模型](/zh-doc-nextjs/docs/app/guides/ai-models/)。

还可以直接使用 [Web Streams API](https://developer.mozilla.org/docs/Web/API/Streams_API) 流式传输响应。向 `Response` 构造函数传入一个 `ReadableStream`：

```ts filename="app/api/route.ts" switcher
// https://developer.mozilla.org/docs/Web/API/ReadableStream#convert_an_iterator_or_async_iterator_to_a_stream
function iteratorToStream(iterator: any) {
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next()

      if (done) {
        controller.close()
      } else {
        controller.enqueue(value)
      }
    },
  })
}

function sleep(time: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, time)
  })
}

const encoder = new TextEncoder()

async function* makeIterator() {
  yield encoder.encode('<p>One</p>')
  await sleep(200)
  yield encoder.encode('<p>Two</p>')
  await sleep(200)
  yield encoder.encode('<p>Three</p>')
}

export async function GET() {
  const iterator = makeIterator()
  const stream = iteratorToStream(iterator)

  return new Response(stream)
}
```

```js filename="app/api/route.js" switcher
// https://developer.mozilla.org/docs/Web/API/ReadableStream#convert_async_iterator_to_stream
function iteratorToStream(iterator) {
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next()

      if (done) {
        controller.close()
      } else {
        controller.enqueue(value)
      }
    },
  })
}

function sleep(time) {
  return new Promise((resolve) => {
    setTimeout(resolve, time)
  })
}

const encoder = new TextEncoder()

async function* makeIterator() {
  yield encoder.encode('<p>One</p>')
  await sleep(200)
  yield encoder.encode('<p>Two</p>')
  await sleep(200)
  yield encoder.encode('<p>Three</p>')
}

export async function GET() {
  const iterator = makeIterator()
  const stream = iteratorToStream(iterator)

  return new Response(stream)
}
```

### 请求体 {#request-body}

可以使用标准 Web API 方法读取 `Request` 的请求体：

```ts filename="app/items/route.ts" switcher
export async function POST(request: Request) {
  const res = await request.json()
  return Response.json({ res })
}
```

```js filename="app/items/route.js" switcher
export async function POST(request) {
  const res = await request.json()
  return Response.json({ res })
}
```

### 请求体 FormData {#request-body-formdata}

可以使用 `request.formData()` 函数读取 `FormData`：

```ts filename="app/items/route.ts" switcher
export async function POST(request: Request) {
  const formData = await request.formData()
  const name = formData.get('name')
  const email = formData.get('email')
  return Response.json({ name, email })
}
```

```js filename="app/items/route.js" switcher
export async function POST(request) {
  const formData = await request.formData()
  const name = formData.get('name')
  const email = formData.get('email')
  return Response.json({ name, email })
}
```

由于 `formData` 数据均为字符串，可以考虑使用 [`zod-form-data`](https://www.npmjs.com/zod-form-data) 验证请求，并以所需格式（例如 `number`）获取数据。

### CORS {#cors}

可以使用标准 Web API 方法为特定 Route Handler 设置 CORS HTTP 头：

```ts filename="app/api/route.ts" switcher
export async function GET(request: Request) {
  return new Response('Hello, Next.js!', {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}
```

```js filename="app/api/route.js" switcher
export async function GET(request) {
  return new Response('Hello, Next.js!', {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}
```

> **了解一下：**
>
> - 要为多个 Route Handler 添加 CORS HTTP 头，可以使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#cors) 或 [`next.config.js` 文件](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/#cors)。

### Webhook {#webhooks}

可以使用 Route Handler 接收第三方服务发送的 Webhook：

```ts filename="app/api/route.ts" switcher
export async function POST(request: Request) {
  try {
    const text = await request.text()
    // Process the webhook payload
  } catch (error) {
    return new Response(`Webhook error: ${error.message}`, {
      status: 400,
    })
  }

  return new Response('Success!', {
    status: 200,
  })
}
```

```js filename="app/api/route.js" switcher
export async function POST(request) {
  try {
    const text = await request.text()
    // Process the webhook payload
  } catch (error) {
    return new Response(`Webhook error: ${error.message}`, {
      status: 400,
    })
  }

  return new Response('Success!', {
    status: 200,
  })
}
```

值得注意的是，与 Pages Router 的 API Routes 不同，不需要使用 `bodyParser` 或提供任何额外配置。

### 非 UI 响应 {#non-ui-responses}

可以使用 Route Handler 返回非 UI 内容。请注意，[`sitemap.xml`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/#generating-a-sitemap-using-code-js-ts)、[`robots.txt`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/#generate-a-robots-file)、[应用图标](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#generate-icons-using-code-js-ts-tsx)及 [Open Graph 图像](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/) 都具有内置支持。

```ts filename="app/rss.xml/route.ts" switcher
export async function GET() {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">

<channel>
  <title>Next.js Documentation</title>
  <link>https://nextjs.org/docs</link>
  <description>The React Framework for the Web</description>
</channel>

</rss>`,
    {
      headers: {
        'Content-Type': 'text/xml',
      },
    }
  )
}
```

```js filename="app/rss.xml/route.js" switcher
export async function GET() {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">

<channel>
  <title>Next.js Documentation</title>
  <link>https://nextjs.org/docs</link>
  <description>The React Framework for the Web</description>
</channel>

</rss>`,
    {
      headers: {
        'Content-Type': 'text/xml',
      },
    }
  )
}
```

### 路由片段配置选项 {#segment-config-options}

Route Handler 使用与页面和布局相同的[路由片段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)。

```ts filename="app/items/route.ts" switcher
export const dynamic = 'auto'
export const dynamicParams = true
export const revalidate = false
export const fetchCache = 'auto'
export const runtime = 'nodejs'
export const preferredRegion = 'auto' // deprecated
```

```js filename="app/items/route.js" switcher
export const dynamic = 'auto'
export const dynamicParams = true
export const revalidate = false
export const fetchCache = 'auto'
export const runtime = 'nodejs'
export const preferredRegion = 'auto' // deprecated
```

更多详情请参见 [API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)。

Cache Components 不支持上述 `dynamic`、`dynamicParams`、`revalidate`、`fetchCache` 或 `runtime` 导出项。缓存相关信息参见[使用 Cache Components 重新验证](#with-cache-components)，运行时要求参见[迁移 `runtime` 配置](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#runtime--edge)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0-RC` | `context.params` 现在为 Promise。提供 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150)。 |
| `v15.0.0-RC` | `GET` Handler 的默认缓存行为从静态改为动态。 |
| `v13.2.0` | 引入 Route Handler。 |
