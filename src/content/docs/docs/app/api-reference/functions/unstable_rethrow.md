---
title: "unstable_rethrow"
slug: "docs/app/api-reference/functions/unstable_rethrow"
original: "https://nextjs.org/docs/app/api-reference/functions/unstable_rethrow"
sourceHash: "ca49203054c8090dca639731630d732847ab6191f6acfba7aec7863bcae3359e"
---

> **不稳定功能：** 该功能目前不稳定，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

尝试处理应用代码抛出的错误时，可以使用 `unstable_rethrow` 避免捕获 Next.js 抛出的内部错误。

例如，调用 `notFound` 函数会抛出 Next.js 内部错误并渲染 [`not-found.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/) 组件。然而，如果在 `try/catch` 语句的 `try` 块内使用，该错误会被捕获，从而阻止 `not-found.js` 渲染：

```tsx filename="@/app/ui/component.tsx"
import { notFound } from 'next/navigation'

export default async function Page() {
  try {
    const post = await fetch('https://.../posts/1').then((res) => {
      if (res.status === 404) notFound()
      if (!res.ok) throw new Error(res.statusText)
      return res.json()
    })
  } catch (err) {
    console.error(err)
  }
}
```

可以使用 `unstable_rethrow` API 重新抛出内部错误，使预期行为继续执行：

```tsx filename="@/app/ui/component.tsx"
import { notFound, unstable_rethrow } from 'next/navigation'

export default async function Page() {
  try {
    const post = await fetch('https://.../posts/1').then((res) => {
      if (res.status === 404) notFound()
      if (!res.ok) throw new Error(res.statusText)
      return res.json()
    })
  } catch (err) {
    unstable_rethrow(err)
    console.error(err)
  }
}
```

以下 Next.js API 依赖抛出错误，而这些错误应被重新抛出并由 Next.js 自身处理：

- [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)
- [`redirect()`](/zh-doc-nextjs/docs/app/guides/redirecting/#redirect-function)
- [`permanentRedirect()`](/zh-doc-nextjs/docs/app/guides/redirecting/#permanentredirect-function)

如果某个路由段被标记为非静态时就抛出错误，那么请求时 API 调用也会抛出错误，同样不应由开发者捕获。请注意，部分预渲染（PPR）也会影响此行为。这些 API 为：

- [`cookies`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)
- [`headers`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/)
- [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional)
- `fetch(..., { cache: 'no-store' })`
- `fetch(..., { next: { revalidate: 0 } })`

> **注意：**
>
> - 应在 catch 块的开头调用此方法，将 error 对象作为唯一参数传入。也可以在 Promise 的 `.catch` 处理函数中使用。
> - 如果封装会抛出错误的 API 调用，让**调用者**处理异常，可能无需使用 `unstable_rethrow`。
> - 仅当捕获的异常可能同时包含应用错误和框架控制的异常（如 `redirect()` 或 `notFound()`）时，才使用 `unstable_rethrow`。
> - 所有资源清理（例如清除 interval、timer 等）必须在调用 `unstable_rethrow` 之前执行，或在 `finally` 块内执行。
