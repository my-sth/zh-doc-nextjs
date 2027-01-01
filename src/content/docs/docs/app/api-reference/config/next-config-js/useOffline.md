---
title: "useOffline"
slug: "docs/app/api-reference/config/next-config-js/useOffline"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/useOffline"
sourceHash: "7183e6f0ffcb3ca57918dd0e72ab1a2ce401341c7d137c21a01aa58d96bd753f"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`useOffline` 配置选项启用离线连接检测，并自动重试失败的导航、预取和 Server Action 请求。启用后，还会公开 [`useOffline`](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/) Hook，以便 Client Components 读取当前离线状态。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    useOffline: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  experimental: {
    useOffline: true,
  },
}
```

启用后，Next.js 会：

- 监听浏览器的 [`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) 和 [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) 事件，跟踪连接状态。
- 检测导航、预取和 Server Action 请求中的网络故障。
- 离线时通过 [`HEAD`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/HEAD) 请求轮询连接状态，并逐步退避。
- 连接恢复后自动重试被阻塞的请求。
- 提供可从 `next/offline` 导入的 [`useOffline`](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/) Hook。

## 重试原理 {#how-retry-works}

通过两种途径之一进入离线状态：

- **浏览器事件。** Next.js 注册 `window.addEventListener('offline', ...)` 监听器。当操作系统报告网络接口断开时，离线状态立即开启。
- **框架请求失败。** 任何由于非中止、非超时错误而被拒绝的导航、预取或 Server Action 请求都会调用离线模块。这涵盖了浏览器仍报告 `navigator.onLine === true`，但实际请求无法到达源站的情况（强制门户、DNS 故障、上游服务失效）。

> **提示：**
>
> - 自己发起的 `fetch()` 调用在失败时不会进入离线状态，也不会重试。只有导航、预取和 Server Action 请求会如此。
> - 无论原因是什么，没有收到响应的失败框架请求都会启动连接检查。这也包括浏览器阻止的请求，例如重定向到其他源而未通过 CORS 检查。随后检查成功，该请求会被重试。对于重定向到另一源的链接，请使用 `<a>` 标签。参阅[链接到 Route Handlers 和下载](/zh-doc-nextjs/docs/app/api-reference/components/link/#linking-to-route-handlers-and-downloads)。

进入离线状态后，轮询循环会尝试确认连接已经恢复。

### 连接检查 {#the-connectivity-check}

每次检查向当前页面 URL 发出一个设置了 RSC 请求头的 `HEAD` 请求，与导航所用的端点相同。请求在 200 毫秒后被中止。

以下两种结果视为「在线」：

1. fetch 正常完成。
2. 200 毫秒超时中止请求。真正离线的请求几乎会立即失败（DNS 或 TCP 错误），因此，如果 200 毫秒后请求仍处于等待状态，则认为 TCP 握手成功，服务器可达。

任何其他拒绝结果都会安排下一次检查。离线期间成功的框架 fetch（导航、预取、Server Action）也会将状态切回在线。

### 退避 {#backoff}

两次检查之间的延迟按阶梯增加，而非指数增加，上限为 3 秒：

| 尝试次数 | 下次检查前的延迟 |
| --- | --- |
| 1 | 500 ms |
| 2 | 1 s |
| 3 | 2 s |
| 4 及以后 | 3 s |

浏览器的 `online` 事件会提前结束当前等待，并立即执行连接检查。无需等待下一次计划中的检查即可检测到重新连接。

### 停止重试 {#giving-up}

轮询循环本身永远不会放弃。它会以 3 秒的上限延迟继续轮询，直到检查成功或页面卸载。设备离线数小时后恢复连接时，轮询循环会恢复并正常完成。

### 框架请求的重试 {#retry-of-framework-requests}

离线状态处于活动期间，任何导航、预取或 Server Action 都会等待下一次连接检查成功，无论它是新发起的请求，还是在连接断开时已在传输中的请求。检查成功后，请求执行一次，不应用额外的退避。

如果它因网络错误而失败，应用会重新进入离线状态，轮询循环再次启动。

### 重新连接时的流量 {#traffic-at-reconnection}

单个客户端不会向源站产生失控的流量突增：

- 客户端离线期间，失败的 `fetch()` 会在浏览器网络层被本地拒绝。请求不会到达源站。
- 轮询循环每次只发出一个 `HEAD` 请求，延迟上限为 3 秒。离线期间不会向源站发送其他框架请求。
- 连接恢复时，每个等待中的导航和 Server Action 均触发一次。仅保留最后一次导航尝试处于等待状态，通常表单按钮也会在其 action 处于等待状态时被禁用。
- 预取通过[现有预取队列](/zh-doc-nextjs/docs/app/guides/prefetching/#prefetch-scheduling)运行，而不是一次性全部发出。

实际使用中，该功能不太可能使服务器流量过载。每个离线用户所产生的唯一额外流量是 HEAD 轮询，在连接恢复后立即停止。预取、Server Actions 和导航的触发次数，与没有发生断网时相同，只是被延迟了。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.x.0` | 引入 `experimental.useOffline` 配置选项。 |

- [useOffline](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/)：useOffline Hook 的 API 参考。
- [PWA](/zh-doc-nextjs/docs/app/guides/progressive-web-apps/)：了解如何使用 Next.js 构建渐进式 Web 应用（PWA）。
