---
title: "allowedDevOrigins"
slug: "docs/pages/api-reference/config/next-config-js/allowedDevOrigins"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/allowedDevOrigins"
sourceHash: "21ec1eb7eb026d02c054ce95adcc4cb7cd68b32cb3b044525de12bec646cf5ba"
---

为防止未经授权的访问，Next.js 在开发期间默认阻止针对仅限开发使用的资源和端点的跨源请求。

如果希望配置 Next.js 应用，使其允许来自服务器初始化时所使用的主机名（默认为 `localhost`）以外其他来源的请求，请使用 `allowedDevOrigins` 配置选项。

`allowedDevOrigins` 允许设置能够在开发模式下请求开发服务器的额外来源。例如，若要使用 `local-origin.dev`，而不只是使用 `localhost`，请打开 `next.config.js` 并添加 `allowedDevOrigins` 配置：

```js filename="next.config.js"
module.exports = {
  allowedDevOrigins: ['local-origin.dev', '*.local-origin.dev'],
}
```

只使用请求的 `Origin` 请求头中的 [`hostname`](https://developer.mozilla.org/en-US/docs/Web/API/URL/hostname) 与配置项匹配。对于来自 `http://local-origin.dev:3000/dashboard?tab=1` 的请求，该值为 `local-origin.dev`。协议、端口、路径和查询字符串均被忽略。配置项也需要以这种方式编写，不包含 `https://` 或端口。

no-cors 跨站请求（例如 script 标签加载开发资源）不会发送 `Origin` 请求头。这类请求会改为匹配 `Referer` 的主机名。

配置项还可通过两种通配符拓展：`*` 恰好代表主机名中的一级标签，`**` 代表一级或多级标签。这也是上例列出两个配置项的原因：一个用于裸主机名，一个用于它的子域名。

| 配置项 | 匹配 | 不匹配 |
| --- | --- | --- |
| `local-origin.dev` | `local-origin.dev` | `team.local-origin.dev` |
| `*.local-origin.dev` | `team.local-origin.dev` | `local-origin.dev`、`team.eu.local-origin.dev` |
| `**.local-origin.dev` | `team.local-origin.dev`、`team.eu.local-origin.dev` | `local-origin.dev` |

不支持部分替换。应写作 `*.local-origin.dev`，而非 `team-*.local-origin.dev`。仅支持在模式开头使用 `**`。

开发服务器已经允许 `localhost`、其子域名和启动时使用的主机名。其他任何主机名都需要添加配置项，例如远程开发所用的隧道：

```js filename="next.config.js"
module.exports = {
  allowedDevOrigins: ['*.tunnel.example.com'],
}
```
