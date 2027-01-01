---
title: "在平台上实现部分预渲染"
slug: "docs/app/guides/ppr-platform-guide"
original: "https://nextjs.org/docs/app/guides/ppr-platform-guide"
sourceHash: "3b8bed730fc64bb72040458b6c71474f708fb0de23f28d020b4f8d627122bf84"
---

部分预渲染（PPR）将静态渲染与动态渲染结合在同一个路由中。在构建时，Next.js 会为每个启用 PPR 的路由生成一个静态 HTML 外壳和一份 `postponedState` 数据。在请求时，立即提供外壳，再渲染动态部分并流式传输到客户端。

本页介绍平台如何以不同的复杂程度实现 PPR 支持。

## PPR 的工作原理 {#how-ppr-works}

### 构建时 {#build-time}

对于每个 PPR 路由，Next.js 会生成：

- 一个**静态 HTML 外壳**，包含所有可以预渲染的内容，在动态内容的位置放置 [Suspense](/zh-doc-nextjs/docs/app/guides/streaming/#what-is-streaming) 的 fallback。
- 一个 **`postponedState`** 值，即序列化后的字符串。将它视为不透明数据：直接传递，不要解析或修改。更改 `postponedState` 会导致动态渲染输出不正确。
- 页面的静态部分对应的 **RSC Payload**。

### 请求时 {#request-time}

当一个 PPR 路由收到请求时：

1. 服务端立即将静态 HTML 外壳发送给客户端。
2. 服务端利用 postponed state 恢复动态部分的渲染。
3. 将动态内容流式传输到客户端，让 React 对延迟的 Suspense 边界进行 hydration。

客户端立即看到静态外壳，随后随着动态内容就绪逐步呈现。

## 存储 PPR 产物 {#storing-ppr-artifacts}

每个 PPR 路由都需要将两份产物一起存储：

1. 静态 HTML 外壳。
2. `postponedState` 数据。

这两份数据必须以原子方式存储和更新。当 PPR 路由重新验证时（通过[基于时间的重新验证](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)或[按需重新验证](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)），Next.js 会同时重新生成外壳及 postponed state。提供新外壳配旧 postponed state，或相反，都会产生错误的动态内容。

在适配器中使用 [`requestMeta.onCacheEntryV2`](/zh-doc-nextjs/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter/) 监听缓存更新，并将更新传播至存储后端。

## 仅使用源站的实现 {#origin-only-implementation}

**这是最简单的方法，适用于所有支持流式 HTTP 响应的平台。**

所有请求直接发送到 Next.js 服务端。服务端从本地缓存读取外壳，发送外壳，然后渲染动态内容并进行流式传输。这就是 `next start` 默认的行为。

无需额外的基础设施。如果平台支持流式 HTTP 响应，就支持 PPR。

## CDN 外壳 + 源站计算 {#cdn-shell--origin-compute}

为了改善 TTFB，可在 CDN 边缘节点缓存静态 HTML 外壳。当请求到达时：

1. CDN 立即提供已缓存的外壳（边缘节点延迟）。
2. CDN 向源站服务器发送 resume 请求（理想情况下与外壳的流式传输并行）。
3. 源站服务器仅渲染动态部分，并将它们流式传回。
4. CDN 将外壳和动态内容拼接为一个流式响应，发送给客户端。

这要求 CDN 支持将缓存内容和动态内容组合为单个流式响应的机制。静态外壳的 TTFB 降至边缘节点延迟水平，而动态内容仍由源站流式传输。

为了实现尽可能低的延迟，可以由边缘存储（例如在 `onBuildComplete` 期间填充的 KV 存储）提供外壳，而不是 CDN 缓存。这属于平台架构决策，不需要修改 Next.js 应用。

## Resume 协议 {#the-resume-protocol}

**Resume 协议**告诉 Next.js 处理器跳过外壳，仅渲染动态部分。它用于 CDN 到源站的架构，以及单独提供外壳的基于适配器的部署。

在标准 `next start` 中，服务端会自动在一次处理中同时完成外壳与动态渲染。

### CDN 到源站 {#cdn-to-origin}

CDN 向独立的 Next.js 源站发送 HTTP 请求时：

- 向该路由发送 **POST** 请求，携带 `next-resume: 1` 请求头。
- 将 `postponedState` 数据作为**请求体**。
- 服务端只渲染延迟的 Suspense 边界，并流式传输结果。

:::info[提示]
当 POST 请求将 Server Action 和 PPR resume 合并时，请求体由 postponed state 和紧随其后的 Action 请求体组成。`x-next-resume-state-length` 请求头携带 postponed state 前缀的字节长度，以便处理器分离两者。对于纯 PPR resume（常见情况），整个请求体就是 postponed state，因此不需要此请求头。
:::

### 基于适配器 {#adapter-based}

当平台直接调用处理器函数时：

- 调用入口处理器，将 `req.method` 设为 `'POST'`，在请求上设置 `next-resume: 1` 请求头，并将 `postponedState` 作为请求体。（也可以将 `requestMeta: { postponed: postponedState }` 作为第三个参数传给处理器，效果等同，但完全绕过 HTTP 层。）
- 处理器仅渲染延迟的 Suspense 边界，并将结果流式传输至 `res`。
- 无需 HTTP 往返，处理器在同一进程中被调用。

### 在构建输出中查找 PPR 路由 {#finding-ppr-routes-in-build-output}

在[适配器输出](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/)中，PPR 路由通过 prerenders 数组中的 `renderingMode: 'PARTIALLY_STATIC'` 标识。遍历 `outputs.prerenders` 查找这些条目，并读取 `fallback.postponedState`。

`pprChain.headers` 包含 Resume 协议所需的请求头：`{ 'next-resume': '1' }`。

如需详细的实现及代码示例，请参阅[在适配器中实现 PPR](/zh-doc-nextjs/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter/)。

## 实现检查清单 {#implementation-checklist}

1. **构建时读取 PPR 输出。** 在适配器的 `onBuildComplete` 中，找出 `renderingMode: 'PARTIALLY_STATIC'` 的预渲染条目。将外壳 HTML 和 `postponedState` 存入缓存。

2. **请求时提供外壳。** 收到 PPR 路由请求时，立即提供已缓存的外壳，并开始流式传输。

3. **恢复动态渲染。** CDN 到源站：向 Next.js 处理器发送 POST 请求，携带 `next-resume: 1` 请求头，并以 postponed state 作为请求体。基于适配器：直接以 POST 方法调用处理器，将 postponed state 放入请求体（或向处理器传递 `requestMeta: { postponed: postponedState }`）。将响应流式传回客户端。

4. **处理缓存更新。** 通过 `requestMeta.onCacheEntryV2` 捕获重新验证后新的外壳与 postponed state 配对，并原子更新缓存。

5. **支持优雅降级。** 如果 postponed state 不可用或已过期，则回退到完整的服务端渲染。用户仍能得到完整页面，只是不具备外壳优先的优化效果。

有关完整的适配器 API 参考及实现示例，请参阅[部署适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)。

**相关指南与参考文档。**

- [渲染理念](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)：了解 Next.js 如何在组件级别将静态与动态渲染视为一个连续谱，以及这对部署意味着什么。
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)：了解 Next.js 流式传输的工作原理，以及如何在数据就绪时渐进式渲染 UI。
- [部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)：了解哪些 Next.js 功能需要特定的平台能力，以及如何选择合适的部署目标。
- [adapterPath](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)：为 Next.js 配置自定义适配器，以接入构建过程。
