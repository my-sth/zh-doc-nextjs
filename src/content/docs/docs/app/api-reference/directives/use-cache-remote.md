---
title: "use cache: remote"
slug: "docs/app/api-reference/directives/use-cache-remote"
original: "https://nextjs.org/docs/app/api-reference/directives/use-cache-remote"
sourceHash: "b8ed5d0d2f251ef13178a7e66411c3fe9ea4736e9960c58bd931b2bfb6bad9df"
---

虽然 `use cache` 指令足以满足大多数应用的需求，但你可能会发现缓存操作的重复运行频率高于预期，或者上游服务（CMS、数据库、外部 API）被访问的次数比你预想的更多。这可能是因为 `use cache` 将缓存条目存储在内存中，存在一些固有的局限：

- 缓存条目被逐出，以便为新条目腾出空间。
- 部署环境中的内存限制。
- 缓存不会跨请求或服务端重启持久保留。

请注意，除了服务端缓存，`use cache` 仍然能够带来其他价值：它告知 Next.js 哪些内容可以预取，并定义客户端导航时的 stale 时间。

`'use cache: remote'` 指令让你以声明式的方式指定将缓存输出存入远程缓存而非内存，从而提供在所有服务端实例之间共享的持久化缓存。这也伴随着一定的取舍：基础设施成本，以及查询缓存时的网络延迟。

## 用法 {#usage}

要使用 `'use cache: remote'`，请在 `next.config.ts` 文件中启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 标志：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
}

module.exports = nextConfig
```

然后，将 `'use cache: remote'` 添加到你认为确有必要使用远程缓存的函数或组件中。缓存处理器的实现通过 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/) 配置，不过托管服务商通常应当自动提供这一实现。如果使用自托管，请参阅 `cacheHandlers` 配置参考，设置你的缓存存储。

### 何时避免使用远程缓存 {#when-to-avoid-remote-caching}

- 如果数据层已经由服务端键值缓存存储封装，`use cache` 可能就足以将数据纳入静态外壳，无需添加另一层缓存。
- 如果操作因为访问距离较近或采用本地访问而已经足够快（< 50ms），则查询远程缓存可能无法提升性能。
- 如果每个请求的缓存键大多具有唯一值（搜索筛选条件、价格区间、用户特定参数），则缓存利用率将接近于零。
- 如果数据频繁变化（以秒到分钟计），缓存命中结果很快就会变得陈旧，从而频繁出现缓存未命中，并需要等待上游重新验证数据。

### 何时适合使用远程缓存 {#when-remote-caching-makes-sense}

当内容被推迟到请求时处理（位于静态外壳之外）时，远程缓存最能发挥价值。通常，当组件访问 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)、[`headers()`](/zh-doc-nextjs/docs/app/api-reference/functions/headers/) 或 [`searchParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#searchparams-optional) 等请求数据，将自身置于 Suspense 边界内部时，就会发生这一情况。在这种上下文中：

- 每次请求都会执行组件并查询缓存。
- 在 Serverless 环境中，每个实例拥有自己的临时内存，缓存命中率较低。
- 远程缓存在所有实例之间提供共享缓存，提高命中率并减轻后端负载。

适合使用 `'use cache: remote'` 的典型场景：

- **受速率限制的 API**：上游服务设有速率限制或请求配额，你可能会达到这些限制。
- **保护响应缓慢的后端**：数据库或 API 在高流量下成为性能瓶颈。
- **开销较大的操作**：反复执行成本较高的数据库查询或计算。
- **偶发故障或不可靠的服务**：偶尔失败或存在可用性问题的外部服务。

在这些情况下，使用远程缓存所增加的成本与延迟是合理的，因为它可以避免更严重的后果（速率限制错误、后端过载、高昂的计算费用或用户体验下降）。

对于静态外壳中的内容，`use cache` 通常已经足够。如果你的上游数据源无法处理并发的重新验证请求（例如受速率限制的 CMS），`use cache: remote` 可以充当共享缓存层。这与在数据库前面放置键值存储的模式相同，只不过采用了代码中的声明式写法。

### `use cache: remote` 与 `use cache` 和 `use cache: private` 的区别 {#how-use-cache-remote-differs-from-use-cache-and-use-cache-private}

Next.js 提供三种缓存指令，分别针对不同的使用场景设计：

| 功能 | `use cache` | `'use cache: remote'` | `'use cache: private'` |
| --- | --- | --- | --- |
| **服务端缓存** | 内存或缓存处理器 | 远程缓存处理器 | 无 |
| **缓存范围** | 所有用户共享 | 所有用户共享 | 每个客户端（浏览器） |
| **能否直接访问 Cookie/请求头** | 否（必须作为参数传入） | 否（必须作为参数传入） | 是 |
| **服务端缓存利用率** | 静态外壳之外可能较低 | 高（跨实例共享） | 不适用 |
| **额外成本** | 无 | 基础设施（存储、网络） | 无 |
| **对延迟的影响** | 无 | 查询缓存处理器 | 无 |
| **能否跨部署持久保留** | 使用持久化缓存处理器时可以 | 使用持久化缓存处理器时可以 | 不适用 |

### 跨部署的持久性 {#persistence-across-deploys}

当存储缓存条目的[缓存处理器](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)具有持久性时，缓存条目可以跨部署持久保留。在使用 Turbopack 进行生产构建时，缓存键根据缓存函数的代码、Next.js 版本以及该代码读取的运行时环境变量生成。因此，只要这些输入不变，并且缓存条目未过期或失效，新的部署就会复用该条目。有关完整的缓存键组成，请参阅[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)。

对于 `use cache: remote`，通常会使用持久化处理器，即由托管服务商提供或由你自行配置的处理器。每个 `use cache` 函数的缓存键都采用相同的构建方式，因此如果为 `use cache` 配置了持久化处理器，也同样适用这一规则。使用内存处理器时，缓存条目的存续时间不会超过本次部署。

如果部署更改了其中任何一项输入，就会产生新的缓存键，先前的缓存条目也就无法再访问。重构缓存函数、升级 CMS 客户端或更改依赖项都可能产生与新代码预期不匹配的值，因此会重新计算这些条目。

#### 条目何时不会被复用 {#when-entries-are-not-reused}

只有 Next.js 知道缓存代码读取的每个环境变量时，才会跨部署复用缓存条目。否则，缓存键会包含构建 ID，函数的缓存条目会在每次部署后重新计算。这会在以下两种情况下发生：

- **动态访问 `process.env`**：缓存函数所在模块或该模块导入的模块以无法静态分析的方式读取 `process.env`。任何变量都可能影响结果，因此 Next.js 无法判断先前部署的缓存条目是否仍然有效。
- **webpack 构建**：缓存键始终包含构建 ID。

要保持缓存条目可以跨部署复用，请在缓存代码中按名称读取环境变量：

```ts filename="lib/config.ts"
// Reusable across deploys, the variable name is known at build time
const apiUrl = process.env.API_URL

// Not reusable across deploys, any variable could be read
const region = process.env[regionKey]
const settings = loadSettings(process.env)
```

如果在上述情况下仍然必须让数据跨部署持久保留，对于非 `fetch` 函数，请使用 [`unstable_cache`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/)，或者依赖 [`fetch`](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/) 缓存。

### 缓存运行时数据 {#caching-with-runtime-data}

`use cache` 和 `'use cache: remote'` 都不能直接访问 Cookie 或搜索参数等运行时值。可以先提取这些值，再将它们作为参数传递给缓存函数。有关这一模式，请参阅[与运行时数据一起使用](/zh-doc-nextjs/docs/app/getting-started/caching/#working-with-runtime-apis)。

> **提示：** `use cache` 将缓存条目存储在内存中。在 Serverless 环境中，内存不会在实例之间共享，而且通常在完成请求处理后就会销毁，导致运行时缓存频繁未命中。

### 缓存键的注意事项 {#cache-key-considerations}

请仔细考虑要在缓存键中包含哪些值。每个唯一的值都会产生独立的缓存条目，从而降低缓存利用率。考虑下面这个包含搜索筛选条件的示例：

```tsx filename="app/products/[category]/page.tsx"
import { Suspense } from 'react'

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<{ minPrice?: string }>
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductList params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function ProductList({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<{ minPrice?: string }>
}) {
  const { category } = await params

  const { minPrice } = await searchParams

  // Cache only on category (few unique values)
  // Don't include price filter (many unique values)
  const products = await getProductsByCategory(category)

  // Filter price in memory instead of creating cache entries
  // for every price value
  const filtered = minPrice
    ? products.filter((p) => p.price >= parseFloat(minPrice))
    : products

  return <div>{/* render filtered products */}</div>
}

async function getProductsByCategory(category: string) {
  'use cache: remote'
  // Only category is part of the cache key
  // Much better utilization than caching every price filter value
  return db.products.findByCategory(category)
}
```

在本例中，远程缓存处理器为每个缓存条目存储更多数据（某个类别中的所有商品），以提高缓存命中率。当缓存未命中（访问后端）的成本高于更大缓存条目的存储成本时，这样做是值得的。

相同的原则也适用于用户特定数据。不要直接为每个用户缓存数据，而应当根据用户偏好来确定要缓存哪些共享数据。

例如，如果用户的会话中保存了语言偏好，请提取该偏好并用它缓存共享内容：

- 不要对 `getUserProfile(sessionID)` 进行远程缓存，因为它会为每个用户创建一个缓存条目。
- 而是对 `getCMSContent(language)` 进行远程缓存，为每种语言创建一个条目。

```tsx filename="app/components/welcome-message.tsx"
import { cookies } from 'next/headers'
import { cacheLife } from 'next/cache'

export async function WelcomeMessage() {
  // Extract the language preference (not unique per user)
  const language = (await cookies()).get('language')?.value || 'en'

  // Cache based on language (few unique values: en, es, fr, de, etc.)
  // All users who prefer 'en' share the same cache entry
  const content = await getCMSContent(language)

  return <div>{content.welcomeMessage}</div>
}

async function getCMSContent(language: string) {
  'use cache: remote'
  cacheLife({ expire: 3600 })
  // Creates ~10-50 cache entries (one per language)
  // instead of thousands (one per user)
  return cms.getHomeContent(language)
}
```

这样，偏好相同语言的所有用户便可共享同一个缓存条目，提高缓存利用率，并减少 CMS 的负载。

两个示例中的模式相同：找到具有较少唯一值的维度（类别相对于价格，语言相对于用户 ID），以该维度作为缓存依据，并在内存中对其余内容进行筛选或选择。

如果 `getUserProfile` 使用的服务无法随前端负载扩展，你仍然可以使用具备较短 `cacheLife` 的 `use cache` 指令进行内存缓存。不过，对于大多数用户数据，你可能更希望直接从数据源获取（如前述指导所述，该数据源可能已由键值存储进行封装）。

只有在存在合规要求，或无法通过重构将运行时数据作为参数传入时，才使用 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)。

### 嵌套规则 {#nesting-rules}

远程缓存具有特定的嵌套规则：

- 远程缓存**可以**嵌套在其他远程缓存（`'use cache: remote'`）中。
- 远程缓存**可以**嵌套在普通缓存（`'use cache'`）中。
- 远程缓存**不能**嵌套在私有缓存（`'use cache: private'`）中。
- 私有缓存**不能**嵌套在远程缓存中。

```tsx
// VALID: Remote inside remote
async function outerRemote() {
  'use cache: remote'
  const result = await innerRemote()
  return result
}

async function innerRemote() {
  'use cache: remote'
  return getData()
}

// VALID: Remote inside regular cache
async function outerCache() {
  'use cache'
  // The inner remote cache will work when deferred to request time
  const result = await innerRemote()
  return result
}

async function innerRemote() {
  'use cache: remote'
  return getData()
}

// INVALID: Remote inside private
async function outerPrivate() {
  'use cache: private'
  const result = await innerRemote() // Error!
  return result
}

async function innerRemote() {
  'use cache: remote'
  return getData()
}

// INVALID: Private inside remote
async function outerRemote() {
  'use cache: remote'
  const result = await innerPrivate() // Error!
  return result
}

async function innerPrivate() {
  'use cache: private'
  return getData()
}
```

## 示例 {#examples}

以下示例演示使用 `'use cache: remote'` 的常见模式。有关 `cacheLife` 参数（`stale`、`revalidate`、`expire`）的详情，请参阅 [`cacheLife` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)。

### 与用户偏好一起使用 {#with-user-preferences}

根据用户的货币偏好缓存商品价格。由于货币存储在 Cookie 中，此组件在请求时渲染。在这里，远程缓存非常有价值，因为使用相同货币的所有用户可以共享缓存价格，并且在 Serverless 环境中，所有实例也共享同一个远程缓存。

```tsx filename="app/product/[id]/page.tsx" switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheTag, cacheLife } from 'next/cache'

export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div>
      <ProductDetails id={id} />
      <Suspense fallback={<div>Loading price...</div>}>
        <ProductPrice productId={id} />
      </Suspense>
    </div>
  )
}

function ProductDetails({ id }: { id: string }) {
  return <div>Product: {id}</div>
}

async function ProductPrice({ productId }: { productId: string }) {
  // Reading cookies defers this component to request time
  const currency = (await cookies()).get('currency')?.value ?? 'USD'

  // Cache the price per product and currency combination
  // All users with the same currency share this cache entry
  const price = await getProductPrice(productId, currency)

  return (
    <div>
      Price: {price} {currency}
    </div>
  )
}

async function getProductPrice(productId: string, currency: string) {
  'use cache: remote'
  cacheTag(`product-price-${productId}`)
  cacheLife({ expire: 3600 }) // 1 hour

  // Cached per (productId, currency) - few currencies means high cache utilization
  return db.products.getPrice(productId, currency)
}
```

```jsx filename="app/product/[id]/page.js" switcher
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheTag, cacheLife } from 'next/cache'

export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

export default async function ProductPage({ params }) {
  const { id } = await params

  return (
    <div>
      <ProductDetails id={id} />
      <Suspense fallback={<div>Loading price...</div>}>
        <ProductPrice productId={id} />
      </Suspense>
    </div>
  )
}

function ProductDetails({ id }) {
  return <div>Product: {id}</div>
}

async function ProductPrice({ productId }) {
  // Reading cookies defers this component to request time
  const currency = (await cookies()).get('currency')?.value ?? 'USD'

  // Cache the price per product and currency combination
  // All users with the same currency share this cache entry
  const price = await getProductPrice(productId, currency)

  return (
    <div>
      Price: {price} {currency}
    </div>
  )
}

async function getProductPrice(productId, currency) {
  'use cache: remote'
  cacheTag(`product-price-${productId}`)
  cacheLife({ expire: 3600 }) // 1 hour

  // Cached per (productId, currency) - few currencies means high cache utilization
  return db.products.getPrice(productId, currency)
}
```

### 减少数据库负载 {#reducing-database-load}

缓存开销较大的数据库查询，以减少数据库的负载。在本例中，我们不访问 `cookies()`、`headers()` 或 `searchParams`。如果我们有不将这些统计数据包含在静态外壳中的要求，可以使用 [`connection()`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/) 显式推迟到请求时再处理：

```tsx filename="app/dashboard/page.tsx"
import { Suspense } from 'react'
import { connection } from 'next/server'
import { cacheLife, cacheTag } from 'next/cache'

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading stats...</div>}>
      <DashboardStats />
    </Suspense>
  )
}

async function DashboardStats() {
  // Defer to request time
  await connection()

  const stats = await getGlobalStats()

  return <StatsDisplay stats={stats} />
}

async function getGlobalStats() {
  'use cache: remote'
  cacheTag('global-stats')
  cacheLife({ expire: 60 }) // 1 minute

  // This expensive database query is cached and shared across all users,
  // reducing load on your database
  const stats = await db.analytics.aggregate({
    total_users: 'count',
    active_sessions: 'count',
    revenue: 'sum',
  })

  return stats
}
```

通过这种设置，无论有多少用户访问仪表板，上游数据库每分钟最多收到一次请求。

### 流式传输上下文中的 API 响应 {#api-responses-in-streaming-contexts}

缓存流式传输期间或动态操作之后获取的 API 响应：

```tsx filename="app/feed/page.tsx"
import { Suspense } from 'react'
import { connection } from 'next/server'
import { cacheLife, cacheTag } from 'next/cache'

export default async function FeedPage() {
  return (
    <div>
      <Suspense fallback={<Skeleton />}>
        <FeedItems />
      </Suspense>
    </div>
  )
}

async function FeedItems() {
  // Defer to request time
  await connection()

  const items = await getFeedItems()

  return items.map((item) => <FeedItem key={item.id} item={item} />)
}

async function getFeedItems() {
  'use cache: remote'
  cacheTag('feed-items')
  cacheLife({ expire: 120 }) // 2 minutes

  // This API call is cached, reducing requests to your external service
  const response = await fetch('https://api.example.com/feed')
  return response.json()
}
```

### 动态检查后计算的数据 {#computed-data-after-dynamic-checks}

缓存动态安全检查或功能检查之后进行的开销较大的计算：

```tsx filename="app/reports/page.tsx"
import { connection } from 'next/server'
import { cacheLife } from 'next/cache'

export default async function ReportsPage() {
  // Defer to request time (for security check)
  await connection()

  const report = await generateReport()

  return <ReportViewer report={report} />
}

async function generateReport() {
  'use cache: remote'
  cacheLife({ expire: 3600 }) // 1 hour

  // This expensive computation is cached and shared across all authorized users,
  // avoiding repeated calculations
  const data = await db.transactions.findMany()

  return {
    totalRevenue: calculateRevenue(data),
    topProducts: analyzeProducts(data),
    trends: calculateTrends(data),
  }
}
```

### 混合缓存策略 {#mixed-caching-strategies}

结合静态、远程和私有缓存以获得最佳性能：

```tsx filename="app/product/[id]/page.tsx"
import { Suspense } from 'react'
import { connection } from 'next/server'
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'

// Static product data - prerendered at build time
async function getProduct(id: string) {
  'use cache'
  cacheTag(`product-${id}`)

  // This is cached at build time and shared across all users
  return db.products.find({ where: { id } })
}

// Shared pricing data - cached at runtime in remote handler
async function getProductPrice(id: string) {
  'use cache: remote'
  cacheTag(`product-price-${id}`)
  cacheLife({ expire: 300 }) // 5 minutes

  // This is cached at runtime and shared across all users
  return db.products.getPrice({ where: { id } })
}

// User-specific recommendations - private cache per user
async function getRecommendations(productId: string) {
  'use cache: private'
  cacheLife({ expire: 60 }) // 1 minute

  const sessionId = (await cookies()).get('session-id')?.value

  // This is cached per-user and never shared
  return db.recommendations.findMany({
    where: { productId, sessionId },
  })
}

export default async function ProductPage({ params }) {
  const { id } = await params

  // Static product data
  const product = await getProduct(id)

  return (
    <div>
      <ProductDetails product={product} />

      {/* Dynamic shared price */}
      <Suspense fallback={<PriceSkeleton />}>
        <ProductPriceComponent productId={id} />
      </Suspense>

      {/* Dynamic personalized recommendations */}
      <Suspense fallback={<RecommendationsSkeleton />}>
        <ProductRecommendations productId={id} />
      </Suspense>
    </div>
  )
}

function ProductDetails({ product }) {
  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
    </div>
  )
}

async function ProductPriceComponent({ productId }) {
  // Defer to request time
  await connection()

  const price = await getProductPrice(productId)
  return <div>Price: ${price}</div>
}

async function ProductRecommendations({ productId }) {
  const recommendations = await getRecommendations(productId)
  return <RecommendationsList items={recommendations} />
}

function PriceSkeleton() {
  return <div>Loading price...</div>
}

function RecommendationsSkeleton() {
  return <div>Loading recommendations...</div>
}

function RecommendationsList({ items }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  )
}
```

> **提示：**
>
> - 远程缓存存储在服务端缓存处理器中，并由所有用户共享。
> - 在静态外壳之外，[`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 可能无法获得服务端缓存命中，此时 `'use cache: remote'` 可以发挥作用。
> - 使用 [`cacheTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/) 和 [`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 按需使远程缓存失效。
> - 使用 [`cacheLife()`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配置缓存过期时间。
> - 对于用户特定数据，请使用 [`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)，而非 `'use cache: remote'`。
> - 远程缓存通过将计算或获取的数据存储在服务端，减轻源站负载。

## 平台支持 {#platform-support}

| 部署选项 | 是否支持 |
| --- | --- |
| [Node.js 服务端](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 是 |

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `"use cache: remote"` 随缓存组件功能启用。 |

## 相关 {#related}

查看相关 API 参考。

- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用“use cache”指令缓存 Next.js 应用中的数据。
- [use cache: private](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)：了解如何使用“use cache: private”指令缓存访问运行时请求 API 的函数。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 cacheComponents 标志。
- [cacheHandlers](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)：为 Next.js 中的 use cache 指令配置自定义缓存处理器。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/)：了解如何使用 cacheLife 函数为缓存函数或组件设置缓存过期时间。
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)：了解如何使用 cacheTag 函数管理 Next.js 应用中的缓存失效。
- [connection](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)：connection 函数的 API 参考。
