---
title: "项目结构与组织"
slug: "docs/app/getting-started/project-structure"
original: "https://nextjs.org/docs/app/getting-started/project-structure"
sourceHash: "68db189c61c1eba56379778f3ab6e1dd73c989502247186edc0b6ae197339394"
---

本页概述 Next.js 中**所有**文件夹和文件的约定，并提供项目组织方面的建议。

## 文件夹与文件约定 {#folder-and-file-conventions}

### 顶层文件夹 {#top-level-folders}

顶层文件夹用于组织应用代码与静态资源。

[查看官方图例：路由片段与 URL 路径片段的对应关系](https://nextjs.org/docs/app/getting-started/project-structure#top-level-folders)。

| 文件夹 | 用途 |
| --- | --- |
| [`app`](/zh-doc-nextjs/docs/app/) | App Router |
| [`pages`](/zh-doc-nextjs/docs/pages/building-your-application/routing/) | Pages Router |
| [`public`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) | 对外提供的静态资源 |
| [`src`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/) | 可选的应用源代码目录 |

### 顶层文件 {#top-level-files}

顶层文件用于配置应用、管理依赖、运行代理、集成监控工具以及定义环境变量。

| 文件 | 用途 |
| --- | --- |
| **Next.js** | |
| [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) | Next.js 配置文件 |
| [`package.json`](/zh-doc-nextjs/docs/app/getting-started/installation/#manual-installation) | 项目依赖与脚本 |
| [`instrumentation.ts`](/zh-doc-nextjs/docs/app/guides/instrumentation/) | OpenTelemetry 与监测文件 |
| [`proxy.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) | Next.js 请求代理 |
| [`.env`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 环境变量（不应纳入版本控制） |
| [`.env.local`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 本地环境变量（不应纳入版本控制） |
| [`.env.production`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 生产环境变量（不应纳入版本控制） |
| [`.env.development`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 开发环境变量（不应纳入版本控制） |
| [`eslint.config.mjs`](/zh-doc-nextjs/docs/app/api-reference/config/eslint/) | ESLint 配置文件 |
| `.gitignore` | Git 忽略的文件和文件夹 |
| [`next-env.d.ts`](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#next-envdts) | Next.js 的 TypeScript 声明文件（不应纳入版本控制） |
| `tsconfig.json` | TypeScript 配置文件 |
| `jsconfig.json` | JavaScript 配置文件 |

### 路由文件 {#routing-files}

添加 `page` 来公开路由，使用 `layout` 提供页头、导航或页脚等共享 UI，使用 `loading` 提供骨架屏，使用 `error` 提供错误边界，使用 `route` 提供 API。

| 文件 | 扩展名 | 用途 |
| --- | --- | --- |
| [`layout`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/) | `.js` `.jsx` `.tsx` | 布局 |
| [`page`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) | `.js` `.jsx` `.tsx` | 页面 |
| [`loading`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) | `.js` `.jsx` `.tsx` | 加载状态 UI |
| [`not-found`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/not-found/) | `.js` `.jsx` `.tsx` | 未找到页面的 UI |
| [`error`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/) | `.js` `.jsx` `.tsx` | 错误 UI |
| [`global-error`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/#global-error) | `.js` `.jsx` `.tsx` | 全局错误 UI |
| [`route`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) | `.js` `.ts` | API 端点 |
| [`template`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/template/) | `.js` `.jsx` `.tsx` | 重新渲染的布局 |
| [`default`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/default/) | `.js` `.jsx` `.tsx` | 并行路由的回退页面 |

### 嵌套路由 {#nested-routes}

文件夹定义 URL 片段。文件夹的嵌套形成路由片段的嵌套。每一层的布局包裹其子片段。只有存在 `page` 或 `route` 文件时，路由才会公开。

| 路径 | URL 模式 | 说明 |
| --- | --- | --- |
| `app/layout.tsx` | — | 根布局包裹所有路由 |
| `app/blog/layout.tsx` | — | 包裹 `/blog` 及其后代路由 |
| `app/page.tsx` | `/` | 公开路由 |
| `app/blog/page.tsx` | `/blog` | 公开路由 |
| `app/blog/authors/page.tsx` | `/blog/authors` | 公开路由 |

### 动态路由 {#dynamic-routes}

利用方括号将路由片段参数化。`[segment]` 表示单个参数，`[...segment]` 表示捕获所有后续片段，`[[...segment]]` 表示可选的捕获所有后续片段。通过 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) prop 访问这些值。

| 路径 | URL 模式 |
| --- | --- |
| `app/blog/[slug]/page.tsx` | `/blog/my-first-post` |
| `app/shop/[...slug]/page.tsx` | `/shop/clothing`、`/shop/clothing/shirts` |
| `app/docs/[[...slug]]/page.tsx` | `/docs`、`/docs/layouts-and-pages`、`/docs/api-reference/use-router` |

### 路由组和私有文件夹 {#route-groups-and-private-folders}

使用路由组 [`(group)`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-groups/#convention) 组织代码而不改变 URL；使用私有文件夹 [`_folder`](#private-folders) 将不可路由的文件放在相邻位置。

| 路径 | URL 模式 | 说明 |
| --- | --- | --- |
| `app/(marketing)/page.tsx` | `/` | URL 省略组名 |
| `app/(shop)/cart/page.tsx` | `/cart` | 在 `(shop)` 内共享布局 |
| `app/blog/_components/Post.tsx` | — | 不可路由，可安全放置 UI 辅助组件 |
| `app/blog/_lib/data.ts` | — | 不可路由，可安全放置工具函数 |

### 并行路由与拦截路由 {#parallel-and-intercepted-routes}

这些特性适用于特定的 UI 模式，例如基于插槽的布局或模态框路由。

使用 `@slot` 为父布局渲染的命名插槽定义名称。使用拦截模式在不改变 URL 的情况下，在当前布局中渲染另一个路由，例如在列表上方以模态框显示详情页面。

| 模式（文档） | 含义 | 典型使用场景 |
| --- | --- | --- |
| [`@folder`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/parallel-routes/#slots) | 命名插槽 | 侧边栏 + 主内容 |
| [`(.)folder`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/#convention) | 拦截同级路由 | 以模态框预览同级路由 |
| [`(..)folder`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/#convention) | 拦截上一级路由 | 将父级的子路由以覆盖层形式打开 |
| [`(..)(..)folder`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/#convention) | 拦截上两级路由 | 深层嵌套覆盖层 |
| [`(...)folder`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/#convention) | 从根路由拦截 | 在当前视图显示任意路由 |

### 元数据文件约定 {#metadata-file-conventions}

#### 应用图标 {#app-icons}

| 文件 | 扩展名 | 用途 |
| --- | --- | --- |
| [`favicon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#favicon) | `.ico` | Favicon 文件 |
| [`icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#icon) | `.ico` `.jpg` `.jpeg` `.png` `.svg` | 应用图标文件 |
| [`icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#generate-icons-using-code-js-ts-tsx) | `.js` `.ts` `.tsx` | 生成应用图标 |
| [`apple-icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#apple-icon) | `.jpg` `.jpeg` `.png` | Apple 应用图标文件 |
| [`apple-icon`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#generate-icons-using-code-js-ts-tsx) | `.js` `.ts` `.tsx` | 生成 Apple 应用图标 |

#### Open Graph 与 Twitter 图片 {#open-graph-and-twitter-images}

| 文件 | 扩展名 | 用途 |
| --- | --- | --- |
| [`opengraph-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#opengraph-image) | `.jpg` `.jpeg` `.png` `.gif` | Open Graph 图片文件 |
| [`opengraph-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#generate-images-using-code-js-ts-tsx) | `.js` `.ts` `.tsx` | 生成 Open Graph 图片 |
| [`twitter-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#twitter-image) | `.jpg` `.jpeg` `.png` `.gif` | Twitter 图片文件 |
| [`twitter-image`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#generate-images-using-code-js-ts-tsx) | `.js` `.ts` `.tsx` | 生成 Twitter 图片 |

#### SEO {#seo}

| 文件 | 扩展名 | 用途 |
| --- | --- | --- |
| [`sitemap`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/#sitemap-files-xml) | `.xml` | Sitemap 文件 |
| [`sitemap`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/#generating-a-sitemap-using-code-js-ts) | `.js` `.ts` | 生成 Sitemap |
| [`robots`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/#static-robotstxt) | `.txt` | Robots 文件 |
| [`robots`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/#generate-a-robots-file) | `.js` `.ts` | 生成 Robots 文件 |

## 组织项目 {#organizing-your-project}

Next.js **不强制规定**如何组织项目文件以及如何就近放置相关文件。不过，它提供了一些特性来帮助你组织项目。

### 组件层级 {#component-hierarchy}

特殊文件中定义的组件按照特定层级渲染：

- `layout.js`
- `template.js`
- `error.js`（React 错误边界）
- `loading.js`（React Suspense 边界）
- `not-found.js`（用于“未找到”UI 的 React 错误边界）
- `page.js` 或嵌套的 `layout.js`

[查看官方图例：文件约定的组件层级](https://nextjs.org/docs/app/getting-started/project-structure#component-hierarchy)。

在嵌套路由中，组件会递归渲染，也就是说，一个路由片段的组件会嵌套在其父路由片段的组件**内部**。

[查看官方图例：嵌套文件约定的组件层级](https://nextjs.org/docs/app/getting-started/project-structure#component-hierarchy)。

### 文件就近放置（Colocation） {#colocation}

在 `app` 目录中，嵌套文件夹定义路由结构。每个文件夹代表一个路由片段，映射到 URL 路径中的对应片段。

不过，即使路由结构由文件夹定义，一个路由片段在添加 `page.js` 或 `route.js` 文件之前也**不能公开访问**。

[查看官方图例：添加 page.js 或 route.js 前不可公开访问](https://nextjs.org/docs/app/getting-started/project-structure#colocation)。

而且，即使路由已经可以公开访问，也只有 `page.js` 或 `route.js` **返回的内容**会发送给客户端。

[查看官方图例：page.js 与 route.js 如何公开路由](https://nextjs.org/docs/app/getting-started/project-structure#colocation)。

这意味着可以在 `app` 目录中的路由片段内**安全地就近放置项目文件**，而不用担心它们意外变成可访问的路由。

[查看官方图例：就近放置的项目文件不会成为路由](https://nextjs.org/docs/app/getting-started/project-structure#colocation)。

> **提示：** 虽然你**可以**在 `app` 内就近放置项目文件，但并**非必须**。如果你更喜欢，也可以[将它们放在 `app` 目录之外](#store-project-files-outside-of-app)。

### 私有文件夹 {#private-folders}

在文件夹名称前加上下划线即可创建私有文件夹：`_folderName`。

这表示文件夹属于私有实现细节，不应纳入路由系统，从而**将该文件夹及其所有子文件夹**排除在路由之外。

[查看官方图例：使用私有文件夹的目录结构](https://nextjs.org/docs/app/getting-started/project-structure#private-folders)。

由于 `app` 中的文件默认就可以[安全地就近放置](#colocation)，因此并非必须使用私有文件夹。不过，私有文件夹有助于：

- 分离 UI 逻辑与路由逻辑。
- 在项目和 Next.js 生态中一致地组织内部文件。
- 在代码编辑器中对文件排序和分组。
- 避免与未来 Next.js 文件约定可能发生的命名冲突。

> **提示：**
>
> - 虽然框架没有这样的约定，但也可以考虑用相同的下划线命名方式，将私有文件夹之外的文件标记为“私有”。
> - 要创建以下划线开头的 URL 片段，可以在文件夹名称前加上 `%5F`（下划线的 URL 编码）：`%5FfolderName`。
> - 如果不使用私有文件夹，了解 Next.js 的[特殊文件约定](#routing-files)有助于避免意外的命名冲突。

### 路由组 {#route-groups}

用圆括号包住文件夹名称即可创建路由组：`(folderName)`。

这表示文件夹用于组织项目，**不应出现在**路由的 URL 路径中。

[查看官方图例：使用路由组的目录结构](https://nextjs.org/docs/app/getting-started/project-structure#route-groups)。

路由组适用于：

- 按网站分区、用途或团队组织路由，例如营销页面、管理页面等。
- 在同一路由片段层级启用嵌套布局：
  - [在同一片段创建多个嵌套布局，包括多个根布局](#creating-multiple-root-layouts)
  - [为公共片段中的一部分路由添加布局](#opting-specific-segments-into-a-layout)

### `src` 文件夹 {#src-folder}

Next.js 支持在可选的 [`src` 文件夹](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/)中存放应用代码（包括 `app`）。这样可以将应用代码与大多位于项目根目录的配置文件分离。

[查看官方图例：带有 src 文件夹的目录结构](https://nextjs.org/docs/app/getting-started/project-structure#src-folder)。

## 示例 {#examples}

下面概述几种常见的组织策略。最重要的是选择适合你和团队的策略，并在整个项目中保持一致。

> **提示：** 以下示例中的 `components` 和 `lib` 只是通用的占位目录名称，在框架中没有特殊含义。你的项目可以采用其他名称，例如 `ui`、`utils`、`hooks`、`styles` 等。

### 将项目文件放在 `app` 之外 {#store-project-files-outside-of-app}

这种策略将全部应用代码放在**项目根目录**的共享文件夹内，仅将 `app` 目录用于路由。

[查看官方图例：项目文件位于 app 之外](https://nextjs.org/docs/app/getting-started/project-structure#store-project-files-outside-of-app)。

### 将项目文件放在 `app` 内的顶层文件夹中 {#store-project-files-in-top-level-folders-inside-of-app}

这种策略将全部应用代码放在 **`app` 目录根部**的共享文件夹内。

[查看官方图例：项目文件位于 app 内部](https://nextjs.org/docs/app/getting-started/project-structure#store-project-files-in-top-level-folders-inside-of-app)。

### 按功能或路由拆分项目文件 {#split-project-files-by-feature-or-route}

这种策略将全局共享的应用代码放在 `app` 根目录，并将更具针对性的应用代码**拆分**到使用它们的路由片段中。

[查看官方图例：按功能或路由拆分项目文件](https://nextjs.org/docs/app/getting-started/project-structure#split-project-files-by-feature-or-route)。

### 组织路由但不影响 URL 路径 {#organize-routes-without-affecting-the-url-path}

要在不影响 URL 的情况下组织路由，可以创建一个路由组，将相关路由放在一起。圆括号内的文件夹名称会从 URL 中省略（例如 `(marketing)` 或 `(shop)`）。

[查看官方图例：使用路由组组织路由](https://nextjs.org/docs/app/getting-started/project-structure#organize-routes-without-affecting-the-url-path)。

即便 `(marketing)` 和 `(shop)` 中的路由属于相同 URL 层级，也可以在各自的文件夹内添加 `layout.js`，为每个组创建不同的布局。这些布局会嵌套在已有的应用布局内。

[查看官方图例：具有多个布局的路由组](https://nextjs.org/docs/app/getting-started/project-structure#organize-routes-without-affecting-the-url-path)。

### 让特定路由片段采用一个布局 {#opting-specific-segments-into-a-layout}

要让特定路由使用一个布局，可以创建新的路由组（例如 `(shop)`），并将共享该布局的路由（例如 `account` 和 `cart`）移入组内。组外的路由（例如 `checkout`）不会共享此布局。

[查看官方图例：选择性采用布局的路由组](https://nextjs.org/docs/app/getting-started/project-structure#opting-specific-segments-into-a-layout)。

### 为特定路由选择加载骨架屏 {#opting-for-loading-skeletons-on-a-specific-route}

要通过 `loading.js` 文件将[加载骨架屏](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)应用到特定路由，可以创建新的路由组（例如 `/(overview)`），然后将 `loading.tsx` 放入该路由组。

[查看官方图例：路由组内包含 loading.tsx 与 page.tsx](https://nextjs.org/docs/app/getting-started/project-structure#opting-for-loading-skeletons-on-a-specific-route)。

这样，`loading.tsx` 只会应用于 dashboard → overview 页面，而不是所有 dashboard 页面，同时不影响 URL 路径结构。

### 创建多个根布局 {#creating-multiple-root-layouts}

要创建多个[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，移除顶层 `layout.js` 文件，然后在每个路由组中添加 `layout.js` 文件。这适用于将应用划分为具有完全不同 UI 或体验的区域。每个根布局都需要添加 `<html>` 和 `<body>` 标签。

[查看官方图例：具有多个根布局的路由组](https://nextjs.org/docs/app/getting-started/project-structure#creating-multiple-root-layouts)。

在上面的示例中，`(marketing)` 与 `(shop)` 都拥有自己的根布局。
