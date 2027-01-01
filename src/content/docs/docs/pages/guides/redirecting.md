---
title: "如何在 Next.js 中处理重定向"
slug: "docs/pages/guides/redirecting"
original: "https://nextjs.org/docs/pages/guides/redirecting"
sourceHash: "59d9ad58ea622da4a281ef7f2b4a2fea2ae0307008c16e8943766965aa7349d5"
---

在 Next.js 中，有多种方式可以处理重定向。本页将介绍每种可用的方式、使用场景，以及如何管理大量重定向。

| API | 用途 | 使用位置 | 状态码 |
| --- | --- | --- | --- |
| [`useRouter`](#userouter-hook) | 执行客户端导航 | 组件 | 不适用 |
| [`next.config.js` 中的 `redirects`](#redirects-in-nextconfigjs) | 基于路径重定向传入请求 | `next.config.js` 文件 | 307（临时）或 308（永久） |
| [`NextResponse.redirect`](#nextresponseredirect-in-proxy) | 基于条件重定向传入请求 | Proxy | 任意 |

## `useRouter()` Hook {#userouter-hook}

如果需要在组件中重定向，可以使用 `useRouter` Hook 中的 `push` 方法。例如：

```tsx filename="pages/index.tsx" switcher
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

```jsx filename="pages/index.js" switcher
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

> **值得了解**：
>
> - 如果不需要以编程方式导航用户，则应使用 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 组件。

更多信息请参阅 [`useRouter` API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)。

## `next.config.js` 中的 `redirects` {#redirects-in-nextconfigjs}

`next.config.js` 文件中的 `redirects` 选项可以将传入的请求路径重定向至另一个目标路径。这在修改页面的 URL 结构，或者事先已有一份重定向列表的情况下很有用。

`redirects` 支持[路径匹配](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/#path-matching)和[请求头、Cookie 与查询参数匹配](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/#header-cookie-and-query-matching)，让你可以灵活地根据传入请求重定向用户。

要使用 `redirects`，请在 `next.config.js` 文件中添加该选项：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Basic redirect
      {
        source: '/about',
        destination: '/',
        permanent: true,
      },
      // Wildcard path matching
      {
        source: '/blog/:slug',
        destination: '/news/:slug',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  async redirects() {
    return [
      // Basic redirect
      {
        source: '/about',
        destination: '/',
        permanent: true,
      },
      // Wildcard path matching
      {
        source: '/blog/:slug',
        destination: '/news/:slug',
        permanent: true,
      },
    ]
  },
}
```

更多信息请参阅 [`redirects` API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/)。

> **值得了解**：
>
> - `redirects` 可以通过 `permanent` 选项返回 307（临时重定向）或 308（永久重定向）状态码。
> - 不同平台可能对 `redirects` 的数量设置上限。例如，Vercel 的限制是 1,024 条。如果需要管理大量重定向（1,000 条以上），请考虑使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 创建自定义方案。更多信息请参见[大规模管理重定向](#managing-redirects-at-scale-advanced)。
> - `redirects` 在 Proxy **之前**运行。

## Proxy 中的 `NextResponse.redirect` {#nextresponseredirect-in-proxy}

Proxy 允许在请求完成之前运行代码。然后根据传入请求，使用 `NextResponse.redirect` 重定向至其他 URL。这适用于基于条件（例如身份验证、会话管理等）重定向用户，或存在[大量重定向](#managing-redirects-at-scale-advanced)的情况。

例如，当用户尚未通过身份验证时，将其重定向至 `/login` 页面：

```ts filename="proxy.ts" switcher
import { NextResponse, NextRequest } from 'next/server'
import { authenticate } from 'auth-provider'

export function proxy(request: NextRequest) {
  const isAuthenticated = authenticate(request)

  // If the user is authenticated, continue as normal
  if (isAuthenticated) {
    return NextResponse.next()
  }

  // Redirect to login page if not authenticated
  return NextResponse.redirect(new URL('/login', request.url))
}

export const config = {
  matcher: '/dashboard/:path*',
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'
import { authenticate } from 'auth-provider'

export function proxy(request) {
  const isAuthenticated = authenticate(request)

  // If the user is authenticated, continue as normal
  if (isAuthenticated) {
    return NextResponse.next()
  }

  // Redirect to login page if not authenticated
  return NextResponse.redirect(new URL('/login', request.url))
}

export const config = {
  matcher: '/dashboard/:path*',
}
```

> **值得了解**：
>
> - Proxy 在 `next.config.js` 中的 `redirects` **之后**、渲染**之前**运行。

更多信息请参阅 [Proxy 文档](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。

## 大规模管理重定向（进阶） {#managing-redirects-at-scale-advanced}

若要管理大量重定向（1,000 条以上），可以考虑使用 Proxy 创建自定义方案。这使你能够以编程方式处理重定向，而不必重新部署应用。

为此，你需要考虑：

1. 创建并存储重定向映射表。
2. 优化数据查找性能。

> **Next.js 示例**：请参阅我们的[使用布隆过滤器的 Proxy](https://redirects-bloom-filter.vercel.app/) 示例，了解下方建议的具体实现。

### 1. 创建并存储重定向映射表 {#creating-and-storing-a-redirect-map}

重定向映射表是一组重定向记录，可以存放在数据库（通常是键值存储）或 JSON 文件中。

请考虑以下数据结构：

```json
{
  "/old": {
    "destination": "/new",
    "permanent": true
  },
  "/blog/post-old": {
    "destination": "/blog/post-new",
    "permanent": true
  }
}
```

在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中，可以从数据库（例如 Vercel 的 [Global Config](https://vercel.com/docs/global-config/get-started) 或 [Redis](https://vercel.com/docs/redis)）读取数据，并根据传入请求重定向用户：

```ts filename="proxy.ts" switcher
import { NextResponse, NextRequest } from 'next/server'
import { get } from '@vercel/global-config'

type RedirectEntry = {
  destination: string
  permanent: boolean
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const redirectData = await get(pathname)

  if (redirectData && typeof redirectData === 'string') {
    const redirectEntry: RedirectEntry = JSON.parse(redirectData)
    const statusCode = redirectEntry.permanent ? 308 : 307
    return NextResponse.redirect(redirectEntry.destination, statusCode)
  }

  // No redirect found, continue without redirecting
  return NextResponse.next()
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'
import { get } from '@vercel/global-config'

export async function proxy(request) {
  const pathname = request.nextUrl.pathname
  const redirectData = await get(pathname)

  if (redirectData && typeof redirectData === 'string') {
    const redirectEntry = JSON.parse(redirectData)
    const statusCode = redirectEntry.permanent ? 308 : 307
    return NextResponse.redirect(redirectEntry.destination, statusCode)
  }

  // No redirect found, continue without redirecting
  return NextResponse.next()
}
```

### 2. 优化数据查找性能 {#optimizing-data-lookup-performance}

每次传入请求都读取大型数据集可能既缓慢又昂贵。有两种方法可以优化数据查找性能：

- 使用针对快速读取进行优化的数据库。
- 使用[布隆过滤器](https://en.wikipedia.org/wiki/Bloom_filter)之类的数据查找策略，在读取较大的重定向文件或数据库**之前**高效检查重定向是否存在。

以之前的示例为例，你可以在 Proxy 中导入一个已生成的布隆过滤器文件，然后检查传入请求的 pathname 是否存在于布隆过滤器中。

如果存在，将请求转发至 [API Route](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)，由它检查实际文件并将用户重定向至对应 URL。这避免了在 Proxy 中导入大型重定向文件，而这可能拖慢每一个传入请求。

```ts filename="proxy.ts" switcher
import { NextResponse, NextRequest } from 'next/server'
import { ScalableBloomFilter } from 'bloom-filters'
import GeneratedBloomFilter from './redirects/bloom-filter.json'

type RedirectEntry = {
  destination: string
  permanent: boolean
}

// Initialize bloom filter from a generated JSON file
const bloomFilter = ScalableBloomFilter.fromJSON(GeneratedBloomFilter as any)

export async function proxy(request: NextRequest) {
  // Get the path for the incoming request
  const pathname = request.nextUrl.pathname

  // Check if the path is in the bloom filter
  if (bloomFilter.has(pathname)) {
    // Forward the pathname to the Route Handler
    const api = new URL(
      `/api/redirects?pathname=${encodeURIComponent(request.nextUrl.pathname)}`,
      request.nextUrl.origin
    )

    try {
      // Fetch redirect data from the Route Handler
      const redirectData = await fetch(api)

      if (redirectData.ok) {
        const redirectEntry: RedirectEntry | undefined =
          await redirectData.json()

        if (redirectEntry) {
          // Determine the status code
          const statusCode = redirectEntry.permanent ? 308 : 307

          // Redirect to the destination
          return NextResponse.redirect(redirectEntry.destination, statusCode)
        }
      }
    } catch (error) {
      console.error(error)
    }
  }

  // No redirect found, continue the request without redirecting
  return NextResponse.next()
}
```

```js filename="proxy.js" switcher
import { NextResponse } from 'next/server'
import { ScalableBloomFilter } from 'bloom-filters'
import GeneratedBloomFilter from './redirects/bloom-filter.json'

// Initialize bloom filter from a generated JSON file
const bloomFilter = ScalableBloomFilter.fromJSON(GeneratedBloomFilter)

export async function proxy(request) {
  // Get the path for the incoming request
  const pathname = request.nextUrl.pathname

  // Check if the path is in the bloom filter
  if (bloomFilter.has(pathname)) {
    // Forward the pathname to the Route Handler
    const api = new URL(
      `/api/redirects?pathname=${encodeURIComponent(request.nextUrl.pathname)}`,
      request.nextUrl.origin
    )

    try {
      // Fetch redirect data from the Route Handler
      const redirectData = await fetch(api)

      if (redirectData.ok) {
        const redirectEntry = await redirectData.json()

        if (redirectEntry) {
          // Determine the status code
          const statusCode = redirectEntry.permanent ? 308 : 307

          // Redirect to the destination
          return NextResponse.redirect(redirectEntry.destination, statusCode)
        }
      }
    } catch (error) {
      console.error(error)
    }
  }

  // No redirect found, continue the request without redirecting
  return NextResponse.next()
}
```

然后在 API Route 中：

```ts filename="pages/api/redirects.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'
import redirects from '@/app/redirects/redirects.json'

type RedirectEntry = {
  destination: string
  permanent: boolean
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const pathname = req.query.pathname
  if (!pathname) {
    return res.status(400).json({ message: 'Bad Request' })
  }

  // Get the redirect entry from the redirects.json file
  const redirect = (redirects as Record<string, RedirectEntry>)[pathname]

  // Account for bloom filter false positives
  if (!redirect) {
    return res.status(400).json({ message: 'No redirect' })
  }

  // Return the redirect entry
  return res.json(redirect)
}
```

```js filename="pages/api/redirects.js" switcher
import redirects from '@/app/redirects/redirects.json'

export default function handler(req, res) {
  const pathname = req.query.pathname
  if (!pathname) {
    return res.status(400).json({ message: 'Bad Request' })
  }

  // Get the redirect entry from the redirects.json file
  const redirect = redirects[pathname]

  // Account for bloom filter false positives
  if (!redirect) {
    return res.status(400).json({ message: 'No redirect' })
  }

  // Return the redirect entry
  return res.json(redirect)
}
```

> **值得了解**：
>
> - 要生成布隆过滤器，可以使用 [`bloom-filters`](https://www.npmjs.com/package/bloom-filters) 之类的库。
> - 应验证发往路由处理器的请求，以防止恶意请求。
