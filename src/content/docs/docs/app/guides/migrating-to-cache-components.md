---
title: "迁移到 Cache Components"
slug: "docs/app/guides/migrating-to-cache-components"
original: "https://nextjs.org/docs/app/guides/migrating-to-cache-components"
sourceHash: "be473192ef0d06896b0b06bc920914302af748cc36a3516a215e524fe72821e9"
---

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，`dynamic`、`revalidate` 和 `fetchCache` 等路由段配置将被 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 及 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 取代。

迁移由**即时导航验证**驱动。启用 Cache Components 后，Next.js 会在开发环境验证导航至各个路由时能否即时渲染，并将可能阻塞即时渲染的代码以错误或诊断提示（insight）的形式呈现出来。

## 使用迁移 Skill（推荐） {#use-the-adoption-skill-recommended}

[`next-cache-components-adoption`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-cache-components-adoption) Skill 借助编码 Agent 逐个功能来推进迁移，并在每个功能边界进行确认。它支持两种模式：

- **增量式（Incremental）。** 先创建一个纯机械修改的 PR，使所有路由退出验证，然后为每个功能提交后续 PR。这会自动化下文的[增量采用流程](#adopting-incrementally)。
- **直接迁移（Direct）。** 在同一个分支上就地迁移所有路由。

安装 Skill：

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-cache-components-adoption
```

然后向 Agent 提供此提示词：

```prompt
Adopt Cache Components in this project using the next-cache-components-adoption skill.
```

## 或者手动迁移 {#or-migrate-by-hand}

手动迁移现有应用需要按顺序执行若干步骤：

1. 在 `next.config.ts` 中[启用 Cache Components](#enable-cache-components)。
2. 决定采用何种方式：现在转换全部路由，或通过先[退出路由的验证](#opting-out-of-validation)，再逐一转换以[增量采用](#adopting-incrementally)。
3. [根据验证出现的错误和诊断提示处理](#following-validation)，将每项路由段配置替换为 Cache Components 的等效方案，并使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存未缓存的数据，或用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹运行时数据。下文针对每个配置键的章节涵盖各项配置及 API。

现有的 `fetch` 与 `unstable_cache` 缓存仍然可用。迁移 `unstable_cache` 是可选的，可以稍后完成。

某些功能有各自的步骤：

- 对存在动态参数的路由，按照 [`generateStaticParams`](#generatestaticparams-and-dynamicparams) 指南操作。
- 对元数据，按照 [`generateMetadata` 与 `generateViewport`](#generatemetadata-and-generateviewport) 指南操作。

以下各节涵盖每项配置及 API，并介绍启用 Cache Components 后的处理方式。

## 启用 Cache Components {#enable-cache-components}

Cache Components 要求 Next.js 16。如果使用的是 Next.js 15 或更早的版本，先按照[版本 16 升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/)进行升级。如从更旧版本开始，先依次按照[升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/)升级到 16，再继续。

然后，在 `next.config.ts` 中启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 标志：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

> **提示**：如果之前使用 `experimental.dynamicIO` 或 `experimental.useCache`，`cacheComponents` 将取代它们。参阅[版本 16 升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/#experimentaldynamicio-and-experimentalusecache)。

启用此标志之后，仍导出 `dynamic`、`revalidate` 或 `fetchCache` 的路由段会产生错误。首先替换这些配置。以下章节会说明每项配置的处理方式。

## 退出验证 {#opting-out-of-validation}

验证中的诊断提示或错误告诉你某条路由不会即时渲染。按照建议进行解决：用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存数据，或将其包裹在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 内。如果暂时还没准备好处理，请在产生问题的路由段（布局、页面或并行插槽）中，将 [`instant`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/) 配置设为 `false`，稍后再来处理。

```tsx filename="app/dashboard/layout.tsx"
export const instant = false
```

> **提示**：`instant = false` 将一个路由段标记为*允许阻塞*。它不强制路由为动态，因此真正可预渲染的路由仍会提供静态外壳。它也不会消除同步 IO 导致的构建错误：`new Date()`、`Math.random()` 与 `crypto.randomUUID()` 等调用仍会使预渲染失败。参阅[增量采用](#adopting-incrementally)。

## 增量采用 {#adopting-incrementally}

不必一次性迁移全部路由。`instant = false` 让整个应用可以先构建并运行起来，之后再逐个转换路由：

1. **启用标志，迁移每项路由段配置。** 请按照下文有关 [`dynamic = "force-dynamic"`](#dynamic--force-dynamic)、[`dynamic = "force-static"`](#dynamic--force-static)、[`dynamic = "error"`](#dynamic--error)、[`revalidate`](#revalidate) 与 [`fetchCache`](#fetchcache) 的相关章节操作。对于具有动态参数的路由，还应按照 [`generateStaticParams`](#generatestaticparams-and-dynamicparams) 指南操作。仍能即时渲染的路由无需进一步处理。
2. **让尚未准备好的路由退出验证。** 当出现诊断提示或错误时，在引发问题的路由段设置 `instant = false`。要一次性处理整个应用，请运行 [`cache-components-instant-false`](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#cache-components-instant-false) codemod，它会为每个尚未声明 `instant` 的 `page`、`layout` 和 `default` 添加退出验证的配置：

   ```bash filename="Terminal"
   npx @next/codemod@canary cache-components-instant-false ./app
   ```

   > **提示**：在 `src/` 项目中传入 `./src/app`。错误路径会报告 `0 ok` 而不是失败，因此请检查文件数量。

   应用仍可继续构建和提供服务，而已退出的路由暂时延后验证。

3. **修复同步 IO 错误。** 设置 `instant = false` 不会消除 [`Date.now()` 或 `new Date()`](https://nextjs.org/docs/messages/blocking-prerender-current-time)、[`Math.random()`](https://nextjs.org/docs/messages/blocking-prerender-random)或 [crypto API](https://nextjs.org/docs/messages/blocking-prerender-crypto) 造成的预渲染错误。如果需要在服务端组件中获取一个新的值，请将组件包裹在 `<Suspense>` 中，并在读取前[执行 `await io()`](/zh-doc-nextjs/docs/app/api-reference/functions/io/)。如果值可以共享，则改为缓存它。如果客户端组件在渲染期间读取值，[将它包裹在 Suspense 中](https://nextjs.org/docs/messages/blocking-prerender-current-time-client#wrap-in-or-move-into-suspense)。

4. **每次转换一个路由。** 从路由中移除 `instant = false`，随后通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存数据或使用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹运行时数据，解决出现的诊断提示。不断重复，直到没有路由退出验证为止。

## 根据验证结果处理 {#following-validation}

Cache Components 会在开发环境验证路由，在开发浮层中显示错误及诊断提示。有些提示如下所示，指出受影响的组件，并指向修复方式：

**[缓存组件或数据](https://nextjs.org/docs/messages/blocking-prerender-dynamic#cache-the-component-or-data)**

<pre><code>async function Posts() {
  "use cache"
  return &lt;List items={…} /&gt;
}</code></pre>

**[包裹在 Suspense 中或移入其中](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense)**

<pre><code>&lt;Suspense fallback={…}&gt;
  &lt;DataChild /&gt;
&lt;/Suspense&gt;</code></pre>

每张卡片都可以点击，打开包含实现模式、代码示例与权衡的页面。逐个处理诊断提示和错误，直到它们完全消失。完整验证流程、DevTools 与 CI 测试请参阅[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

诊断提示不会出现在 HTTP 响应中。在开发环境，存在问题的路由仍会返回 `200` 状态码与渲染后的 HTML。提示只出现在开发浮层、开发服务器日志或 [MCP 的 `get_errors` 工具](/zh-doc-nextjs/docs/app/guides/mcp/)中。要查看这些提示，请读取浮层（或查询 MCP）。

## `dynamic = "force-dynamic"` {#dynamic--force-dynamic}

**移除此配置。** 未使用 Cache Components 时，`dynamic = 'force-dynamic'` 会在每次请求时渲染整个路由，并使其 `fetch` 请求不缓存。使用 Cache Components 时，未缓存数据与[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis) 本就在请求时执行。Next.js 会预渲染周围所有静态或已缓存的 UI。

移除配置后，[按照出现的验证错误或诊断提示处理](#following-validation)。

```tsx filename="app/page.tsx" switcher
// Before
export const dynamic = 'force-dynamic'

export default function Page() {
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before
export const dynamic = 'force-dynamic'

export default function Page() {
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
// After
export default function Page() {
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After
export default function Page() {
  return <div>...</div>
}
```

## `dynamic = "force-static"` {#dynamic--force-static}

**移除此配置，然后显式设置缓存。** 未使用 Cache Components 时，`dynamic = 'force-static'` 强制路由预渲染、缓存数据，并使 `cookies()`、`headers()` 和 `useSearchParams()` 返回空值。

使用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 和合适的 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 缓存应当复用的数据。移除配置后，请求时 API 会读取真实请求值。如果路由必须完全保持预渲染，则移除这些依赖。

```tsx filename="app/page.tsx" switcher
// Before
export const dynamic = 'force-static'

export default async function Page() {
  const data = await fetch('https://api.example.com/data')
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before
export const dynamic = 'force-static'

export default async function Page() {
  const data = await fetch('https://api.example.com/data')
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
import { cacheLife } from 'next/cache'

// After
export default async function Page() {
  'use cache'
  cacheLife('max')
  const data = await fetch('https://api.example.com/data')
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
import { cacheLife } from 'next/cache'

// After
export default async function Page() {
  'use cache'
  cacheLife('max')
  const data = await fetch('https://api.example.com/data')
  return <div>...</div>
}
```

### 强制静态输出 {#enforce-static-output}

> **提示**：`ensureStatic` 在 Next.js 16.4 及之后版本中可用。这一步是可选的，仅当路由在迁移后仍有静态输出要求时添加。

如果要求路由完全静态化，在迁移缓存后添加 [`ensureStatic = 'navigation'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#navigation)：

```tsx filename="app/page.tsx" switcher
export const ensureStatic = 'navigation'
```

```jsx filename="app/page.js" switcher
export const ensureStatic = 'navigation'
```

与 `dynamic = 'force-static'` 不同，`ensureStatic` 不会使请求时 API 返回空值。如果针对特定请求的服务端工作阻止路由预渲染，它会报告错误。如果仅要求应用外壳（App Shell）或逐链接预取保持静态，则选择限制更少的级别。参阅[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

## `dynamic = "error"` {#dynamic--error}

**移除此配置。** 未使用 Cache Components 时，`dynamic = 'error'` 要求路由预渲染，并默认将 `fetch` 请求视为已缓存。仅在未缓存的数据或请求时 API 阻止预渲染时抛出错误。

移除配置之后，`fetch` 不再继承这个默认缓存行为。要保留路由现有的缓存行为，请用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 包裹这些请求，并使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置其生命周期。如果路由并不依赖这个默认行为，则无需替换。

### 强制静态验证 {#enforce-static-validation}

> **提示**：`ensureStatic` 在 Next.js 16.4 及之后版本中可用。这一步是可选的，仅当路由在迁移后仍有静态输出要求时添加。

如果要求路由完全静态化，在显式设置路由缓存之后添加 [`ensureStatic = 'navigation'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#navigation)：

```tsx filename="app/page.tsx" switcher
export const ensureStatic = 'navigation'
```

```jsx filename="app/page.js" switcher
export const ensureStatic = 'navigation'
```

仅要求 App Shell 或逐链接预取保持静态时，使用限制更少的级别。选择级别的方式请参阅[保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。

## `revalidate` {#revalidate}

**用 `cacheLife` 替换大于零的重新验证时间。** 未使用 Cache Components 时，`revalidate` 为整个路由设置默认重新验证时间。使用 Cache Components 时，在应当缓存的数据或 UI 周围放置 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)，然后以 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置其生命周期。

```tsx filename="app/page.tsx" switcher
// Before
export const revalidate = 3600 // 1 hour

export default async function Page() {
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before
export const revalidate = 3600 // 1 hour

export default async function Page() {
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
// After
import { cacheLife } from 'next/cache'

export default async function Page() {
  'use cache'
  cacheLife('hours')
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After
import { cacheLife } from 'next/cache'

export default async function Page() {
  'use cache'
  cacheLife('hours')
  return <div>...</div>
}
```

> **提示**：如果 `revalidate` 的值不匹配内置 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配置档（`'seconds'`、`'minutes'`、`'hours'`、`'days'`、`'weeks'`、`'max'`），可选择最接近的一个，或者定义[自定义配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#custom-cache-profiles)，使其符合你的约定。当内置配置档的时间设置不匹配应用的缓存需求时，也可以[重新定义内置配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#overriding-the-default-cache-profiles)，包括 `default`。

对于 `revalidate = 0`，移除该配置。使用 Cache Components 时，未缓存数据本就在请求时运行。如果某个数据必须在每次请求时运行，将其保留在 `use cache` 作用域之外。

## `fetchCache` {#fetchcache}

**移除配置，在数据源处设置缓存。** 未使用 Cache Components 时，`fetchCache` 会改变或限制路由中每个 `fetch` 请求的 `cache` 选项。使用 Cache Components 时，除非在 `use cache` 作用域中运行，否则 fetch 请求不会被缓存。

对于 `default-cache`、`only-cache` 或 `force-cache`，用 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 包裹应继续缓存的数据。对于 `default-no-store`、`only-no-store` 或 `force-no-store`，将数据留在缓存作用域之外。如果 `force-no-store` 之前覆盖了显式的 cache 选项，还需移除该选项。

```tsx filename="app/page.tsx" switcher
// Before
export const fetchCache = 'force-cache'
```

```jsx filename="app/page.js" switcher
// Before
export const fetchCache = 'force-cache'
```

```tsx filename="app/page.tsx" switcher
// After
export default async function Page() {
  'use cache'
  // All fetches here are cached
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After
export default async function Page() {
  'use cache'
  // All fetches here are cached
  return <div>...</div>
}
```

## `fetch` 缓存选项 {#fetch-cache-options}

**将 `cache` 和 `next` 选项移到 `use cache`。**

未使用 Cache Components 时，以 `cache: 'force-cache'` 缓存请求，并通过 `next: { revalidate, tags }` 进行调整。

使用 Cache Components 时，将 fetch 包裹在 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 函数中。作用域内的 fetch 自动缓存，`revalidate` 与 `tags` 分别变为 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 及 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)。

```tsx filename="app/page.tsx" switcher
// Before
export default async function Page() {
  const res = await fetch('https://api.example.com/data', {
    cache: 'force-cache',
    next: { revalidate: 3600, tags: ['data'] },
  })
  const data = await res.json()
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before
export default async function Page() {
  const res = await fetch('https://api.example.com/data', {
    cache: 'force-cache',
    next: { revalidate: 3600, tags: ['data'] },
  })
  const data = await res.json()
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
// After
import { cacheLife, cacheTag } from 'next/cache'

async function getData() {
  'use cache'
  cacheLife('hours')
  cacheTag('data')
  const res = await fetch('https://api.example.com/data')
  return res.json()
}

export default async function Page() {
  const data = await getData()
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After
import { cacheLife, cacheTag } from 'next/cache'

async function getData() {
  'use cache'
  cacheLife('hours')
  cacheTag('data')
  const res = await fetch('https://api.example.com/data')
  return res.json()
}

export default async function Page() {
  const data = await getData()
  return <div>...</div>
}
```

注意持久化方面的差异。`fetch` 的 Data Cache 会跨部署、跨 serverless 实例持久保存已缓存的响应。

`use cache` 默认使用内存存储，因此 serverless 实例销毁时会丢弃其中的条目。使用 [`use cache: remote`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 或[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)实现实例销毁之后仍然保留的存储。借助持久化存储，只要被缓存函数的代码不变，条目也可以[跨部署持久保存](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/#persistence-across-deploys)。

## `unstable_cache` {#unstable_cache}

**无需修改。**

`unstable_cache` 在 Cache Components 下仍可使用。可以保持现状，以后再迁移。

如果选择迁移，将被包裹的函数转换为带有 `'use cache'` 指令的函数。缓存键会自动根据参数派生，因此不再需要键组成部分数组，且 `options` 对象映射为 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 与 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)。

```tsx filename="app/lib/data.ts" switcher
// Before
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getUser = unstable_cache(
  async (id: string) => {
    return db.query.users.findFirst({ where: eq(users.id, id) })
  },
  ['user'], // cache key prefix
  { tags: ['users'], revalidate: 3600 }
)
```

```js filename="app/lib/data.js" switcher
// Before
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getUser = unstable_cache(
  async (id) => {
    return db.query.users.findFirst({ where: eq(users.id, id) })
  },
  ['user'], // cache key prefix
  { tags: ['users'], revalidate: 3600 }
)
```

```tsx filename="app/lib/data.ts" switcher
// After
import { cacheLife, cacheTag } from 'next/cache'
import { db } from '@/lib/db'

export async function getUser(id: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('users')
  return db.query.users.findFirst({ where: eq(users.id, id) })
}
```

```js filename="app/lib/data.js" switcher
// After
import { cacheLife, cacheTag } from 'next/cache'
import { db } from '@/lib/db'

export async function getUser(id) {
  'use cache'
  cacheLife('hours')
  cacheTag('users')
  return db.query.users.findFirst({ where: eq(users.id, id) })
}
```

与 `fetch` Data Cache 一样，`unstable_cache` 会跨部署、跨 serverless 实例持久保存缓存值。使用 `use cache` 时，实现相同的持久化需要耐久存储。存储细节请参阅上文 [`fetch` 缓存选项](#fetch-cache-options)。

## `React.cache` {#reactcache}

**通常无需修改。** `React.cache` 仍会在一次 React 渲染内对匹配的调用进行去重。

不过，各个 Cache Function（缓存函数）具有相互隔离的 React 缓存作用域。不同缓存函数发出的调用不会共享 `React.cache` 的结果，例如一个缓存函数预加载数据、另一个缓存函数使用该数据时即如此。

当某个辅助函数读取请求数据，且匹配的调用需要跨缓存函数作用域共享工作时，使用 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 替换 React 包装器。如果函数仅需要请求作用域内去重，使用 `cacheLife({ stale: Infinity })`，使它不会降低路由的 stale（过期）时间。私有缓存函数的结果不会在生产请求之间存放于服务端缓存中。

## 按需重新验证（`revalidateTag`、`revalidatePath`、`updateTag`） {#on-demand-revalidation-revalidatetag-revalidatepath-updatetag}

按需失效仍然通过为缓存数据添加标签，并在某个事件后使其过期来实现。在 `use cache` 函数内使用 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 为数据添加标签，而非使用 `fetch` 的 `next.tags` 选项，接着根据想要的行为选择失效 API：

- [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)：用于用户必须立即看到结果的变更操作（read-your-own-writes，即读到自己的写入）。在 Server Action 中调用时，它会使标签过期，因此下一次请求会等待新数据，而不是提供陈旧内容。
- [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：用于 stale-while-revalidate（后台重新验证期间提供陈旧缓存）。第二个参数**必须**为缓存配置档，例如使用 `'max'` 在后台刷新时提供缓存数据。适用于 Server Action 与 Route Handler。
- [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)：与之前的缓存模型相比没有变化。

`updateTag` 并非 Cache Components 独有（之前的缓存模型也支持它），但迁移是采用它的好时机。在 Server Action 完成变更后，如果用户应该立即看到自己的修改，就使用它。

```tsx filename="app/actions.ts" switcher
'use server'
import { updateTag } from 'next/cache'

export async function createPost(formData: FormData) {
  // Create the post, then show it immediately on the next request
  updateTag('posts')
}
```

```js filename="app/actions.js" switcher
'use server'
import { updateTag } from 'next/cache'

export async function createPost(formData) {
  // Create the post, then show it immediately on the next request
  updateTag('posts')
}
```

> **提示**：`updateTag` 只能从 Server Action 调用；在其他地方调用会抛出错误。在 Route Handler 或 webhook 中，请改为使用带有缓存配置档的 `revalidateTag`。

将 `'max'` 作为第二个参数传给 `revalidateTag`，采用 stale-while-revalidate 语义使标签过期：

```tsx filename="app/api/webhook/route.ts" switcher
// Before
import { revalidateTag } from 'next/cache'

export async function POST() {
  revalidateTag('posts')
  return Response.json({ ok: true })
}
```

```js filename="app/api/webhook/route.js" switcher
// Before
import { revalidateTag } from 'next/cache'

export async function POST() {
  revalidateTag('posts')
  return Response.json({ ok: true })
}
```

```tsx filename="app/api/webhook/route.ts" switcher
// After - Pass a cache profile
import { revalidateTag } from 'next/cache'

export async function POST() {
  revalidateTag('posts', 'max')
  return Response.json({ ok: true })
}
```

```js filename="app/api/webhook/route.js" switcher
// After - Pass a cache profile
import { revalidateTag } from 'next/cache'

export async function POST() {
  revalidateTag('posts', 'max')
  return Response.json({ ok: true })
}
```

## `unstable_noStore` {#unstable_nostore}

**不再需要。** `unstable_noStore`（`noStore()`）让组件退出缓存。使用 Cache Components 时，除非添加 `use cache`，否则任何内容都不缓存，因此可以移除它。如果组件必须在请求时运行，请在工作开始前调用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)，并将其包裹在 `<Suspense>` 中。

```tsx filename="app/page.tsx" switcher
// Before
import { unstable_noStore as noStore } from 'next/cache'

export default async function Page() {
  noStore()
  const data = await db.query('...')
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before
import { unstable_noStore as noStore } from 'next/cache'

export default async function Page() {
  noStore()
  const data = await db.query('...')
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
// After - uncached by default, just remove noStore()
export default async function Page() {
  const data = await db.query('...')
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After - uncached by default, just remove noStore()
export default async function Page() {
  const data = await db.query('...')
  return <div>...</div>
}
```

## `generateStaticParams` 与 `dynamicParams` {#generatestaticparams-and-dynamicparams}

Cache Components 改变了[动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)处理参数的方式。

### `generateStaticParams` 必须返回至少一个参数 {#generatestaticparams-must-return-at-least-one-param}

**现在返回空数组会报错。** 未使用 Cache Components 时，返回 `[]` 会将每条路径的处理都推迟到运行时首次访问。使用 Cache Components 时，[`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 必须返回至少一个参数，让 Next.js 能预渲染路由并验证它产生的[静态外壳](/zh-doc-nextjs/docs/app/glossary/#static-shell)非空。返回空数组会引发 [`empty-generate-static-params`](https://nextjs.org/docs/messages/empty-generate-static-params) 错误。

保留 `generateStaticParams` 并返回至少一个真实参数。移除该导出会让路由退出 ISR，因此 Next.js 在每次请求时都渲染它，即使它使用 `use cache` 缓存数据。阅读[使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)，了解 `generateStaticParams` 如何预渲染动态路由及未列出路径的行为。

```tsx filename="app/blog/[slug]/page.tsx" switcher
// Before - defer all paths to runtime
export async function generateStaticParams() {
  return []
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
// Before - defer all paths to runtime
export async function generateStaticParams() {
  return []
}
```

```tsx filename="app/blog/[slug]/page.tsx" switcher
// After - return at least one param to prerender
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())
  return posts.slice(0, 1).map((post) => ({ slug: post.slug }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
// After - return at least one param to prerender
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())
  return posts.slice(0, 1).map((post) => ({ slug: post.slug }))
}
```

未返回的路径仍会在请求时提供服务。

> **提示**：当你使用 `generateStaticParams` 而不使用部分预取（Partial Prefetching）时，请在 `<Suspense>` 外 await `params`，以保留未列出路径的 ISR。若要在未列出的路径渲染时提供 fallback，请启用[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)，并在 `<Suspense>` 内 await `params`。详情参阅[使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

### 不支持 `dynamicParams` {#dynamicparams-is-not-supported}

启用 Cache Components 时移除 `dynamicParams` 导出。有关如何处理缺失内容，请参阅[与 Cache Components 配合使用的 `dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/#with-cache-components)。

### 在 `<Suspense>` 内 await `params` {#await-params-inside-suspense}

对于不使用 `generateStaticParams` 的路由，将 `params` Promise 传到 [`<Suspense>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 边界内，而不是在组件顶层 await。这样 Next.js 就可以在参数仍未知时预渲染静态外壳。对于使用 `generateStaticParams` 的路由，遵循上方 ISR 指南。

```tsx filename="app/blog/[slug]/page.tsx" switcher
// Before - awaiting params at the top blocks the shell
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <Post slug={slug} />
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
// Before - awaiting params at the top blocks the shell
export default async function Page({ params }) {
  const { slug } = await params
  return <Post slug={slug} />
}
```

```tsx filename="app/blog/[slug]/page.tsx" switcher
import { Suspense } from 'react'

// After - await inside Suspense so the shell can prerender
export default function Page({ params }: PageProps<'/blog/[slug]'>) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Post params={params} />
    </Suspense>
  )
}

async function Post({ params }: Pick<PageProps<'/blog/[slug]'>, 'params'>) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
import { Suspense } from 'react'

// After - await inside Suspense so the shell can prerender
export default function Page({ params }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Post params={params} />
    </Suspense>
  )
}

async function Post({ params }) {
  const { slug } = await params
  // ...
}
```

读取路由的客户端 Hook 遵循相同的 Suspense 模式。如果路由的 pathname 已完全确定，Hook 会在预渲染期间解析，不需要边界。当 pathname 依赖于尚未知晓的动态参数时，无论组件位于何处，Hook 都会挂起。例如，共享布局中的导航或面包屑组件会在 Next.js 为其下具有动态参数的任何路由生成静态外壳时挂起。使用 `<Suspense>` 包裹读取 Hook 的组件（将读取操作下移到最小的叶子组件，使其余内容保持预渲染），否则构建会失败：

- [`usePathname`](/zh-doc-nextjs/docs/app/api-reference/functions/use-pathname/)
- [`useParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-params/)
- [`useSelectedLayoutSegment`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segment/)
- [`useSelectedLayoutSegments`](/zh-doc-nextjs/docs/app/api-reference/functions/use-selected-layout-segments/)

[`useSearchParams`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/) Hook 始终需要 `<Suspense>` 边界，因为查询参数仅在请求时才能得知。修复方法请参阅 [Next.js 在 Suspense 之外的客户端组件中遇到 URL 数据](https://nextjs.org/docs/messages/blocking-prerender-client-hook)。

## `cookies`、`headers` 与 `searchParams` {#cookies-headers-and-searchparams}

**将运行时数据访问包裹在 `<Suspense>` 中。** 未使用 Cache Components 时，读取 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 或 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) 会使整个路由采用动态渲染。使用 Cache Components 时，在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界外访问它们会显示 [**blocking-prerender-runtime** 诊断提示](https://nextjs.org/docs/messages/blocking-prerender-runtime)。将数据访问移入一个被 `<Suspense>` 包裹的组件，让页面其余部分预渲染为静态外壳，而动态部分在请求时流式传入。

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'

// Before - reading cookies at the top makes the whole route dynamic
export default async function Page() {
  const theme = (await cookies()).get('theme')?.value
  return <Dashboard theme={theme} />
}
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'

// Before - reading cookies at the top makes the whole route dynamic
export default async function Page() {
  const theme = (await cookies()).get('theme')?.value
  return <Dashboard theme={theme} />
}
```

```tsx filename="app/page.tsx" switcher
import { cookies } from 'next/headers'
import { Suspense } from 'react'

// After - the page prerenders; only Dashboard streams at request time
export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Dashboard />
    </Suspense>
  )
}

async function Dashboard() {
  const theme = (await cookies()).get('theme')?.value
  // ...
}
```

```jsx filename="app/page.js" switcher
import { cookies } from 'next/headers'
import { Suspense } from 'react'

// After - the page prerenders; only Dashboard streams at request time
export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Dashboard />
    </Suspense>
  )
}

async function Dashboard() {
  const theme = (await cookies()).get('theme')?.value
  // ...
}
```

页面接收作为 props 的 `params` 与 `searchParams`，两者均为 Promise。采用相同模式：将 Promise 直接作为 prop 传给 `<Suspense>` 包裹的组件，在那里 await 它，而不是在页面顶层 await。还可以使用 `.then()` 在原地解包 Promise，并向下传递普通值；相似模式请参阅[流式传输](/zh-doc-nextjs/docs/app/guides/streaming/#push-dynamic-access-down)。

```tsx filename="app/page.tsx" switcher
import { Suspense } from 'react'

export default function Page({ searchParams }: PageProps<'/'>) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}

async function Results({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const { query } = await searchParams
  // ...
}
```

```jsx filename="app/page.js" switcher
import { Suspense } from 'react'

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}

async function Results({ searchParams }) {
  const { query } = await searchParams
  // ...
}
```

> **提示**：当根布局中 `<html>` 元素的属性（`lang`、`dir`、`data-theme` 等）由某个 Cookie 或请求头的值决定时，在服务端读取它会使整棵子树绑定到请求，因此不存在可以用 `<Suspense>` 包裹的子组件。在 `<head>` 中放置内联 `<script>`，在绘制前设置属性，可以保持静态外壳；这种模式请参阅[避免水合前的内容闪现](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)。

## 路由处理函数（`GET`） {#route-handlers-get}

**使用 `use cache` 和 `cacheLife` 替换 `dynamic = 'force-static'` 与 `revalidate`。**

使用 Cache Components 时，`GET` [路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)遵循与页面相同的模型：当它们不访问未缓存或运行时数据时，会进行预渲染。移除 `dynamic` 与 `revalidate` 配置，将应缓存的数据访问逻辑移到一个带有 `use cache` 标记的独立函数中。使用 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置其重新验证时间。不能将该指令直接应用于 `GET` 导出本身，因此处理函数需要调用缓存辅助函数。

```ts filename="app/api/products/route.ts" switcher
// Before
export const dynamic = 'force-static'

export async function GET() {
  const products = await db.query('SELECT * FROM products')
  return Response.json(products)
}
```

```js filename="app/api/products/route.js" switcher
// Before
export const dynamic = 'force-static'

export async function GET() {
  const products = await db.query('SELECT * FROM products')
  return Response.json(products)
}
```

```ts filename="app/api/products/route.ts" switcher
// After
import { cacheLife } from 'next/cache'

export async function GET() {
  const products = await getProducts()
  return Response.json(products)
}

async function getProducts() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM products')
}
```

```js filename="app/api/products/route.js" switcher
// After
import { cacheLife } from 'next/cache'

export async function GET() {
  const products = await getProducts()
  return Response.json(products)
}

async function getProducts() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM products')
}
```

> **提示**：在 `GET` 处理函数中读取未缓存或运行时数据会通过**抛出异常**退出预渲染。如果你已有包裹其他操作的 `try/catch`，它会捕获这个退出预渲染的异常。如果 `catch` 块记录错误，就会给构建输出添加干扰信息。设置 `experimental.hideLogsAfterAbort: true` 隐藏退出预渲染后产生的日志。

### 读取当前时间或随机值的 sitemap {#sitemaps-that-read-the-current-time-or-random-values}

**对使用 `new Date()` 设置 `lastModified` 的 `sitemap` 函数添加 `use cache` 与 `cacheLife`。**

与 `GET` 导出不同，[`sitemap.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/) 文件中的 `sitemap` 函数直接接受 `use cache` 指令，因此请将该函数设为 `async` 并加入该指令。示例请参阅[使用 Cache Components 预渲染 sitemap](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/#prerendering-with-cache-components)。

在 Cache Components 之前，读取当前时间的 sitemap 在构建时预渲染。使用 Cache Components 而没有该指令时，每次请求都会生成 sitemap，且构建不会报告错误。`Math.random()`、`crypto.randomUUID()` 等其他[随机值与时间戳](/zh-doc-nextjs/docs/app/getting-started/caching/#random-values-and-timestamps)也会出现同样情况。要确认结果，请检查 `next build` 打印的路由表，预渲染的 sitemap 会被标识为 `○`（Static）。

## `generateMetadata` 与 `generateViewport` {#generatemetadata-and-generateviewport}

**使用 `use cache` 缓存外部数据，或明确标记有意设计为动态的页面。** 在 Cache Components 下，[`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 与 [`generateViewport`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/) 遵循与组件相同的规则。如果它们读取运行时数据（`cookies()`、`headers()`、`params`、`searchParams`）或获取未缓存数据，而页面的其余部分本可以预渲染，Next.js 就会报错，以便让你的选择变得明确。如果元数据依赖外部数据但不依赖运行时数据，请添加 `use cache`。

```tsx filename="app/page.tsx" switcher
// Before
export async function generateMetadata() {
  const { title, description } = await db.query('site-metadata')
  return { title, description }
}
```

```tsx filename="app/page.tsx" switcher
// After - cache external data
export async function generateMetadata() {
  'use cache'
  const { title, description } = await db.query('site-metadata')
  return { title, description }
}
```

如果元数据确实需要运行时数据，不能将 `generateMetadata` 包裹在 `<Suspense>` 中。应改为在页面中加入动态标记组件，使静态内容仍能预渲染，同时让元数据流式传入。

```tsx filename="app/page.tsx" switcher
import { Suspense } from 'react'
import { connection } from 'next/server'

export async function generateMetadata() {
  // reads runtime data
  return { title: 'Personalized Title' }
}

async function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <Connection />
    </Suspense>
  )
}

async function Connection() {
  await connection()
  return null
}

export default function Page() {
  return (
    <>
      <article>Static content</article>
      <DynamicMarker />
    </>
  )
}
```

该标记不会渲染任何 UI，因此它使用[空 fallback](/zh-doc-nextjs/docs/app/guides/streaming/#choosing-a-fallback)。

全部修复选项与权衡请参阅[与 Cache Components 配合使用的 `generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#with-cache-components) 和[与 Cache Components 配合使用的 `generateViewport`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/#with-cache-components)。

## `runtime = 'edge'` {#runtime--edge}

**移除 `runtime` 导出。** Cache Components 要求 Node.js 运行时（默认运行时），不支持 [`runtime` 路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/runtime/)。即使设置为 `runtime = 'nodejs'`，也应移除该导出。如果路由使用了[已弃用](https://nextjs.org/docs/messages/edge-runtime-deprecated)的 `runtime = 'edge'` 导出，移除它，并在需要 Edge 行为时使用 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。

## `experimental_ppr` {#experimental_ppr}

**已移除。改为启用 `cacheComponents`。** Next.js 16 移除了实验性的部分预渲染标志（`experimental.ppr`）及 `experimental_ppr` 路由段配置。部分预渲染现在是 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 的一部分，因此从 `next.config` 中移除 `experimental.ppr`，从各路由段移除 `experimental_ppr`。可以通过 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#remove-experimental_ppr-route-segment-config-from-app-router-pages-and-layouts) 自动移除路由段配置。

```tsx filename="app/page.tsx" switcher
// Before - no longer needed
export const experimental_ppr = true

export default function Page() {
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// Before - no longer needed
export const experimental_ppr = true

export default function Page() {
  return <div>...</div>
}
```

```tsx filename="app/page.tsx" switcher
// After - remove it; cacheComponents enables Partial Prerendering
export default function Page() {
  return <div>...</div>
}
```

```jsx filename="app/page.js" switcher
// After - remove it; cacheComponents enables Partial Prerendering
export default function Page() {
  return <div>...</div>
}
```

## UI 状态保留 {#ui-state-preservation}

**组件 state 现在会跨导航保留。** 使用 Cache Components 时，Next.js 利用 React 的 [`<Activity>`](https://react.dev/reference/react/Activity) 组件的 [`"hidden"`](https://react.dev/reference/react/Activity#activity) 模式保留路由，而非卸载它们。Effect 会正常清理并重新运行，但是导航离开再返回时，`useState` 的值、表单输入与滚动位置不再被重置。

如果代码依赖卸载来清除 state，可能需要添加显式的重置逻辑：

- **下拉菜单与弹出框**：导航返回时仍保持打开。请在 `useLayoutEffect` 的清理函数中关闭它们。
- **有初始化逻辑的对话框**：如果 state 被保留，依赖对话框状态的 Effect（例如聚焦输入框）不会重新触发。请改为从 URL 派生对话框状态。
- **提交后的表单**：返回时，输入值与 `useActionState` 结果（成功或错误消息）仍保留。尽可能在提交处理函数或用户操作中进行重置，否则使用清理 Effect。

每种模式的详细示例请参阅[跨导航保留 UI 状态](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/)。

## 后续步骤 {#next-steps}

了解启用 Cache Components 时其他的行为变化。

- [优化静态外壳](/zh-doc-nextjs/docs/app/guides/optimizing-the-static-shell/)：了解如何使用 Cache Components，使布局、导航与有用的加载状态在请求时内容流式传入期间仍保持可用。
- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：了解如何组织应用以预取和预渲染更多内容，从而提供即时页面加载与客户端导航。
- [保留 UI 状态](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/)：了解 React Activity 组件如何在 Next.js 中跨导航保留 UI 状态，以及如何控制重置内容。
- [使用 Cache Components 的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)：了解如何预渲染部分动态路由，为其余路由提供 App Shell，并在首次访问后升级它们。
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据与 UI。
