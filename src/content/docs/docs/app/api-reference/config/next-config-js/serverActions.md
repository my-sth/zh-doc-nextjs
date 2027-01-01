---
title: "serverActions"
slug: "docs/app/api-reference/config/next-config-js/serverActions"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions"
sourceHash: "6525088d16eeaba2f00b48927cef924b2f41c5593a7efa0cecab809024dc5b1c"
---

用于配置 Next.js 应用中 Server Actions 行为的选项。有关 Server Actions 的工作方式，包括这些选项所调整的安全边界，请参阅 [Server Actions 指南](/zh-doc-nextjs/docs/app/guides/server-actions/)。

## `allowedOrigins` {#allowedorigins}

`experimental.serverActions.allowedOrigins` 是一组可以发起 Server Actions 调用的额外可信主机列表。

为防止跨站请求伪造（CSRF），Next.js 将请求 `Origin` 头中的 host 与 `x-forwarded-host`（缺少 `x-forwarded-host` 时与 `host`）进行比较。如果不匹配，则拒绝请求，除非来源 host 与 `allowedOrigins` 中的条目匹配。不包含 `Origin` 头的请求会跳过这次比较。

> **提示：** Server Actions 已成为稳定功能，并在 Next.js 14 及后续版本中默认启用。`allowedOrigins` 和 `bodySizeLimit` 选项仍处于实验阶段，必须在 `experimental.serverActions` 下配置。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */

module.exports = {
  experimental: {
    serverActions: {
      allowedOrigins: ['my-proxy.com', '*.my-proxy.com'],
    },
  },
}
```

### 主机匹配 {#host-matching}

只有请求的 `Origin` 头中的 [`host`](https://developer.mozilla.org/en-US/docs/Web/API/URL/host) 会与条目匹配，即主机名加上 URL 包含的端口（如果有）。对于来自 `https://my-proxy.com/checkout` 的请求，它是 `my-proxy.com`；对于来自 `https://my-proxy.com:8443/checkout` 的请求，它是 `my-proxy.com:8443`。请以相同方式编写条目。

条目还可以通过两种通配符扩展：`*` 代表主机名中恰好一个标签，`**` 代表一个或多个标签。因此，上述示例列出两个条目，一个用于不带子域名的主机，另一个用于其子域名。

| 条目 | 匹配 | 不匹配 |
| --- | --- | --- |
| `my-proxy.com` | `my-proxy.com` | `my-proxy.com:8443`、`app.my-proxy.com` |
| `*.my-proxy.com` | `app.my-proxy.com` | `my-proxy.com`、`app.my-proxy.com:8443` |
| `**.my-proxy.com` | `app.my-proxy.com`、`app.eu.my-proxy.com` | `my-proxy.com` |
| `my-proxy.com:8443` | `my-proxy.com:8443` | `my-proxy.com` |

不支持部分替换。请写 `*.my-proxy.com`，而不是 `app-*.my-proxy.com`。`**` 仅支持出现在模式开头。端口不能使用通配符，因此请完整写出端口：`my-proxy.com:8443`，或用 `*.my-proxy.com:8443` 表示其子域名。

### 反向代理与开发隧道 {#reverse-proxies-and-development-tunnels}

在反向代理之后，只要代理在 `x-forwarded-host` 中转发公开的 host，就无需添加条目。如果代理转发的是自己的 host，则浏览器会发送 `my-proxy.com`，而服务器会报告类似 `localhost:3000` 的值，这种不匹配正是此列表所针对的场景：需要添加浏览器地址栏中可见的 host，而非服务器报告的内部 host。

该检查在生产和开发环境中都会运行，因此列表也适用于已部署的应用，而不只是本地开发工作。

顶层 [`allowedDevOrigins`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/allowedDevOrigins/) 选项单独控制对开发服务器资源和端点的访问。如果这些资源的访问被阻止，请在那里添加隧道主机名。如果 Server Actions 未通过主机比较，请将其添加到 `experimental.serverActions.allowedOrigins`。对于需要同时采用两项设置的隧道：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */

module.exports = {
  allowedDevOrigins: ['*.tunnel.example.com'],
  experimental: {
    serverActions: {
      allowedOrigins: ['*.tunnel.example.com'],
    },
  },
}
```

## `bodySizeLimit` {#bodysizelimit}

默认情况下，发送到 Server Action 的请求体最大大小为 1MB，以免在解析大量数据时消耗过多服务器资源，同时防范潜在的 DDoS 攻击。

不过，可以通过 `experimental.serverActions.bodySizeLimit` 选项配置此限制。它可以接受字节数，或者 bytes 支持的任何字符串格式，例如 `1000`、`'500kb'`、`'3mb'`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */

module.exports = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}
```

此限制适用于原始 HTTP 请求体，包括 `multipart/form-data` 为分隔符、各部分的头部和字段元数据增加的字节。若预期上传内容大小接近配置值，请为这些开销留出一定余量。对于典型的 multipart 上传，额外预留 10–20 KB 是合理的经验值。

## 启用 Server Actions（v13） {#enabling-server-actions-v13}

Server Actions 在 Next.js 14 中成为稳定功能，并默认启用。不过，如果使用更早版本的 Next.js，可以将 `experimental.serverActions` 设置为 `true` 来启用。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const config = {
  experimental: {
    serverActions: true,
  },
}

module.exports = config
```

- [Server Actions](/zh-doc-nextjs/docs/app/guides/server-actions/)：Next.js 中 Server Actions 的工作方式，包括单次往返的响应模型、顺序派发、安全与缓存集成。
