---
title: "如何在 Next.js 中设置自定义服务器"
slug: "docs/pages/guides/custom-server"
original: "https://nextjs.org/docs/pages/guides/custom-server"
sourceHash: "8ded132089c524a4cfbb2fb7e3a6c42e908639d9373e914ed14fb5603a5cdc7d"
---

Next.js 默认通过 `next start` 提供自己的服务器。如果已有后端，仍可以将其与 Next.js 一起使用（这并不属于自定义服务器）。自定义 Next.js 服务器允许你以编程方式启动服务器，以满足自定义模式。绝大多数情况下无需采用这种方式，但如果需要脱离默认实现，可以选择它。

> **须知**：
>
> - 在决定使用自定义服务器之前，请记住，只有当 Next.js 内置路由器无法满足应用需求时才应使用它。
> - 使用 standalone 输出模式时，不会追踪自定义服务器文件。该模式会单独输出一个最小的 `server.js` 文件，因此两者不能同时使用。

请查看以下[自定义服务器示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)：

```ts filename="server.ts" switcher
import { createServer } from 'http'
import next from 'next'

const port = parseInt(process.env.PORT || '3000', 10)
const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res)
  }).listen(port)

  console.log(
    `> Server listening at http://localhost:${port} as ${
      dev ? 'development' : process.env.NODE_ENV
    }`
  )
})
```

```js filename="server.js" switcher
import { createServer } from 'http'
import next from 'next'

const port = parseInt(process.env.PORT || '3000', 10)
const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res)
  }).listen(port)

  console.log(
    `> Server listening at http://localhost:${port} as ${
      dev ? 'development' : process.env.NODE_ENV
    }`
  )
})
```

> **在调用 `handle` 前设置自己的响应头**：Next.js 在 `handle(req, res)` 内部就开始发送响应，因此其 Promise 完成时 `res.headersSent` 已经为 `true`，此后调用 `res.setHeader()` 会被静默丢弃。在将请求交给 Next.js 前设置由你负责的响应头，例如 `Set-Cookie`：
>
> ```js
> res.setHeader('Set-Cookie', 'sessionId=abc123; Max-Age=2592000')
>
> await handle(req, res)
> ```
>
> 将 Next.js 封装在其他框架中时也遵循相同顺序，例如 Fastify 中的 `reply.raw` 或 Express 中的 `res`。

> `server.js` 不会经过 Next.js Compiler 或打包流程。请确保此文件所使用的语法及依赖的源代码与当前使用的 Node.js 版本兼容。[查看示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)。

要运行自定义服务器，需要更新 `package.json` 中的 `scripts`，如下所示：

```json filename="package.json"
{
  "scripts": {
    "dev": "node server.js",
    "build": "next build",
    "start": "NODE_ENV=production node server.js"
  }
}
```

或者也可以配置 `nodemon`（[示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)）。自定义服务器使用以下导入将服务器与 Next.js 应用连接起来：

```js
import next from 'next'

const app = next({})
```

上述导入的 `next` 是一个函数，接收包含以下选项的对象：

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `conf` | `Object` | 与 `next.config.js` 中使用的对象相同。默认为 `{}`。 |
| `dev` | `Boolean` | （可选）是否以开发模式启动 Next.js。默认为 `false`。 |
| `dir` | `String` | （可选）Next.js 项目所在位置。默认为 `'.'`。 |
| `quiet` | `Boolean` | （可选）隐藏包含服务端信息的错误消息。默认为 `false`。 |
| `hostname` | `String` | （可选）服务器运行时所处的主机名。 |
| `port` | `Number` | （可选）服务器运行时所处的端口。 |
| `httpServer` | `node:http#Server` | （可选）Next.js 所依托的 HTTP 服务器。 |
| `turbopack` | `Boolean` | （可选）启用 Turbopack（默认启用）。 |
| `webpack` | `Boolean` | （可选）启用 webpack。 |

随后可以使用返回的 `app`，让 Next.js 按需求处理请求。

## 禁用文件系统路由 {#disabling-file-system-routing}

默认情况下，`Next` 会根据文件名匹配的路径，提供 `pages` 文件夹中的每个文件。如果项目使用自定义服务器，这种行为可能导致相同内容从多个路径提供，从而引发 SEO 和用户体验问题。

要禁用这种行为并阻止基于 `pages` 中的文件进行路由，请打开 `next.config.js`，禁用 `useFileSystemPublicRoutes` 配置：

```js filename="next.config.js"
module.exports = {
  useFileSystemPublicRoutes: false,
}
```

> 请注意，`useFileSystemPublicRoutes` 会禁用 SSR 中基于文件名的路由；客户端路由可能仍然可以访问这些路径。使用此选项时，应以编程方式防止导航至不想开放的路由。

> 可能还需要配置客户端路由器，禁止客户端重定向至基于文件名的路由；参见 [`router.beforePopState`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#routerbeforepopstate)。
