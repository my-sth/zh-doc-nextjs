---
title: "adapterPath"
slug: "docs/pages/api-reference/config/next-config-js/adapterPath"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/adapterPath"
sourceHash: "c59302d6624f6e16c6d409da7ed8b5849da38f27df5370e734186f5f798faae7"
---

Next.js 提供内置的适配器 API，使部署平台或构建系统能与 Next.js 构建流程集成。

完整的参考实现请参见 [`nextjs/adapter-vercel`](https://github.com/nextjs/adapter-vercel) 适配器。

## 配置 {#configuration}

使用适配器时，在 `adapterPath` 中指定适配器模块的路径：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  adapterPath: require.resolve('./my-adapter.js'),
}

module.exports = nextConfig
```

也可以设置 `NEXT_ADAPTER_PATH`，让部署平台实现零配置使用。

## 适配器 {#adapters}

完整的适配器实现细节请参见专门的适配器章节：

- [配置](/zh-doc-nextjs/docs/app/api-reference/adapters/configuration/)
- [创建适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/creating-an-adapter/)
- [API 参考](/zh-doc-nextjs/docs/app/api-reference/adapters/api-reference/)
- [测试适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)
- [使用 `@next/routing` 路由](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-with-next-routing/)
- [在适配器中实现 PPR](/zh-doc-nextjs/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter/)
- [运行时集成](/zh-doc-nextjs/docs/app/api-reference/adapters/runtime-integration/)
- [调用入口点](/zh-doc-nextjs/docs/app/api-reference/adapters/invoking-entrypoints/)
- [输出类型](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/)
- [路由信息](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-information/)
- [使用场景](/zh-doc-nextjs/docs/app/api-reference/adapters/use-cases/)

## 创建适配器 {#creating-an-adapter}

参见[创建适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/creating-an-adapter/)。

## API 参考 {#api-reference}

参见 [API 参考](/zh-doc-nextjs/docs/app/api-reference/adapters/api-reference/)。

## 测试适配器 {#testing-adapters}

参见[测试适配器](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)。

## 使用 `@next/routing` 路由 {#routing-with-nextrouting}

参见[使用 `@next/routing` 路由](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-with-next-routing/)。

## 在适配器中实现 PPR {#implementing-ppr-in-an-adapter}

参见[在适配器中实现 PPR](/zh-doc-nextjs/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter/)。

## 运行时集成 {#runtime-integration}

参见[运行时集成](/zh-doc-nextjs/docs/app/api-reference/adapters/runtime-integration/)。

## 调用入口点 {#invoking-entrypoints}

参见[调用入口点](/zh-doc-nextjs/docs/app/api-reference/adapters/invoking-entrypoints/)。

## 输出类型 {#output-types}

参见[输出类型](/zh-doc-nextjs/docs/app/api-reference/adapters/output-types/)。

## 路由信息 {#routing-information}

参见[路由信息](/zh-doc-nextjs/docs/app/api-reference/adapters/routing-information/)。

## 使用场景 {#use-cases}

参见[使用场景](/zh-doc-nextjs/docs/app/api-reference/adapters/use-cases/)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.2.0` | `adapterPath` 进入稳定阶段，从 `experimental.adapterPath` 移到顶层 `adapterPath` 选项。 |
