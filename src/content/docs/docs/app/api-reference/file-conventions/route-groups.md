---
title: "路由组"
slug: "docs/app/api-reference/file-conventions/route-groups"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-groups"
sourceHash: "8c926fb6917138bfd3b0f922cdb91f47d8946decd493f81335518061fe70626b"
---

路由组（Route Groups）是一种文件夹约定，可以让你按照类别或团队组织路由。

## 约定 {#convention}

将文件夹名称用圆括号包裹起来即可创建路由组：`(folderName)`。

这个约定表示该文件夹仅用于组织代码，**不应包含**在路由的 URL 路径中。

:::info[原文图示]
使用路由组的示例文件夹结构。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#convention)。
:::

## 使用场景 {#use-cases}

- 按照团队、关注点或功能组织路由。
- 定义多个[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)。
- 让特定路由段共享布局，而其他路由段不共享该布局。

## 注意事项 {#caveats}

- **整页加载**：如果在使用不同根布局的路由之间导航，就会触发整页重新加载。例如，从使用 `app/(shop)/layout.js` 的 `/cart` 导航到使用 `app/(marketing)/layout.js` 的 `/blog`。这**仅**适用于多个根布局的情况。
- **路径冲突**：不同组中的路由不应解析为相同的 URL 路径。例如，`(marketing)/about/page.js` 和 `(shop)/about/page.js` 都会解析为 `/about`，从而导致错误。
- **顶层根布局**：如果使用多个根布局且没有顶层的 `layout.js` 文件，请确保主页路由（`/`）定义在其中一个路由组内，例如 `app/(marketing)/page.js`。
