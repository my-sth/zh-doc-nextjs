---
title: "使用 @next/routing 路由"
slug: "docs/pages/api-reference/adapters/routing-with-next-routing"
original: "https://nextjs.org/docs/pages/api-reference/adapters/routing-with-next-routing"
sourceHash: "5518b39e8f18b17ecdf1b0be902d470f325f51e320316961d35f6817cb01e153"
---

可以利用 [`@next/routing`](https://www.npmjs.com/package/@next/routing) 和来自 `onBuildComplete` 的数据，复现 Next.js 的路由匹配行为。

```typescript
import { resolveRoutes } from '@next/routing'

const pathnames = [
  ...outputs.pages,
  ...outputs.pagesApi,
  ...outputs.appPages,
  ...outputs.appRoutes,
  ...outputs.staticFiles,
].map((output) => output.pathname)

const result = await resolveRoutes({
  url: new URL(requestUrl),
  buildId,
  basePath: config.basePath || '',
  i18n: config.i18n,
  headers: new Headers(requestHeaders),
  requestBody, // ReadableStream
  pathnames,
  routes: routing,
  invokeMiddleware: async (ctx) => {
    // platform-specific middleware invocation
    return {}
  },
})

if (result.resolvedPathname) {
  console.log('Resolved pathname:', result.resolvedPathname)
  console.log('Resolved query:', result.resolvedQuery)
  console.log('Invocation target:', result.invocationTarget)
}
```

`resolveRoutes()` 返回：

- `middlewareResponded`：中间件已发送响应时为 `true`（适配器不应调用入口点）。
- `externalRewrite`：当路由解析到外部重写目标时，返回一个 `URL`。
- `redirect`：需要重定向请求时，返回一个包含 `url`（`URL`）和 `status` 的对象。
- `resolvedPathname`：Next.js 路由选中的路由路径名。对于动态路由，这是匹配的路由模板，例如 `/blog/[slug]`。
- `resolvedQuery`：重写或中间件新增或替换查询参数之后的最终查询参数。
- `invocationTarget`：调用匹配路由时使用的具体路径名和查询参数。
- `resolvedHeaders`：一个 `Headers` 对象，包含路由过程中新增或修改的任何响应头。
- `status`：路由设置的 HTTP 状态码（例如来自重定向或重写规则）。
- `routeMatches`：从动态路由段中提取的命名匹配项记录。

例如，如果 `/blog/post-1?draft=1` 匹配 `/blog/[slug]?slug=post-1`，则 `resolvedPathname` 为 `/blog/[slug]`，而 `invocationTarget.pathname` 为 `/blog/post-1`。
