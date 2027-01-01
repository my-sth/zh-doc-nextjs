---
title: "API 参考"
slug: "docs/pages/api-reference/adapters/api-reference"
original: "https://nextjs.org/docs/pages/api-reference/adapters/api-reference"
sourceHash: "726dc6529f37ccd55d7e0ce47bdf6a555704290a819ed0cfb13567411dff886e"
---

## `async modifyConfig(config, context)` {#async-modifyconfigconfig-context}

任何加载 `next.config.js` 文件的 CLI 命令都会调用此方法，以便修改配置。

**参数：**

- `config`：完整的 Next.js 配置对象
- `context.phase`：当前构建阶段（参见[阶段](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/#phase)）
- `context.nextVersion`：正在使用的 Next.js 版本
- `context.projectDir`：Next.js 项目目录的绝对路径

**返回值：** 修改后的配置对象（可以异步返回）

## `getCapabilities(context)` {#getcapabilitiescontext}

Next.js 创建适配器输出之前调用此方法，用于声明部署目标支持哪些能力。该钩子是可选且同步的。

**参数：**

- `context.config`：最终的 Next.js 配置（已应用 `modifyConfig`）

**返回值：** 一个包含以下可选能力的对象。省略某项能力或将其设置为 `false`，均保留默认输出行为。

- `supportsHtmlLimitedBotPrerenders`：部署目标在提供预渲染页面时遵循所配置的 [`htmlLimitedBots`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/) 模式，因此匹配的用户代理会在初始 HTML 的 `<head>` 中收到完整的元数据。此时 Next.js 会从[预渲染输出](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/#prerenders-outputsprerenders)的 `config.bypassFor` 中省略用户代理条件。
- `supportsPrerenderMethodBypass`：部署目标支持在预渲染缓存绕过规则中使用 HTTP 方法条件。此时 Next.js 会将 `config.bypassFor` 中的 Server Action 请求头条件和 multipart 条件替换为一个 `{ type: 'method', value: 'POST' }` 条件。

## `async onBuildComplete(context)` {#async-onbuildcompletecontext}

构建过程结束后调用此方法，并提供路由和输出的详细信息。

**参数：**

- `context.routing`：包含 Next.js 路由阶段和元数据的对象
  - `routing.beforeMiddleware`：在中间件之前执行的路由（包括响应头和重定向处理）
  - `routing.middlewareMatchers`：本次构建的中间件匹配器定义，用于判断对给定请求是否应该调用中间件
  - `routing.beforeFiles`：在文件系统路由匹配之前检查的重写路由
  - `routing.afterFiles`：在文件系统路由匹配之后检查的重写路由
  - `routing.dynamicRoutes`：动态路由匹配表
  - `routing.onMatch`：成功匹配之后应用的路由（例如不可变静态资源的缓存响应头）
  - `routing.fallback`：最后的重写后备路由
  - `routing.shouldNormalizeNextData`：是否应在匹配期间规范化 `/_next/data/<buildId>/...` URL
  - `routing.rsc`：用于 React Server Components 路由行为的路由元数据
- `context.outputs`：按类型组织的所有构建输出的详细信息
- `context.projectDir`：Next.js 项目目录的绝对路径
- `context.repoRoot`：检测到的仓库根目录的绝对路径
- `context.distDir`：构建输出目录的绝对路径
- `context.config`：最终的 Next.js 配置（已应用 `modifyConfig`）
- `context.nextVersion`：正在使用的 Next.js 版本
- `context.buildId`：当前构建的唯一标识符
