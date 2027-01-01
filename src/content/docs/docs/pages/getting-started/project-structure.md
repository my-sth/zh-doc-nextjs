---
title: "项目结构与组织"
slug: "docs/pages/getting-started/project-structure"
original: "https://nextjs.org/docs/pages/getting-started/project-structure"
sourceHash: "376d70ae66f2fb3c13aa7fba0ef3f1a01c8f7896b39ae7eab7343ee1efa8a4ba"
---

本页概述 Next.js 中**所有**文件夹及文件约定，并提供组织项目的建议。

## 文件夹和文件约定 {#folder-and-file-conventions}

### 顶层文件夹 {#top-level-folders}

顶层文件夹用于组织应用代码和静态资源。

> **图示：** 路由段与路径段（1600×525，明暗主题图）。[查看官方原图所在章节](https://nextjs.org/docs/pages/getting-started/project-structure#top-level-folders)。

| 文件夹 | 说明 |
| --- | --- |
| [`app`](/zh-doc-nextjs/docs/app/) | App Router |
| [`pages`](/zh-doc-nextjs/docs/pages/building-your-application/routing/) | Pages Router |
| [`public`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) | 要提供的静态资源 |
| [`src`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/) | 可选的应用源码文件夹 |

### 顶层文件 {#top-level-files}

顶层文件用于配置应用、管理依赖、运行代理、集成监控工具以及定义环境变量。

| 文件 | 说明 |
| --- | --- |
| **Next.js** | |
| [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) | Next.js 配置文件 |
| [`package.json`](/zh-doc-nextjs/docs/app/getting-started/installation/#manual-installation) | 项目依赖与脚本 |
| [`instrumentation.ts`](/zh-doc-nextjs/docs/app/guides/instrumentation/) | OpenTelemetry 和监控插桩文件 |
| [`proxy.ts`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) | Next.js 请求代理 |
| [`.env`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 环境变量（不应纳入版本控制） |
| [`.env.local`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 本地环境变量（不应纳入版本控制） |
| [`.env.production`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 生产环境变量（不应纳入版本控制） |
| [`.env.development`](/zh-doc-nextjs/docs/app/guides/environment-variables/) | 开发环境变量（不应纳入版本控制） |
| [`eslint.config.mjs`](/zh-doc-nextjs/docs/app/api-reference/config/eslint/) | ESLint 配置文件 |
| `.gitignore` | Git 忽略的文件和文件夹 |
| [`next-env.d.ts`](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#next-envdts) | Next.js TypeScript 声明文件（不应纳入版本控制） |
| `tsconfig.json` | TypeScript 配置文件 |
| `jsconfig.json` | JavaScript 配置文件 |

### 文件约定 {#file-conventions}

| 文件 | 扩展名 | 说明 |
| --- | --- | --- |
| [`_app`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/) | `.js` `.jsx` `.tsx` | 自定义 App |
| [`_document`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-document/) | `.js` `.jsx` `.tsx` | 自定义 Document |
| [`_error`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#more-advanced-error-page-customizing) | `.js` `.jsx` `.tsx` | 自定义错误页面 |
| [`404`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#404-page) | `.js` `.jsx` `.tsx` | 404 错误页面 |
| [`500`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#500-page) | `.js` `.jsx` `.tsx` | 500 错误页面 |

### 路由 {#routes}

| 路径 | 扩展名 | 说明 |
| --- | --- | --- |
| **文件夹约定** | | |
| [`index`](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/#index-routes) | `.js` `.jsx` `.tsx` | 首页 |
| [`folder/index`](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/#index-routes) | `.js` `.jsx` `.tsx` | 嵌套页面 |
| **文件约定** | | |
| [`index`](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/#index-routes) | `.js` `.jsx` `.tsx` | 首页 |
| [`file`](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/) | `.js` `.jsx` `.tsx` | 嵌套页面 |

### 动态路由 {#dynamic-routes}

| 路径 | 扩展名 | 说明 |
| --- | --- | --- |
| **文件夹约定** | | |
| [`[folder]/index`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes) | `.js` `.jsx` `.tsx` | 动态路由段 |
| [`[...folder]/index`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes#catch-all-segments) | `.js` `.jsx` `.tsx` | 捕获所有路径的路由段 |
| [`[[...folder]]/index`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes#optional-catch-all-segments) | `.js` `.jsx` `.tsx` | 可选的捕获所有路径路由段 |
| **文件约定** | | |
| [`[file]`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes) | `.js` `.jsx` `.tsx` | 动态路由段 |
| [`[...file]`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes#catch-all-segments) | `.js` `.jsx` `.tsx` | 捕获所有路径的路由段 |
| [`[[...file]]`](https://nextjs.org/docs/pages/building-your-application/routing/dynamic-routes#optional-catch-all-segments) | `.js` `.jsx` `.tsx` | 可选的捕获所有路径路由段 |
