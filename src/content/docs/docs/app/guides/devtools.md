---
title: "如何使用 Next.js DevTools"
slug: "docs/app/guides/devtools"
original: "https://nextjs.org/docs/app/guides/devtools"
sourceHash: "12fea389c0111eaf7930b548366bac2844e129f76b8e6c4a41ec35645862f750"
---

Next.js DevTools 帮助你在运行 `next dev` 时检查错误、路由信息和加载状态。其开发指示器默认出现在应用左下角。

## 打开 DevTools {#open-devtools}

启动 `next dev` 后，**Next.js DevTools 按钮**显示为圆形 **N** 标志：

> 图例：默认的 Next.js 开发指示器，是圆形 N 按钮。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#open-devtools)。

点击 Next.js DevTools 按钮打开菜单；如果徽章遮挡应用中的控件，也可将其拖到另一角落。Next.js 编译或渲染期间，按钮旁会显示状态文本。

## 探索菜单 {#explore-the-menu}

DevTools 菜单提供路由信息、调试工具和 Preferences（偏好设置）：

> 图例：DevTools 菜单，从上到下为 Bundler、Cache Components、Navigation Inspector、Route Info 和 Preferences。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#explore-the-menu)。

上图中的菜单项从上到下如下：

| 菜单项 | 功能 |
| --- | --- |
| **Bundler**（打包器） | 显示运行应用所用的打包器，例如 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/)。 |
| **Cache Components**（缓存组件） | 确认已启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/)。 |
| **Navigation Inspector**（导航检查器） | 暂停页面加载和导航，从而检查加载状态。参见[导航检查器演练](/zh-doc-nextjs/docs/app/guides/instant-navigation/#visualize-loading-states-with-the-nextjs-devtools)。 |
| **Route Info**（路由信息） | 显示当前路由的布局和页面。可以在编辑器中打开文件，或预览现有的 loading、error 和 not-found 边界。清除预览可以恢复正常渲染。 |
| **Preferences**（偏好设置） | 打开外观、指示器可见性和开发服务器设置。可在此通过 **Show indicator** 隐藏指示器。 |

部分菜单项仅在相关情况下出现，顺序如下：

- 最顶部的 **Diagnostics**（诊断）显示红色 Issue（问题）及琥珀色 Insight（提示）计数。有错误时打开 Issues，否则打开 Insights。参见[问题和提示](#issues-and-insights)。
- 位于 **Bundler** 上方的 **Route**（路由）在关闭 Cache Components 时显示 Static 或 Dynamic。参见[路由信息](#route-information)。
- 位于 **Navigation Inspector** 下方的 **Request Insights**（请求洞察），在启用 `experimental.requestInsights` 时显示请求时间线、服务端 fetch 及缓存活动。Agent 可以使用 [MCP 运行时工具](/zh-doc-nextjs/docs/app/guides/mcp/#runtime-tools)读取这些数据。
- 位于 **Route Info** 上方的 **Cache**（缓存）解释 **Disabled** 或 **Cold** 缓存状态。Disabled 表示加载绕过缓存，例如强制刷新后；Cold 表示此次加载填充了空缓存，重新加载即可查看缓存预热后的加载顺序。

Navigation Inspector、Request Insights 和 Route Info 可在 App Router 使用。Navigation Inspector 要求启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。

### 路由信息 {#route-information}

未使用 Cache Components 时，对于[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)路由，**Route** 显示 **Static**；对于[请求时渲染](/zh-doc-nextjs/docs/app/glossary/#dynamic-rendering)的路由，显示 **Dynamic**。点击菜单项查看解释，也可运行 [`next build --debug`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-build-options) 检查构建输出。

如果你预期的是静态路由：

- **App Router**：检查[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis) 和[未缓存的数据请求](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)。路由需要请求时渲染时，可以使用 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 或 [`Suspense`](https://react.dev/reference/react/Suspense) [流式交付内容](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#streaming)。
- **Pages Router**：使用 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 或 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/) 的页面为动态页面。

使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时会隐藏 Static/Dynamic 项，因为同一路由可以组合预渲染与请求时内容。使用 Navigation Inspector 检查加载状态。

## 问题和提示 {#issues-and-insights}

当 Next.js 有信息需要报告时，指示器会展开。**Issues** 显示应用中的错误。**Insights** 显示建议，例如启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 的应用中，未缓存的数据阻塞导航时。

> 图例：DevTools 徽章，从左到右为 DevTools 按钮、2 个 Issue、1 个 Insight 和收起箭头。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#issues-and-insights)。

选择计数可在诊断面板中打开对应标签页。也可以从 DevTools 菜单中的 **Diagnostics** 打开面板。

> **提示：** Next.js 在后台[验证导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/#validate-instant-navigation)，因此 Insight 可能在页面已可见之后才出现。如果在测试预期的 Insight，请等待 **Insights** 徽章或浏览器控制台中的消息。运行 `next dev` 的终端也会记录消息。

### 诊断面板内部 {#inside-the-diagnostics-panel}

使用面板顶部的箭头或左右方向键在报告之间切换。右上角显示 Next.js 版本和打包器。

> 图例：一条 Issue 显示高亮的出错行、Open in Editor 按钮，以及隐藏了忽略列表中调用帧的调用栈。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#inside-the-diagnostics-panel)。

DevTools 按收到的顺序列出运行时 Issue，包括浏览器中未处理的 Promise 拒绝。如果多个 Issue 同时出现，最先看到的可能只是症状。例如，[水合不匹配](https://nextjs.org/docs/messages/react-hydration-error)之后，React 可能在客户端重新渲染受影响的树，同时针对内联 `<script>` 发出警告。修复不匹配可清除这两条消息。

- **错误消息及工具栏：** **Copy Error Info** 复制消息和可用的堆栈跟踪、代码片段。书本图标用于打开相关文档（如果可用）。要在 [Chrome 中调试服务端](/zh-doc-nextjs/docs/app/guides/debugging/#inspect-server-errors-with-browser-devtools)，使用 Node.js 图标附加 inspector，然后点击图标复制 DevTools URL。
- **源代码：** DevTools 能定位源代码时会高亮相关行。选择 **Open in Editor** 跳转到项目中的该行。导航洞察也可以在代码片段下方显示[修复建议卡片](#fix-cards-in-navigation-insights)。
- **调用栈：** 每个帧展示一次函数调用。可点击其编辑器图标打开源代码，或选择帧计数旁的 **Show** 以包含依赖中被忽略的调用。如果某错误使用 `cause` 包装了另一个错误，请在 **Caused by** 下查看原始消息及调用栈。

#### 导航洞察中的修复建议卡片 {#fix-cards-in-navigation-insights}
当[即时导航验证](/zh-doc-nextjs/docs/app/guides/instant-navigation/#validate-instant-navigation)发现阻塞操作时，查看源代码下方的 **Ways to fix this**（修复方法）。卡片取决于路由被何种操作阻塞。例如，如果请求需要新鲜数据，**Stream** 允许页面的其余部分在其加载期间继续渲染。如果可以复用结果，则选择 **Cache**。

| 卡片 | 修复示意 |
| --- | --- |
| **Stream**：[包裹在 Suspense 中或移入 Suspense](https://nextjs.org/docs/messages/blocking-prerender-dynamic#wrap-in-or-move-into-suspense) | `<Suspense fallback={…}>`、`<DataChild />`、`</Suspense>` |
| **Cache**：[缓存组件或数据](https://nextjs.org/docs/messages/blocking-prerender-dynamic#cache-the-component-or-data) | `async function Posts() {`、`"use cache"`、`return <List items={…} />` |

点击卡片阅读相应演练。面板中的 **Copy prompt** 会复制该修复的指令与诊断详情，以便分享给编程 Agent。参见[即时导航演练](/zh-doc-nextjs/docs/app/guides/instant-navigation/#fixing-a-navigation-that-blocks)中同时使用流式传输与缓存的示例，或者浏览[验证消息](https://nextjs.org/docs/messages/instant-navigation-validation)。

### 收起徽章 {#collapse-the-badge}

点击徽章末尾的箭头（‹），将其收起为带有诊断计数的 DevTools 按钮：

> 图例：收起后的红色 N 徽章，带有诊断计数。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#collapse-the-badge)。

收起后的计数包含 Issues 和 Insights。例如，一个 Issue 和一个 Insight 显示计数 **2**。再次点击 Next.js DevTools 按钮展开徽章，然后点击 **Issues** 或 **Insights** 重新打开相应标签页。

当空闲指示器[被隐藏](#show-indicator)时，**×** 会取代箭头，并关闭诊断徽章，直到出现新的诊断。构建错误在修复之前仍可访问。

## 移动徽章 {#move-the-badge}

关闭所有打开的 DevTools 面板，然后将徽章拖到另一个角落。也可以在 Preferences 中的 [**Position**](#position) 选择角落。要为项目设置初始角落，可以配置 [`devIndicators.position`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/#position)。

在浏览器自动化中，请收起或移动遮挡操作的徽章，而不是设置 `instant = false`，因为该设置会禁用路由的即时导航验证。例如在 Playwright 中：

```ts filename="tests/navigation.spec.ts"
const collapse = page.getByRole('button', { name: 'Collapse badge' })
if (await collapse.isVisible()) {
  await collapse.click()
}
```

## 偏好设置 {#preferences}

从菜单中打开 **Preferences**。每个 **?** 链接到本指南对应的章节。

> 图例：偏好设置面板包含 Appearance、Indicator 和 Dev server 设置。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#preferences)。

下列设置按面板从上到下排列。

### 主题 {#theme}

在 **Appearance** 下，为 DevTools 选择 **System**、**Light** 或 **Dark**（跟随系统、浅色或深色）。

### 位置 {#position}

为徽章选择四个角落之一。拖动徽章也会更新同一项设置。参见 [`devIndicators.position`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/#position)，了解如何在 `next.config` 中配置初始角落。

### 大小 {#size}

选择 **Small**、**Medium** 或 **Large**（小、中、大）缩放徽章及 DevTools 面板。

### 显示指示器 {#show-indicator}

在 **Indicator** 下关闭 **Show indicator**，可隐藏空闲徽章并关闭当前诊断。新错误和 Insight 仍会出现，构建错误仍可访问。

> 图例：指示器隐藏的确认提示，包含 Undo 按钮和重启开发服务器的说明。[在官方原文查看图像（含浅色与深色版本）](https://nextjs.org/docs/app/guides/devtools#show-indicator)。

点击临时确认提示中的 **Undo** 恢复指示器；也可使用[已录制的快捷键](#keyboard-shortcut)或重启开发服务器。若出现新的诊断，打开 **DevTools → Preferences** 并重新打开 **Show indicator**。

隐藏效果会持续到开发服务器重启或一天之后。在此时间之后重新加载页面，即可再次显示指示器。若要通过配置隐藏空闲指示器，设置 [`devIndicators: false`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/#hide-the-indicator)。更改该设置即可恢复项目的空闲指示器。

### 键盘快捷键 {#keyboard-shortcut}

通过 **Shortcut** 显示或隐藏指示器。浏览器会为此应用保存快捷键。如果升级 Next.js 后快捷键失效，请在 **DevTools → Preferences** 中重新录制。

1. 点击 **Record shortcut**。字段变为 **Press shortcut…**。
2. 按下喜欢的组合键。字段会显示按键，并短暂显示 **Saved**。
3. 点击字段外部。按录制的按键隐藏指示器，然后再次按下以显示它。

点击保存的组合键录制替代快捷键，也可点击其 **×** 清除。没有录制快捷键时，隐藏确认提示会提示通过重启开发服务器恢复指示器。

### 重启开发服务器 {#restart-dev-server}

在 **Dev server** 下点击 **Restart**，从浏览器重启服务器。这会保留打包器缓存。

### 重置打包器缓存 {#reset-bundler-cache}

点击 **Reset**，清除打包器文件系统缓存，并重启开发服务器。旧错误持续存在或修改未生效时，可以使用此功能。此选项仅对支持持久化缓存的打包器可用。

## 接下来 {#next-steps}

配置开发指示器并检查应用的行为。

- [devIndicators](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/devIndicators/)
- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)
- [调试](/zh-doc-nextjs/docs/app/guides/debugging/)
