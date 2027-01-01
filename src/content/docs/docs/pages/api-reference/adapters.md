---
title: "部署适配器"
slug: "docs/pages/api-reference/adapters"
original: "https://nextjs.org/docs/pages/api-reference/adapters"
sourceHash: "f94bdbd1375836ecee7f1f2d56b2d4181adb7c387ede18fb0304db0598aca437"
---

本节介绍如何构建并验证与 Next.js 构建和运行时模型集成的部署适配器。

- [配置](/zh-doc-nextjs/docs/pages/api-reference/adapters/configuration/)：配置 `adapterPath` 或 `NEXT_ADAPTER_PATH` 以使用自定义部署适配器。
- [创建适配器](/zh-doc-nextjs/docs/pages/api-reference/adapters/creating-an-adapter/)：创建实现 `NextAdapter` 接口的适配器模块。
- [API 参考](/zh-doc-nextjs/docs/pages/api-reference/adapters/api-reference/)：`NextAdapter` 接口中的 `modifyConfig` 和 `onBuildComplete` 的参考。
- [测试适配器](/zh-doc-nextjs/docs/pages/api-reference/adapters/testing-adapters/)：使用 Next.js 兼容性测试框架和自定义生命周期脚本验证适配器。
- [使用 @next/routing 路由](/zh-doc-nextjs/docs/pages/api-reference/adapters/routing-with-next-routing/)：使用 `@next/routing` 在适配器中实现 Next.js 路由匹配行为。
- [运行时集成](/zh-doc-nextjs/docs/pages/api-reference/adapters/runtime-integration/)：了解构建时适配器和运行时缓存接口如何配合工作。
- [调用入口点](/zh-doc-nextjs/docs/pages/api-reference/adapters/invoking-entrypoints/)：使用适配器运行时上下文调用 Node.js 和 Edge 构建入口点。
- [输出类型](/zh-doc-nextjs/docs/pages/api-reference/adapters/output-types/)：暴露给适配器的所有构建输出类型的参考。
- [路由信息](/zh-doc-nextjs/docs/pages/api-reference/adapters/routing-information/)：`onBuildComplete` 中暴露的路由阶段和路由字段的参考。
- [使用场景](/zh-doc-nextjs/docs/pages/api-reference/adapters/use-cases/)：部署适配器实现的常见模式与示例。
