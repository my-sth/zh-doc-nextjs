---
title: "turbopackChunking"
slug: "docs/app/api-reference/config/next-config-js/turbopackChunking"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackChunking"
sourceHash: "a3a7711ea84fa5fff1a7e8965d193705c2360593f3c976161ecd87079481b9c3"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`experimental.turbopackChunking` 允许配置 Turbopack 的生产环境 JavaScript 分块器。这些选项可以改变分块器对用户行为的假设、调整它使用的原始大小阈值，并启用实验性的组件块（component chunks）功能。

默认情况下，Turbopack 的分块配置如下：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig = {
  experimental: {
    turbopackChunking: {
      minChunkSize: 20000,
      maxChunkCountPerGroup: 40,
      maxMergeChunkSize: 80000,
      maxChunkSize: 400000,
      minServerChunkSize: 1600,
      maxMergeServerChunkSize: 40000,
      maxServerChunkSize: 4000000,
      minComponentChunkSize: 8000,
      generateComponentChunks: false,
    },
  },
} satisfies NextConfig

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackChunking: {
      minChunkSize: 20000,
      maxChunkCountPerGroup: 40,
      maxMergeChunkSize: 80000,
      maxChunkSize: 400000,
      minServerChunkSize: 1600,
      maxMergeServerChunkSize: 40000,
      maxServerChunkSize: 4000000,
      minComponentChunkSize: 8000,
      generateComponentChunks: false,
    },
  },
}

module.exports = nextConfig
```

## 大小阈值 {#size-thresholds}

以下选项控制 Turbopack 合并客户端 chunk 的积极程度，以及允许 chunk 增长到多大。大小以未经压缩、经过最小化（minify）的代码字节数计量，因为 Turbopack 默认在分块前对每个模块进行最小化。如果不在分块前进行最小化，大小按未经最小化的代码计量，默认值会更大，如下文所述。

- **`minChunkSize`**（默认 `20000`）：Turbopack 会通过将小 chunk 合并为较大的 chunk，避免生成多个小于此大小的 chunk。增大该值会生成数量更少、体积更大的 chunk；降低则会生成数量更多、体积更小的 chunk。
- **`maxChunkCountPerGroup`**（默认 `40`）：Turbopack 为每个 chunk group（例如一个路由或一次动态导入）输出的 chunk 数量不会超过该值。降低该值会进行更积极的合并，减少每页网络请求；增大该值会生成更小的 chunk，提高导航时缓存命中的可能性。
- **`maxMergeChunkSize`**（默认 `80000`）：Turbopack 不会将大于此大小的 chunk 与其他 chunk 合并，防止大 chunk 中的代码重复出现在多个较大的输出 chunk 中。
- **`maxChunkSize`**（默认 `400000`）：客户端 JavaScript chunk 的尽力而为的估算最大大小。Turbopack 不会将 chunk 合并成超过该限制的 chunk，并会将自身超过此大小的 chunk 拆分成更小的 chunk。它按标识符对模块排序，并优先在路径差异最大的位置（例如两个包之间）进行拆分，使拆分结果具有确定性，避免无关 chunk 发生变化。为了满足限制，可能创建小于 `minChunkSize` 的 chunk，或者生成数量超过 `maxChunkCountPerGroup` 的 chunk。单个模块大于此大小时，仍然会产生更大的 chunk。该值必须至少为 `minChunkSize` 的 3 倍，并且 `maxMergeChunkSize` 不得超过该值。否则，Turbopack 会相应地增大 `maxChunkSize` 或减小 `maxMergeChunkSize`，并显示警告。设置为 `0` 可禁用此限制。

合并 chunk 的权衡是，以牺牲导航性能为代价，提升初次页面加载性能。这是因为每个额外的网络请求都有成本，不过较小的 chunk 更有可能在不同页面之间复用。

> **提示：** 默认大小基于实验性 `experimental.turbopackMinifyBeforeChunking` 选项，从 Next.js 16.5 开始默认启用。启用后，Turbopack 在分块前最小化每个模块，并以最小化后的代码字节数计量大小。若设置为 `false`（或禁用了代码最小化），Turbopack 则按未最小化的代码计量，默认阈值和 `requestCost`（包括下面的服务端 chunk 阈值）会乘以 2.5。特别是，默认 `maxChunkSize` 变为 `1000000`，默认 `maxServerChunkSize` 变为 `10000000`。显式设置的值（包括 `0`）按原值使用，所以在禁用该选项时，可能需要增大这些值。

## 服务端 chunk {#server-chunks}

上述大小阈值仅适用于客户端 JavaScript。服务端 JavaScript 使用独立的阈值：

- **`minServerChunkSize`**（默认 `1600`）：Turbopack 会通过将小 chunk 合并成较大的 chunk，避免创建多个小于此大小的 Node.js 服务端 chunk，除非最大 chunk 大小限制优先。
- **`maxMergeServerChunkSize`**（默认 `40000`）：Turbopack 不会将大于此大小的 Node.js 服务端 chunk 与其他 chunk 合并。
- **`maxServerChunkSize`**（默认 `4000000`）：与 `maxChunkSize` 类似，但适用于服务端（Node.js 和 Edge）JavaScript chunk，而不是客户端 chunk。对于 Node.js，它必须至少为 `minServerChunkSize` 的 3 倍，并且 `maxMergeServerChunkSize` 不得超过该值。否则，Turbopack 会相应增大 `maxServerChunkSize` 或减小 `maxMergeServerChunkSize`，并显示警告。设置为 `0` 可禁用最大大小限制。

`minServerChunkSize` 和 `maxMergeServerChunkSize` 不适用于 Edge 运行时。Edge 使用 8 KB 最小值（分块前不进行最小化时为 20 KB），并使用实际生效的 `maxServerChunkSize` 作为合并上限。如果启用的最大值低于该最小值的 3 倍（分别为 24 KB 或 60 KB），则会增大该值并发出警告。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackChunking: {
      minServerChunkSize: 4000,
      maxMergeServerChunkSize: 80000,
    },
  },
}

module.exports = nextConfig
```

## 组件 chunk {#component-chunks}

生成组件 chunk 是一项实验功能，旨在让合并 chunk 具有初次页面加载方面的收益，同时不牺牲可复用性。此功能允许运行时动态选择是将合并的 chunk 作为单个文件加载，还是只加载尚未拥有的组件 chunk。此外，已经作为合并 chunk 一部分加载过的 chunk 不会重新下载。

这避免了导航时重新下载浏览器已经拥有的 JavaScript。

- **`generateComponentChunks`**（默认 `false`）：启用时，每个合并后的生产 chunk 还会同时输出构成它的各个组件 chunk，以便浏览器运行时可以获取单独的组件 chunk。
- **`minComponentChunkSize`**（默认 `8000`）：小于此大小的组件 chunk 会合并到一个组件中，而不是单独输出，以避免生成许多极小的 chunk。

## 启发式规则 {#heuristics}

这些配置改变分块器在衡量是否值得合并两个 chunk 时所作的假设。

- **`clusters`**（`RegExp` 的二维数组，例如 `[[/^\/dashboard/, /^\/settings/]]`）：按路由 pathname 匹配的一组常一起访问的路由。Turbopack 假设导航很可能发生在同一组内，因此更积极地合并这些路由共享的 chunk。
- **`firstPageLoadPriority`**（`0` 至 `1` 之间的数字）：衡量为单次页面加载合并 chunk 的收益时的权重。值越高，合并越积极。如果没有更合适的值，可以用网站的跳出率作为近似值。
- **`priorityRoutes`**（`RegExp` 数组）：访问者经常首先访问的路由（例如首页）。它们的客户端 bundle 会更积极地合并，以降低单个路由的请求成本，代价是导航至其他页面时需要额外请求。
- **`priorityBoost`**（默认 `1.5`）：对 `priorityRoutes` 路由单次请求概率的乘数。值越高，这些路由的 bundle 合并越积极。
- **`requestCost`**（默认 `80000`）：额外请求的估算成本，以未经压缩的最小化代码字节数计量。较大的值倾向于数量更少、体积更大的 chunk，以及总体更少的请求。
