---
title: "cssChunking"
slug: "docs/app/api-reference/config/next-config-js/cssChunking"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cssChunking"
sourceHash: "591fc260f59fd06ca5614a2748ad627fda329987e950af3b04e2021e3ddd8105"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

CSS 分块（CSS Chunking）是通过拆分和重新排列 CSS 文件形成 chunk 来提升 Web 应用性能的策略。这样可以让路由尽可能仅加载自己需要的 CSS，而不必一次性加载应用的全部 CSS。

可以通过 `next.config.js` 文件中的 `experimental.cssChunking` 选项控制 CSS 文件的分块方式：

```tsx filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig = {
  experimental: {
    cssChunking: true, // default
  },
} satisfies NextConfig

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    cssChunking: true, // default
  },
}

module.exports = nextConfig
```

## 选项 {#options}

- **`true`（默认）**（**webpack 和 Turbopack**）：Next.js 会尽可能合并 CSS 文件，根据导入顺序判断文件之间的显式和隐式依赖，以减少 chunk 数量，从而减少请求数。
- **`false`**（**仅限 webpack**）：Next.js 不会尝试合并或重新排列 CSS 文件。
- **`'strict'`**（**仅限 webpack**）：Next.js 会按照 CSS 文件被导入到你的文件中的正确顺序加载 CSS 文件，这可能导致更多 chunk 和请求。
- **`'graph'`**（**仅限 Turbopack**）：Next.js 使用基于成本的图算法对多条路由之间的 CSS 进行分组，在每条路由下载的字节数与请求数量之间取得平衡。

## 选择策略 {#choosing-a-strategy}

对大多数应用而言，无论使用哪个打包器，默认值（`true`）都是合适的选择：它合并 CSS 以减少请求。只有存在特定原因时，才需要采用其他策略。

在 Turbopack 中，原因通常是性能。切换到 `graph` 可调节跨路由共享 CSS 的方式，减少路由下载却未使用的 CSS，代价是更多请求（参见[平衡请求与分组](#balancing-requests-and-grouping)）。

在 webpack 中，原因通常是正确性。如果遇到意外的 CSS 行为，请切换到 `'strict'`。例如，在不同文件中以不同 `import` 顺序导入 `a.css` 和 `b.css`（a 在 b 前，或 b 在 a 前），`true` 会以任意顺序合并它们，并假定二者之间没有依赖；如果 `b.css` 依赖 `a.css`，`'strict'` 会阻止合并并按导入顺序加载它们，代价是更多 chunk 和请求。使用 `false` 可彻底禁用合并。

## 调试路由实际使用的 CSS {#debugging-what-a-route-actually-uses}

虽然一定量未使用的 CSS 是可以接受的，大多数应用也无需调整，但仍值得控制阻塞渲染的 CSS。[Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/unused-css-rules) 将其标记为 **Reduce unused CSS（减少未使用的 CSS）** 优化项，并估算可节省的大小；Chrome DevTools 的 [Coverage 面板](https://developer.chrome.com/docs/devtools/coverage)会按样式表展示信息，其中使用情况条用绿色显示每个样式表中已应用的 CSS，用灰色显示未使用的 CSS。

阅读报告时，要留意仅在交互时生效的样式，例如 `:hover`、`:focus`，或由 JavaScript 为菜单、模态框切换的 class，因为在触发这些样式之前，Coverage 会将它们计为未使用。

这些未使用的 CSS 来自两种情况之一。一种是路由导入的样式表中存在永远不会使用的 CSS，可以通过修改源码来修复：移除未使用的规则，或将它们移到只有需要这些规则的路由才会导入的样式表中（[CSS Modules](/zh-doc-nextjs/docs/app/getting-started/css/#css-modules) 将样式限定到导入它的组件，让这种处理自然实现）。

另一种情况是打包器将另一个样式表合并进当前路由加载的共享 chunk。这由[分块策略](#choosing-a-strategy)控制。在 Turbopack 中，[`graph` 模式](#balancing-requests-and-grouping)可让你微调 CSS 合并的积极程度。

## 平衡请求与分组 {#balancing-requests-and-grouping}

`graph` 策略将 CSS 分组为共享 chunk 以减少请求。使用字符串形式启用它，即使用默认调节值：

```tsx filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig = {
  experimental: {
    cssChunking: 'graph',
  },
} satisfies NextConfig

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    cssChunking: 'graph',
  },
}

module.exports = nextConfig
```

若要调节这一平衡，请改为传入对象。`requestCost` 和 `weightDistribution` 均为可选项，因此只需包含希望修改的一项：

```tsx filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig = {
  experimental: {
    cssChunking: {
      type: 'graph',
      requestCost: 100000,
      weightDistribution: 0.1,
    },
  },
} satisfies NextConfig

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    cssChunking: {
      type: 'graph',
      requestCost: 100000,
      weightDistribution: 0.1,
    },
  },
}

module.exports = nextConfig
```

- **`requestCost`**（默认 `20000`）：每增加一次 CSS 请求的估算成本，以字节计。较大的值倾向于更少、更大的共享 chunk，从而减少整体请求数。
- **`weightDistribution`**（默认 `0.1`）：控制共享 chunk 的成本如何在加载它的各个路由间分配，并根据每条路由导入的 CSS 量来加权。`0` 表示所有路由权重相同；较高的值会赋予导入较少 CSS 的路由更高权重，于是算法优先照顾 CSS 较少的路由，假定额外 CSS 对大型路由的影响较不明显。

### `graph` 如何决定合并哪些文件 {#how-graph-decides-what-to-merge}

将 CSS 合并成共享 chunk 本来就是默认值（`true`）所做的事情；`graph` 只是让你控制合并与拆分之间的界限。

假设有两条路由共享一份样式表：

```txt
/a → [shared.css, only-a.css]
/b → [shared.css]
```

这里 `/b` 从未导入 `only-a.css`，因此需要做一个决定：将 `only-a.css` 保留在共享 chunk 中，还是让它独立成一个 chunk。

保持合并时，`/a` 可以通过一次请求加载自己的所有 CSS。代价是同样加载该共享 chunk 的 `/b` 也会下载它从未导入的 `only-a.css`。

将它拆分出来可以让 `/b` 避免下载这些字节，但此时 `/a` 必须发出两次请求。默认策略通过固定的启发式方式在两者间选择。

`requestCost` 选项用来让 `graph` 为这一取舍定价：多少未导入的 CSS 相当于一次额外请求。在 `only-a.css` 远低于 `requestCost` 时会保留合并；一旦它足够大、超过额外请求的代价，就拆分出来。

决定因素主要是合并会迫使某条路由下载的未导入 CSS 的大小，而不是它加入的共享 chunk 的大小。默认 `requestCost` 约为 20 KB，`only-a.css` 必须大致超过这一大小才值得独立成 chunk，所以小样式表会保持合并。

<details>

<summary>图算法概览</summary>

从总体上看，算法以单个 CSS 文件为处理单位。它从每条路由按顺序导入的 CSS 列表开始：

```txt
/dashboard  → [reset.css, theme.css, layout.css, dashboard.css]
/settings   → [reset.css, theme.css, layout.css, settings.css]
/login      → [reset.css, login.css]
```

然后构建加权图：两份 CSS 文件越多地被不同路由以相同顺序共同导入，它们之间的边权重就越高。算法将图展平为一条线，使经常共同出现的文件相邻，再放置将这条线划分成不同 chunk 的切分点，例如：

```txt
reset theme layout │ dashboard │ settings │ login
└──── chunk 1 ────┘   chunk 2     chunk 3    chunk 4
```

一条路由会加载所有包含其导入文件的 chunk，因此 `/dashboard` 加载 chunk 1 和 2，`/login` 则加载 chunk 1 和 4。

算法选择在何处切分 chunk，使所有路由的总下载成本尽可能低，并在字节数与请求数间平衡。它优化的是总成本，而非单独每条路由，所以，如果带来的整体成本较低，某条路由最终可能会携带一些从未导入的 CSS。这两个选项可控制权衡过程：

- **`requestCost`**：`reset.css`、`theme.css` 和 `layout.css` 共享一个 chunk，因此需要它们的路由只发出一次请求，而非三次。`requestCost` 是以字节衡量的一次请求的价格：提高它，算法会进行更多类似的合并，以更大的下载量换取更少请求；将其降低并趋近 `0`，算法会拆开更多 chunk，使路由下载的内容尽可能接近自身所导入的 CSS，但需要发出更多请求。
- **`weightDistribution`**：`/login` 只需要 chunk 1 中的 `reset.css`，却也会下载 `theme.css` 和 `layout.css`，因为它们共享该 chunk。此选项决定算法在多大程度上关注这一情况。设为 `0` 时，`/login` 和 `/dashboard` 权重相同，因此允许额外 CSS 一起下载；提高它后，像 `/login` 这样导入少量 CSS 的路由获得更高权重，算法会努力让这些路由免于下载从未导入的 CSS，代价是整体请求增多。

</details>
