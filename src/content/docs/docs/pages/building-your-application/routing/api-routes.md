---
title: "API Routes"
slug: "docs/pages/building-your-application/routing/api-routes"
original: "https://nextjs.org/docs/pages/building-your-application/routing/api-routes"
sourceHash: "0aaddd7825b3e3df30da6a3d17ba05ce48503f4283dbc54f816e6ae5aa90b6d5"
---

:::details[示例]

- [API Routes 请求辅助方法](https://github.com/vercel/next.js/tree/canary/examples/api-routes-middleware)
- [API Routes 与 GraphQL](https://github.com/vercel/next.js/tree/canary/examples/api-routes-graphql)
- [API Routes 与 REST](https://github.com/vercel/next.js/tree/canary/examples/api-routes-rest)
- [API Routes 与 CORS](https://github.com/vercel/next.js/tree/canary/examples/api-routes-cors)

:::

> **值得了解**：如果使用 App Router，可以使用 [Server Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) 或 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 来代替 API Routes。

API Routes 提供了使用 Next.js 构建**公开 API** 的解决方案。

`pages/api` 文件夹中的任何文件都将映射到 `/api/*`，并被视为 API 端点，而不是 `page`。它们是仅在服务端使用的 bundle，不会增加客户端 bundle 的体积。

例如，以下 API Route 返回状态码为 `200` 的 JSON 响应：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

type ResponseData = {
  message: string
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

```js filename="pages/api/hello.js" switcher
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

> **值得了解**：
>
> - API Routes [不指定 CORS 响应头](https://developer.mozilla.org/docs/Web/HTTP/CORS)，意味着默认**仅限同源**。可以通过使用 [CORS 请求辅助方法](https://github.com/vercel/next.js/tree/canary/examples/api-routes-cors) 包裹请求处理器来自定义这种行为。
> - API Routes 无法用于[静态导出](/zh-doc-nextjs/docs/pages/guides/static-exports/)。不过 App Router 中的 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 可以。
> - API Routes 会受到 `next.config.js` 中的 [`pageExtensions` 配置](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/pageExtensions/)影响。

## 参数 {#parameters}

```tsx
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // ...
}
```

- `req`：[http.IncomingMessage](https://nodejs.org/api/http.html#class-httpincomingmessage) 的实例。
- `res`：[http.ServerResponse](https://nodejs.org/api/http.html#class-httpserverresponse) 的实例。

## HTTP 方法 {#http-methods}

要在 API Route 中处理不同的 HTTP 方法，可以像这样在请求处理器中使用 `req.method`：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // Process a POST request
  } else {
    // Handle any other HTTP method
  }
}
```

```js filename="pages/api/hello.js" switcher
export default function handler(req, res) {
  if (req.method === 'POST') {
    // Process a POST request
  } else {
    // Handle any other HTTP method
  }
}
```

## 请求辅助方法 {#request-helpers}

API Routes 提供内置请求辅助方法，用于解析传入请求（`req`）：

- `req.cookies`：包含请求发送的 Cookie 的对象。默认为 `{}`。
- `req.query`：包含[查询字符串](https://en.wikipedia.org/wiki/Query_string)的对象。默认为 `{}`。
- `req.body`：根据 `content-type` 解析请求体后得到的对象；如果未发送请求体，则为 `null`。

### 自定义配置 {#custom-config}

每个 API Route 都可以导出一个 `config` 对象，用于更改默认配置，默认配置如下所示：

```js
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
  // Specifies the maximum allowed duration for this function to execute (in seconds)
  maxDuration: 5,
}
```

`bodyParser` 自动启用。如果希望以 `Stream` 形式或通过 [`raw-body`](https://www.npmjs.com/package/raw-body)读取请求体，可以将它设置为 `false`。

禁用自动 `bodyParser` 的一个使用场景是验证 **Webhook** 请求的原始请求体，例如[来自 GitHub 的 Webhook](https://docs.github.com/en/developers/webhooks-and-events/webhooks/securing-your-webhooks#validating-payloads-from-github)。

```js
export const config = {
  api: {
    bodyParser: false,
  },
}
```

`bodyParser.sizeLimit` 是解析后请求体所允许的最大大小，可以使用 [bytes](https://github.com/visionmedia/bytes.js) 支持的任意格式，例如：

```js
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '500kb',
    },
  },
}
```

`externalResolver` 是一个显式标志，用来告诉服务器该路由正在由 *express* 或 *connect* 等外部解析器处理。启用该选项会禁用请求未被处理完成时的警告。

```js
export const config = {
  api: {
    externalResolver: true,
  },
}
```

`responseLimit` 自动启用。当 API Route 的响应体超过 4MB 时会发出警告。

如果没有在无服务器环境中使用 Next.js，并且了解不使用 CDN 或专用媒体托管服务所产生的性能影响，则可以将此限制设置为 `false`。

```js
export const config = {
  api: {
    responseLimit: false,
  },
}
```

`responseLimit` 还可以接受字节数或 `bytes` 支持的任何字符串格式，例如 `1000`、`'500kb'` 或 `'3mb'`。该值为发出警告之前允许的最大响应大小，默认为 4MB（见上文）。

```js
export const config = {
  api: {
    responseLimit: '8mb',
  },
}
```

## 响应辅助方法 {#response-helpers}

[Server Response 对象](https://nodejs.org/api/http.html#http_class_http_serverresponse)（通常简称为 `res`）包含一组类似 Express.js 的辅助方法，用以改善开发体验，并加快创建新 API 端点的速度。

包含的辅助方法有：

- `res.status(code)`：设置状态码的函数。`code` 必须是有效的 [HTTP 状态码](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes)。
- `res.json(body)`：发送 JSON 响应。`body` 必须是[可序列化的对象](https://developer.mozilla.org/docs/Glossary/Serialization)。
- `res.send(body)`：发送 HTTP 响应。`body` 可以是 `string`、`object` 或 `Buffer`。
- `res.redirect([status,] path)`：重定向到指定路径或 URL。`status` 必须是有效的 [HTTP 状态码](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes)。如未指定，`status` 默认为 `307`（临时重定向）。
- `res.revalidate(urlPath)`：使用 `getStaticProps` [按需重新验证页面](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/#on-demand-validation-with-resrevalidate)。`urlPath` 必须为 `string`。

### 设置响应状态码 {#setting-the-status-code-of-a-response}

向客户端返回响应时，可以设置响应的状态码。

以下示例将响应状态码设为 `200`（`OK`），并以 JSON 响应的形式返回 `message` 属性，其值为 `Hello from Next.js!`：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

type ResponseData = {
  message: string
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

```js filename="pages/api/hello.js" switcher
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

### 发送 JSON 响应 {#sending-a-json-response}

向客户端返回响应时，可以发送 JSON 响应，响应必须是[可序列化的对象](https://developer.mozilla.org/docs/Glossary/Serialization)。

在实际应用中，你可能希望根据请求端点的处理结果告知客户端请求状态。

以下示例返回状态码 `200`（`OK`）及异步操作结果的 JSON 响应。它包含在 try catch 语句块中，以处理可能发生的任何错误，并在捕获错误时向客户端返回适当的状态码和错误消息：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const result = await someAsyncOperation()
    res.status(200).json({ result })
  } catch (err) {
    res.status(500).json({ error: 'failed to load data' })
  }
}
```

```js filename="pages/api/hello.js" switcher
export default async function handler(req, res) {
  try {
    const result = await someAsyncOperation()
    res.status(200).json({ result })
  } catch (err) {
    res.status(500).json({ error: 'failed to load data' })
  }
}
```

### 发送 HTTP 响应 {#sending-an-http-response}

发送 HTTP 响应的方式与发送 JSON 响应相同。唯一的区别是响应体可以是 `string`、`object` 或 `Buffer`。

以下示例发送一个状态码为 `200`（`OK`）的 HTTP 响应，以及异步操作的结果。

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const result = await someAsyncOperation()
    res.status(200).send({ result })
  } catch (err) {
    res.status(500).send({ error: 'failed to fetch data' })
  }
}
```

```js filename="pages/api/hello.js" switcher
export default async function handler(req, res) {
  try {
    const result = await someAsyncOperation()
    res.status(200).send({ result })
  } catch (err) {
    res.status(500).send({ error: 'failed to fetch data' })
  }
}
```

### 重定向至指定路径或 URL {#redirects-to-a-specified-path-or-url}

以表单为例，你可能希望在客户端提交表单后，将其重定向到指定的路径或 URL。

以下示例在成功提交表单后将客户端重定向至 `/` 路径：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { name, message } = req.body

  try {
    await handleFormInputAsync({ name, message })
    res.redirect(307, '/')
  } catch (err) {
    res.status(500).send({ error: 'failed to fetch data' })
  }
}
```

```js filename="pages/api/hello.js" switcher
export default async function handler(req, res) {
  const { name, message } = req.body

  try {
    await handleFormInputAsync({ name, message })
    res.redirect(307, '/')
  } catch (err) {
    res.status(500).send({ error: 'failed to fetch data' })
  }
}
```

### 添加 TypeScript 类型 {#adding-typescript-types}

可以从 `next` 导入 `NextApiRequest` 和 `NextApiResponse` 类型来提高 API Routes 的类型安全性，除此之外，还可以为响应数据定义类型：

```ts
import type { NextApiRequest, NextApiResponse } from 'next'

type ResponseData = {
  message: string
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

> **值得了解**：`NextApiRequest` 的请求体类型为 `any`，因为客户端可以包含任意 payload。应在使用之前，在运行时验证请求体的类型/结构。

## 动态 API Routes {#dynamic-api-routes}

API Routes 支持[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)，遵循与 `pages/` 相同的文件命名规则。

```ts filename="pages/api/post/[pid].ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { pid } = req.query
  res.end(`Post: ${pid}`)
}
```

```js filename="pages/api/post/[pid].js" switcher
export default function handler(req, res) {
  const { pid } = req.query
  res.end(`Post: ${pid}`)
}
```

现在，请求 `/api/post/abc` 将返回文本：`Post: abc`。

### 捕获所有路径的 API Routes {#catch-all-api-routes}

可以通过在方括号内添加三个点（`...`）扩展 API Routes，使其捕获所有路径。例如：

- `pages/api/post/[...slug].js` 会匹配 `/api/post/a`，并匹配 `/api/post/a/b`、`/api/post/a/b/c` 等。

> **值得了解**：你可以使用 `slug` 以外的名称，如 `[...param]`。

匹配到的参数会作为查询参数（示例中的 `slug`）传给页面，并且始终是数组，因此路径 `/api/post/a` 将具有如下 `query` 对象：

```json
{ "slug": ["a"] }
```

而在 `/api/post/a/b` 以及任何其他匹配路径的情况下，新的参数都会被添加到数组中，如下所示：

```json
{ "slug": ["a", "b"] }
```

例如：

```ts filename="pages/api/post/[...slug].ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { slug } = req.query
  res.end(`Post: ${slug.join(', ')}`)
}
```

```js filename="pages/api/post/[...slug].js" switcher
export default function handler(req, res) {
  const { slug } = req.query
  res.end(`Post: ${slug.join(', ')}`)
}
```

现在，请求 `/api/post/a/b/c` 将返回文本：`Post: a, b, c`。

### 可选的捕获所有路径 API Routes {#optional-catch-all-api-routes}

可以将参数放在双层方括号中（`[[...slug]]`），使捕获所有路径的路由成为可选的。

例如，`pages/api/post/[[...slug]].js` 将匹配 `/api/post`、`/api/post/a`、`/api/post/a/b` 等。

捕获所有路径与可选捕获所有路径路由的主要区别在于，可选形式也会匹配不含参数的路由（上述示例中的 `/api/post`）。

`query` 对象如下所示：

```json
{ } // GET `/api/post` (empty object)
{ "slug": ["a"] } // `GET /api/post/a` (single-element array)
{ "slug": ["a", "b"] } // `GET /api/post/a/b` (multi-element array)
```

### 注意事项 {#caveats}

- 预定义的 API Routes 优先于动态 API Routes，动态 API Routes 优先于捕获所有路径的 API Routes。请看以下示例：
  - `pages/api/post/create.js`：会匹配 `/api/post/create`。
  - `pages/api/post/[pid].js`：会匹配 `/api/post/1`、`/api/post/abc` 等。但不会匹配 `/api/post/create`。
  - `pages/api/post/[...slug].js`：会匹配 `/api/post/1/2`、`/api/post/a/b/c` 等。但不会匹配 `/api/post/create`、`/api/post/abc`。

## 流式响应 {#streaming-responses}

虽然 Pages Router 确实支持使用 API Routes 发送流式响应，但如果使用 Next.js 14 或更高版本，我们推荐逐步采用 App Router 并使用 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)。

以下是使用 `writeHead` 从 API Route 返回流式响应的方法：

```ts filename="pages/api/hello.ts" switcher
import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
  })
  let i = 0
  while (i < 10) {
    res.write(`data: ${i}\n\n`)
    i++
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  res.end()
}
```

```js filename="pages/api/hello.js" switcher
export default async function handler(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
  })
  let i = 0
  while (i < 10) {
    res.write(`data: ${i}\n\n`)
    i++
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  res.end()
}
```
