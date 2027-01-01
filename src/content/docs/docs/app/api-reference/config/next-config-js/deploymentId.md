---
title: "deploymentId"
slug: "docs/app/api-reference/config/next-config-js/deploymentId"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/deploymentId"
sourceHash: "0f67539cfc7c4e28415a000d6f868f6b4aef355f02070c90e34ba27e1e10425d"
---

`deploymentId` 选项允许设置部署标识符。该标识符用于滚动部署期间的[版本偏差](/zh-doc-nextjs/docs/app/guides/self-hosting/#version-skew)防护和缓存失效（cache busting）。

```js filename="next.config.js"
module.exports = {
  deploymentId: 'my-deployment-id',
}
```

还可以使用 `NEXT_DEPLOYMENT_ID` 环境变量设置部署 ID：

```bash
NEXT_DEPLOYMENT_ID=my-deployment-id next build
```

> **值得了解：** 非空的 `NEXT_DEPLOYMENT_ID` 环境变量优先于 `next.config.js` 中的 `deploymentId` 值。

## 工作原理 {#how-it-works}

配置 `deploymentId` 后，Next.js 会：

1. 在静态资源 URL（JavaScript、CSS、图像）后附加 `?dpl=<deploymentId>`。
2. 为客户端导航请求添加 `x-deployment-id` 请求头。
3. 为导航响应添加 `x-nextjs-deployment-id` 响应头。
4. 在 `<html>` 元素上注入 `data-dpl-id` 属性。
5. 在 [`'use cache'` 缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)中使用 `deploymentId` 取代构建 ID。如果缓存键包含构建 ID，改变部署 ID 会使这些缓存条目失效。

当客户端通过响应头发现自身部署 ID 与服务端部署 ID 不匹配时，会触发硬导航（整页重新加载），而非客户端导航。这确保用户始终接收来自一致部署版本的资源和 Server Functions。

> **值得了解：** Next.js 不会读取传入请求上的 `?dpl=` 查询参数。查询参数用于缓存失效（确保浏览器和 CDN 获取最新资源），而非路由。如果需要感知版本的路由，请查阅托管服务提供商或 CDN 的文档，实现基于部署的路由。

## 使用场景 {#use-cases}

### 滚动部署 {#rolling-deployments}

滚动部署期间，某些服务器实例可能正在运行新版本，而其他实例仍在运行旧版本。如果没有部署 ID，用户可能会收到混合的新旧资源，从而引发错误。

为每次部署设置一致的 `deploymentId` 可确保：

- 客户端始终从匹配部署版本请求资源。
- 不匹配时触发整页重新加载以获取正确资源。
- Server Functions 能够跨部署边界正确工作。

### 多服务器环境 {#multi-server-environments}

在负载均衡器后运行 Next.js 应用的多个实例时，同一次部署的所有实例都应使用相同的 `deploymentId`。

```js filename="next.config.js"
module.exports = {
  deploymentId: process.env.DEPLOYMENT_VERSION || process.env.GIT_SHA,
}
```

只有当请求也按部署进行路由时，每个部署独立的值才能防止版本偏差。Next.js 不会根据 `?dpl=` 路由，因此相应路由由托管服务或 CDN 提供。如果没有这种路由，在发布期间到达另一个部署实例的客户端会重新加载，而不是进行客户端导航。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.2.0` | Pages Router 根据响应头而非构建 ID 检测版本偏差，且设置 `deploymentId` 时构建 ID 保持不变。 |
| `v14.1.4` | `deploymentId` 进入稳定阶段，作为顶层配置选项。 |
| `v13.4.10` | 引入 `experimental.deploymentId`。 |

## 相关内容 {#related}

- [自托管 - 版本偏差](/zh-doc-nextjs/docs/app/guides/self-hosting/#version-skew)
- [generateBuildId](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/generateBuildId/)
