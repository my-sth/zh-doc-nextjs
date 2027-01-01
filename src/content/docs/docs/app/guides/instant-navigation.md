---
title: "确保即时导航"
slug: "docs/app/guides/instant-navigation"
original: "https://nextjs.org/docs/app/guides/instant-navigation"
sourceHash: "8111e2d61b6f4577e8d862c733abcbfeda9b6ee2141bdaec565f843082ff55a8"
---

本指南会带你理解即时导航，编写一个能够即时导航的路由，将初始 UI 中的内容可视化，并通过端到端测试确保这一行为持续有效。

## 什么是「即时」 {#what-instant-means}

如果用户一点击，浏览器就能开始渲染新页面，立即展示静态内容、已缓存内容和后备界面，同时服务器以流式方式将剩余内容填充到后备界面中，那么这次导航就是**即时的**。

> **提示**：这一定义假定缓存已经预热。对于冷缓存，服务器仍需计算一次缓存结果，因此首次导航到某个路由时可能仍然需要等待。

直接访问某个路由与通过客户端导航访问同一路由，可能产生不同的初始 UI。**直接访问**获得的是 HTML 格式的[**静态外壳**](/zh-doc-nextjs/docs/app/glossary/#static-shell)，通常由 CDN 提供。**客户端导航**仅重新渲染当前路由与目标路由共享布局下方的内容，因此，在该位置上方的 `<Suspense>` 边界定义的后备 UI 无法在这次转换期间使用。

新页面能否立即显示，取决于共享布局下方存在的 `<Suspense>` 边界与缓存。

<details>
<summary>为什么页面加载与客户端导航会产生不同的初始 UI</summary>

页面加载时，整棵页面树从文档根部渲染。每个组件都在服务器上运行，任何挂起的内容都会被完整组件树中最近的 `<Suspense>` 边界捕获。

在 `/store/shoes` 与 `/store/hats` 之间进行客户端导航时，仅重新渲染 `/store` 布局下方的组件。根布局中的 `<Suspense>` 边界在页面加载时涵盖所有内容，但在这次导航中，它处于重新渲染范围之上，不会被触发。

这也是客户端 Hook 行为不同的原因。`useSearchParams()` 在预渲染期间挂起，因为构建时无法获取查询参数。但在客户端导航期间，路由器已经从 URL 获取了参数，因此该 Hook 同步解析。同一个组件可能在客户端导航时立即渲染，却在页面加载时处于后备界面之后。

</details>

使用 `prefetch={true}` 时，逐链接预取会在导航之前解析该链接的 URL 数据（`searchParams` 和 `params`）。先确保路由通过 App Shell 能够实现即时导航，否则逐链接预取无法修复未使用它时会发生阻塞的路由。相关模式参见[优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)。

## 快速开始 {#quick-start}

要充分利用即时导航，需要启用 [Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/) 与[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)，然后根据出现的[验证错误](#validate-instant-navigation)进行调整：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

为了借助 Agent 自动完成此过程，每个部分都有对应 Skill：[next-cache-components-adoption](https://www.skills.sh/vercel/next.js/next-cache-components-adoption) 与 [next-partial-prefetching-adoption](https://www.skills.sh/vercel/next.js/next-partial-prefetching-adoption)。如果想启用所有功能，可将以下提示词交给 Agent：

```prompt
Adopt Cache Components and Partial Prefetching in this app so its navigations become instant. There is a Skill for each migration.

1. Before you change anything, explain to me in plain terms what Instant Navigation is and what adopting it will change.

2. Install the Skills you need, then verify your changes against a running dev server with next-dev-loop and agent-browser as you go:
   - next-cache-components-adoption: https://www.skills.sh/vercel/next.js/next-cache-components-adoption
   - next-partial-prefetching-adoption: https://www.skills.sh/vercel/next.js/next-partial-prefetching-adoption
   - next-dev-loop: https://www.skills.sh/vercel/next.js/next-dev-loop

3. Each Skill leaves decisions to me, like how much of the work lands in each pull request. Put those questions to me and wait for my answers instead of deciding on my behalf. Adopt Cache Components first, then Partial Prefetching, following the workflow each Skill lays out. Don't rush to a passing build.

4. When you finish a step, show me a table of the routes you touched and what changed on each, and talk me through what it means for the app. Keep it to the outcome, not the implementation details.
```

本指南的剩余部分将介绍这些迁移使用的工具，演示如何将一次阻塞导航改造为即时导航，检查哪些内容进入初始 UI，并通过端到端测试确保结果不发生回退。

## 工具 {#the-tools}

### 构建静态外壳 {#build-the-static-shell}

启用 Cache Components 后，**缓存指令**（`"use cache"` 及其变体）为异步函数的结果指定生命周期，使 Next.js 能够将结果包含在静态外壳中。

> **提示**：[`"use cache: private"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 是一种用于缓存读取运行时 API（例如 `cookies()` 和 `headers()`）的函数的变体。其结果仅缓存在浏览器中，不缓存在服务器上，**不能成为静态外壳的一部分**。它如何配合预取，参见优化预取指南中的 [`"use cache: private"`](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/#use-cache-private)。

**`<Suspense>`** 为组件树中读取未缓存数据或 `cookies()`、`headers()` 等运行时 API 的部分声明后备 UI；内容就绪后，以流式方式填充该后备界面。

> **提示**：后备界面也可以访问 `cookies()`、`headers()` 或完整 URL。在构建时，后备界面自身会挂起，因此需要组件树更上方的 `<Suspense>` 边界。对于具有 `prefetch={true}` 的链接，[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)会在导航前提供 URL 数据，因此后备界面可以成为预取 UI 的一部分。已缓存的值，例如时间戳或数据获取结果，可以直接放在后备界面内。

Next.js 还可以为每条路由生成一个 [**App Shell**](/zh-doc-nextjs/docs/app/glossary/#app-shell)，它在客户端导航期间渲染，而其余内容以流式方式填充。部分预取将 App Shell 作为默认的 `<Link>` 预取内容。如果链接设置 `prefetch={true}`，还可以解析依赖该链接 URL 数据的已缓存内容。

### 预取链接的 URL 数据 {#prefetch-url-data-for-a-link}

在[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)模式下，每个进入视口的 `<Link>` 默认预取目标路由的 App Shell。指向同一路由的链接共享一个 App Shell，而不是为每个链接单独触发 App Shell 请求。

要在预取外壳的同时预取某个特定链接的页面内容，请设置 [`prefetch={true}`](/zh-doc-nextjs/docs/app/api-reference/components/link/#prefetch)：

```tsx
<Link href="/checkout" prefetch>
  Checkout
</Link>
```

启用部分预取时，`prefetch={true}` 也会让该链接使用[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，在点击之前解析该链接的 URL 数据（`params`、`searchParams`、完整 URL）。

### 验证即时导航 {#validate-instant-navigation}

**默认情况下**（`validationLevel: 'warning'`），使用 Cache Components 的应用会在开发环境验证每个 Page 与 Default 路由段。验证会指出哪些因素阻碍进入该路由段的即时导航：哪些导航会阻塞、哪里缺少 `<Suspense>` 边界、哪些数据在未缓存的情况下提供给用户。

要退出自动验证，只验证显式导出 `instant` 的路由段，请将 [`validationLevel`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/#configuring-validation-defaults) 设置为 `'manual-warning'`：

```ts filename="next.config.ts" highlight={7}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    instantInsights: {
      validationLevel: 'manual-warning',
    },
  },
}

export default nextConfig
```

<details>
<summary>验证如何模拟不同的导航</summary>

对于每条被验证的路由，Next.js 会检查初始页面加载，以及路由层级中不同位置的客户端导航。

对于 `/shop/[slug]` 这样的路由，验证会检查：

- **页面加载**：整棵组件树从根部渲染。根布局中的 `<Suspense>` 接收所有挂起的内容。
- **客户端导航**（例如从 `/shop/shoes` 导航到 `/shop/hats`）：`/shop` 布局已挂载，仅下方页面重新渲染。根布局中的 `<Suspense>` 边界不涵盖这次导航。

每种场景都独立验证。能涵盖一条导航路径的 `<Suspense>` 边界可能无法涵盖另一条。因此页面可能通过页面加载检查，却未通过客户端导航检查。随着路由数量增长，手动捕获这些问题越来越困难。

</details>

### 在 CI 中测试 {#test-it-in-ci}

`@next/playwright` 包提供一个 [`instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 辅助函数，它将断言限定在导航时立即可用的 UI 范围内，因此功能回退会在 CI 中显现。相关模式参见[通过端到端测试避免回退](#prevent-regressions-with-e2e-tests)。

### 检查加载状态 {#inspect-loading-states}

Next.js DevTools 中的 **Navigation Inspector（导航检查器）** 将页面冻结在初始加载状态，展示直接访问时的静态外壳，或客户端导航时已预取的目标内容。使用它可以看到多少有意义的内容进入了外壳。

结合 React DevTools 的 Suspense 面板，可以准确了解每个边界涵盖页面的哪一部分。相关工作流程参见[用 Next.js DevTools 可视化加载状态](#visualize-loading-states-with-the-nextjs-devtools)。

参见[优化静态外壳](/zh-doc-nextjs/docs/app/guides/optimizing-the-static-shell/)，了解如何缩小后备界面覆盖的范围，让更多完整 UI 立即可用。

## 能够即时导航的页面 {#a-page-that-navigates-instantly}

为了解这些基础机制如何发挥作用，考虑一个小型商店应用。每件商品都有自己的页面 `/store/[slug]`，可从首页或其他商品页面访问。目标是让进入商品页面的导航，以及商品页面之间的导航都能即时完成。

商品页面获取两类数据：商品详情（名称、价格）和实时库存。

- 不存在 `generateStaticParams`，因此 `slug` 仅在请求时已知。
- 两个组件都通过等待 `params` 获取 `slug`，这会挂起。每个组件都有自己的 `<Suspense>` 边界。
- **商品信息**很少变化，使用已缓存的函数从数据库查询。
- **库存**必须在每次请求时保持最新。数据库查询位于 `<Suspense>` 边界内。

```tsx filename="app/store/[slug]/page.tsx" highlight={7-12,31}
import { Suspense } from 'react'
import { db } from '@/lib/db'

export default function ProductPage(props: PageProps<'/store/[slug]'>) {
  return (
    <div>
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductInfo params={props.params} />
      </Suspense>
      <Suspense fallback={<p>Checking availability...</p>}>
        <Inventory params={props.params} />
      </Suspense>
    </div>
  )
}

type Params = PageProps<'/store/[slug]'>['params']

async function ProductInfo({ params }: { params: Params }) {
  const { slug } = await params
  const product = await getProduct(slug)
  return (
    <>
      <h1>{product.name}</h1>
      <p>${product.price}</p>
    </>
  )
}

async function getProduct(slug: string) {
  'use cache'
  return db.products.findBySlug(slug)
}

async function Inventory({ params }: { params: Params }) {
  const { slug } = await params
  const item = await db.inventory.findBySlug(slug)
  return <p>{item.count} in stock</p>
}
```

开发环境下，Cache Components 会自动验证此路由。如果某处会阻塞导航，开发环境浮层会提供 **blocking-route**（阻塞路由）诊断信息，指出有问题的组件，并给出以下修复方案：

| 修复方案 | 代码片段 |
| --- | --- |
| [缓存组件或数据](https://nextjs.org/docs/messages/blocking-prerender-dynamic#cache-the-component-or-data) | `async function Posts() {`<br>**`"use cache"`**<br>`return <List items={…} />` |
| [包裹在 Suspense 内或移入 Suspense](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense) | **`<Suspense fallback={…}>`**<br>`<DataChild />`<br>**`</Suspense>`** |

> **提示**：每张修复卡片都链接到详细讲解，其中包含模式、代码示例和权衡。点击卡片深入了解，或者使用 **Copy prompt（复制提示词）** 将修复工作交给 Agent。相关循环参见 [AI 工作流程](#ai-workflow)。

验证每次页面加载时都会使用来自浏览器的真实请求，因此导航过程中会使用实际值检查 `[slug]` 等动态参数。

### 客户端组件页面 {#client-component-pages}

软导航进入顶部具有 `"use client"` 的页面时，其行为类似单页应用的转换，导航时不会发生服务端渲染，因此能够即时完成。开发环境浮层未将它包含在修复卡片中，因为和保持服务端组件模型的推荐方案相比，它的影响更大。当页面完全交互式且必须是客户端组件时，可以选择 `"use client"`。

> **提示**：`"use client"` 不会跳过静态外壳验证。`useSearchParams()` 等 Hook 仍需要一个 `<Suspense>` 边界。

## 使用 Next.js DevTools 可视化加载状态 {#visualize-loading-states-with-the-nextjs-devtools}

使用 Next.js DevTools 中的 **Navigation Inspector（导航检查器）**，观察动态数据流式传输进来之前，页面加载和客户端导航期间显示的内容。预览加载状态，检查哪些内容会立即显示，以及应在哪里放置 `<Suspense>` 边界。

> **提示**：当 `next dev` [绕过服务器缓存](https://nextjs.org/docs/messages/cache-bypass-in-dev)时，会跳过即时导航验证。这次请求不会出现验证错误或诊断信息。关于 Playwright 测试，参见[开发环境中的请求拦截](/zh-doc-nextjs/docs/app/guides/testing/playwright/#request-interception-in-development)。

如果指示器遮挡应用的一部分，可[移动徽标](/zh-doc-nextjs/docs/app/guides/devtools/#move-the-badge)到其他角落。

[React DevTools 的 Suspense 面板](https://react.dev/learn/react-developer-tools)可以与其配合使用：它列出树中的各个 `<Suspense>` 边界，并允许你在每个边界的后备状态与已解析状态之间切换，以准确了解每个边界所涵盖的页面部分。

启用 Cache Components 时，Navigation Inspector 可用：

```ts filename="next.config.ts" highlight={4}
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

打开 Next.js DevTools，选择 **Navigation Inspector**，然后开启 **Pause on navigations（导航时暂停）**。面板会显示 **Waiting for navigation...（等待导航）**。打开此开关后，下一次刷新或点击链接会冻结页面，以便检查外壳。

刷新商品页面。检查器显示 **Loading shell（正在加载外壳）**，标记为 **Page load（页面加载）** 并显示目标 URL。两个后备界面均出现：「Loading product...」和「Checking availability...」。该路由没有 `generateStaticParams`，因此即使重复访问，静态外壳也不包含商品详情。

:::info[原文截图]
导航检查器的「Loading shell」面板，标记为「Page load」，显示目标 URL。[查看官方截图（页面刷新后）](https://nextjs.org/docs/app/guides/instant-navigation#visualize-loading-states-with-the-nextjs-devtools)。
:::

点击 **Resume（继续）** 查看商品详情与库存。

现在点击设置 `prefetch={true}` 的链接，从 `/store/shoes` 导航到 `/store/hats`。商品名称和价格可见，库存仍显示「Checking availability...」。检查器将捕获的客户端导航标记为 **Client nav（客户端导航）**，并列出源路由和目标路由。

:::info[原文截图]
导航检查器的「Loading shell」面板，标记为「Client nav」，显示源路由和目标路由。[查看官方截图（客户端导航后）](https://nextjs.org/docs/app/guides/instant-navigation#visualize-loading-states-with-the-nextjs-devtools)。
:::

如果点击链接导致面板关闭，请重新打开 Navigation Inspector。关闭 **Pause on navigations** 以加载库存，并停止暂停后续导航。如果面板显示 **Waiting for navigation...** 而不是 **Resume**，这一方法也适用。

> **提示**：页面加载和客户端导航可能产生不同的外壳。客户端 Hook（例如 `useSearchParams`）在页面加载时挂起（构建阶段未知查询参数），但在客户端导航期间同步解析（路由器已经拥有参数）。

### 使用浏览器自动化检查加载状态 {#inspect-loading-states-with-browser-automation}

启用 Cache Components 后，可在运行中的 `next dev` 服务器上使用 [`@next/playwright` 的 `instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations)。它会暂停与检查器相同的导航，并在回调完成时恢复导航。

要检查一次客户端导航，先打开源页面，然后在 `instant()` 内点击其链接。Next.js 会等待该链接的预取完成。在商店示例中，Hats 链接启用了部分预取并设置 `prefetch={true}`，因此库存仍在加载时，商品名称与价格已可见。指向同一路由的默认 `<Link>` 会显示两个后备界面。如果改为在回调中调用 `page.goto('/store/hats')`，则会检查页面加载时的静态外壳。

这展示了链接在预取完成时可以显示的内容。若要测量用户点击前预取是否实际完成，应在生产环境测试构建中观察链接，而不暂停导航。

## 通过端到端测试避免回退 {#prevent-regressions-with-e2e-tests}

验证在开发过程中捕获结构性问题，但随着代码库增长，结构检查只能告诉你外壳存在，无法告诉你其中是否包含正确内容。端到端测试补上了这一缺口：它针对用户在导航完成时实际看到的内容进行断言，在发布之前捕获回退问题。

使用 [`@next/playwright` 中的 `instant()`](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations) 测试上述商品路由。

两种方式都能到达某条路由，`<Suspense>` 边界可能涵盖其中一种，却不涵盖另一种：

- **初始页面加载**：使用 `page.goto()` 测试文档响应中的静态 UI。
- **客户端导航**：点击 `<Link>` 测试目标路由已预取的 UI。[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)可以为该 UI 添加请求特定内容。

```typescript filename="e2e/navigation.test.ts" highlight={6-18,29-41}
import { test, expect } from '@playwright/test'
import { instant } from '@next/playwright'

test.describe('Product page (/store/[slug])', () => {
  test('is instant on an initial page load', async ({ page, baseURL }) => {
    await instant(
      page,
      async () => {
        await page.goto('/store/hats')
        await expect(
          page.getByText('Loading product...').filter({ visible: true })
        ).toBeVisible()
        await expect(
          page.getByText('In stock').filter({ visible: true })
        ).toHaveCount(0)
      },
      { baseURL }
    )
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Baseball Cap'
    )
    await expect(
      page.getByText('In stock').filter({ visible: true })
    ).toBeVisible()
  })

  test('is instant on a client navigation', async ({ page }) => {
    await page.goto('/store/shoes')
    await instant(page, async () => {
      await page
        .locator('a[href="/store/hats"]')
        .filter({ visible: true })
        .click()
      await page.waitForURL((url) => url.pathname === '/store/hats')
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Baseball Cap'
      )
      await expect(
        page.getByText('In stock').filter({ visible: true })
      ).toHaveCount(0)
    })
    await expect(
      page.getByText('In stock').filter({ visible: true })
    ).toBeVisible()
  })
})
```

示例路由没有 `generateStaticParams`，所以商品标题在初始静态外壳之外。在初始加载的测试范围内检查商品后备界面，在该范围结束后再检查标题。对于客户端导航，逐链接预取使商品标题在该范围内可用。

参见 Playwright 指南中的[安装](/zh-doc-nextjs/docs/app/guides/testing/playwright/#installing-the-helper)、[生产构建设置](/zh-doc-nextjs/docs/app/guides/testing/playwright/#production-builds)与[查询参数更新](/zh-doc-nextjs/docs/app/guides/testing/playwright/#search-parameter-updates)。

## 修复阻塞的导航 {#fixing-a-navigation-that-blocks}

考虑另一条路由 `/products/[slug]`，它从公共 API 获取商品数据，并同时展示一个精选列表：

```tsx filename="app/products/[slug]/page.tsx"
export default async function ProductPage(
  props: PageProps<'/products/[slug]'>
) {
  const featured = await getFeatured()
  const { slug } = await props.params
  const res = await fetch(`https://next-recipe-api.vercel.dev/products/${slug}`)
  const product = await res.json()

  return (
    <div>
      <FeaturedSection items={featured} />
      <h1>{product.name}</h1>
      <p>${product.price}</p>
      <p>{product.description}</p>
    </div>
  )
}

async function getFeatured() {
  const res = await fetch('https://next-recipe-api.vercel.dev/products?limit=3')
  return res.json()
}
```

两个 `fetch()` 调用在顶层造成阻塞：一个未缓存的精选列表请求，以及按 slug 获取商品的请求（后者也等待 `params`）。两者都会作为即时导航验证错误逐个显示。

### 第 1 步：将依赖 slug 的工作移入 Suspense {#step-1-move-the-slug-dependent-work-into-suspense}

验证首先指出按 slug 获取商品的请求。

:::info[原文截图]
开发环境浮层的 blocking-route 诊断信息，展示 app/products/[slug]/page.tsx 中未缓存的数据访问，以及 Stream、Cache 和 Block 修复卡片。[查看官方截图](https://nextjs.org/docs/app/guides/instant-navigation#step-1-move-the-slug-dependent-work-into-suspense)。
:::

将依赖 slug 的工作提取到子组件内，并用 `<Suspense>` 包裹它：

```tsx filename="app/products/[slug]/page.tsx" highlight={21-23}
import { Suspense } from 'react'

async function ProductInfo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const res = await fetch(`https://next-recipe-api.vercel.dev/products/${slug}`)
  const product = await res.json()
  return (
    <>
      <h1>{product.name}</h1>
      <p>${product.price}</p>
      <p>{product.description}</p>
    </>
  )
}

export default async function ProductPage(
  props: PageProps<'/products/[slug]'>
) {
  const featured = await getFeatured()
  return (
    <div>
      <FeaturedSection items={featured} />
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductInfo params={props.params} />
      </Suspense>
    </div>
  )
}
```

现在 `await props.params` 与商品数据获取一起挂起。商品获取错误消失，验证开始处理下一个阻塞因素。

### 第 2 步：缓存精选列表的请求 {#step-2-cache-the-featured-fetch}

验证现在会在 `getFeatured()` 处触发。

:::info[原文截图]
开发环境浮层对未缓存的 getFeatured() 请求的诊断信息，包含 Stream、Cache 与 Block 修复卡片。[查看官方截图](https://nextjs.org/docs/app/guides/instant-navigation#step-2-cache-the-featured-fetch)。
:::

为数据获取函数添加 `"use cache"` 指令：

```tsx filename="app/products/[slug]/page.tsx"
async function getFeatured() {
  'use cache'
  const res = await fetch('https://next-recipe-api.vercel.dev/products?limit=3')
  return res.json()
}
```

结果在数据获取层级被缓存。精选列表随 App Shell 一起提供。

> **提示**：在无服务器部署中，使用 `"use cache"` 的内存缓存不能跨实例持久化。可考虑使用 [`"use cache: remote"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 实现持久缓存。

验证通过。打开 DevTools，尝试客户端导航。精选部分立即出现，而 **"Loading product..."** 展示了商品详情即将流式填充的位置。

### 迭代优化加载状态 {#iterate-on-loading-states}

验证通过意味着导航是即时的，并不表示加载状态足够好。如果把 `<Suspense>` 边界放在组件树的高层（例如包裹整个页面），可能满足验证要求，但每次导航都会把页面大部分替换为一个后备界面。

最佳的加载状态应尽可能保留真实、已缓存的可见内容，仅在数据确实仍在传输的地方显示后备界面。例如，保留商品页标题、图片和描述，仅将价格及库存放在后备界面之后，即使总加载时间相同，也比全页骨架屏感觉更快。

使用 [DevTools](#visualize-loading-states-with-the-nextjs-devtools) 查看用户实际看到的界面，或者参见 [AI 工作流程](#ai-workflow)，了解如何借助 Agent 自动完成迭代。

## AI 工作流程 {#ai-workflow}

从宏观上来看，Agent 优化单次导航的过程如下：

- **观察**：读取验证诊断信息，选择确切的导航以及应该立即出现的 UI。
- **测试**：确认目标 UI 正常渲染，然后编写 `instant()` 测试，并在更改路由前验证测试确实失败。
- **修复**：验证错误会指出具体组件，并建议修复方式（`use cache` 或 `<Suspense>`）。Agent 应用修复并重新运行验证。
- **验证**：针对类似生产环境的构建运行测试，并保留通过的测试以防回退。

Agent 不必理解完整的缓存模型，只需按照诊断信息和错误解决问题，直到它们消失。不过它必须知道你的应用特定意图。告诉它什么应该立即出现、什么可以流式传入，以及什么必须保持最新。如果缓存决策不明确，就把数据放在 `<Suspense>` 内保持最新，而不是猜测缓存生命周期。

对于[迭代优化加载状态](#iterate-on-loading-states)，类似「尽可能增加即时显示的内容，并减少需要放在加载动画之后的部分」的提示词，有助于将边界向下推进。

处理 Cache Components 路由的 Agent 通常会使用三个手段：

- **向下推移**：将 I/O 提取到由 Suspense 包裹的子组件中，使父组件保持静态，静态兄弟组件进入外壳。
- **缓存**：将 `'use cache'` 与 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 配合使用，指定数据新鲜度策略。
- **逐链接预取**（仅导航）：当路由读取 URL 数据（`searchParams` 或 `params`）时，为其启用[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，让框架在预取链接时解析这些数据。来自 `cookies()` 或 `headers()` 的会话数据即使不使用逐链接预取，也已进入 App Shell。

每次重构都应该配合前后两次捕获，验证改动确实生效。看起来完全一样的捕获结果意味着重构没有产生效果。

为了让 Agent 看到改动实际渲染的内容，可结合使用 [agent-browser](https://github.com/vercel-labs/agent-browser)。启用 React DevTools 后，它会报告组件树和仍处于等待状态的 `<Suspense>` 边界，使 Agent 可以修改代码、捕获外壳、检查哪些内容已进入，并继续调整。设置方式参见 AI Agents 指南中的[运行时可见性](/zh-doc-nextjs/docs/app/guides/ai-agents/#runtime-visibility)。

[`next-cache-components-optimizer`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-cache-components-optimizer) Skill 封装了这个循环。它确认目标 UI 正常渲染，编写修复前会失败的 `instant()` 测试，然后针对类似生产环境的构建推进至测试通过，并将其作为回归防护交付。可以将它用于初始加载（硬导航）、客户端导航（软导航）或两者。

## 退出验证 {#opting-out}

并非所有布局或页面都能或都应该即时导航。如果结构修复不值得投入，或某路由的即时导航并非优先事项，可以在两个范围中选择一个调整验证。

开发环境浮层将此作为每条诊断信息旁的 **Block（阻塞）** 修复方案：

| 修复方案 | 代码片段 |
| --- | --- |
| [允许路由阻塞](https://nextjs.org/docs/messages/blocking-prerender-dynamic#allow-blocking-route) | `// page.tsx or layout.tsx`<br>**`export const instant = false`** |

在页面或布局文件中设置 `instant = false`，将该路由段排除在验证反馈之外。如果结构支持，该路由段仍然可以即时导航，只是框架不会为它显示诊断信息。其下方兄弟路由段之间的导航仍然接受验证。

```tsx filename="app/dashboard/layout.tsx"
export const instant = false
```

在 `/dashboard/layout.tsx` 设置 `false` 后，验证不再标记从外部进入 `/dashboard` 的导航；`/dashboard/a` 与 `/dashboard/b` 之间的导航仍会被检查。

默认仍会验证子页面。要排除某个子页面，需要从该页面导出 `instant = false`。如果页面是客户端组件，可以使用[服务端组件页面包装器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/#client-component-pages)。

对于退出验证的路由段，导航会在服务器上阻塞。如果内容依赖 cookie 或请求头，且具有已知的缓存生命周期，可使用 [`use cache: private`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 缓存它，使 App Shell 在用户点击之前携带这部分内容，而无须退出验证，前提是其 [`stale`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#stale) 时间至少为 5 分钟。

## 下一步 {#next-steps}

- [采用部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)：推荐的 `<Link>` 默认行为与逐步采用路径。
- [`instant` API 参考](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)：完整配置。
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)：适用于路由部分内容依赖 URL 数据（`searchParams` 或 `params`），且应在导航之前解析的情况。
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解 `use cache`、Suspense 和部分预渲染的背景知识。
- [重新验证](/zh-doc-nextjs/docs/app/getting-started/revalidating/)：了解如何使用 `cacheLife` 和 `updateTag` 令缓存数据失效。

## 了解更多 {#learn-more}

深入了解完整的 instant API、缓存与重新验证。

- [instant](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)
- [Playwright](/zh-doc-nextjs/docs/app/guides/testing/playwright/)
- [DevTools](/zh-doc-nextjs/docs/app/guides/devtools/)
- [优化预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [重新验证](/zh-doc-nextjs/docs/app/getting-started/revalidating/)
- [预取](/zh-doc-nextjs/docs/app/guides/prefetching/)
