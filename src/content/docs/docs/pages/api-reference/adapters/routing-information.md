---
title: "路由信息"
slug: "docs/pages/api-reference/adapters/routing-information"
original: "https://nextjs.org/docs/pages/api-reference/adapters/routing-information"
sourceHash: "a034ef7e0c0f2851dbc4ee24262e73f677d50eb3e9c7689b5ee09aabc22780cc"
---

`onBuildComplete` 中的 `routing` 对象提供完整的路由信息，其中包含已处理、可用于部署的模式：

## `routing.beforeMiddleware` {#routingbeforemiddleware}

执行中间件前应用的路由。其中包含生成的响应头与重定向行为。

## `routing.middlewareMatchers` {#routingmiddlewarematchers}

本次构建生成的中间件匹配器定义。使用这些定义判断对于给定请求是否应该调用中间件。

## `routing.beforeFiles` {#routingbeforefiles}

在文件系统路由匹配之前检查的重写路由。

## `routing.afterFiles` {#routingafterfiles}

在文件系统路由匹配之后检查的重写路由。

## `routing.dynamicRoutes` {#routingdynamicroutes}

由 `[slug]` 等路由段和捕获所有路径的路由生成的动态匹配器。

## `routing.onMatch` {#routingonmatch}

成功匹配后应用的路由，例如带哈希的静态资源的不可变缓存响应头。

## `routing.fallback` {#routingfallback}

在前面各阶段未能产生匹配时检查的最后一组重写路由。

## 通用路由字段 {#common-route-fields}

每个路由条目可以包含：

- `source`：原始路由模式（对于生成的内部规则为可选）
- `sourceRegex`：用于匹配请求的编译后正则表达式
- `destination`：内部目标或重定向目标
- `headers`：要应用的响应头
- `has`：正向匹配条件
- `missing`：反向匹配条件
- `status`：重定向状态码
- `priority`：内部路由优先级标志
