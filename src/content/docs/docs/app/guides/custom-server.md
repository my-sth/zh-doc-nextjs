---
title: "如何在 Next.js 中设置自定义服务器"
slug: "docs/app/guides/custom-server"
original: "https://nextjs.org/docs/app/guides/custom-server"
sourceHash: "672bfb3079c479a839a5d3c776c2db3f46b523d463bd5d7dbc16fa58534c4dd0"
---

默认情况下，Next.js 包含自己的服务器，通过 `next start` 启动。如果已经有后端服务，仍然可以与 Next.js 配合使用（这不属于自定义服务器）。自定义 Next.js 服务器允许你按照自定义模式，以编程方式启动服务器。绝大多数时候并不需要采用这种方式，但如果确实需要脱离默认服务器，它是一个可用选项。

> **提示：**
>
> - 决定使用自定义服务器之前，请记住：只有当 Next.js 内置路由器无法满足应用要求时，才应该使用自定义服务器。
> - 使用 standalone 输出模式时，它不会追踪自定义服务器文件，而是输出一个独立的最小化 `server.js` 文件。这两个功能不能同时使用。

请查看[以下自定义服务器示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)：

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

> **在调用 `handle` 之前设置自己的响应标头**：Next.js 会在 `handle(req, res)` 内开始发送响应，因此等其 Promise 完成时，`res.headersSent` 已经是 `true`，此后调用 `res.setHeader()` 会被静默丢弃。请在将请求交给 Next.js 之前设置由你控制的标头，例如 `Set-Cookie`：
>
> ```js
> res.setHeader('Set-Cookie', 'sessionId=abc123; Max-Age=2592000')
>
> await handle(req, res)
> ```
>
> 当使用其他框架包装 Next.js 时，也适用这一顺序，例如 Fastify 中的 `reply.raw` 或 Express 中的 `res`。

> `server.js` 不会经过 Next.js 编译器或打包过程。请确保这个文件及其所需源代码的语法与当前使用的 Node.js 版本兼容。[查看示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)。

要运行自定义服务器，需要按如下方式更新 `package.json` 中的 `scripts`：

```json filename="package.json"
{
  "scripts": {
    "dev": "node server.js",
    "build": "next build",
    "start": "NODE_ENV=production node server.js"
  }
}
```

也可以设置 `nodemon`（[示例](https://github.com/vercel/next.js/tree/canary/examples/custom-server)）。自定义服务器通过以下导入方式连接服务器与 Next.js 应用：

```js
import next from 'next'

const app = next({})
```

上面导入的 `next` 是一个函数，接受一个包含以下选项的对象：

| 选项 | 类型 | 描述 |
| --- | --- | --- |
| `conf` | `Object` | 与 `next.config.js` 中使用的对象相同，默认为 `{}` |
| `dev` | `Boolean` | （可选）是否以开发模式启动 Next.js，默认为 `false` |
| `dir` | `String` | （可选）Next.js 项目所在位置，默认为 `'.'` |
| `quiet` | `Boolean` | （可选）隐藏包含服务器信息的错误消息，默认为 `false` |
| `hostname` | `String` | （可选）服务器运行时所使用的主机名 |
| `port` | `Number` | （可选）服务器运行时所使用的端口 |
| `httpServer` | `node:http#Server` | （可选）Next.js 运行所依赖的 HTTP 服务器 |
| `turbopack` | `Boolean` | （可选）启用 Turbopack（默认启用） |
| `webpack` | `Boolean` | （可选）启用 webpack |

随后，你可以按需要使用返回的 `app` 让 Next.js 处理请求。
