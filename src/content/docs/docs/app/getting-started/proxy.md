---
title: "代理"
slug: "docs/app/getting-started/proxy"
original: "https://nextjs.org/docs/app/getting-started/proxy"
sourceHash: "1e77d9e4ad3ce31dbda523d34603b8e431a7669f26555a4c422e04fbf95ac0e7"
---

## Proxy {#proxy}

> **补充说明**：从 Next.js 16 开始，Middleware 更名为 Proxy，以更准确地体现其用途。功能保持不变。

Proxy 允许在请求完成之前运行代码。然后，根据传入请求，可以通过重写、重定向、修改请求头或响应头，或者直接返回响应来改变响应。

### 使用场景 {#use-cases}

Proxy 适用的一些常见场景包括：

- 修改所有页面或部分页面的请求头或响应头。
- 根据 A/B 测试或实验结果重写到不同页面。
- 根据传入请求的属性以编程方式进行重定向。

对于简单的重定向，优先考虑使用 `next.config.ts` 中的 [`redirects`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/) 配置。在需要访问请求数据或使用更复杂的逻辑时才使用 Proxy。

### 局限性 {#limitations}

Proxy 并非为耗时的数据获取而设计。尽管 Proxy 可以用于[乐观检查](/zh-doc-nextjs/docs/app/guides/authentication/#optimistic-checks-with-proxy-optional)（例如依据权限重定向），但不应将其用作完整的会话管理或授权方案。

[`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 和 [`use server`](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/) 等指令在 Proxy 中不起作用，因为 Proxy 不执行[指令转换](/zh-doc-nextjs/docs/app/api-reference/directives/)。

`fetch` 的 `cache`、`next.revalidate` 和 `next.tags` 等选项也不会缓存响应。要在 Proxy 中复用缓存数据，请使用[外部缓存或数据存储](/zh-doc-nextjs/docs/app/guides/redirecting/#managing-redirects-at-scale-advanced)。也可以将相关工作移至受支持的环境中，例如服务端组件或路由处理程序。

### 文件约定 {#convention}

在项目根目录中创建 `proxy.ts`（或 `.js`）文件；如果使用了 `src` 目录，则放在 `src` 内，使它与 `pages` 或 `app` 处于同一层级。

> **注意**：尽管每个项目只支持一个 `proxy.ts` 文件，仍然可以将代理逻辑组织成模块。将各项代理功能拆分到独立的 `.ts` 或 `.js` 文件中，再导入主 `proxy.ts`。这样可以更清晰地管理特定路由的代理逻辑，并汇聚到 `proxy.ts` 中集中控制。强制采用单个代理文件可以简化配置、防止潜在冲突，并通过避免多层代理优化性能。

### 示例 {#example}

可以将代理函数作为默认导出，也可以将其作为名为 `proxy` 的具名导出：

```ts filename="proxy.ts" switcher
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This function can be marked `async` if using `await` inside
export function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL('/home', request.url))
}

// Alternatively, you can use a default export:
// export default function proxy(request: NextRequest) { ... }

export const config = {
  matcher: '/about/:path*',
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'

// This function can be marked `async` if using `await` inside
export function proxy(request) {
  return NextResponse.redirect(new URL('/home', request.url))
}

// Alternatively, you can use a default export:
// export default function proxy(request) { ... }

export const config = {
  matcher: '/about/:path*',
}
```

`matcher` 配置允许筛选 Proxy 需要运行的特定路径。有关路径匹配的详细信息，请参见 [Matcher](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#matcher) 文档。

进一步了解[如何使用 `proxy`](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#proxy)，或参阅 `proxy` 的 [API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。

## API 参考 {#api-reference}

进一步了解 Proxy：

- [proxy.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)
- [面向前端的后端（BFF）](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/)
