---
title: "inlineCss"
slug: "docs/app/api-reference/config/next-config-js/inlineCss"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/inlineCss"
sourceHash: "562704ea32419b342eacee3832cf854af1b434f90411bc01bd3219f365f60288"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

## 使用方法 {#usage}

实验性地支持在 `<head>` 中内联 CSS。启用此标志后，所有通常会生成 `<link>` 标签的位置都将改为生成 `<style>` 标签。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    inlineCss: true,
  },
}

module.exports = nextConfig
```

## 权衡取舍 {#trade-offs}

- **启用**：如果使用原子化 CSS（例如 Tailwind），并且希望优化新访客首次加载的性能。
- **跳过**：如果常有回访用户，并希望他们受益于已缓存的样式表。

### 何时内联 CSS 有帮助 {#when-inline-css-helps}

通常，浏览器必须先下载 HTML、解析 HTML、发现 CSS 的 `<link>` 标签，再请求样式表，然后才能渲染页面。内联[消除了这一请求瀑布](https://web.dev/learn/performance/optimize-resource-loading#inline_critical_css)，使样式随 HTML 一同到达，浏览器因此可以立即渲染。

以下场景受益最明显：

- **首次访问的用户**：CSS 文件会阻塞渲染，内联能够消除首次访问者遇到的初始下载延迟。已有缓存样式表的回访者不会获得这项收益。
- **性能指标**：通过消除 CSS 文件的额外网络请求，内联可以显著改善[首次内容绘制（FCP）](https://web.dev/articles/fcp)和[最大内容绘制（LCP）](https://web.dev/articles/lcp)。
- **慢速连接**：对于高延迟网络上的用户，每个额外请求都会增加延迟。内联可以减少网络往返次数，在连接较慢时尤为重要。
- **原子化 CSS（Tailwind）**：实用工具优先的框架只生成实际使用的类，因此 CSS 体积保持较小。页面样式不会随着页面复杂度成比例增长，无论构建多少 UI，通常都很紧凑。这让内联变得可行，因为在获得性能收益的同时，不会显著增加 HTML 体积。

### 何时外部 CSS 更好 {#when-external-css-is-better}

内联样式无法与 HTML 分开缓存。每次加载页面都会重新下载相同的 CSS。

这一权衡在以下场景中尤其重要：

- **回访用户**：反复访问站点的用户可从缓存的外部样式表中获益。采用内联后，他们每次访问都要重新下载样式。
- **大型 CSS bundle**：外部样式表可以独立缓存，并在现代基础设施上高效加载。内联 CSS 会随每次 HTML 响应一同到达，增加[首字节时间（TTFB）](https://web.dev/articles/ttfb)，且浏览器无法单独缓存样式。这种权衡适用于较小的 CSS（例如 Tailwind 等原子化框架），但对较大的 bundle（例如 Bootstrap 或 Material UI 等组件库）会增加开销。
- **大量页面共享样式**：在一个页面中缓存的外部样式表可以加快到其他页面的导航。内联样式则无法提供跨页面缓存收益。

> **提示：**
>
> 此功能目前处于实验阶段，存在一些已知限制：
>
> - CSS 内联是全局应用的，无法逐页配置。
> - 初始页面加载时样式会重复，一份在 SSR 的 `<style>` 标签中，另一份在 RSC payload 中。
> - 导航到预渲染页面时，为避免重复，样式仍会使用 `<link>` 标签而不是内联 CSS。
> - 此功能在开发模式下不可用，仅适用于生产构建。
