---
title: "如何在 Next.js 中处理重定向"
slug: "docs/app/guides/redirecting"
original: "https://nextjs.org/docs/app/guides/redirecting"
sourceHash: "5f04ea5dc899260087cb0180816b05ec7a853b5bf66914d2c8224ddfcef32df0"
---

Next.js 提供多种处理重定向的方式。本页将逐一介绍可用选项、使用场景，以及如何管理大量重定向。

| API | 用途 | 使用位置 | 状态码 |
| --- | --- | --- | --- |
| [`redirect`](#redirect-function) | 数据变更或事件发生后将用户重定向 | 服务端组件、Server Functions、路由处理程序 | 307（临时）或 303（Server Action） |
| [`permanentRedirect`](#permanentredirect-function) | 数据变更或事件发生后将用户重定向 | 服务端组件、Server Functions、路由处理程序 | 308（永久） |
| [`useRouter`](#userouter-hook) | 执行客户端导航 | 客户端组件中的事件处理函数 | 不适用 |
| [`next.config.js` 中的 `redirects`](#redirects-in-nextconfigjs) | 根据路径重定向传入请求 | `next.config.js` 文件 | 307（临时）或 308（永久） |
| [`NextResponse.redirect`](#nextresponseredirect-in-proxy) | 根据条件重定向传入请求 | Proxy | 任意 |

## `redirect` 函数 {#redirect-function}

`redirect` 函数允许将用户重定向到另一个 URL。可以在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)和 [Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中调用 `redirect`。

`redirect` 经常在数据变更或事件发生后使用，例如创建文章后：

```ts filename="app/actions.ts" switcher
'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createPost(id: string) {
  try {
    // Call database
  } catch (error) {
    // Handle errors
  }

  revalidatePath('/posts') // Update cached posts
  redirect(`/post/${id}`) // Navigate to the new post page
}
```

```js filename="app/actions.js" switcher
'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createPost(id) {
  try {
    // Call database
  } catch (error) {
    // Handle errors
  }

  revalidatePath('/posts') // Update cached posts
  redirect(`/post/${id}`) // Navigate to the new post page
}
```

> **提示：**
>
> - 在 Server Action 中，如果 JavaScript 可用，`redirect` 执行客户端导航。没有 JavaScript 时，表单提交采用 303（See Other）。在其他场景中，`redirect` 使用 307（Temporary Redirect）。
> - `redirect` 会抛出错误，因此使用 `try/catch` 语句时，应在 `try` 块**之外**调用它。
> - `redirect` 可在客户端组件的渲染过程中调用，但不能在事件处理函数中调用。可以改用 [`useRouter` Hook](#userouter-hook)。
> - `redirect` 也接受绝对 URL，可用于重定向至外部链接。
> - 如果希望在渲染过程之前进行重定向，请使用 [`next.config.js`](#redirects-in-nextconfigjs) 或 [Proxy](#nextresponseredirect-in-proxy)。

更多信息见 [`redirect` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)。

## `permanentRedirect` 函数 {#permanentredirect-function}

`permanentRedirect` 函数允许将用户**永久**重定向到另一个 URL。可以在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)、[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)及 [Server Functions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 中调用 `permanentRedirect`。

`permanentRedirect` 常用于改变实体规范 URL（canonical URL）的数据变更或事件之后，例如用户修改用户名后更新其个人主页 URL：

```ts filename="app/actions.ts" switcher
'use server'

import { permanentRedirect } from 'next/navigation'
import { revalidateTag } from 'next/cache'

export async function updateUsername(username: string, formData: FormData) {
  try {
    // Call database
  } catch (error) {
    // Handle errors
  }

  revalidateTag('username', 'max') // Update all references to the username
  permanentRedirect(`/profile/${username}`) // Navigate to the new user profile
}
```

```js filename="app/actions.js" switcher
'use server'

import { permanentRedirect } from 'next/navigation'
import { revalidateTag } from 'next/cache'

export async function updateUsername(username, formData) {
  try {
    // Call database
  } catch (error) {
    // Handle errors
  }

  revalidateTag('username', 'max') // Update all references to the username
  permanentRedirect(`/profile/${username}`) // Navigate to the new user profile
}
```

> **提示：**
>
> - 在 Server Action 中，如果 JavaScript 可用，`permanentRedirect` 执行客户端导航。没有 JavaScript 时，表单提交采用 303（See Other）。在其他场景中，`permanentRedirect` 使用 308（Permanent Redirect）。
> - `permanentRedirect` 也接受绝对 URL，可用于重定向至外部链接。
> - 如果希望在渲染过程之前进行重定向，请使用 [`next.config.js`](#redirects-in-nextconfigjs) 或 [Proxy](#nextresponseredirect-in-proxy)。

更多信息见 [`permanentRedirect` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/permanentRedirect/)。

## `useRouter()` Hook {#userouter-hook}

如果需要在客户端组件的事件处理函数内部进行重定向，可以使用 `useRouter` Hook 的 `push` 方法。例如：

```tsx filename="app/page.tsx" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

> **提示：**
>
> - 如果不需要以编程方式导航用户，应使用 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 组件。

更多信息见 [`useRouter` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)。

## `next.config.js` 中的 `redirects` {#redirects-in-nextconfigjs}

`next.config.js` 文件中的 `redirects` 选项允许将传入的请求路径重定向到另一目标路径。当你更改页面的 URL 结构，或提前知道一组重定向规则时，这非常有用。

`redirects` 支持[路径匹配](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/#path-matching)、[请求头、Cookie 及查询参数匹配](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/#header-cookie-and-query-matching)，使你能够灵活地根据传入请求重定向用户。

要使用 `redirects`，请将该选项添加到 `next.config.js` 文件中：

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

更多信息见 [`redirects` API 参考](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/)。

> **提示：**
>
> - `redirects` 可以通过 `permanent` 选项返回 307（Temporary Redirect）或 308（Permanent Redirect）状态码。
> - 平台可能会限制 `redirects` 的数量。例如，Vercel 限制为 1,024 条重定向规则。要管理大量重定向（1,000 条以上），可以考虑使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 构建自定义方案。详见[大规模管理重定向](#managing-redirects-at-scale-advanced)。
> - `redirects` 在 Proxy **之前**运行。

## Proxy 中的 `NextResponse.redirect` {#nextresponseredirect-in-proxy}

Proxy 允许在请求处理完成之前运行代码，再根据传入的请求使用 `NextResponse.redirect` 重定向至不同 URL。当希望依据条件（例如身份认证、会话管理等）重定向用户，或需要处理[大量重定向规则](#managing-redirects-at-scale-advanced)时，这种方式很有用。

例如，当用户未经身份认证时，将其重定向至 `/login` 页面：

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

> **提示：**
>
> - Proxy 在 `next.config.js` 中的 `redirects` **之后**、渲染**之前**运行。

更多信息见 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 文档。

## 大规模管理重定向（进阶） {#managing-redirects-at-scale-advanced}

要管理大量重定向规则（1,000 条以上），可以考虑使用 Proxy 创建自定义方案。这样就可以通过编程方式处理重定向，而无需重新部署应用。

为此，需要考虑：

1. 创建并存储重定向映射表。
2. 优化数据查找性能。

> **Next.js 示例：** [使用布隆过滤器的 Proxy](https://redirects-bloom-filter.vercel.app/) 示例展示了下面这些建议的实现。

### 1. 创建并存储重定向映射表 {#creating-and-storing-a-redirect-map}

重定向映射表是一组重定向规则，可以存储在数据库（通常是键值存储）或 JSON 文件中。

考虑如下数据结构：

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

在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中，可以从 Vercel 的 [Global Config](https://vercel.com/docs/global-config/get-started) 或 [Redis](https://vercel.com/docs/redis) 等数据库读取数据，并根据传入请求重定向用户：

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

每次传入请求都读取大型数据集可能缓慢而昂贵。有两种方式可以优化数据查找性能：

- 使用针对快速读取优化的数据库。
- 采用[布隆过滤器（Bloom filter）](https://en.wikipedia.org/wiki/Bloom_filter)等查找策略，在读取较大的重定向文件或数据库**之前**，高效判断重定向规则是否存在。

以前面的示例为例，可以将生成的布隆过滤器文件导入 Proxy，再检查传入请求的 pathname 是否存在于布隆过滤器中。

如果存在，就将请求转发给[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，由它检查实际文件并将用户重定向到适当 URL。这样可以避免将大型重定向文件导入 Proxy，否则可能拖慢每次传入请求。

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

然后在路由处理程序中：

```ts filename="app/api/redirects/route.ts" switcher
import { NextRequest, NextResponse } from 'next/server'
import redirects from '@/app/redirects/redirects.json'

type RedirectEntry = {
  destination: string
  permanent: boolean
}

export function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get('pathname')
  if (!pathname) {
    return new Response('Bad Request', { status: 400 })
  }

  // Get the redirect entry from the redirects.json file
  const redirect = (redirects as Record<string, RedirectEntry>)[pathname]

  // Account for bloom filter false positives
  if (!redirect) {
    return new Response('No redirect', { status: 400 })
  }

  // Return the redirect entry
  return NextResponse.json(redirect)
}
```

```js filename="app/api/redirects/route.js" switcher
import { NextResponse } from 'next/server'
import redirects from '@/app/redirects/redirects.json'

export function GET(request) {
  const pathname = request.nextUrl.searchParams.get('pathname')
  if (!pathname) {
    return new Response('Bad Request', { status: 400 })
  }

  // Get the redirect entry from the redirects.json file
  const redirect = redirects[pathname]

  // Account for bloom filter false positives
  if (!redirect) {
    return new Response('No redirect', { status: 400 })
  }

  // Return the redirect entry
  return NextResponse.json(redirect)
}
```

> **提示：**
>
> - 要生成布隆过滤器，可以使用 [`bloom-filters`](https://www.npmjs.com/package/bloom-filters) 等库。
> - 应验证发往路由处理程序的请求，防止恶意请求。

**相关参考文档。**

- [redirect](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)：redirect 函数的 API 参考。
- [permanentRedirect](/zh-doc-nextjs/docs/app/api-reference/functions/permanentRedirect/)：permanentRedirect 函数的 API 参考。
- [proxy.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)：proxy.js 文件的 API 参考。
- [redirects](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/)：向 Next.js 应用添加重定向规则。
