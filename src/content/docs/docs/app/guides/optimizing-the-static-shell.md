---
title: "优化静态外壳"
slug: "docs/app/guides/optimizing-the-static-shell"
original: "https://nextjs.org/docs/app/guides/optimizing-the-static-shell"
sourceHash: "4dd597b12b3b9612a97e9075100a828210dfb0e81e9908223c294929961fc374"
---

[缓存组件](/zh-doc-nextjs/docs/app/getting-started/caching/)可以预渲染静态外壳，同时以流式方式传入请求时内容。外壳可以保持路由的布局、导航、标题以及针对具体区域的加载状态可见，而不是用一个覆盖范围很广的 fallback 替换整个页面。

在缓存组件推出之前编写的应用，通常会在布局或页面的顶部附近等待请求数据。启用缓存组件后，这些路由可能已经有一个较小的静态外壳，有时只包含一个覆盖范围很广的加载状态。

本指南将介绍如何将每次数据读取追踪到需要它的 UI、缓存可复用的工作，并将请求时的工作移到针对具体区域的 `<Suspense>` 边界之后，从而扩大外壳。这些模式使重要内容能够尽早呈现，并在页面其余内容流式传入时预留空间。

> **须知：** 本指南聚焦缓存组件，它支持下文所述的静态外壳和即时导航验证。很多底层模式（例如将数据访问移到更靠近需要它的 UI 的位置、使用针对具体区域的 `<Suspense>` 边界进行流式传输、避免瀑布式请求、设计稳定的加载状态）同样适用于其他 App Router 应用。缓存指令和验证流程要求启用缓存组件。

## 使用优化 Skill（推荐） {#use-the-optimizer-skill-recommended}

[`next-cache-components-optimizer`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-cache-components-optimizer) Skill 可以借助编码 Agent 应用本指南。它使用下文的 [`instant()` 验证循环](#step-4-verify-the-instant-ui)记录预期的静态外壳，验证当前行为，并将通过的测试保留下来用于回归覆盖。

该 Skill 也可以针对目标 UI 无法立即提交的客户端导航。它将相同的模式应用于发生变化的目标路由段，然后通过实际链接验证指定的导航。如果目标已经具备即时 UI，并且希望在点击前纳入额外的 URL 专属内容，请改用[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

安装 Skill：

```bash filename="Terminal"
npx skills add vercel/next.js --skill next-cache-components-optimizer
```

然后将路由以及应当包含在其静态外壳中的 UI 提供给 Agent：

```prompt
Optimize the static shell for /[team]/settings using the next-cache-components-optimizer Skill. On an initial load, the settings frame and heading should be available immediately.
```

## 前置条件 {#prerequisites}

先启用 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，并解决路由中阻塞性的验证错误。迁移流程请参阅[迁移到缓存组件](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)。

```ts filename="next.config.ts" highlight={4}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

对于客户端导航，也可以考虑启用[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)。启用部分预取后，`<Link prefetch={true}>` 能在点击前纳入已缓存的 URL 专属内容，使更多 UI 在导航时立即可用。参阅[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，了解如何选择要预取的内容。

## 模式 {#patterns}

下列模式可以使静态外壳包含更多有用的 UI：

| 模式 | 何时使用 | 结果 |
| --- | --- | --- |
| [将静态 UI 保留在外壳中](#keep-static-ui-in-the-shell) | UI 不需要数据 | UI 可以在静态外壳中渲染 |
| [流式传输请求时工作](#stream-request-time-work) | 某个区域需要只有请求时才知道的数据 | 最近的 `<Suspense>` fallback 可以先渲染 |
| [缓存可复用的工作](#cache-reusable-work) | 结果可以跨请求复用 | 完成后的结果可以在静态外壳中渲染 |

### 将静态 UI 保留在外壳中 {#keep-static-ui-in-the-shell}

`<Suspense>` 边界控制子组件挂起时，其 fallback 会替换 UI 的哪一部分。静态 UI 可以正常地放在边界内。不过，如果同一个边界还包含耗时或请求时的工作，该 fallback 也会暂时替换静态 UI。

```tsx filename="app/products/page.tsx"
// Before: one loading state replaces the whole page
<Suspense fallback={<ProductsSkeleton />}>
  <h1>Products</h1>
  <p>Browse the latest products.</p>
  <LiveInventory />
</Suspense>
```

为了让标题、导航、已缓存内容及其他稳定的 UI 保持可见，将它们移出无需参与的加载状态。然后将边界向下移动至可能挂起的较小区域：

```tsx filename="app/products/page.tsx" highlight={3-4}
// After: only inventory uses the loading state
<main>
  <h1>Products</h1>
  <p>Browse the latest products.</p>
  <Suspense fallback={<InventorySkeleton />}>
    <LiveInventory />
  </Suspense>
</main>
```

如果主标题或其他[最大内容绘制候选项](/zh-doc-nextjs/docs/app/guides/streaming/#lcp-largest-contentful-paint)依赖可复用数据，[缓存这些数据](#cache-reusable-work)，使完成后的内容能够在外壳中渲染。如果数据必须等待请求，则将其加载状态限定于对应区域，避免阻碍页面的其余部分。

### 流式传输请求时工作 {#stream-request-time-work}

某些数据只有请求到达后才能知道、必须在每次请求时重新计算，或者缓存有效期太短而无法预渲染。如果布局或页面在顶部附近等待这些工作，就可能阻塞整个页面的渲染。拆分出需要该结果的区域，只让那个区域挂起，从而使页面的其余部分先渲染。

#### 将数据访问下移 {#push-data-access-down}

在使用请求时数据的逻辑 UI 区域内解析它。这可以是等待数据的服务端组件，也可以是解包从服务端传入的 Promise 的客户端组件。

**将数据访问移入服务端组件。** 当页面自行解析请求时数据时，其标题等其他独立的 UI 也无法在工作完成前渲染：

```tsx filename="app/products/[slug]/page.tsx"
// Before: request-time work blocks the page
export default async function ProductPage({
  params,
}: PageProps<'/products/[slug]'>) {
  const { slug } = await params
  const product = await db.products.findBySlug(slug)

  return (
    <main>
      <h1>Product</h1>
      <ProductDetails product={product} />
    </main>
  )
}
```

将 `params`、`searchParams` 或其他请求时数据读取移入表示相关 UI 区域的服务端组件。将该组件置于 `<Suspense>` 之后，使其兄弟组件在工作完成前也能渲染：

```tsx filename="app/products/[slug]/page.tsx"
// After: only the product region waits
import { Suspense } from 'react'

export default function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  return (
    <main>
      <h1>Product</h1>
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </main>
  )
}

async function Product({
  params,
}: Pick<PageProps<'/products/[slug]'>, 'params'>) {
  const { slug } = await params
  const product = await db.products.findBySlug(slug)
  return <ProductDetails product={product} />
}
```

标题和商品 fallback 可以在请求时商品查询完成之前渲染。`cookies()` 和 `headers()` 等请求 API 也可以移入针对具体区域的组件：

```tsx filename="app/dashboard/layout.tsx"
import { Suspense } from 'react'
import { cookies } from 'next/headers'

export default function DashboardLayout({ children }) {
  return (
    <DashboardShell>
      <Suspense fallback={<UserMenuSkeleton />}>
        <UserMenu />
      </Suspense>
      {children}
    </DashboardShell>
  )
}

async function UserMenu() {
  const cookieStore = await cookies()
  const menuStyle = cookieStore.get('menu-style')?.value ?? 'compact'

  return <DashboardMenu menuStyle={menuStyle} />
}
```

布局可以在 `UserMenu` 读取传入请求之前返回 `DashboardShell`。

**在原地解析 Promise。** 对于小区域，不必仅为了等待 Promise 而创建另一个组件。在边界内部通过 `.then()` 原地解析 `params`、`searchParams` 或其他 Promise：

```tsx filename="app/products/page.tsx"
<Suspense fallback={<ProductTabsSkeleton />}>
  {searchParams.then(({ tab = 'details' }) => (
    <ProductTabs activeTab={tab} />
  ))}
</Suspense>
```

**向客户端组件传入 Promise。** 交互式客户端组件可能需要从服务端获取的数据。在其父组件中等待这些数据也会阻碍父组件中稳定的 UI：

```tsx filename="app/dashboard/page.tsx"
// Before: the page waits for the chart data
export default async function DashboardPage() {
  const activity = await getActivity()

  return (
    <main>
      <h1>Dashboard</h1>
      <ActivityChart data={activity} />
    </main>
  )
}
```

发起请求但不等待其完成，然后将 Promise 传给位于 `<Suspense>` 之后的客户端组件：

```tsx filename="app/dashboard/page.tsx"
// After: the heading can render while the chart waits
import { Suspense } from 'react'
import { getActivity } from '@/app/lib/data'
import { ActivityChart } from './activity-chart'

export default function DashboardPage() {
  const activityPromise = getActivity()

  return (
    <Suspense fallback={<ActivityChartSkeleton />}>
      <ActivityChart dataPromise={activityPromise} />
    </Suspense>
  )
}
```

客户端组件通过 React 的 [`use()`](https://react.dev/reference/react/use) 解包 Promise：

```tsx filename="app/dashboard/activity-chart.tsx"
'use client'

import { use } from 'react'

type Activity = { date: string; value: number }

export function ActivityChart({
  dataPromise,
}: {
  dataPromise: Promise<Activity[]>
}) {
  const activity = use(dataPromise)

  return <Chart data={activity} />
}
```

对于 URL 数据，客户端组件通常可以调用 [`useParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-params/) 或 [`useSearchParams()`](/zh-doc-nextjs/docs/app/api-reference/functions/use-search-params/)，而不是接收 Promise。这两个 Hook 在客户端导航期间同步解析，因为路由器已经拥有 URL。

参阅[将动态访问下移](/zh-doc-nextjs/docs/app/guides/streaming/#push-dynamic-access-down)，查看更多将请求时工作移到更靠近使用它的 UI 位置的示例。

#### 设计加载状态 {#design-loading-states}

在这次重构之前，路由可能依赖一个覆盖整个路由段的 [`loading.tsx` 文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)。当页面作为一个整体加载时，这通常已经足够。在下移数据访问以呈现更多已完成的 UI 时，可以使用针对具体区域的 [`<Suspense>` 边界](/zh-doc-nextjs/docs/app/guides/streaming/#granular-streaming-with-suspense)并更审慎地选择加载状态。`loading.tsx` 文件可以保留为外围 fallback，也可以在路由不再需要它时移除。

**分别呈现独立区域。** 当每个完成后的区域都具有可预测的尺寸、并且可以独立出现时，使用兄弟边界。每个 fallback 都应预留对应完成区域所需的空间：

```tsx filename="app/account/page.tsx"
<Suspense fallback={<AccountHeaderSkeleton />}>
  <AccountHeader />
</Suspense>
<Suspense fallback={<ActivitySkeleton />}>
  <Activity />
</Suspense>
```

**分阶段呈现相关区域。** 当一组区域应先一起呈现、再展示更多细节，或者单独呈现高度可变的区域可能导致下面的内容发生位移时，使用嵌套边界：

```tsx filename="app/account/page.tsx"
<Suspense fallback={<AccountSkeleton />}>
  <AccountHeader />
  <Suspense fallback={<ActivitySkeleton />}>
    <Activity />
  </Suspense>
</Suspense>
```

React 仍然能够在同一次渲染中开始可独立到达的工作。嵌套改变的是呈现顺序，并不会使独立请求变成串行请求。

对于长度可变的内容，另一个选择是使用“显示更多”或“加载更多”控件，渲染尺寸可预测的折叠状态，使下方内容可以先出现而不必在之后发生位移。

当路由使用并行插槽时，每个插槽都可以按自身的加载状态进行流式传输。参阅[并行路由的加载与错误 UI](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#loading-and-error-ui)。

**对加载中和加载完成的 UI 使用相同布局。** 随着组件和响应式布局的变化，fallback 可能逐渐偏离完成后的 UI。将负责布局的容器保留在边界外部。在此示例中，骨架卡片和完成后的商品卡片使用同一个响应式网格：

```tsx filename="app/products/page.tsx"
<ProductGrid>
  <Suspense fallback={<ProductCardSkeletons />}>
    <ProductCards />
  </Suspense>
</ProductGrid>
```

> **须知：** 在重构或更新 UI 时，骨架可能不再匹配完成组件的尺寸或响应式布局。将骨架放在组件旁边，或者从同一文件导出它，在需要将组件放入 `<Suspense>` 时更容易更新和复用。

只有在解析后的组件也不占据可视空间时，才使用空 fallback，例如返回 `null` 的授权关卡。否则，请提供能够为完成后的 UI 预留空间的 fallback。

**相关的数据获取模式。** 将工作拆为流式区域之后，以下模式可以防止请求本身不必要地延迟启动：

- 如果多个独立请求必须留在同一区域，使用[并行获取数据](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#parallel-data-fetching)同时发起它们。
- 如果 React 在渲染较晚的时候才触及某个数据依赖，使用[预加载](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#preloading-data)更早发起请求。

### 缓存可复用的工作 {#cache-reusable-work}

隔离会阻塞页面的工作之后，考虑各个异步子树是否确实需要在每次请求时重新计算。缓存某个函数或组件不会缓存其父组件或兄弟组件。如果结果可复用，缓存函数或组件，使完成后的 UI 可以在静态外壳中渲染。根据数据的新鲜度要求为结果设置有效期：

```tsx filename="app/products/product-list.tsx"
// Before: the query runs for every request
export async function ProductList() {
  const products = await db.products.findMany()
  return <List products={products} />
}
```

```tsx filename="app/products/product-list.tsx" highlight={5-6}
// After: the reusable result can render in the shell
import { cacheLife } from 'next/cache'

export async function ProductList() {
  'use cache'
  cacheLife('hours')

  const products = await db.products.findMany()
  return <List products={products} />
}
```

如果应用能够修改已缓存的结果，请通过[按需重新验证](/zh-doc-nextjs/docs/app/getting-started/revalidating/)将缓存读取与相应写入关联起来。

**相关缓存模式。** 这些模式涵盖来自请求的值、单次请求中的复用以及动态路由：

- 如果要根据 `cookies()`、`headers()` 或其他运行时 API 的值缓存结果，请[在缓存作用域外读取该值并将其作为参数传入](/zh-doc-nextjs/docs/app/getting-started/caching/#passing-runtime-values-to-cached-functions)。
- 如果要在一次服务端请求中对相同调用去重，但不跨请求持久化结果，请使用 [React `cache()`](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#reusing-data-with-reactcache)。
- 要预渲染已知动态路由并按需生成其他路由，请参阅[结合缓存组件的 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

关于缓存作用域和有效期的更多信息，请参阅[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/#usage)。

## 重构时遵循验证结果 {#follow-validation-as-you-refactor}

启用缓存组件后，[`next dev` 会验证每次页面加载或客户端导航是否具备即时 UI](/zh-doc-nextjs/docs/app/guides/instant-navigation/#validate-instant-navigation)。路由可能已对一个入口点提供即时 UI，但对另一个入口点显示提示。例如，共享布局中的 fallback 可能覆盖页面加载，却不能覆盖该布局内部的客户端导航。

如果重构期间出现提示，则说明特定的页面加载或客户端导航需要即时结果或 fallback。即使同一路由的其他入口已经具备即时 UI，该入口仍然适合使用上述模式或优化 Skill。建议的修复对应上面的模式：

- [缓存组件或数据](https://nextjs.org/docs/messages/blocking-prerender-dynamic#cache-the-component-or-data)

  <pre><code>async function Posts() {
    "use cache"
    return &lt;List items={…} /&gt;</code></pre>

- [包裹在 Suspense 中或移入 Suspense](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense)

  <pre><code>&lt;Suspense fallback={…}&gt;
    &lt;DataChild /&gt;
  &lt;/Suspense&gt;</code></pre>

解决该提示可以使入口点具备即时 UI，但不会决定哪些 UI 应立即可用。使用[导航检查器](/zh-doc-nextjs/docs/app/guides/instant-navigation/#visualize-loading-states-with-the-nextjs-devtools)检查呈现内容，并应用上述模式使更多有用的 UI 可用，或者将路由和预期的即时 UI 提供给[优化 Skill](#use-the-optimizer-skill-recommended)。

## 示例 {#example}

考虑一个团队设置路由，它在布局和页面的顶部附近等待请求数据。在缓存组件推出前编写的 App Router 应用中，这种结构可能很自然。它也可能沿用自 [Pages Router](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/#step-6-migrating-data-fetching-methods)，其中路由级函数（例如 `getServerSideProps`）在渲染页面之前加载数据。而在 App Router 中，同样的结构使静态外壳无法包含任何设置 UI。

示例从一个布局和一个页面开始：

```text filename="Folder structure"
app/[team]/settings/
├── layout.tsx
└── page.tsx
```

布局在渲染设置框架前完成认证：

```tsx filename="app/[team]/settings/layout.tsx"
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function SettingsLayout({ children }) {
  const cookieStore = await cookies()
  const requestHeaders = await headers()
  const user = await getCurrentUser({ cookieStore, requestHeaders })

  if (!user) redirect('/login')

  return <SettingsShell>{children}</SettingsShell>
}
```

页面随后在渲染标题之前等待 URL 数据、团队设置和可复用的套餐描述：

```tsx filename="app/[team]/settings/page.tsx"
export default async function SettingsPage({
  params,
  searchParams,
}: PageProps<'/[team]/settings'>) {
  const { team } = await params
  const { section = 'profile' } = await searchParams
  const [settings, plans] = await Promise.all([
    getTeamSettings(team, section),
    db.plan.findMany(),
  ])

  return (
    <main>
      <h1>Settings</h1>
      <SettingsTabs activeSection={section} />
      <PlanList plans={plans} />
      <SettingsForm settings={settings} />
    </main>
  )
}
```

以下步骤在保留最终页面及其授权行为的同时，使更多内容可在静态外壳中呈现。

### 第一步：将依赖 URL 的工作移到 Suspense 之后 {#step-1-move-url-dependent-work-behind-suspense}

当前页面在渲染任何 UI 之前解析两个 URL Promise：

```tsx filename="app/[team]/settings/page.tsx"
// Before: URL data blocks the page
export default async function SettingsPage({
  params,
  searchParams,
}: PageProps<'/[team]/settings'>) {
  const { team } = await params
  const { section = 'profile' } = await searchParams
  const settings = await getTeamSettings(team, section)

  return (
    <main>
      <h1>Settings</h1>
      <SettingsTabs activeSection={section} />
      <SettingsForm settings={settings} />
    </main>
  )
}
```

设置选项卡具备交互性，因此可以通过 `useSearchParams()` 直接读取 URL。服务端渲染的表单接收 `params` 和 `searchParams` Promise，并在需要其值时解析。

预渲染期间，两个区域都依赖 URL，因此外层边界为这一组提供一个 fallback。URL 可用后，选项卡便可渲染。表单还要等待设置查询，因此嵌套边界会保持自己的加载状态可见，直到服务端工作完成：

```tsx filename="app/[team]/settings/page.tsx"
// After: the heading renders before URL-dependent content
import { Suspense } from 'react'

export default function SettingsPage({
  params,
  searchParams,
}: PageProps<'/[team]/settings'>) {
  return (
    <main>
      <h1>Settings</h1>
      <Suspense fallback={<SettingsContentSkeleton />}>
        <SettingsTabs />
        <Suspense fallback={<SettingsFormSkeleton />}>
          <TeamSettings params={params} searchParams={searchParams} />
        </Suspense>
      </Suspense>
    </main>
  )
}
```

选项卡从 URL 读取当前激活的部分：

```tsx filename="app/[team]/settings/settings-tabs.tsx"
'use client'

import { useSearchParams } from 'next/navigation'

export function SettingsTabs() {
  const section = useSearchParams().get('section') ?? 'profile'

  return <Tabs activeSection={section} />
}
```

表单在开始依赖这两个值的查询之前等待两个 URL Promise：

```tsx filename="app/[team]/settings/team-settings.tsx"
export async function TeamSettings({
  params,
  searchParams,
}: PageProps<'/[team]/settings'>) {
  const [{ team }, { section = 'profile' }] = await Promise.all([
    params,
    searchParams,
  ])
  const settings = await getTeamSettings(team, section)

  return <SettingsForm settings={settings} />
}
```

预渲染外壳显示 `SettingsContentSkeleton`。URL 可用后，选项卡替换该 fallback，嵌套的表单边界则保持加载状态直到设置查询完成。

套餐查询不依赖任何一个 URL 值。将其移入兄弟组件，使 React 能够在依赖 URL 的分支仍然等待时发起它。目前它仍需要在每次请求时运行，因此保留一个临时边界：

```tsx filename="app/[team]/settings/page.tsx"
// After: the independent plan query starts with the page
import { Suspense } from 'react'

export default function SettingsPage({
  params,
  searchParams,
}: PageProps<'/[team]/settings'>) {
  return (
    <main>
      <h1>Settings</h1>
      <Suspense fallback={<PlanOptionsSkeleton />}>
        <PlanOptions />
      </Suspense>
      <Suspense fallback={<SettingsContentSkeleton />}>
        <SettingsTabs />
        <Suspense fallback={<SettingsFormSkeleton />}>
          <TeamSettings params={params} searchParams={searchParams} />
        </Suspense>
      </Suspense>
    </main>
  )
}
```

```tsx filename="app/[team]/settings/plan-options.tsx"
export async function PlanOptions() {
  const plans = await db.plan.findMany()
  return <PlanList plans={plans} />
}
```

标题直接渲染。`PlanOptions` 和依赖 URL 的设置分支可以独立启动。

### 第二步：将认证移到 Suspense 之后 {#step-2-move-authentication-behind-suspense}

当前布局在渲染设置框架之前解析请求 API：

```tsx filename="app/[team]/settings/layout.tsx"
// Before: authentication blocks the layout
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function SettingsLayout({ children }) {
  const cookieStore = await cookies()
  const requestHeaders = await headers()
  const user = await getCurrentUser({ cookieStore, requestHeaders })

  if (!user) redirect('/login')

  return <SettingsShell>{children}</SettingsShell>
}
```

改为将 `cookies()` 和 `headers()` 读取移到 `<Suspense>` 后的认证关卡中。布局就可以无需等待认证而渲染设置框架：

```tsx filename="app/[team]/settings/layout.tsx"
// After: only the authorization gate waits for the request
import { Suspense } from 'react'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'

export default function SettingsLayout({ children }) {
  return (
    <SettingsShell>
      <Suspense fallback={null}>
        <AuthGate />
      </Suspense>
      {children}
    </SettingsShell>
  )
}

async function AuthGate() {
  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ])
  const user = await getCurrentUser({ cookieStore, requestHeaders })

  if (!user) redirect('/login')

  return null
}
```

`AuthGate` 是唯一需要这些请求值的组件，因此由它负责读取。它的边界使设置框架和页面可以保留在外壳中。空 fallback 适合此边界，因为通过授权的关卡也返回 `null`。

> **须知：** 如果授权中断（如 [`unauthorized()`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) 或 [`forbidden()`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)）在流式传输开始后执行，仍可以渲染相应 UI，但响应状态码保持 `200`。如果 HTTP `401` 或 `403` 状态码很重要，应在流式传输开始前检查访问权限。参阅[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

布局重定向本身并不能保护数据库查询或 Server Action。应在页面所使用的数据访问函数内保留授权检查，并在认证完成前仅将安全的 UI 纳入外壳。参阅[结合缓存组件的认证](/zh-doc-nextjs/docs/app/guides/authentication-with-cache-components/)了解完整模式。

### 第三步：缓存可复用的套餐数据 {#step-3-cache-the-reusable-plan-data}

团队设置必须在每次请求时保持最新并经过授权，因此仍作为 `<Suspense>` 后面的请求时工作。套餐描述在团队间共享，并且按照已知的时间安排变化，因此 `PlanOptions` 可以缓存它们：

```tsx filename="app/[team]/settings/plan-options.tsx"
// Before: the query runs for every request
export async function PlanOptions() {
  const plans = await db.plan.findMany()
  return <PlanList plans={plans} />
}
```

```tsx filename="app/[team]/settings/plan-options.tsx" highlight={5-6}
// After: the reusable plans can render in the shell
import { cacheLife } from 'next/cache'

export async function PlanOptions() {
  'use cache'
  cacheLife('hours')

  const plans = await db.plan.findMany()
  return <PlanList plans={plans} />
}
```

`PlanOptions` 没有请求时依赖，因此 Next.js 可以在生成静态外壳时解析它。现有的 `<Suspense>` 边界不会妨碍这一点。该路由不需要 fallback，因此可以移除边界。当某个已缓存的组件首次在请求时数据之后被触及时，保留边界，以便覆盖冷缓存情况。

如果写入操作修改了套餐描述，请在相应的 mutation 中使用[按需重新验证](/zh-doc-nextjs/docs/app/getting-started/revalidating/)。

```tsx filename="app/[team]/settings/page.tsx" highlight={3}
<main>
  <h1>Settings</h1>
  <PlanOptions />
  <Suspense fallback={<SettingsContentSkeleton />}>
    <SettingsTabs />
    <Suspense fallback={<SettingsFormSkeleton />}>
      <TeamSettings params={params} searchParams={searchParams} />
    </Suspense>
  </Suspense>
</main>
```

重构完成后，路由分三个阶段呈现：

1. **在静态外壳中。** 标题和已缓存的套餐选项渲染，同时依赖 URL 的区域显示其 fallback。

   ```tsx
   <h1>Settings</h1>
   <PlanOptions />
   <SettingsContentSkeleton />
   ```

2. **URL 可用后。** 选项卡替换内容骨架，同时设置查询仍在嵌套的 fallback 后继续进行。

   ```tsx
   <h1>Settings</h1>
   <PlanOptions />
   <SettingsTabs />
   <SettingsFormSkeleton />
   ```

3. **设置加载完成后。** 完成的表单取代其骨架。

   ```tsx
   <h1>Settings</h1>
   <PlanOptions />
   <SettingsTabs />
   <TeamSettings />
   ```

现在页面可以立即渲染有用的 UI，同时将请求专属内容流式传入对应区域的 fallback。下一步是将这一约定固定下来。

### 第四步：验证即时 UI {#step-4-verify-the-instant-ui}

使用 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 暂缓请求时服务端内容，并断言页面哪些部分立即可用。有关 hydration 如何影响这些断言，请参阅[初始页面加载](/zh-doc-nextjs/docs/app/guides/testing/playwright/#initial-page-loads)。

```ts filename="e2e/settings-navigation.test.ts" highlight={7-10,17,20-21,26-27}
import { expect, test, type Page } from '@playwright/test'
import { instant } from '@next/playwright'

async function expectInstantSettingsUI(page: Page) {
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.getByTestId('plan-options')).toBeVisible()
  await expect(page.getByTestId('settings-tabs')).toBeVisible()
  await expect(page.getByTestId('settings-form-skeleton')).toBeVisible()
  await expect(page.getByTestId('settings-content-skeleton')).toHaveCount(0)
  await expect(page.getByTestId('team-settings-form')).toHaveCount(0)
}

test('shows settings UI before request-time work completes', async ({
  page,
  baseURL,
}) => {
  await instant(
    page,
    async () => {
      await page.goto('/acme/settings')
      await expectInstantSettingsUI(page)
    },
    { baseURL }
  )

  await expect(page.getByTestId('team-settings-form')).toBeVisible()
  await expect(page.getByTestId('settings-form-skeleton')).toHaveCount(0)
})
```

在回调内部，标题和已缓存的套餐选项保持可见。Hydration 已经根据浏览器 URL 渲染选项卡，而 `instant()` 使请求时表单保持在 `SettingsFormSkeleton` 后面。最终的断言确认解除暂停后，完成的表单会取代加载状态。

针对 `next start` 运行测试时，请遵循[生产环境设置](/zh-doc-nextjs/docs/app/guides/testing/playwright/#production-builds)。

完成的路由应与原始路由具有相同的设置数据、重定向、错误状态及交互行为。

### 第五步：在即时 UI 中包含 URL 专属内容 {#step-5-include-url-specific-content-in-the-instant-ui}

直接访问从共享的静态外壳和 `SettingsContentSkeleton` 开始，因为路由在预渲染期间不知道 `searchParams`。URL 可用后，选项卡替换该 fallback。

在客户端导航期间，`SettingsTabs` 可以同步读取 URL。依赖目标 `params` 或 `searchParams` 的其他服务端内容并不属于共享外壳。如果该工作可缓存，逐链接预取可以在点击前解析它，而不是之后再流式传入。

如果 URL 专属内容应在选定链接被点击前准备就绪，请使用[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。该指南还介绍了如何基于工作成本选择预取策略。

## 延伸阅读 {#learn-more}

进一步了解本指南中使用的 API。

- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) —— 了解如何使用 "use cache" 指令在 Next.js 应用中缓存数据。
- [use cache: remote](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) —— 了解如何使用 "use cache: remote" 指令，通过远程缓存处理程序实现持久化、共享缓存。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) —— 了解如何使用 cacheLife 函数为缓存函数或组件设置缓存过期时间。
- [loading.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) —— loading.js 文件的 API 参考。
