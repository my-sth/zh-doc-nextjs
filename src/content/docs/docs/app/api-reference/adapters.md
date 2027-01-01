---
title: "部署适配器"
slug: "docs/app/api-reference/adapters"
original: "https://nextjs.org/docs/app/api-reference/adapters"
sourceHash: "d12477b3cb9c72af570e52a9abf2afea081d913e5509e66140fa53d61b82a305"
---

本节介绍如何构建并验证与 Next.js 构建和运行时模型集成的部署适配器。

- [配置](/zh-doc-nextjs/docs/app/api-reference/adapters/configuration/)：配置 `adapterPath` 或 `NEXT_ADAPTER_PATH` 以使用自定义部署适配器。
- [创建适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/creating-an-adapter/)：创建实现 `NextAdapter` 接口的适配器模块。
- [API 参考](/zh-doc-nextjs/docs/app/api-reference/adapters/api-reference/)：`NextAdapter` 接口中的 `modifyConfig`、`getCapabilities` 和 `onBuildComplete` 的参考。
- [测试适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)：使用 Next.js 兼容性测试框架和自定义生命周期脚本验证适配器。
- [使用 @next/routing 路由](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-with-next-routing/)：使用 `@next/routing` 在适配器中实现 Next.js 路由匹配行为。
- [在适配器中实现 PPR](/zh-doc-nextjs/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter/)：使用回退输出和缓存钩子在适配器中实现部分预渲染支持。
- [运行时集成](/zh-doc-nextjs/docs/app/api-reference/adapters/runtime-integration/)：了解构建时适配器和运行时缓存接口如何配合工作。
- [调用入口点](/zh-doc-nextjs/docs/app/api-reference/adapters/invoking-entrypoints/)：调用 JavaScript 构建处理器和实验性的 Go HTTP 服务器入口点。
- [输出类型](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/)：暴露给适配器的所有构建输出类型的参考。
- [路由信息](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-information/)：`onBuildComplete` 中暴露的路由阶段和路由字段的参考。
- [使用场景](/zh-doc-nextjs/docs/app/api-reference/adapters/use-cases/)：部署适配器实现的常见模式与示例。
- [支持不可变静态资源](/zh-doc-nextjs/docs/app/api-reference/adapters/immutable-static-assets/)：在适配器中支持不可变静态资源。
