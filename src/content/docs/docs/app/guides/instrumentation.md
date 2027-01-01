---
title: "如何设置监测插桩"
slug: "docs/app/guides/instrumentation"
original: "https://nextjs.org/docs/app/guides/instrumentation"
sourceHash: "bc17923ea25ea3f59bbddd48b4bc51d4b1fd182b41a552abb58beff25edad00b"
---

监测插桩（Instrumentation）是通过代码将监控与日志工具集成到应用程序中的过程。借助它，可以跟踪应用的性能和行为，并调试生产环境中的问题。

## 文件约定 {#convention}

要设置监测插桩，请在项目的**根目录**创建 `instrumentation.ts|js` 文件（如果使用了 [`src`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/) 文件夹，则放在其内部）。

然后在文件中导出一个 `register` 函数。每当初始化一个新的 Next.js 服务器实例时，此函数会被调用**一次**，且必须在服务器能够处理请求之前执行完毕。

例如，将 Next.js 与 [OpenTelemetry](https://opentelemetry.io/) 和 [@vercel/otel](https://vercel.com/docs/tracing/instrumentation) 一起使用：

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

完整实现参见 [Next.js 与 OpenTelemetry 示例](https://github.com/vercel/next.js/tree/canary/examples/with-opentelemetry)。

> **提示**：
>
> - `instrumentation` 文件应放在项目根目录，而不是 `app` 或 `pages` 目录内。如果使用 `src` 文件夹，则应把文件放入 `src`，与 `pages` 和 `app` 平级。
> - 如果使用 [`pageExtensions` 配置选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/pageExtensions/)添加文件后缀，还需要修改 `instrumentation` 文件名以保持一致。

## 示例 {#examples}

### 导入带副作用的文件 {#importing-files-with-side-effects}

有时，可能希望在代码中导入一个文件，利用它产生的副作用。例如，可以导入一个定义了一组全局变量的文件，却从未在代码中直接使用导入的文件。你仍然能够访问该包所声明的全局变量。

建议在 `register` 函数内部使用 JavaScript 的 `import` 语法导入文件。下方示例演示在 `register` 函数中使用 `import` 的基本方式：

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

> **提示**：
>
> 建议从 `register` 函数内部导入文件，而不是在文件顶部导入。这样可以将所有副作用集中放在代码中的一个位置，并避免在文件顶层进行全局导入造成的意外后果。

### 导入特定运行时的代码 {#importing-runtime-specific-code}

Next.js 会在所有环境调用 `register`，因此，对于不支持某些特定运行时（例如 [Edge 或 Node.js](/zh-doc-nextjs/docs/app/api-reference/edge/)）的代码，需要进行条件导入。可以通过 `NEXT_RUNTIME` 环境变量获知当前环境：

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

## 了解更多监测插桩相关内容 {#learn-more-about-instrumentation}

- [instrumentation 文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/)
