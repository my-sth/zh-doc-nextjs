---
title: "前端的后端（BFF）"
slug: "docs/app/guides/backend-for-frontend"
original: "https://nextjs.org/docs/app/guides/backend-for-frontend"
sourceHash: "314a8322d421460e14df55d3ef6304a098e4c371f86f1a6933890a76a09254be"
---

Next.js 支持“Backend for Frontend”（BFF，服务于前端的后端）模式。你可以创建公开端点来处理 HTTP 请求，返回任意内容类型，而不仅仅是 HTML。还可以访问数据源，并执行更新远端数据等副作用操作。

如果你正在启动新项目，使用带有 `--api` 标志的 `create-next-app`，会在新项目的 `app/` 目录中自动加入一个示例 `route.ts`，演示如何创建 API 端点。

```bash package="pnpm"
pnpm create next-app --api
```

```bash package="npm"
npx create-next-app@latest --api
```

```bash package="yarn"
yarn create next-app --api
```

```bash package="bun"
bun create next-app --api
```

:::info[提示]
Next.js 的后端能力并不能完全替代后端。它提供了一个 API 层：

- 可通过公网访问
- 处理任意 HTTP 请求
- 可返回任何内容类型
:::

实现这一模式可以使用：

- [路由处理函数（Route Handlers）](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)
- Pages Router 中的 [API Routes](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)

## 公开端点 {#public-endpoints}

路由处理函数是公开的 HTTP 端点，任何客户端都可以访问。

使用 `route.ts` 或 `route.js` 文件约定创建路由处理函数：

```ts filename="/app/api/route.ts" switcher
export function GET(request: Request) {}
```

```js filename="/app/api/route.js" switcher
export function GET(request) {}
```

这会处理发送至 `/api` 的 `GET` 请求。

对于可能抛出异常的操作，使用 `try/catch` 代码块：

```ts filename="/app/api/route.ts" switcher
import { submit } from '@/lib/submit'

export async function POST(request: Request) {
  try {
    await submit(request)
    return new Response(null, { status: 204 })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected error'

    return new Response(message, { status: 500 })
  }
}
```

```js filename="/app/api/route.js" switcher
import { submit } from '@/lib/submit'

export async function POST(request) {
  try {
    await submit(request)
    return new Response(null, { status: 204 })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected error'

    return new Response(message, { status: 500 })
  }
}
```

避免在发送给客户端的错误消息中暴露敏感信息。

要限制访问，请实现身份验证和授权。参见[身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)。

## 内容类型 {#content-types}

路由处理函数允许提供非 UI 响应，包括 JSON、XML、图片、文件和纯文本。

Next.js 通过文件约定支持常见端点：

- [`sitemap.xml`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)
- [`opengraph-image.jpg`、`twitter-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)
- [favicon、app icon 和 apple-icon](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)
- [`manifest.json`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/manifest/)
- [`robots.txt`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/)

也可以自行定义，例如：

- `llms.txt`
- `rss.xml`
- `.well-known`

例如，`app/rss.xml/route.ts` 创建了用于 `rss.xml` 的路由处理函数。

```ts filename="/app/rss.xml/route.ts" switcher
export async function GET(request: Request) {
  const rssResponse = await fetch(/* rss endpoint */)
  const rssData = await rssResponse.json()

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
 <title>${rssData.title}</title>
 <description>${rssData.description}</description>
 <link>${rssData.link}</link>
 <copyright>${rssData.copyright}</copyright>
 ${rssData.items.map((item) => {
   return `<item>
    <title>${item.title}</title>
    <description>${item.description}</description>
    <link>${item.link}</link>
    <pubDate>${item.publishDate}</pubDate>
    <guid isPermaLink="false">${item.guid}</guid>
 </item>`
 })}
</channel>
</rss>`

  const headers = new Headers({ 'content-type': 'application/xml' })

  return new Response(rssFeed, { headers })
}
```

```js filename="/app/rss.xml/route.js" switcher
export async function GET(request) {
  const rssResponse = await fetch(/* rss endpoint */)
  const rssData = await rssResponse.json()

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
 <title>${rssData.title}</title>
 <description>${rssData.description}</description>
 <link>${rssData.link}</link>
 <copyright>${rssData.copyright}</copyright>
 ${rssData.items.map((item) => {
   return `<item>
    <title>${item.title}</title>
    <description>${item.description}</description>
    <link>${item.link}</link>
    <pubDate>${item.publishDate}</pubDate>
    <guid isPermaLink="false">${item.guid}</guid>
 </item>`
 })}
</channel>
</rss>`

  const headers = new Headers({ 'content-type': 'application/xml' })

  return new Response(rssFeed, { headers })
}
```

请对生成标记所使用的所有输入进行清理。

### 内容协商 {#content-negotiation}

你可以使用支持请求头匹配的[重写（rewrites）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)，根据请求的 `Accept` 头，在同一个 URL 下提供不同内容类型。这称为[内容协商](https://developer.mozilla.org/en-US/docs/Web/HTTP/Content_negotiation)。

例如，文档站点可以通过相同的 `/docs/…` URL 向浏览器提供 HTML 页面，向 AI Agent 提供原始 Markdown。

**1. 配置匹配 `Accept` 头的重写：**

```js filename="next.config.js"
module.exports = {
  async rewrites() {
    return [
      {
        source: '/docs/:slug*',
        destination: '/docs/md/:slug*',
        has: [
          {
            type: 'header',
            key: 'accept',
            value: '(.*)text/markdown(.*)',
          },
        ],
      },
    ]
  },
}
```

当发送到 `/docs/getting-started` 的请求包含 `Accept: text/markdown` 时，重写会将该请求路由到 `/docs/md/getting-started`。该路径下的路由处理函数返回 Markdown 响应。如果客户端未在 `Accept` 头中发送 `text/markdown`，则仍会收到普通的 HTML 页面。

**2. 创建用于返回 Markdown 响应的路由处理函数：**

```ts filename="app/docs/md/[...slug]/route.ts" switcher
import { getDocsMd, generateDocsStaticParams } from '@/lib/docs'

export async function generateStaticParams() {
  return generateDocsStaticParams()
}

export async function GET(_: Request, ctx: RouteContext<'/docs/md/[...slug]'>) {
  const { slug } = await ctx.params
  const mdDoc = await getDocsMd({ slug })

  if (mdDoc == null) {
    return new Response(null, { status: 404 })
  }

  return new Response(mdDoc, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    },
  })
}
```

```js filename="app/docs/md/[...slug]/route.js" switcher
import { getDocsMd, generateDocsStaticParams } from '@/lib/docs'

export async function generateStaticParams() {
  return generateDocsStaticParams()
}

export async function GET(_, { params }) {
  const { slug } = await params
  const mdDoc = await getDocsMd({ slug })

  if (mdDoc == null) {
    return new Response(null, { status: 404 })
  }

  return new Response(mdDoc, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    },
  })
}
```

[`Vary: Accept`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Vary) 响应头告诉缓存系统，响应体取决于 `Accept` 请求头。如果没有该响应头，共享缓存可能向浏览器提供缓存的 Markdown 响应（反之亦然）。多数托管供应商已将 `Accept` 头纳入缓存键，但显式设置 `Vary` 可以确保所有 CDN 与代理缓存都能正确处理。

`generateStaticParams` 允许在构建时预渲染 Markdown 变体，使其可直接从边缘节点提供，而无需每次请求都访问源站服务器。

**3. 使用 `curl` 测试：**

```bash
# Returns Markdown
curl -H "Accept: text/markdown" https://example.com/docs/getting-started

# Returns the normal HTML page
curl https://example.com/docs/getting-started
```

:::info[提示]
- 不通过重写也可以直接访问 `/docs/md/...` 路由。如果希望仅通过重写提供该路由，可以使用 [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 阻止不包含预期 `Accept` 头的直接请求。
- 对于更复杂的内容协商逻辑，可以使用 [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 代替重写，以获得更大的灵活性。
:::

### 读取请求载荷 {#consuming-request-payloads}

使用 Request 的[实例方法](https://developer.mozilla.org/en-US/docs/Web/API/Request#instance_methods)，如 `.json()`、`.formData()` 或 `.text()`，访问请求体。

`GET` 和 `HEAD` 请求不携带请求体。

```ts filename="/app/api/echo-body/route.ts" switcher
export async function POST(request: Request) {
  const res = await request.json()
  return Response.json({ res })
}
```

```js filename="/app/api/echo-body/route.js" switcher
export async function POST(request) {
  const res = await request.json()
  return Response.json({ res })
}
```

:::info[提示]
将数据传递给其他系统之前，先进行校验。
:::

```ts filename="/app/api/send-email/route.ts" switcher
import { sendMail, validateInputs } from '@/lib/email-transporter'

export async function POST(request: Request) {
  const formData = await request.formData()
  const email = formData.get('email')
  const contents = formData.get('contents')

  try {
    await validateInputs({ email, contents })
    const info = await sendMail({ email, contents })

    return Response.json({ messageId: info.messageId })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected exception'

    return new Response(message, { status: 500 })
  }
}
```

```js filename="/app/api/send-email/route.js" switcher
import { sendMail, validateInputs } from '@/lib/email-transporter'

export async function POST(request) {
  const formData = await request.formData()
  const email = formData.get('email')
  const contents = formData.get('contents')

  try {
    await validateInputs({ email, contents })
    const info = await sendMail({ email, contents })

    return Response.json({ messageId: info.messageId })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected exception'

    return new Response(message, { status: 500 })
  }
}
```

请求体只能读取一次。如需再次读取，请克隆请求：

```ts filename="/app/api/clone/route.ts" switcher
export async function POST(request: Request) {
  try {
    const clonedRequest = request.clone()

    await request.text()
    await clonedRequest.text()
    await request.text() // Throws error

    return new Response(null, { status: 204 })
  } catch {
    return new Response(null, { status: 500 })
  }
}
```

```js filename="/app/api/clone/route.js" switcher
export async function POST(request) {
  try {
    const clonedRequest = request.clone()

    await request.text()
    await clonedRequest.text()
    await request.text() // Throws error

    return new Response(null, { status: 204 })
  } catch {
    return new Response(null, { status: 500 })
  }
}
```

## 处理文件 {#handling-files}

Next.js 不会替你存储上传的文件。对于无服务器及多实例托管环境，每个实例都有自己的临时文件系统，参见[部署环境](#deployment-environment)。此外，`next start` 只会提供启动时已经位于 `public` 中的文件。

要处理文件上传，并提供动态生成的文件，请使用专用存储服务。

上传和提供文件时，通常需要检查用户是否有权访问该资源，参见[身份验证](/zh-doc-nextjs/docs/app/guides/authentication/)及[访问受保护的资源](#access-to-protected-resources)。以下示例使用返回当前会话的 `auth()` 辅助函数，以及代表所用存储供应商 SDK 的 `storage` 辅助函数。

### 直接上传至存储服务 {#upload-directly-to-storage}

推荐将文件从浏览器直接上传至存储供应商，因为文件不必经过 Next.js：

1. 客户端向应用请求上传 URL，例如通过 Server Action。
2. 在服务端验证用户身份，并利用存储供应商的 SDK 创建一个短期有效、预先授权的上传 URL。许多对象存储服务将其称为预签名 URL 或签名 URL。
3. 客户端使用 `fetch` 将文件直接发送到该 URL。
4. 客户端可以选择通知应用上传已完成，以便记录。

由于浏览器将文件发送至不同的源，存储服务必须通过 [CORS](https://developer.mozilla.org/docs/Web/HTTP/CORS) 允许来自应用源的上传，否则浏览器会阻止请求。请查阅所用存储供应商的文档，了解如何创建上传 URL 和配置 CORS。

### 在路由处理函数中接收上传 {#receive-uploads-in-a-route-handler}

当文件必须经过你的服务器时，应在数据到达时，将 [`request.body`](https://developer.mozilla.org/docs/Web/API/Request/body) 以流的方式传输至目标位置，而不是使用 `request.formData()` 将整个请求体读入内存。客户端应直接将 `File` 作为请求体发送，而非 `FormData`。

```ts filename="app/api/upload/route.ts"
import { auth } from '@/lib/auth'
import { storage } from '@/lib/storage'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const id = crypto.randomUUID()
  await storage.upload(id, request.body)

  return Response.json({ id })
}
```

文件名由服务端生成，而不信任客户端提供的值。记录文件的所有者，以便在提供文件之前进行检查，并拒绝超过大小限制的请求体，参见[校验载荷](#verify-payloads)。

[Proxy](#proxy) 会缓冲请求体，并在其超过限制时截断。如果此路由会经过 Proxy，请参见该节中的提示。

### 使用 Server Actions 处理小文件 {#server-actions-for-small-files}

文件通过 [`FormData`](https://developer.mozilla.org/docs/Web/API/FormData) 提交给 Server Action，并以 [`File`](https://developer.mozilla.org/docs/Web/API/File) 的形式到达。参见[表单](/zh-doc-nextjs/docs/app/guides/forms/)，了解如何向 Server Action 提交表单。整个文件都保存在内存中，且请求体的默认大小上限为 1MB，参见 [`serverActions.bodySizeLimit`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/#bodysizelimit)。对于较大的文件，请直接上传至存储服务，或使用路由处理函数。

```ts filename="app/actions.ts"
'use server'

import { auth } from '@/lib/auth'
import { storage } from '@/lib/storage'

export async function uploadAvatar(formData: FormData) {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  const file = formData.get('avatar')
  if (!(file instanceof File)) return

  await storage.upload(crypto.randomUUID(), file)
}
```

### 提供文件 {#serve-files}

`public` 目录下的文件由 Next.js 自动提供。需要访问权限检查或在构建后创建的文件（例如用户上传文件）应使用路由处理函数提供。真正保护文件的是所有权检查，而不是难以猜测的文件名：`getAuthorizedUpload` 仅在当前用户拥有该上传文件时返回它，因此 `404` 不会泄露文件是否存在。文件从存储服务以流的方式传输至响应：

```ts filename="app/api/files/[id]/route.ts"
import { getAuthorizedUpload } from '@/lib/uploads'
import { storage } from '@/lib/storage'

export async function GET(_: Request, ctx: RouteContext<'/api/files/[id]'>) {
  const { id } = await ctx.params
  const upload = await getAuthorizedUpload(id)
  if (!upload) {
    return new Response('Not found', { status: 404 })
  }

  const file = await storage.download(upload.id)
  return new Response(file, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment',
    },
  })
}
```

将 [`Content-Disposition`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Content-Disposition) 头设置为 `attachment`，会告知浏览器下载文件而不是显示文件，从而避免上传的 HTML 或 SVG 文件在应用中执行脚本。

## 操作数据 {#manipulating-data}

路由处理函数可以转换、过滤以及聚合来自一个或多个数据源的数据。这样既可以让逻辑远离前端，又能避免暴露内部系统。

还可以将繁重的计算转移到服务端，减少客户端的电量和数据消耗。

```ts file="/app/api/weather/route.ts" switcher
import { parseWeatherData } from '@/lib/weather'

export async function POST(request: Request) {
  const body = await request.json()
  const searchParams = new URLSearchParams({ lat: body.lat, lng: body.lng })

  try {
    const weatherResponse = await fetch(`${weatherEndpoint}?${searchParams}`)

    if (!weatherResponse.ok) {
      /* handle error */
    }

    const weatherData = await weatherResponse.text()
    const payload = parseWeatherData.asJSON(weatherData)

    return new Response(payload, { status: 200 })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected exception'

    return new Response(message, { status: 500 })
  }
}
```

```js file="/app/api/weather/route.js" switcher
import { parseWeatherData } from '@/lib/weather'

export async function POST(request) {
  const body = await request.json()
  const searchParams = new URLSearchParams({ lat: body.lat, lng: body.lng })

  try {
    const weatherResponse = await fetch(`${weatherEndpoint}?${searchParams}`)

    if (!weatherResponse.ok) {
      /* handle error */
    }

    const weatherData = await weatherResponse.text()
    const payload = parseWeatherData.asJSON(weatherData)

    return new Response(payload, { status: 200 })
  } catch (reason) {
    const message =
      reason instanceof Error ? reason.message : 'Unexpected exception'

    return new Response(message, { status: 500 })
  }
}
```

:::info[提示]
此示例使用 `POST`，避免将地理位置数据放入 URL。`GET` 请求可能被缓存或记录日志，从而暴露敏感信息。
:::

## 代理请求到后端 {#proxying-to-a-backend}
要将请求转发至另一个后端，可使用 `next.config.js` 中的 [`rewrites`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)，或 [`proxy` 重写](#proxy)。当需要校验请求、向后端进行身份验证或转换后端响应时，请使用路由处理函数。

只向后端发送它真正需要的请求头和凭据。复制所有传入的请求头还会转发用户的 `Cookie` 和 `Authorization` 值。如果附加凭据，请确保请求不会到达其他服务器。

以下路由处理函数暴露一组固定的后端端点，校验传入的 JSON 请求，使用服务端令牌调用后端，并在返回响应前进行转换。由于上游路径来自 `ENDPOINTS` 映射而非请求 URL，调用方无法将请求或其令牌指向其他目的地。

```ts filename="/app/api/[...slug]/route.ts" switcher
import { isValidRequest } from '@/lib/utils'

const BACKEND_ORIGIN = 'https://api.example.com'

const ENDPOINTS = new Map([
  ['checkout', '/v1/checkout'],
  ['orders/preview', '/v1/orders/preview'],
])

export async function POST(request: Request, { params }) {
  const { slug } = await params
  const path = ENDPOINTS.get(slug.join('/'))

  if (!path) {
    return new Response(null, { status: 404, statusText: 'Not Found' })
  }

  const isValid = await isValidRequest(request.clone())

  if (!isValid) {
    return new Response(null, { status: 400, statusText: 'Bad Request' })
  }

  try {
    const upstream = await fetch(new URL(path, BACKEND_ORIGIN), {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.API_TOKEN}`,
      },
      body: await request.text(),
    })

    if (!upstream.ok) {
      return Response.json(
        { error: 'Upstream request failed' },
        { status: 502 }
      )
    }

    const data = await upstream.json()

    return Response.json({ ...data, source: 'proxied-through-nextjs' })
  } catch {
    return Response.json({ error: 'Bad Gateway' }, { status: 502 })
  }
}
```

```js filename="/app/api/[...slug]/route.js" switcher
import { isValidRequest } from '@/lib/utils'

const BACKEND_ORIGIN = 'https://api.example.com'

const ENDPOINTS = new Map([
  ['checkout', '/v1/checkout'],
  ['orders/preview', '/v1/orders/preview'],
])

export async function POST(request, { params }) {
  const { slug } = await params
  const path = ENDPOINTS.get(slug.join('/'))

  if (!path) {
    return new Response(null, { status: 404, statusText: 'Not Found' })
  }

  const isValid = await isValidRequest(request.clone())

  if (!isValid) {
    return new Response(null, { status: 400, statusText: 'Bad Request' })
  }

  try {
    const upstream = await fetch(new URL(path, BACKEND_ORIGIN), {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.API_TOKEN}`,
      },
      body: await request.text(),
    })

    if (!upstream.ok) {
      return Response.json(
        { error: 'Upstream request failed' },
        { status: 502 }
      )
    }

    const data = await upstream.json()

    return Response.json({ ...data, source: 'proxied-through-nextjs' })
  } catch {
    return Response.json({ error: 'Bad Gateway' }, { status: 502 })
  }
}
```

:::info[提示]
此示例将整个请求及上游响应读入内存。对于大型载荷或流式响应，请改用重写。
:::

## NextRequest 和 NextResponse {#nextrequest-and-nextresponse}

Next.js 扩展了 Web API 中的 [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) 和 [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response)，提供简化常用操作的方法。这些扩展可在路由处理函数和 Proxy 中使用。

两者都提供读取和操作 Cookie 的方法。

`NextRequest` 包含 [`nextUrl`](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/#nexturl) 属性，提供解析后的传入请求值，例如更便于访问请求路径名及查询参数。

`NextResponse` 提供 `next()`、`json()`、`redirect()` 和 `rewrite()` 等辅助方法。

你可以将 `NextRequest` 传入任何期望 `Request` 的函数。同样，可以在期望 `Response` 的位置返回 `NextResponse`。

```ts filename="/app/echo-pathname/route.ts" switcher
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const nextUrl = request.nextUrl

  if (nextUrl.searchParams.get('redirect')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (nextUrl.searchParams.get('rewrite')) {
    return NextResponse.rewrite(new URL('/', request.url))
  }

  return NextResponse.json({ pathname: nextUrl.pathname })
}
```

```js filename="/app/echo-pathname/route.js" switcher
import { NextResponse } from 'next/server'

export async function GET(request) {
  const nextUrl = request.nextUrl

  if (nextUrl.searchParams.get('redirect')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (nextUrl.searchParams.get('rewrite')) {
    return NextResponse.rewrite(new URL('/', request.url))
  }

  return NextResponse.json({ pathname: nextUrl.pathname })
}
```

进一步了解 [`NextRequest`](/zh-doc-nextjs/docs/app/api-reference/functions/next-request/) 和 [`NextResponse`](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/)。

## Webhook 和回调 URL {#webhooks-and-callback-urls}

使用路由处理函数接收来自第三方应用的事件通知。

例如 CMS 中的内容发生变化时重新验证路由。配置 CMS，在内容变化时调用指定端点。

```ts filename="/app/webhook/route.ts" switcher
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')

  if (token !== process.env.REVALIDATE_SECRET_TOKEN) {
    return NextResponse.json({ success: false }, { status: 401 })
  }

  const tag = request.nextUrl.searchParams.get('tag')

  if (!tag) {
    return NextResponse.json({ success: false }, { status: 400 })
  }

  revalidateTag(tag, 'max')

  return NextResponse.json({ success: true })
}
```

```js filename="/app/webhook/route.js" switcher
import { NextResponse } from 'next/server'

export async function GET(request) {
  const token = request.nextUrl.searchParams.get('token')

  if (token !== process.env.REVALIDATE_SECRET_TOKEN) {
    return NextResponse.json({ success: false }, { status: 401 })
  }

  const tag = request.nextUrl.searchParams.get('tag')

  if (!tag) {
    return NextResponse.json({ success: false }, { status: 400 })
  }

  revalidateTag(tag, 'max')

  return NextResponse.json({ success: true })
}
```

:::info[提示]
Webhook 供应商通常要求快速响应，并会在超时后重试投递。要为事件执行耗时或多步骤的工作，可以启动[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)并立即响应。任务会重试失败的步骤，因此中途发生故障不会丢失事件。
:::

回调 URL 是另一种使用场景。当用户完成第三方流程后，第三方会将用户发送至回调 URL。使用路由处理函数验证响应，并决定将用户重定向到哪里。

```ts filename="/app/auth/callback/route.ts" switcher
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('session_token')
  const redirectUrl = request.nextUrl.searchParams.get('redirect_url')

  const destination = new URL(redirectUrl ?? '/', request.url)
  // Prevent open redirects: only allow same-origin destinations
  if (destination.origin !== request.nextUrl.origin) {
    return new Response('Invalid redirect', { status: 400 })
  }

  const response = NextResponse.redirect(destination)

  response.cookies.set({
    value: token,
    name: '_token',
    path: '/',
    secure: true,
    httpOnly: true,
    expires: undefined, // session cookie
  })

  return response
}
```

```js filename="/app/auth/callback/route.js" switcher
import { NextResponse } from 'next/server'

export async function GET(request) {
  const token = request.nextUrl.searchParams.get('session_token')
  const redirectUrl = request.nextUrl.searchParams.get('redirect_url')

  const destination = new URL(redirectUrl ?? '/', request.url)
  // Prevent open redirects: only allow same-origin destinations
  if (destination.origin !== request.nextUrl.origin) {
    return new Response('Invalid redirect', { status: 400 })
  }

  const response = NextResponse.redirect(destination)

  response.cookies.set({
    value: token,
    name: '_token',
    path: '/',
    secure: true,
    httpOnly: true,
    expires: undefined, // session cookie
  })

  return response
}
```

## 重定向 {#redirects}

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

通过 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/) 和 [`permanentRedirect`](/zh-doc-nextjs/docs/app/api-reference/functions/permanentRedirect/) 了解更多重定向信息。

## Proxy {#proxy}

每个项目只允许有一个 `proxy` 文件。使用 `config.matcher` 针对特定路径。进一步了解 [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。

使用 `proxy` 在请求到达路由路径之前生成响应。

```ts filename="proxy.ts" switcher
import { isAuthenticated } from '@lib/auth'

export const config = {
  matcher: '/api/:function*',
}

export function proxy(request: Request) {
  if (!isAuthenticated(request)) {
    return Response.json(
      { success: false, message: 'authentication failed' },
      { status: 401 }
    )
  }
}
```

```js filename="proxy.js" switcher
import { isAuthenticated } from '@lib/auth'

export const config = {
  matcher: '/api/:function*',
}

export function proxy(request) {
  if (!isAuthenticated(request)) {
    return Response.json(
      { success: false, message: 'authentication failed' },
      { status: 401 }
    )
  }
}
```

也可以使用 `proxy` 代理请求。这个示例读取 `request.nextUrl`，因此 `request` 类型为 [`NextRequest`](#nextrequest-and-nextresponse)：

```ts filename="proxy.ts" switcher
import { type NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/proxy-this-path') {
    const rewriteUrl = new URL('https://nextjs.org')
    return NextResponse.rewrite(rewriteUrl)
  }
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  if (request.nextUrl.pathname === '/proxy-this-path') {
    const rewriteUrl = new URL('https://nextjs.org')
    return NextResponse.rewrite(rewriteUrl)
  }
}
```

`proxy` 还可以生成重定向响应：

```ts filename="proxy.ts" switcher
import { type NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/v1/docs') {
    request.nextUrl.pathname = '/v2/docs'
    return NextResponse.redirect(request.nextUrl)
  }
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

export function proxy(request) {
  if (request.nextUrl.pathname === '/v1/docs') {
    request.nextUrl.pathname = '/v2/docs'
    return NextResponse.redirect(request.nextUrl)
  }
}
```

:::info[提示]
当请求经过 Proxy 时，Next.js 会将请求体缓冲至内存，以便 Proxy 和路由都能读取它。超过 [`proxyClientMaxBodySize`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/proxyClientMaxBodySize/)（默认为 10MB）的请求体会被截断，并且 Next.js 会记录警告。因此，请使用 [`matcher`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher) 排除接收上传的路由，并在路由自身中执行 Proxy 原本进行的检查，例如身份验证。
:::

## 安全性 {#security}

### 处理请求头和响应头 {#working-with-headers}

仔细考虑请求头和响应头的传递方向，避免直接将传入请求头传给传出响应。

- **上游请求头**：在 Proxy 中，`NextResponse.next({ request: { headers } })` 修改服务端接收的请求头，不会将其暴露给客户端。
- **响应头**：`new Response(..., { headers })`、`NextResponse.json(..., { headers })`、`NextResponse.next({ headers })` 或 `response.headers.set(...)` 会向客户端发送响应头。如果向这些头中附加了敏感值，客户端就可以看到它们。

进一步了解 [Proxy 中的 NextResponse 请求头与响应头](/zh-doc-nextjs/docs/app/api-reference/functions/next-response/#next)。

### 限流 {#rate-limiting}

你可以在 Next.js 后端实现限流。除了基于代码的检查，还应启用托管供应商提供的限流能力。

```ts filename="/app/resource/route.ts" switcher
import { NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const { rateLimited } = await checkRateLimit(request)

  if (rateLimited) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  return new Response(null, { status: 204 })
}
```

```js filename="/app/resource/route.js" switcher
import { NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request) {
  const { rateLimited } = await checkRateLimit(request)

  if (rateLimited) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  return new Response(null, { status: 204 })
}
```

将计数保存在内存中的限流器会分别跟踪每个服务端实例，并在实例重启时重置计数。当应用运行在多个实例上时，请将计数保存在共享数据存储中，或使用托管供应商提供的限流功能。

### 校验载荷 {#verify-payloads}

永远不要信任传入的请求数据。校验内容类型和大小，并在使用前进行清理以防止 XSS。

使用超时来防止滥用并保护服务端资源。

将用户生成的静态资源存储在专门的服务中。尽可能直接从浏览器上传，并将返回的 URI 存储在数据库中，从而减小请求大小。参见[处理文件](#handling-files)。

### 访问受保护的资源 {#access-to-protected-resources}

授予访问权限之前，始终验证凭据。不要仅依赖 Proxy 进行身份验证和授权。

路由处理函数中的检查仅在处理函数实际运行时执行。当响应设置了带有 `max-age` 或 `s-maxage` 的 `Cache-Control: public`，CDN 可能存储响应，并在后续请求同一 URL 时直接提供，而无需调用处理函数。CDN 读取哪些头、将哪些值纳入缓存键，取决于托管供应商。凭据检查和限流对从缓存直接提供的请求不生效，因此只应缓存可以安全提供给任何知道 URL 的人的响应。

从响应和后端日志中移除敏感或不必要的数据。

定期轮换凭据与 API 密钥。

## 预检请求 {#preflight-requests}

预检请求使用 `OPTIONS` 方法，根据源（origin）、方法和请求头向服务端询问是否允许发起请求。

如果未定义 `OPTIONS`，Next.js 会自动添加它，并根据定义的其他方法设置 `Allow` 头。

- [CORS](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#cors)

## 库使用的模式 {#library-patterns}

社区库经常对路由处理函数使用工厂模式。

```ts filename="/app/api/[...path]/route.ts"
import { createHandler } from 'third-party-library'

const handler = createHandler({
  /* library-specific options */
})

export const GET = handler
// or
export { handler as POST }
```

这会创建一个供 `GET` 和 `POST` 请求共享的处理函数。库根据请求中的 `method` 和 `pathname` 定制行为。

库也可以提供 `proxy` 工厂。

```ts filename="proxy.ts"
import { createMiddleware } from 'third-party-library'

export default createMiddleware()
```

:::info[提示]
第三方库可能仍将 `proxy` 称为 `middleware`。
:::

## 更多示例 {#more-examples}

在[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#examples)和 [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#examples) API 参考中查看更多使用示例。

示例包括处理 [Cookie](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#cookies)、[请求头](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#headers)、[流式传输](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#streaming)、Proxy [反向匹配](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#negative-matching)以及其他实用代码片段。

## 注意事项 {#caveats}

### Server Components {#server-components}

在 Server Components 中，直接从数据源获取数据，而不要通过路由处理函数。

对于在构建时预渲染的 Server Components，使用路由处理函数获取数据会导致构建失败，因为构建期间没有服务器监听这些请求。

对于按需渲染的 Server Components，通过路由处理函数获取数据速度更慢，因为处理函数与渲染进程之间增加了一次 HTTP 往返。

> 服务端 `fetch` 请求使用绝对 URL。这意味着需要向外部服务器进行一次 HTTP 往返。开发期间，应用自己的开发服务器充当外部服务器。构建时没有服务器，而运行时可以通过面向公众的域名访问该服务器。

Server Components 能覆盖大多数数据获取需求。但以下情况可能需要在客户端获取数据：

- 依赖仅在客户端可用的 Web API 的数据：
  - 地理位置 API
  - 存储 API
  - 音频 API
  - 文件 API
- 需要频繁轮询的数据

对于这些情况，可以使用 [`swr`](https://swr.vercel.app/) 或 [`react-query`](https://tanstack.com/query/latest/docs/framework/react/overview) 等社区库。

### Server Actions {#server-actions}

[Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/) 允许从客户端运行服务端代码，其主要目的是让前端客户端修改数据。

Server Actions 会排队执行。使用它们获取数据会导致串行执行。

### `export` 模式 {#export-mode}

`export` 模式输出没有运行时服务器的静态站点。该模式生成静态站点而没有运行时服务器，因此需要 Next.js 运行时的特性[不受支持](/zh-doc-nextjs/docs/app/guides/static-exports/#unsupported-features)。
在 `export` 模式中，只支持 `GET` 路由处理函数，并需将 [`dynamic`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic) 路由段配置设为 `'force-static'`。

这可用来生成静态 HTML、JSON、TXT 或其他文件。

```ts filename="app/hello-world/route.ts"
export const dynamic = 'force-static'

export function GET() {
  return new Response('Hello World', { status: 200 })
}
```

### 部署环境 {#deployment-environment}

某些托管供应商将路由处理函数部署为 Lambda 函数。这意味着：

- 路由处理函数无法在请求之间共享数据。
- 环境可能不支持写入文件系统。
- 长时间运行的处理函数可能因超时而被终止。要在请求之外运行长任务，参见[后台任务](/zh-doc-nextjs/docs/app/guides/background-jobs/)。
- WebSocket 无法工作，因为连接会在超时或响应生成后关闭。

## API 参考 {#api-reference}

进一步了解路由处理函数、Proxy 和重写：

- [route.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [proxy.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)
- [rewrites](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)
