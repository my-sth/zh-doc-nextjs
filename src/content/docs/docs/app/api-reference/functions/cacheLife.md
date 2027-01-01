---
title: "cacheLife"
slug: "docs/app/api-reference/functions/cacheLife"
original: "https://nextjs.org/docs/app/api-reference/functions/cacheLife"
sourceHash: "0c0f915dd23aad600a786e4f5701ae4b742cc3c727c6f3d8ab236c377ad3a7db"
---

`cacheLife` 函数用于设置函数或组件的缓存生命周期。应与 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令配合使用，并在函数或组件的作用域内调用。

## 用法 {#usage}

### 基本设置 {#basic-setup}

要使用 `cacheLife`，首先在 `next.config.js` 文件中启用 [`cacheComponents` 标志](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

`cacheLife` 只能在缓存指令的作用域内使用。

请在文件级别，或在异步函数或组件的开头添加缓存指令（例如 `use cache`）。

`cacheLife` 不能在模块作用域内使用。在文件顶层调用它会抛出错误。

> **提示**：
>
> - 建议在每个 `use cache` 作用域内设置 `cacheLife`，以便在调用位置明确其行为。省略它会使生命周期成为隐式设置（应用 `default` 配置档），因此更难理解行为，例如[嵌套的缓存作用域](#nested-caching-behavior)。
> - 请在定义缓存的同一函数或组件中调用 `cacheLife`。避免将其抽象为共享辅助函数，使缓存行为保持明确、易于理解。
> - 如果调用 `cacheLife`，请确保每次函数调用时只执行一次。可以在不同的控制流分支中调用它，但每次请求只应执行一个调用。参见[条件缓存生命周期](#conditional-cache-lifetimes)示例。

### 使用预设配置档 {#using-preset-profiles}

Next.js 提供覆盖常见缓存需求的预设缓存配置档。每种配置档均权衡三个因素：

- 用户在不检查更新的情况下看到缓存内容的时长（客户端）。
- 服务端生成新内容的频率。
- 旧内容何时彻底过期。

根据内容变化频率选择配置档：

- **`seconds`**：实时数据（股票价格、实时比分）。
- **`minutes`**：频繁更新（社交动态、新闻）。
- **`hours`**：每天更新多次（商品库存、天气）。
- **`days`**：每日更新（博客文章、文章）。
- **`weeks`**：每周更新（播客、通讯）。
- **`max`**：很少变化（法律页面、归档内容）。

导入 `cacheLife` 并传入配置档名称：

```tsx filename="app/blog/page.tsx" highlight={1,5}
'use cache'
import { cacheLife } from 'next/cache'

export default async function BlogPage() {
  cacheLife('days') // Blog content updated daily

  const posts = await getBlogPosts()
  return <div>{/* render posts */}</div>
}
```

配置档名称告诉 Next.js 如何缓存整个函数的输出。如果没有调用 `cacheLife`，则使用 `default` 配置档。具体时长参见[预设缓存配置档](#preset-cache-profiles)。

## 参考 {#reference}

### 缓存配置档属性 {#cache-profile-properties}

缓存配置档通过三个时间属性控制缓存行为：

- **[`stale`](#stale)**：客户端可以在不向服务器检查的情况下使用缓存数据的时长。
- **[`revalidate`](#revalidate)**：超过此时长后，下一次请求将触发后台刷新。
- **[`expire`](#expire)**：连续没有请求的时间超过此时长后，下一次请求将等待新内容。

#### `stale` {#stale}

**客户端**：客户端可以在不向服务器检查的情况下使用缓存数据的时长。

在这段时间内，客户端路由器会立即显示缓存内容而不发起任何网络请求。该时段结束后，路由器必须在下次导航或请求时向服务端检查。这使页面能够立即通过客户端缓存加载，但数据可能已过时。

- 省略时默认为 `default` 配置档的 `stale` 值（5 分钟，参见 [`staleTimes`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/)）。
- 还决定内容能否成为路由 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell) 的一部分。参见[预渲染行为](#prerendering-behavior)。

```tsx
cacheLife({ stale: 300 }) // 5 minutes
```

#### `revalidate` {#revalidate}

服务端在后台重新生成缓存内容的频率。

- 当请求在此时段之后到达时，服务器会：
  1. 立即提供缓存版本（如果可用）。
  2. 在后台重新生成内容。
  3. 使用新内容更新缓存。
- 类似于[增量静态再生成（ISR）](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)。
- 省略时默认为 `default` 配置档的 `revalidate` 值（15 分钟）。

```tsx
cacheLife({ revalidate: 900 }) // 15 minutes
```

#### `expire` {#expire}

服务端必须重新生成缓存内容之前的最长时间。

- 若此时段内没有流量，服务端会在下一次请求时同步重新生成内容。
- 同时设置 `revalidate` 和 `expire` 时，`expire` 必须大于 `revalidate`。Next.js 会校验这一条件，并在配置无效时抛出错误。
- 省略时默认为 `default` 配置档的 `expire` 值（永不过期）。

```tsx
cacheLife({ expire: 3600 }) // 1 hour
```

### 预设缓存配置档 {#preset-cache-profiles}

如果不指定配置档，Next.js 使用 `default` 配置档。建议显式设置配置档，以明确缓存行为。

| **配置档** | **使用场景** | `stale` | `revalidate` | `expire` |
| --- | --- | --- | --- | --- |
| `default` | 常规内容 | 5 分钟 | 15 分钟 | 永不过期 |
| `seconds` | 实时数据 | 30 秒 | 1 秒 | 1 分钟 |
| `minutes` | 频繁更新的内容 | 5 分钟 | 1 分钟 | 1 小时 |
| `hours` | 每天更新多次的内容 | 5 分钟 | 1 小时 | 1 天 |
| `days` | 每日更新的内容 | 5 分钟 | 1 天 | 1 周 |
| `weeks` | 每周更新的内容 | 5 分钟 | 1 周 | 30 天 |
| `max` | 很少变化的稳定内容 | 5 分钟 | 30 天 | 1 年 |

### 覆盖默认缓存配置档 {#overriding-the-default-cache-profiles}

预设配置档对应熟悉的时间段（`seconds`、`minutes`、`hours`、`days`、`weeks`），此外还有 `default` 和 `max`。可以直接使用这些配置档，或者在 `next.config.ts` 中重新定义其中任意一个，包括 `default` 和 `max`。内置名称仍可通过编辑器自动补全。

重新定义内置配置档是受支持的模式，但请在项目中记录这种做法，使 `cacheLife('hours')` 这样的调用体现你设置的值，而不是预设值。以时间命名的配置档带有直观预期（`days` 看起来大约是 24 小时），因此重新定义它们比重新定义不意味着特定时长的 `default` 或 `max` 更容易使读者感到意外。同样有效的方式是定义自己的[自定义配置档](#custom-cache-profiles)，而非改变内置名称的含义。

重新定义 `default` 也会改变未调用 `cacheLife` 的 `use cache` 作用域所应用的生命周期。以下示例将 `default` 的重新验证周期设为一小时：

```ts filename="next.config.ts"
const nextConfig = {
  cacheComponents: true,
  cacheLife: {
    // Redefine the 'default' profile
    default: {
      stale: 300, // 5 minutes
      revalidate: 3600, // 1 hour
      expire: 86400, // 1 day
    },
  },
}

export default nextConfig
```

> **提示**：`cacheLife` 函数的类型签名是在 `next dev`、`next build` 或 [`next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options) 期间基于 `next.config.ts` 生成的。因此，覆盖后的配置档在编辑器中的自动补全和 JSDoc 提示会反映你设置的值，而不是预设值。

### 自定义缓存配置档 {#custom-cache-profiles}

在 `next.config.ts` 中定义以自有名称命名的可复用缓存配置档：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheLife: {
    biweekly: {
      stale: 60 * 60 * 24 * 14, // 14 days
      revalidate: 60 * 60 * 24, // 1 day
      expire: 60 * 60 * 24 * 14, // 14 days
    },
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
const nextConfig = {
  cacheComponents: true,
  cacheLife: {
    biweekly: {
      stale: 60 * 60 * 24 * 14, // 14 days
      revalidate: 60 * 60 * 24, // 1 day
      expire: 60 * 60 * 24 * 14, // 14 days
    },
  },
}

module.exports = nextConfig
```

上例缓存 14 天，每日检查更新，并在 14 天后让缓存过期。然后可以在整个应用中按名称引用该配置档：

> **提示**：自定义配置档中所有省略的属性都继承自 `default` 配置档。这也适用于直接传入 `cacheLife()` 的内联配置档对象。

```tsx filename="app/page.tsx" highlight={5}
'use cache'
import { cacheLife } from 'next/cache'

export default async function Page() {
  cacheLife('biweekly')
  return <div>Page</div>
}
```

### 内联缓存配置档 {#inline-cache-profiles}

对于一次性场景，请直接将配置档对象传给 `cacheLife`：

```tsx filename="app/page.tsx"
'use cache'
import { cacheLife } from 'next/cache'

export default async function Page() {
  cacheLife({
    stale: 3600,
    revalidate: 900,
    expire: 86400,
  })

  return <div>Page</div>
}
```

内联配置档仅适用于特定函数或组件。对于可复用配置，请在 `next.config.ts` 中定义自定义配置档。

传入空对象 `cacheLife({})` 会应用 `default` 配置档的值。

### 客户端缓存行为 {#client-cache-behavior}

`stale` 属性控制[客户端缓存](/zh-doc-nextjs/docs/app/glossary/#client-cache)，而不是 `Cache-Control` 响应头：

- 服务器通过 `x-nextjs-stale-time` 响应头发送 stale 时长。
- 客户端路由器使用此值确定何时重新验证。
- **强制最短 30 秒**，确保预取的链接仍然可用。

最短 30 秒的限制可防止预取数据在用户点击链接之前就过期。它只适用于基于时间的过期。

从 Server Action 调用重新验证函数可以在达到 `stale` 时间之前清除客户端缓存条目：

- [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)、[`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 以及使用解析为 `expire: 0` 的缓存配置档（包括内联 `{ expire: 0 }`）的 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)，会清除已预取的路由及为前进/后退导航保留的页面。
- [`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/) 会清除为前进/后退导航保留的页面，但保留其他已预取的路由。
- 当 `revalidateTag` 使用解析为非零 `expire` 值的缓存配置档（例如 `'max'`）时，客户端缓存保持不变。

> **提示**：`cacheLife` 中的 `stale` 属性不同于 [`staleTimes`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/staleTimes/)。`staleTimes` 是影响所有路由的全局设置，而 `cacheLife` 支持逐函数或逐路由配置。更新 `staleTimes.static` 也会更新 `default` 缓存配置档的 `stale` 值。

### 预渲染行为 {#prerendering-behavior}

较短的缓存生命周期会改变缓存内容可以从何处提供：

- **`revalidate` 为 `0`，或 `expire` 小于 5 分钟**：从预渲染中排除，成为在请求时解析的“动态空洞”。
- **`stale` 小于 30 秒**：从预渲染中排除，因为预取结果会在用户点击之前过期。
- **`stale` 至少为 30 秒但小于 5 分钟**：包含在预渲染中，但从路由的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell) 中排除。

在预设值中，只有 `seconds` 落入上述任一阈值：其 `expire` 为 1 分钟，因此会被排除在预渲染之外。

这种行为允许你在同一页面中混合静态和动态内容。静态部分会预渲染，而短生命周期的缓存则创建边界，在请求时而非构建时获取数据。请使用 `<Suspense>` 边界包裹动态缓存，以便在内容加载期间提供 fallback。

## 示例 {#examples}

### 使用预设配置档 {#using-preset-profiles-1}

配置缓存最简单的方法是使用预设配置档。选择与内容更新模式相匹配的配置档：

```tsx filename="app/blog/[slug]/page.tsx"
import { cacheLife } from 'next/cache'

export default async function BlogPost() {
  'use cache'
  cacheLife('days') // Blog posts updated daily

  const post = await fetchBlogPost()
  return <article>{post.content}</article>
}
```

```tsx filename="app/products/[id]/page.tsx"
import { cacheLife } from 'next/cache'

export default async function ProductPage() {
  'use cache'
  cacheLife('hours') // Product data updated multiple times per day

  const product = await fetchProduct()
  return <div>{product.name}</div>
}
```

### 针对特定需求的自定义配置档 {#custom-profiles-for-specific-needs}

预设选项无法满足需求时，请定义自定义配置档：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheLife: {
    editorial: {
      stale: 600, // 10 minutes
      revalidate: 3600, // 1 hour
      expire: 86400, // 1 day
    },
    marketing: {
      stale: 300, // 5 minutes
      revalidate: 1800, // 30 minutes
      expire: 43200, // 12 hours
    },
  },
}

export default nextConfig
```

然后在整个应用中使用这些配置档：

```tsx filename="app/editorial/page.tsx"
import { cacheLife } from 'next/cache'

export default async function EditorialPage() {
  'use cache'
  cacheLife('editorial')
  // ...
}
```

### 针对特殊场景的内联配置档 {#inline-profiles-for-unique-cases}

特定函数需要一次性缓存行为时，请使用内联配置档：

```tsx filename="app/api/limited-offer/route.ts"
import { cacheLife } from 'next/cache'
import { getDb } from '@lib/db'

async function getLimitedOffer() {
  'use cache'

  cacheLife({
    stale: 60, // 1 minute
    revalidate: 300, // 5 minutes
    expire: 3600, // 1 hour
  })

  const offer = await getDb().offer.findFirst({
    where: { type: 'limited' },
    orderBy: { created_at: 'desc' },
  })

  return offer
}

export async function GET() {
  const offer = await getLimitedOffer()

  return Response.json(offer)
}
```

### 缓存单个函数 {#caching-individual-functions}

对辅助函数应用缓存，以实现细粒度控制：

```tsx filename="lib/api.ts"
import { cacheLife } from 'next/cache'

export async function getSettings() {
  'use cache'
  cacheLife('max') // Settings rarely change

  return await fetchSettings()
}
```

```tsx filename="lib/stats.ts"
import { cacheLife } from 'next/cache'

export async function getRealtimeStats() {
  'use cache'
  cacheLife('seconds') // Stats update constantly

  return await fetchStats()
}
```

### 嵌套缓存行为 {#nested-caching-behavior}

嵌套 `use cache` 指令时（已缓存的函数或组件使用另一个已缓存的函数或组件），外层缓存的行为取决于它是否显式设置了 `cacheLife`。

#### 显式设置外层 cacheLife {#with-explicit-outer-cachelife}

外层缓存使用自己的生命周期，不受内层缓存生命周期影响。外层缓存命中时，它会返回完整输出，包括所有嵌套数据。无论显式的 `cacheLife` 比内层生命周期更长还是更短，都始终优先生效。

```tsx filename="app/dashboard/page.tsx"
import { cacheLife } from 'next/cache'
import { Widget } from './widget'

export default async function Dashboard() {
  'use cache'
  cacheLife('hours') // Outer scope sets its own lifetime

  return (
    <div>
      <h1>Dashboard</h1>
      <Widget /> {/* Inner scope has 'minutes' lifetime */}
    </div>
  )
}
```

#### 未显式设置外层 cacheLife {#without-explicit-outer-cachelife}

如果没有在外层缓存中调用 `cacheLife`，则使用 `default` 配置档（15 分钟重新验证）。内层生命周期较短的缓存可能缩短外层缓存的 `default` 生命周期。内层生命周期较长的缓存无法将其延长到超过默认值。Next.js 分别比较 `stale`、`revalidate` 和 `expire`，因此内层缓存可能缩短 `expire`，而 `revalidate` 仍保持默认值。

```tsx filename="app/dashboard/page.tsx"
import { Widget } from './widget'

export default async function Dashboard() {
  'use cache'
  // No cacheLife call - uses default (15 min revalidate, never expires)
  // If Widget uses 'minutes' → revalidate becomes 1 min, expire becomes 1 hour
  // If Widget uses 'hours' → revalidate stays 15 min, expire becomes 1 day

  return (
    <div>
      <h1>Dashboard</h1>
      <Widget />
    </div>
  )
}
```

**建议显式指定 `cacheLife`。** 有了明确的生命周期值，就可以检查已缓存的函数或组件，立即了解其行为，而不必追踪嵌套缓存。如果没有显式设置生命周期值，行为就会依赖于内层缓存的生命周期，更难理解。

#### 嵌套的短生命周期缓存 {#nested-short-lived-caches}

如[预渲染行为](#prerendering-behavior)所述，短生命周期缓存（`revalidate` 为零或 `expire` 小于 5 分钟）会成为从预渲染中排除的动态空洞。

当短生命周期缓存嵌套在另一个未显式设置 `cacheLife` 的 `use cache` 内时，外层缓存的生命周期也会因传播而悄然缩短。为防止这种意外的错误配置，Next.js 会在预渲染期间抛出错误。

请注意，嵌套缓存可能并不明显，它可能位于导入的模块中，甚至位于第三方依赖中：

```tsx filename="components/short-lived-widget.tsx" highlight={5}
import { cacheLife } from 'next/cache'

export async function ShortLivedWidget() {
  'use cache'
  cacheLife('seconds')
  const data = await fetchRealtimeData()
  return <div>{data}</div>
}
```

在另一个未显式设置 `cacheLife` 的 `use cache` 中使用该组件，会在预渲染期间产生错误：

```tsx filename="app/page.tsx"
import { ShortLivedWidget } from '@/components/short-lived-widget'

export default async function Page() {
  'use cache'
  // Error: no explicit cacheLife on outer cache
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Last updated: {new Date().toISOString()}</p>
      <ShortLivedWidget />
    </div>
  )
}
```

要修复错误，请为外层 `use cache` 添加显式的 `cacheLife()`：

**如果希望外层缓存保持静态（预渲染）**，请选择更长的缓存生命周期：

```tsx filename="app/page.tsx" highlight={6}
import { cacheLife } from 'next/cache'
import { ShortLivedWidget } from '@/components/short-lived-widget'

export default async function Page() {
  'use cache'
  cacheLife('default') // Explicit cacheLife prevents the error
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Last updated: {new Date().toISOString()}</p>
      <ShortLivedWidget />
    </div>
  )
}
```

**如果希望外层缓存也拥有较短的生命周期**，请显式设置较短的生命周期，以确认这是有意为之。使用 `<Suspense>` 边界包裹组件，以便在加载内容时提供 fallback：

```tsx filename="app/page.tsx" highlight={7,17-19}
import { Suspense } from 'react'
import { cacheLife } from 'next/cache'
import { ShortLivedWidget } from '@/components/short-lived-widget'

async function Content() {
  'use cache: remote'
  cacheLife('seconds') // Explicit cacheLife confirms this is intentionally short-lived
  return (
    <>
      <p>Last updated: {new Date().toISOString()}</p>
      <ShortLivedWidget />
    </>
  )
}

export default function Page() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Content />
      </Suspense>
    </div>
  )
}
```

> **注意**：此示例使用 `"use cache: remote"`，因为无服务器部署中的运行时缓存使用默认内存缓存时无法跨请求持久保存。在自托管环境中，`"use cache"` 可能已经足够。详情参见[运行时缓存的注意事项](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#runtime-caching-considerations)。

### 条件缓存生命周期 {#conditional-cache-lifetimes}

可以根据应用逻辑，在不同代码路径中有条件地调用 `cacheLife` 以设置不同的缓存时长：

```tsx filename="lib/posts.ts" highlight={14,19}
import { cacheLife, cacheTag } from 'next/cache'

async function getPostContent(slug: string) {
  'use cache'

  const post = await fetchPost(slug)

  // Tag the cache entry for targeted revalidation
  cacheTag(`post-${slug}`)

  if (!post) {
    // Content may not be published yet or could be in draft
    // Cache briefly to reduce database load
    cacheLife('minutes')
    return null
  }

  // Published content can be cached longer
  cacheLife('days')

  // Return only the necessary data to keep cache size minimal
  return post.data
}
```

当不同结果需要不同缓存时长时，这种模式非常有用，例如某项内容当前不存在，但可能随后可用。

此示例每次调用只执行一次 `cacheLife` 调用。如果执行多次调用，Next.js 会在这些调用中分别采用最短的 `stale`、`revalidate` 和 `expire` 值，而不考虑调用顺序。

#### 根据数据使用动态缓存生命周期 {#using-dynamic-cache-lifetimes-from-data}

如果希望在运行时计算缓存生命周期，例如从获取的数据中读取，请使用[内联缓存配置档](#inline-cache-profiles)对象：

```tsx filename="lib/posts.ts" highlight={15,16,17,18}
import { cacheLife, cacheTag } from 'next/cache'

async function getPostContent(slug: string) {
  'use cache'

  const post = await fetchPost(slug)
  cacheTag(`post-${slug}`)

  if (!post) {
    cacheLife('minutes')
    return null
  }

  // Use cache timing from CMS data directly as an object
  cacheLife({
    // Ensure post.revalidateSeconds is a number in seconds
    // stale and expire inherit from 'default' profile
    revalidate: post.revalidateSeconds ?? 3600,
  })

  return post.data
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `cacheLife` 成为稳定功能。`unstable_cacheLife` 已弃用。 |

参见 [Next.js 16 升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/#cachelife-and-cachetag)，将导入从 `unstable_cacheLife` 更新为 `cacheLife`。

## 相关内容 {#related}

查看相关 API 参考。

- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 "use cache" 指令缓存 Next.js 应用中的数据。
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：revalidateTag 函数的 API 参考。
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)：了解如何使用 cacheTag 函数管理 Next.js 应用中的缓存失效。
