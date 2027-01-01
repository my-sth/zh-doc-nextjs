---
title: "拦截路由（Intercepting Routes）"
slug: "docs/app/api-reference/file-conventions/intercepting-routes"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes"
sourceHash: "304ad389c7ee2b16abbf0796af164df0fb65a0689bbb9dea893f8cbd3d008ab4"
---

拦截路由允许你在当前布局中加载应用其他部分的路由。当你希望在用户不切换到另一个上下文的情况下展示某个路由内容时，这种路由模式就很有用。

例如，在动态消息列表中点击一张照片时，可以在覆盖列表的模态框中展示照片。在这种情况下，Next.js 拦截 `/photo/123` 路由，遮蔽 URL，并将其覆盖在 `/feed` 上。

:::info[原文图示]
拦截路由的软导航（soft navigation）。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes)。
:::

然而，当通过点击可分享的 URL 导航到照片或刷新页面时，应当渲染完整的照片页面，而不是模态框。此时不应发生路由拦截。

:::info[原文图示]
拦截路由的硬导航（hard navigation）。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes)。
:::

## 约定 {#convention}

拦截路由可以使用 `(..)` 约定来定义。它类似于相对路径约定 `../`，但作用于路由片段。

你可以使用：

- `(.)` 匹配**同一层级**的片段。
- `(..)` 匹配**向上一层**的片段。
- `(..)(..)` 匹配**向上两层**的片段。
- `(...)` 从**根 `app` 目录**匹配片段。

例如，可以创建一个 `(..)photo` 目录，来从 `feed` 片段内部拦截 `photo` 片段。

:::info[原文图示]
拦截路由的文件夹结构。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes#convention)。
:::

> **提示：** `(..)` 约定以*路由片段*为基准，而非文件系统。例如，它不会将[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)中的 `@slot` 文件夹视为一个层级。

## 示例 {#examples}

### 模态框 {#modals}

拦截路由可以与[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)结合使用来创建模态框。这样可以解决构建模态框时的常见难题，例如：

- 使模态框内容**可以通过 URL 分享**。
- 刷新页面时**保留上下文**，而不是关闭模态框。
- 后退导航时**关闭模态框**，而不是跳转到上一个路由。
- 前进导航时**重新打开模态框**。

考虑下面的 UI 模式：用户可以使用客户端导航从图库打开照片模态框，或者通过可分享的 URL 直接导航到照片页面：

:::info[原文图示]
拦截路由的照片模态框示例。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes#modals)。
:::

在上面的示例中，通往 `photo` 片段的路径可以使用 `(..)` 匹配器，因为 `@modal` 是插槽，而**不是**一个片段。也就是说，虽然从文件系统看 `photo` 路由位于向上两层的位置，但从片段层级看，它只位于向上一层。

参阅[并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#modals)文档，了解分步示例，也可以参阅我们的[图库示例](https://github.com/nextjs/nextgram)。

> **提示：**
>
> - 其他示例还包括：在顶部导航栏中打开登录模态框，同时提供专门的 `/login` 页面；或在侧边模态框中打开购物车。

## 下一步 {#next-steps}

了解如何使用拦截路由和并行路由创建模态框。

- [并行路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/)：在同一布局中同时渲染多个可独立导航的路由。
