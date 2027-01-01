---
title: "instrumentationClientInject"
slug: "docs/app/api-reference/config/next-config-js/instrumentationClientInject"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/instrumentationClientInject"
sourceHash: "16ffa1c48a9bb7050d26fab3b5d519679c36a27107a52b59f75d09ba98e36325"
---

`instrumentationClientInject` 是一组在客户端导入的模块列表，用于执行模块的副作用。这些模块在用户的 [`instrumentation-client.{js,ts}`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation-client/) 文件运行之前、React 水合之前执行。

该选项主要面向 **`next.config.js` 插件**（例如扩展项目配置的 `withSentry` 或 `withAnalytics` 等包装函数）。插件可以注入自己的客户端监测模块（包括导航钩子），无需每个项目编写或修改 `instrumentation-client` 文件。应用代码通常应继续直接使用 [`instrumentation-client.{js,ts}`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation-client/) 文件约定。

插件通常将自己的模块追加到项目现有配置中：

```js filename="withMyInstrumentation.js"
module.exports = function withMyInstrumentation(nextConfig = {}) {
  return {
    ...nextConfig,
    instrumentationClientInject: [
      ...(nextConfig.instrumentationClientInject ?? []),
      'my-instrumentation-package/client',
    ],
  }
}
```

也可以直接设置：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
module.exports = {
  instrumentationClientInject: [
    'my-analytics-package',
    './lib/sentry-client.js',
  ],
}
```

每个条目可以是以下之一：

- 不带路径的 npm 包名，从项目的 `node_modules` 中解析。
- 相对于项目根目录的路径。

## 执行顺序 {#execution-order}

模块在客户端按以下顺序运行：

1. `instrumentationClientInject` 中的每个条目，按数组顺序执行。
2. 项目的 `instrumentation-client.{js,ts}` 文件（如果存在）。
3. React 水合。

## 路由导航钩子 {#router-navigation-hook}

每个注入的模块都可以选择导出 `onRouterTransitionStart` 函数，其签名与 [`instrumentation-client` 文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation-client/#router-navigation-tracking)中描述的签名相同。Next.js 将这些函数组合为单个钩子，每次导航时依次调用所有导出的 `onRouterTransitionStart`，按照数组顺序执行，用户文件中的钩子最后运行。

```js filename="lib/sentry-client.js"
// Side-effectful setup runs at load time.
setupSentry()

export function onRouterTransitionStart(url, navigationType) {
  recordNavigationBreadcrumb(url, navigationType)
}
```

导航期间会跳过没有导出 `onRouterTransitionStart` 的模块。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.3.0` | 引入 `instrumentationClientInject` |
