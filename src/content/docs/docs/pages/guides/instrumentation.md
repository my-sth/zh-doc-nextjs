---
title: "如何设置监控插桩"
slug: "docs/pages/guides/instrumentation"
original: "https://nextjs.org/docs/pages/guides/instrumentation"
sourceHash: "5b9d66f35035753979f36c730b21aafb8852f07a8ad703655135b1212c6b17b0"
---

监控插桩是使用代码将监控和日志工具集成到应用中的过程。它让你能够追踪应用的性能与行为，并调试生产环境中的问题。

## 约定 {#convention}

要设置监控插桩，请在项目的**根目录**创建 `instrumentation.ts|js` 文件（如果使用 [`src`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/) 文件夹，则在其中创建）。

然后，在文件中导出一个 `register` 函数。每次启动一个新的 Next.js 服务器实例时，该函数都会被调用**一次**，并且必须在服务器准备好处理请求之前执行完毕。

例如，要在 Next.js 中使用 [OpenTelemetry](https://opentelemetry.io/) 和 [@vercel/otel](https://vercel.com/docs/tracing/instrumentation)：

```ts filename="instrumentation.ts" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel('next-app')
}
```

```js filename="instrumentation.js" switcher
import { registerOTel } from '@vercel/otel'

export function register() {
  registerOTel('next-app')
}
```

完整实现参见[搭配 OpenTelemetry 的 Next.js 示例](https://github.com/vercel/next.js/tree/canary/examples/with-opentelemetry)。

> **须知**：
>
> - `instrumentation` 文件应位于项目根目录，不应位于 `app` 或 `pages` 目录中。如果使用 `src` 文件夹，则应将文件放在 `src` 中，与 `pages` 和 `app` 并列。
> - 如果使用 [`pageExtensions` 配置选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/pageExtensions/)添加后缀，也需要更新 `instrumentation` 文件名以保持匹配。

## 示例 {#examples}

### 导入具有副作用的文件 {#importing-files-with-side-effects}

有时，可能正是因为文件会产生副作用，才希望在代码中导入它。例如，你可能导入一个定义了一组全局变量的文件，但从未在代码中显式使用该导入文件。仍然可以访问该包声明的全局变量。

我们建议在 `register` 函数中使用 JavaScript 的 `import` 语法导入文件。下面的示例演示在 `register` 函数中使用 `import` 的基本方式：

```ts filename="instrumentation.ts" switcher
export async function register() {
  await import('package-with-side-effect')
}
```

```js filename="instrumentation.js" switcher
export async function register() {
  await import('package-with-side-effect')
}
```

> **须知：**
>
> 建议从 `register` 函数内部导入文件，而不是在文件顶部导入。这样可以将所有副作用集中放在代码的同一个位置，并避免在文件顶部进行全局导入造成的意外后果。

### 导入运行时特定的代码 {#importing-runtime-specific-code}

Next.js 会在所有环境中调用 `register`，因此，必须按条件导入不支持特定运行时（例如 [Edge 或 Node.js](/zh-doc-nextjs/docs/app/api-reference/edge/)）的代码。可以使用 `NEXT_RUNTIME` 环境变量获得当前环境：

```ts filename="instrumentation.ts" switcher
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation-node')
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./instrumentation-edge')
  }
}
```

```js filename="instrumentation.js" switcher
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation-node')
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./instrumentation-edge')
  }
}
```
