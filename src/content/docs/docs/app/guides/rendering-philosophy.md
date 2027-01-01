---
title: "Next.js 渲染理念"
slug: "docs/app/guides/rendering-philosophy"
original: "https://nextjs.org/docs/app/guides/rendering-philosophy"
sourceHash: "b3027a333c7e9ae3c797a03a45940fff0642bcd3b6daac3da3e430e270e9f648"
---

## 将静态与动态视为一个连续谱 {#static-and-dynamic-as-a-spectrum}

大多数 Web 框架在路由层面明确划分静态与动态。一个页面要么在构建时预渲染，要么在请求时进行服务端渲染。这种模型简单易懂，也容易部署：将静态文件上传至 CDN，让动态路由指向服务器。

Next.js 采用了不同的方法：**静态与动态的边界位于组件层面，而非路由层面。** 同一个页面可以拥有瞬间加载的静态外壳，并随着动态区块就绪而流式传入这些区块；缓存函数可以存在于动态路由内；静态页面无需重新部署即可更新。

这就是部分预渲染、[Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)（`use cache`）和[按需重新验证](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)所实现的效果。它们并非单纯的增量功能，而是代表了一种渲染模型：将静态与动态视为连续谱，而不是非此即彼的二元选择。

## 这种模型实现了什么 {#what-this-enables}

这一模型为开发者和用户带来具体的好处：

- **更快的感知加载速度。** 静态外壳立即渲染，动态内容逐步流入。用户无需等待整个页面完成渲染，就能立即看到有价值的内容。
- **渐进式引入缓存。** 开发者可以逐步添加缓存与重新验证，无需在构建时预先决定路由是静态还是动态的。任何页面都可以按需重新验证，任何函数都可以通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存。
- **细粒度缓存。** 通过 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 缓存函数，而不是路由；重新验证[标签](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)，而不是整次部署。这意味着开销较大的数据库查询可以独立于页面其余部分进行缓存。

## 权衡 {#the-trade-off}

各种 Web 框架对静态与动态内容的边界划分方式不同。每种方案都在开发灵活性与基础设施复杂度之间做出了不同的权衡。

### 构建时预渲染 {#build-time-prerendering}

每个页面都在构建时生成。输出为静态文件，可以由任意 CDN 或文件服务器直接提供，无需运行时基础设施。如果有动态内容，则需要在页面加载后由客户端获取。这是最容易部署的模型，但每次内容变更都需要重新构建并部署。

### 路由级边界 {#route-level-boundaries}

每条路由单独选择静态或动态。静态路由在构建时预渲染，动态路由则按请求进行服务端渲染。基础设施划分清晰：静态文件交给 CDN，动态路由交给服务器。这很容易理解，但每条路由只能二选一。一个以静态为主、仅包含一个动态元素（例如用户问候语、实时价格）的页面，要么完全动态化，要么在加载完成后通过客户端获取该元素。

### 组件级边界 {#component-level-boundaries}

这是 Next.js 所采用的方案。静态与动态内容可以共存于一个流式响应中。同一页面可以拥有瞬间加载的静态外壳、可独立重新验证的缓存函数，以及就绪后流式传入的动态区块。开发者无需将它们拆分到不同路由，也无需通过客户端获取数据。

代价则是基础设施复杂度。更细粒度的渲染边界将复杂度从应用代码转移至托管平台。下文所述的基础设施要求正是由这一选择产生的。

## 对基础设施的影响 {#infrastructure-implications}

组件级渲染模型直接影响托管 Next.js 应用的平台：

- **流式传输**是必要的，因为静态与动态内容在同一个响应中提供。服务端先发送初始内容，再随着动态部分就绪流式发送它们。详见[流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)。
- 运行多个实例时，需要**缓存协调**，因为任何缓存内容都可以通过 [`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 或 [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 按需失效。架构参见[重新验证的工作方式](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。
- **缓存一致性**至关重要，因为重新验证会重新生成 HTML 响应与 RSC Payload（用于客户端导航的序列化 React Server Components 数据）。如果二者不同步，用户在导航期间可能看到不一致的数据。一致性要求参见[重新验证的工作方式](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。
- **以 CDN 延迟提供 PPR 外壳**可能需要额外的平台集成，以便单独存储静态外壳并正确恢复动态渲染。实现细节见 [PPR 平台指南](/zh-doc-nextjs/docs/app/guides/ppr-platform-guide/)。

这些基础设施要求分别对应具体能力：流式传输支持渐进交付，缓存协调在不同实例之间传播失效通知，缓存一致性使 HTML 和 RSC 保持同步，而在边缘实现 PPR 往往需要额外的外壳与恢复集成。

## 可移植性与保真度 {#portability-and-fidelity}

Next.js 作为 Node.js 服务端进程运行，单个进程即可正确处理所有功能。流式传输支持服务端组件与 PPR 的渐进交付；即使不支持流式传输，响应也只是被缓冲，功能仍然有效。进一步投入基础设施（CDN 缓存、边缘计算、共享缓存）能够提高性能，并在多实例部署中减少一致性差距。

为了更加具体，我们区分两种类型的平台支持：

**功能保真度（Functional fidelity）**指 Next.js 的所有功能都能在该平台上正确运行。[适配器测试套件](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)即契约：如果平台适配器通过测试，就具备完整的功能保真度。这是二元判断：要么通过，要么不通过。测试套件开放给平台合作伙伴贡献，以确保公平和完整。

**性能保真度（Performance fidelity）**指各项功能能否达到其最佳性能特征。例如，PPR 的静态外壳以 CDN 延迟而非源站延迟交付；ISR 在后台重新验证并实现亚秒级传播的同时，立即提供旧内容。性能保真度是一个连续谱：各平台依据自身架构实现不同水平，且会随时间不断改进。

具备功能保真度的平台即为 Next.js 完全支持的部署目标。各平台通过性能保真度体现差异。完整功能兼容矩阵见[部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)。

## CDN 功能兼容性 {#cdn-feature-compatibility}

许多 CDN 提供了可用于深入集成 Next.js 的有用基础能力（边缘计算、键值存储、Blob 存储），但端到端的 PPR 恢复支持仍在发展过程中，可能需要专门的平台工作。如今大多数社区适配器将 Next.js 部署为 Node.js 服务端，而未利用这些 CDN 专属基础能力。当前适配器列表参见[部署](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters)。

完整 CDN 兼容表参见[部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/#cdn-infrastructure-compatibility)，缓存行为详情参见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。

**进一步了解本页讨论的功能。**

- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)：了解 Next.js 流式传输的工作原理，以及如何在数据就绪时渐进式渲染 UI。
- [自托管](/zh-doc-nextjs/docs/app/guides/self-hosting/)：了解如何在 Node.js 服务器、Docker 镜像或静态 HTML 文件（静态导出）中自行托管 Next.js 应用。
- [部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)：了解哪些 Next.js 功能需要特定平台能力，以及如何选择合适的部署目标。
