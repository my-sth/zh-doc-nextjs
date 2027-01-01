---
title: "自定义 Next.js 缓存处理器"
slug: "docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath"
sourceHash: "c44f63bd88a878d7c6692d1545c4ac3d6b839f61df95af68def63dd9b2081869"
---

如果希望将缓存页面和数据持久化到可靠存储，或在多个容器、多个 Next.js 应用实例之间共享缓存，可以配置 Next.js 的缓存位置。

> **提示：** Next.js 专门使用 `cacheHandler`（单数）配置执行服务端缓存操作，例如存储和重新验证 ISR、Route Handler 响应及优化后的图片。它**不会**被 `'use cache'` 指令使用。对于 `'use cache'` 指令，请改用 [`cacheHandlers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheHandlers/)（复数）。[`cacheMaxMemorySize`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheMaxMemorySize/) 与二者独立，用于设置各自内存缓存的大小。

```js filename="next.config.js"
module.exports = {
  cacheHandler: require.resolve('./cache-handler.js'),
  cacheMaxMemorySize: 0, // disable default in-memory caching
}
```

有关可运行的实现，请参阅 [Redis `cacheHandler` 示例](https://github.com/vercel/next.js/tree/canary/examples/cache-handler-redis)；有关使用共享存储作为后端的处理器需要满足的要求，请参阅[配置缓存](/zh-doc-nextjs/docs/app/guides/self-hosting/#configuring-caching)。

## API 参考 {#api-reference}

缓存处理器可以实现以下方法：`get`、`set`、`revalidateTag` 和 `resetRequestCache`。

### `get()` {#get}

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 缓存值的键。 |
| `ctx` | `object` | 包含缓存条目种类的上下文。 |

`ctx` 参数包含一个 `kind` 属性，表示要检索的缓存条目的类型。可能的值包括 `'APP_PAGE'`、`'APP_ROUTE'`、`'PAGES'`、`'FETCH'` 和 `'IMAGE'`。

缓存键是不透明标识符。读写条目时必须保留完整的键；键不是请求路径名。

响应键包含响应类型和源路由的 SHA-256 哈希，以防止不同路由共享条目。Pages Router 的源使用路由定义的规范化 `pathname`，因此 index 模块在两种打包器中都具有相同的标识。App Router 的源使用完整的 `page` 模块名，包括路由组和平行插槽。例如，由 `/blog/[slug]` 生成的 Pages Router 响应 `/blog/post` 使用 `/route-cache/PAGES/<route-hash>/$/blog/post`，其中 `<route-hash>` 是 UTF-8 源字符串 `/blog/[slug]` 的 64 字符十六进制 SHA-256 摘要。这样可限制新增目录的深度，避免 Unicode 源名称在磁盘上膨胀。请求路径名仍然可读；无法从哈希恢复源路由。以前将键解释为路径名的处理器必须考虑这个命名空间。Fetch 缓存键保持不变。

未使用构建适配器时，预渲染响应仍然存放在历史路径 `server/pages` 和 `server/app` 下。其元数据标识生成每个不可变构建种子时所使用的精确作用域键、源所有者和回退状态。内置文件系统缓存会在读取历史种子前验证这些元数据，随后把完整响应提升到 `server/route-cache`，并保留原始产物及其年龄。配置适配器时，构建期间生成的响应产物会直接写入各自作用域内的 `server/route-cache` 键，避免冲突路由在适配器打包前相互覆盖。静态 `output: 'export'` 仍会生成正常的公开导出文件。运行时读写仅使用带作用域的键。自定义缓存处理器接收不透明的作用域键，且永远不会使用历史路径名查询；外部响应缓存必须原样保留该键。

运行时打包必须保留预渲染清单中已有的源路由元数据。Next.js 还使用它来验证所选路由允许的参数和渲染模式。

在调用 Next.js 之前读取缓存响应的集成也必须在选择条目时保留源路由的归属关系。移除路由命名空间或回退到仅以路径名为键的缓存条目，都会破坏这种隔离。

返回缓存值，找不到时返回 `null`。

### `set()` {#set}

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 用于存储数据的键。 |
| `data` | 数据或 `null` | 要缓存的数据。 |
| `ctx` | `{ tags: [] }` | 提供的缓存标签。 |

`data` 对象包含表示缓存条目类型的 `kind` 属性。对于图片优化，`kind` 为 `'IMAGE'`，数据会包含 `buffer`、`etag`、`extension` 和 `revalidate` 等属性。

返回 `Promise<void>`。

### `revalidateTag()` {#revalidatetag}

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `tag` | `string` 或 `string[]` | 要重新验证的缓存标签。 |

返回 `Promise<void>`。了解更多关于[重新验证数据](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)或 [`revalidateTag()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 函数的信息。

### `resetRequestCache()` {#resetrequestcache}

此方法会在下一次请求之前重置单个请求的临时内存缓存。

返回 `void`。

**提示：**

- `revalidatePath` 是建立在缓存标签之上的便捷封装。调用 `revalidatePath` 会调用你的 `revalidateTag` 函数，你可以自行决定是否根据路径为缓存键添加标签。

## 图片优化缓存 {#image-optimization-caching}

`cacheHandler` 也可用于缓存来自 `next/image` 的优化图片。要启用它，请在 `next.config.js` 中将 `images.customCacheHandler` 设置为 `true`：

```js filename="next.config.js"
module.exports = {
  cacheHandler: require.resolve('./cache-handler.js'),
  images: {
    customCacheHandler: true,
  },
}
```

> **提示：** 此选择启用标志将在下一个主要版本中成为默认行为。现在设置它，可以让缓存处理器提前支持图片优化条目。

可以通过 `kind` 属性区分缓存条目类型，并在需要时单独处理图片，例如实现淘汰策略或将图片存储在不同的位置。

处理图片缓存条目时，`kind` 为 `'IMAGE'`，数据包含 `buffer`、`etag`、`extension` 和 `revalidate` 属性。

## 平台支持 {#platform-support}

| 部署方式 | 是否支持 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

了解自行托管 Next.js 时如何[配置 ISR](/zh-doc-nextjs/docs/app/guides/self-hosting/#caching-and-isr)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v16.2.0` | `cacheHandler` 支持图片优化缓存。 |
| `v14.1.0` | 重命名为 `cacheHandler` 并成为稳定功能。 |
| `v13.4.0` | `incrementalCacheHandlerPath` 支持 `revalidateTag`。 |
| `v13.4.0` | `incrementalCacheHandlerPath` 支持 standalone 输出。 |
| `v12.2.0` | 新增实验性 `incrementalCacheHandlerPath`。 |
