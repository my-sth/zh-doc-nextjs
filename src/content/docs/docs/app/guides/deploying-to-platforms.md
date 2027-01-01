---
title: "将 Next.js 部署到不同平台"
slug: "docs/app/guides/deploying-to-platforms"
original: "https://nextjs.org/docs/app/guides/deploying-to-platforms"
sourceHash: "b4484e687861ac1154351b5e44172e131c630e544c0a13a14eb1c1ae6142f497"
---

Next.js 在组件层面将[静态和动态内容视为一个连续谱](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)。此模型中的不同功能要求平台具备不同的能力。本页帮助你理解平台需要支持什么，以及如何配置部署。

## 最低要求 {#minimum-requirements}

要运行 Next.js，你的平台只需要**一台 Node.js 服务器**。仅此而已。

单个 `next start` 进程就能正确处理所有 Next.js 功能：Server Components、ISR、PPR、Cache Components、Server Actions、Proxy 和 `after()`。PPR 和 Server Components 等功能需要流式传输支持才能逐步交付内容（否则响应会被缓冲后一次性发送，仍可以工作，但会失去流式传输的性能优势）。额外基础设施（CDN 缓存、边缘计算、共享缓存）主要用于提高性能和多实例一致性。多实例部署时，共享缓存与标签协调能够减少实例间的陈旧数据差异。唯一额外的依赖是用于[图像优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)的 `sharp` 包。

## 功能保真度与性能保真度 {#functional-fidelity-vs-performance-fidelity}

评估平台对 Next.js 的支持时，区分两个层次会很有帮助：

**功能保真度（Functional fidelity）**指 Next.js 的所有功能都能正确工作。[适配器测试套件](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)就是约定：平台适配器通过测试，便支持 Next.js。这是二元判断：通过或未通过。

**性能保真度（Performance fidelity）**指功能达到其最优的性能特性。比如 PPR 的静态外壳能够以 CDN 延迟而不是源站延迟提供，或者 ISR 能立即提供陈旧内容，并在亚秒级传播重新验证结果。性能保真度是一个连续谱，各平台因架构不同而各有差异。

达到功能保真度的平台，就是 Next.js 完全支持的部署目标。性能保真度是各平台体现差异化的方式，并会逐步改进。

请用这个视角理解下方的功能矩阵：“需要流式传输”和“建议共享缓存”描述功能保真度的要求。“边缘拼接”是性能保真度的优化。

## 功能支持矩阵 {#feature-support-matrix}

不同功能需要不同的基础设施能力。“边缘拼接”列是**性能优化**，而非正确性要求。所有功能都可以在单个源站服务器上正确运行。

| 功能 | 流式传输 | 共享缓存 | 边缘拼接 | 说明 |
| --- | --- | --- | --- | --- |
| Server Components | 必需 | 否 | 否 | 基本流式传输支持 |
| ISR（基于时间） | 否 | 建议 | 否 | 无共享缓存时各实例独立工作 |
| ISR（按需） | 否 | 建议 | 否 | 多实例的[标签传播](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)需要共享缓存 |
| 部分预渲染 (PPR) | 必需 | 建议 | 可选 | [参见 PPR 平台指南](/zh-doc-nextjs/docs/app/guides/ppr-platform-guide/) |
| Cache Components（`use cache`） | 必需 | 建议 | 否 | 共享缓存实现跨实例一致性 |
| Proxy / Middleware | 否 | 否 | 否 | 在边缘或源站运行 |
| Server Actions | 必需 | 否 | 否 | 返回流式响应的 POST 请求 |
| `after()` | 否 | 否 | 否 | 需要支持[优雅关闭](/zh-doc-nextjs/docs/app/guides/self-hosting/#after) |

**需要流式传输**意味着平台必须支持分块传输编码或 HTTP/2 流式传输，不能在向客户端发送响应前将其缓冲。

**建议共享缓存**意味着多个服务器实例可通过共享缓存后端进行协调，从中获益。对于 ISR 和服务端响应缓存，使用 [`cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/)。对于 `'use cache'` 条目，使用 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)。没有共享缓存时，每个实例独立维护自己的缓存，功能在每个实例上仍能正确工作，但重新验证事件不会跨实例传播。

## CDN 基础设施兼容性 {#cdn-infrastructure-compatibility}

下表列出了各主要 CDN 的基础设施原语。它们是可用的基础构件，并非已经完成的集成：

| CDN | 边缘计算 | 键值 / 标签 | 对象存储 | PPR 恢复渲染 |
| --- | --- | --- | --- | --- |
| Cloudflare | Workers | KV | R2 | 是（Worker） |
| Akamai | EdgeWorkers | EdgeKV | Object Storage | 是（Worker） |
| Amazon CloudFront | Lambda@Edge | KeyValueStore | S3 | 是（Lambda） |
| Fastly | Compute | KV Store | Object Storage | 是（WASM） |
| Azure | Functions | Managed Redis | Blob Storage | 是（服务端） |
| Google Cloud | Cloud Run | 多种 KV | Cloud Storage | 是（服务端） |

这些是可用的基础构件，并非已经完成的集成。如今大多数社区适配器将 Next.js 部署为 Docker 容器或 Node.js 服务器，未利用边缘 KV 或 PPR 恢复渲染等 CDN 特有能力。当前适配器列表参见[部署](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters)页面。关于 CDN 特有的缓存注意事项（包括自定义标头中 `Vary` 的已知限制），参见 [CDN 缓存](/zh-doc-nextjs/docs/app/guides/cdn-caching/)。

## 适配器 {#adapters}

Next.js 提供 [部署适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)，使平台能够针对自身基础设施自定义 Next.js 应用的构建和部署方式。适配器在构建时运行，从标准 Next.js 构建生成平台特有的产物。任何人都可使用公开 API 构建适配器，无需特殊访问权限。

适配器 API 与 Next.js 缓存接口共同构成完整的平台集成入口。适配器负责构建时产物，而 `cacheHandler` 和 `cacheHandlers` 覆盖不同的运行时缓存路径。`cacheHandler`（单数）覆盖 ISR、Route Handlers、经扩展的 `fetch`／`unstable_cache` 以及图像优化等服务端缓存路径。`cacheHandlers`（复数）配置 `'use cache'` 指令的后端。

### 已验证的适配器 {#verified-adapters}

**已验证的适配器**是指满足两个要求的适配器：

1. **开源。** 适配器源代码公开，社区和 Next.js 团队可以检查、贡献并验证它。
2. **运行兼容性测试套件。** 平台提供针对适配器运行完整 [Next.js 兼容性测试套件](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/) 的方式。这能让人了解哪些功能可用、哪些正在开发，以及哪些仍有差距。

已验证的适配器托管于 [Next.js GitHub 组织](https://github.com/nextjs) 下，在 Next.js 文档中列为受支持的部署目标，由各平台团队维护。不存在私有框架钩子或集成路径：Vercel 的适配器使用的公开 API 与其他适配器完全相同。

对已验证的适配器以及通过[生态工作组](https://nextjs.org/ecosystem-working-group)努力达到已验证状态的平台，Next.js 团队承诺：

- **协同测试。** 在主要版本发布之前，与平台团队一起运行兼容性测试套件，尽早发现问题。
- **提前访问。** 适配器作者可在 RFC 和候选版本期间提前获取 API 变化。
- **直接支持。** 适配器约定需要更新时，直接与各适配器团队协作。

> **提示：** 平台可以基于相同的公开 API 和测试套件构建闭源适配器。不过，闭源适配器不会被列为已验证，因为 Next.js 团队无法验证不能检查的内容。

## 关于基础设施要求的说明 {#a-note-on-infrastructure-requirements}

Next.js 的[渲染模型](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)将静态与动态的界限划分在组件层面，而非路由层面。更细粒度的边界给予开发者更多灵活性，但也提高了托管平台所需支持的能力范围。这是有意的权衡：本页列出的基础设施要求正是为了实现该渲染模型带来的能力。

## 接下来 {#next-steps}

相关指南与参考：

- [渲染理念](/zh-doc-nextjs/docs/app/guides/rendering-philosophy/)
- [自行托管](/zh-doc-nextjs/docs/app/guides/self-hosting/)
- [部署](/zh-doc-nextjs/docs/app/getting-started/deploying/)
- [adapterPath](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/)
