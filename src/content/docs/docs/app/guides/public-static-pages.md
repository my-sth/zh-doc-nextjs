---
title: "构建公共页面"
slug: "docs/app/guides/public-static-pages"
original: "https://nextjs.org/docs/app/guides/public-static-pages"
sourceHash: "d3d2dcf2a62a1db827cfba7fc8f38f2c4edf0328e58214c826bd60bb5bd172a7"
---

公共页面向所有用户展示相同的内容，常见的例子包括着陆页、营销页面和商品页面。

由于数据是共享的，这类页面可以提前[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)并复用，从而提高页面加载速度、降低服务器成本。

本指南将展示如何构建跨用户共享数据的公共页面。

## 示例 {#example}

作为示例，我们将构建一个商品列表页面。

首先创建一个静态页头，然后添加使用异步外部数据的商品列表，并学习如何在不阻塞响应的情况下渲染列表。最后加入面向特定用户的促销横幅，而无需将整个页面切换成[动态渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)。

本示例使用的资源如下：

- [视频](https://youtu.be/F6romq71KtI)
- [演示](https://cache-components-public-pages.labs.vercel.dev/)
- [源码](https://github.com/nextjs/cache-components-public-pages)

### 第 1 步：添加简单的页头 {#step-1-add-a-simple-header}

先从一个简单的页头开始。

```tsx filename="app/products/page.tsx"
// Static component
function Header() {
  return <h1>Shop</h1>
}

export default async function Page() {
  return (
    <>
      <Header />
    </>
  )
}
```

#### 静态组件 {#static-components}

`<Header />` 组件不依赖任何会随请求变化的输入，例如外部数据、请求头、路由参数、当前时间或随机值。

> **提示：** 如果需要显示符合区域设置的日期或时间，又要避免肉眼可见的闪烁，请参阅[防止水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/)。

由于其输出始终不变，可以提前确定，因此这种组件被称为**静态**组件。不必等待请求到来，Next.js 就可以安全地在[构建时](/zh-doc-nextjs/docs/app/glossary/#build-time)**预渲染**页面。

我们可以通过运行 [`next build`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-build-options) 来确认这一点。

```bash filename="Terminal"
Route (app)      Revalidate  Expire
┌ ○ /products           15m      1y
└ ○ /_not-found

○  (Static)  prerendered as static content
```

请注意，尽管没有添加任何显式配置，商品路由仍被标记为静态路由。

### 第 2 步：添加商品列表 {#step-2-add-the-product-list}

现在获取并渲染我们的商品列表。

```tsx filename="app/products/page.tsx"
import db from '@/db'
import { List } from '@/app/products/ui'

function Header() {}

// Dynamic component
async function ProductList() {
  const products = await db.product.findMany()
  return <List items={products} />
}

export default async function Page() {
  return (
    <>
      <Header />
      <ProductList />
    </>
  )
}
```

与页头不同，商品列表依赖外部数据。

#### 动态组件 {#dynamic-components}

由于这些数据**可能**随时间变化，无法再保证渲染输出的稳定性。因此商品列表属于**动态**组件。

如果没有额外指示，框架会假定你希望在每次用户请求时获取**最新**数据。这一设计选择体现了标准 Web 行为：每次新的服务端请求都会渲染页面。

不过，如果在请求时渲染此组件，获取数据就会延迟**整个**路由的响应。刷新页面即可观察到这种现象。

虽然页头瞬间渲染完成，但商品列表的数据请求完成之前，页头并不能被发送到浏览器。

为了防止这种性能骤降，当我们第一次 **await** 这些未缓存的数据时，Next.js 会显示[警告](https://nextjs.org/docs/messages/blocking-prerender-dynamic)：在 `<Suspense>` 之外访问未缓存的数据将阻止路由预渲染。

此时需要决定如何**解除**响应阻塞。可以选择：

- [**缓存**](/zh-doc-nextjs/docs/app/glossary/#cache-components)组件，使它变得**稳定**，并能够与页面其余部分一起预渲染。
- [**流式传输**](/zh-doc-nextjs/docs/app/glossary/#streaming)组件，使它**不阻塞**响应，页面其余部分无需等待它。

这里的商品目录由所有用户共享，因此缓存是正确的选择。

### Cache Components {#cache-components}

可以使用 [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令，将函数标记为可缓存。

```tsx filename="app/products/page.tsx"
import db from '@/db'
import { List } from '@/app/products/ui'

function Header() {}

// Cache component
async function ProductList() {
  'use cache'
  const products = await db.product.findMany()
  return <List items={products} />
}

export default async function Page() {
  return (
    <>
      <Header />
      <ProductList />
    </>
  )
}
```

这样它便成为一个[缓存组件](/zh-doc-nextjs/docs/app/glossary/#cache-components)。首次运行时，返回的内容将被缓存并复用。

如果缓存组件的输入在请求到来**之前**已经可用，就可以像静态组件一样被预渲染。

再次刷新时，可以看到页面瞬间加载，因为缓存组件不会阻塞响应。再次运行 `next build`，还可以确认页面依然是静态的：

```bash filename="Terminal"
Route (app)      Revalidate  Expire
┌ ○ /products           15m      1y
└ ○ /_not-found

○  (Static)  prerendered as static content
```

但页面很少会一直保持静态。

### 第 3 步：添加动态促销横幅 {#step-3-add-a-dynamic-promotion-banner}

即使是简单的页面，迟早也会需要一些动态内容。为演示这一点，我们添加一个促销横幅：

```tsx filename="app/products/page.tsx"
import db from '@/db'
import { List, Promotion } from '@/app/products/ui'
import { getPromotion } from '@/app/products/data'

function Header() {}

async function ProductList() {}

// Dynamic component
async function PromotionContent() {
  const promotion = await getPromotion()
  return <Promotion data={promotion} />
}

export default async function Page() {
  return (
    <>
      <PromotionContent />
      <Header />
      <ProductList />
    </>
  )
}
```

它最初同样是动态的。和之前一样，引入阻塞行为会触发 Next.js 警告。

上一次的数据是共享的，因此可以缓存。这次的促销内容依赖特定请求的输入，例如用户位置和 A/B 测试，所以无法通过缓存来解决阻塞问题。

### 部分预渲染 {#partial-prerendering}

添加动态内容并不意味着必须退回到完全阻塞的渲染方式。可以通过流式传输解除响应阻塞。

Next.js 默认支持流式传输。我们可以使用 [Suspense 边界](/zh-doc-nextjs/docs/app/glossary/#suspense-boundary)，告诉框架在何处将流式响应划分成多个*数据块*，以及内容加载时显示什么回退 UI。

```tsx filename="app/products/page.tsx"
import { Suspense } from 'react'
import db from '@/db'
import { List, Promotion, PromotionSkeleton } from '@/app/products/ui'
import { getPromotion } from '@/app/products/data'

function Header() {}

async function ProductList() {}

// Dynamic component (streamed)
async function PromotionContent() {
  const promotion = await getPromotion()
  return <Promotion data={promotion} />
}

export default async function Page() {
  return (
    <>
      <Suspense fallback={<PromotionSkeleton />}>
        <PromotionContent />
      </Suspense>
      <Header />
      <ProductList />
    </>
  )
}
```

回退 UI 与其余静态和已缓存内容一起被预渲染。内部组件完成异步工作后，再流式传输进来。

通过这项改变，Next.js 能够将可预渲染的工作与请求时工作分离，路由成为[部分预渲染](/zh-doc-nextjs/docs/app/glossary/#partial-prerendering-ppr)路由。

同样可以运行 `next build` 来确认：

```bash filename="Terminal"
Route (app)      Revalidate  Expire
┌ ◐ /products    15m      1y
└ ◐ /_not-found

◐  (Partial Prerender)  Prerendered as static HTML with dynamic server-streamed content
```

在[**构建时**](/zh-doc-nextjs/docs/app/glossary/#build-time)，页面的大部分内容，包括页头、商品列表及促销横幅的回退 UI，都已渲染、缓存并推送至内容分发网络。

在[**请求时**](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)，靠近用户的 CDN 节点立即提供已预渲染的部分。

同时，针对特定用户的促销内容会在服务端渲染、流式传输到客户端，并替换回退 UI 所在位置。

最后再刷新一次页面，可以看到大部分内容瞬间加载，动态部分则在就绪后陆续流式传入。

### 后续步骤 {#next-steps}

现在已经学习了如何构建包含局部动态内容的以静态为主的页面。

我们从静态页面开始，添加异步工作，通过缓存可预渲染的内容、流式传输无法预渲染的内容解决阻塞问题。接下来可以：

- 在应用变更时[保持所选路由输出静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)。
- [重新验证已预渲染页面或缓存数据](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。
- [使用路由参数创建不同变体](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)。
- [向 Cache Components 应用添加身份认证](/zh-doc-nextjs/docs/app/guides/authentication-with-cache-components/)。

**相关指南。**

- [保持页面静态](/zh-doc-nextjs/docs/app/guides/keeping-pages-static/)：在应用变更时保持所选路由输出静态。
- [使用 Cache Components 实现 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)：了解如何预渲染一部分动态路由，为其余路由提供应用外壳，并在首次访问后升级。
