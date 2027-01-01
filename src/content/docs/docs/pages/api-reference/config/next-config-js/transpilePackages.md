---
title: "transpilePackages"
slug: "docs/pages/api-reference/config/next-config-js/transpilePackages"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/transpilePackages"
sourceHash: "257fbc34df02a59184322497b8649482d3cbd6ab257b23987def04601eec514d"
---

使用 `transpilePackages` 可以编译和打包依赖，而不是将其作为未经处理的运行时代码。值为包名，包括 `@scope/pkg` 这样的作用域包名。不支持路径和 glob 模式。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['package-name', '@scope/pkg'],
}

module.exports = nextConfig
```

它取代了 `next-transpile-modules` 包。

## 何时需要使用 {#when-you-need-it}

对于两个 Router，Turbopack 都会自动转译 monorepo 中的工作区包（npm、pnpm 或 Yarn workspace）。Webpack 对 App Router 也会自动处理。在以下情况中，将包添加到 `transpilePackages`：

- **`node_modules` 中的依赖发布了原始 TypeScript 或 JSX。** Next.js 默认不编译 `node_modules` 内部代码。将包列入配置即可让其参与编译，或者你也可以将包构建为普通 JavaScript，并将其 `main`/`exports` 指向编译产物。
- **使用 webpack 为 Pages Router 构建，而依赖源码位于 Next.js 应用目录外。** 例如，同一 monorepo 中 `apps/web` 应用导入 `packages/ui`。
- **使用 Pages Router 并希望将 `node_modules` 中的依赖打包到路由中。** Pages Router 通过 Node.js `require` 在运行时加载 `node_modules` 中的服务端依赖。将包列入配置即可改为将其源码打包到路由中。除非包列在 [`serverExternalPackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverExternalPackages/) 中，否则 App Router 已会打包 Server Component 和 Route Handler 的依赖。

> **提示：** 包不能同时出现在 `transpilePackages` 和 [`serverExternalPackages`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverExternalPackages/) 中，否则 Next.js 在构建开始时会抛出错误。[`optimizePackageImports`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/optimizePackageImports/) 中列出的包，以及 [`default-transpiled-packages.json`](https://github.com/vercel/next.js/blob/canary/packages/next/src/lib/default-transpiled-packages.json) 中的条目都会自动加入，无需重复填写。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v13.0.0` | 新增 `transpilePackages`。 |
