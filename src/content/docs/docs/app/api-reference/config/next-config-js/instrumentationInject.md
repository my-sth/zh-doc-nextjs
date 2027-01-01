---
title: "instrumentationInject"
slug: "docs/app/api-reference/config/next-config-js/instrumentationInject"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/instrumentationInject"
sourceHash: "feb153ce8ed17b63d5e7be36881b6bb3635a2651afbe28d1d35942d89e957e67"
---

`instrumentationInject` 选项是一组模块列表，其中导出的 [`register`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/#register-optional) 和 [`onRequestError`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/#onrequesterror-optional) 与项目的 [`instrumentation.{js,ts}`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/) 文件一同在服务端运行。

该选项主要面向**部署适配器和 `next.config.js` 插件**（例如适配器的 [`modifyConfig`](/zh-doc-nextjs/docs/app/api-reference/adapters/api-reference/#async-modifyconfigconfig-context)，或扩展项目配置的包装函数）。它们可以提供默认的监测逻辑，例如 OpenTelemetry 链路追踪，无需每个项目编写或修改 `instrumentation` 文件。应用代码通常仍应直接采用 [`instrumentation.{js,ts}`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/) 文件约定。

插件通常会将自己的模块追加到项目现有的配置中：

```js filename="withMyInstrumentation.js"
module.exports = function withMyInstrumentation(nextConfig = {}) {
  return {
    ...nextConfig,
    instrumentationInject: [
      ...(nextConfig.instrumentationInject ?? []),
      'my-instrumentation-package/server',
    ],
  }
}
```

也可以直接设置：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
module.exports = {
  instrumentationInject: ['my-tracing-package', './lib/tracing.js'],
}
```

每个条目可以是以下之一：

- 不带路径的 npm 包名，从项目根目录解析。
- 相对于项目根目录的路径。
- 绝对路径。

> **提示：** 和项目的 `instrumentation` 文件一样，注入的模块既可在 Node.js 运行时中执行，也可在 Edge 运行时中执行。使用 `process.env.NEXT_RUNTIME` 可以[指定运行时](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/#specifying-the-runtime)。

## 执行顺序 {#execution-order}

导出的 `register` 函数在服务端按以下顺序运行：

1. `instrumentationInject` 中的每个条目，按数组顺序执行。
2. 项目的 `instrumentation.{js,ts}` 文件（如果存在）。

注入模块和项目文件所导出的 `onRequestError` 会并发执行，因此某个缓慢的处理程序不会延迟其他处理程序。某个模块导出的函数抛出错误也不会阻止其他函数执行，Next.js 会在所有函数运行结束后重新抛出该错误。如果多个导出函数抛出错误，Next.js 会抛出包含所有错误的 `AggregateError`。

请将初始化代码放在 `register` 内部。在模块顶层抛出的错误可能阻止所有模块运行，包括项目的 `instrumentation` 文件。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.5.0` | 引入 `instrumentationInject` |
