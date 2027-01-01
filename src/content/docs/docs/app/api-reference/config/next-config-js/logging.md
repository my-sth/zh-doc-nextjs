---
title: "logging"
slug: "docs/app/api-reference/config/next-config-js/logging"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/logging"
sourceHash: "5519da3fa34fdcd8ef4263110c14825fb56e3382c49f6f03f35c0677cedb8484"
---

## 选项 {#options}

### Fetch 请求 {#fetching}

当 Next.js 在开发模式下运行时，你可以配置日志级别，以及是否在控制台记录完整 URL。

```js filename="next.config.js"
module.exports = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
}
```

默认情况下，从 [Server Components HMR 缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache/)恢复的任何 `fetch` 请求都不会被记录。但可以将 `logging.fetches.hmrRefreshes` 设置为 `true` 来启用此功能。

```js filename="next.config.js"
module.exports = {
  logging: {
    fetches: {
      hmrRefreshes: true,
    },
  },
}
```

### Server Functions {#server-functions}

开发期间默认会记录 [Server Function](https://react.dev/reference/rsc/server-functions) 调用。可以将 `logging.serverFunctions` 设置为 `false` 来禁用。

```js filename="next.config.js"
module.exports = {
  logging: {
    serverFunctions: false,
  },
}
```

启用时，终端会显示每次 Server Function 调用，包括函数名称、参数和耗时：

```bash filename="Terminal"
POST /
  └─ ƒ myAction(arg1, arg2) in 5ms app/actions.ts
```

### 入站请求 {#incoming-requests}

开发期间，默认会在控制台记录所有入站请求。你可以使用 `incomingRequests` 选项决定忽略哪些请求。
由于仅在开发期间记录，因此此选项不会影响生产构建。

```js filename="next.config.js"
module.exports = {
  logging: {
    incomingRequests: {
      ignore: [/\/api\/v1\/health/],
    },
  },
}
```

也可以将 `incomingRequests` 设置为 `false`，禁用入站请求日志。

```js filename="next.config.js"
module.exports = {
  logging: {
    incomingRequests: false,
  },
}
```

### 浏览器控制台日志 {#browser-console-logs}

开发期间，可以将浏览器控制台日志（例如 `console.log`、`console.warn`、`console.error`）转发到终端。这样无需查看浏览器开发者工具，就可以调试客户端代码。

```js filename="next.config.js"
module.exports = {
  logging: {
    browserToTerminal: true,
  },
}
```

#### 选项 {#options-1}

`browserToTerminal` 选项接受以下值：

| 值 | 说明 |
| --- | --- |
| `'warn'` | 仅转发警告和错误，默认值 |
| `'error'` | 仅转发错误 |
| `true` | 转发所有控制台输出（log、info、warn、error） |
| `false` | 禁用浏览器日志转发 |

```js filename="next.config.js"
module.exports = {
  logging: {
    browserToTerminal: 'warn',
  },
}
```

#### 源代码位置 {#source-location}

启用时，浏览器日志默认包含源代码位置信息（文件路径及行号）。例如：

```tsx filename="app/page.tsx" highlight={8}
'use client'

export default function Home() {
  return (
    <button
      type="button"
      onClick={() => {
        console.log('Hello World')
      }}
    >
      Click me
    </button>
  )
}
```

点击按钮会在终端打印这条消息：

```bash filename="Terminal"
[browser] Hello World (app/page.tsx:8:17)
```

### 禁用日志 {#disabling-logging}

此外，也可以将 `logging` 设置为 `false`，禁用开发日志。

```js filename="next.config.js"
module.exports = {
  logging: false,
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.2.0` | 新增 `browserToTerminal`（从 `experimental.browserDebugInfoInTerminal` 迁移而来） |
| `v15.4.0` | 引入 `experimental.browserDebugInfoInTerminal` |
| `v15.2.0` | 新增 `incomingRequests` |
| `v15.0.0` | 新增 `logging: false` 选项，为 App Router 新增 `fetches.hmrRefreshes` |
| `v14.0.0` | App Router 的 `logging.fetches` 转为稳定功能 |
