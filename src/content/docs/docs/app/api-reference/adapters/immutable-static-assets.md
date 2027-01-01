---
title: "支持不可变静态资源"
slug: "docs/app/api-reference/adapters/immutable-static-assets"
original: "https://nextjs.org/docs/app/api-reference/adapters/immutable-static-assets"
sourceHash: "f9af69aea30d455343cd5c9a27a71f4cb40b114b9798ad0423e01bede4946f8d"
---

有关面向最终用户的功能说明，请参阅 [`config.supportsImmutableAssets`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/supportsImmutableAssets/)。

启用 `config.supportsImmutableAssets` 后，Next.js 会在公共路径 `/_next/static/immutable/*` 下输出按内容寻址的不可变静态资源。此路径前缀可用于在 CDN 层区分不可变静态资源与非不可变静态资源。

在运行时，请求这些不可变静态资源时不带 `?dpl` 查询参数，因此它们在不同部署之间共享同一个命名空间。必须确保这些资源不可变，即使进行了新部署也不能修改它们；只要仍有活跃部署使用它们，就不能删除。Next.js 可能使用截断后的较短内容哈希作为文件名，因此 `outputs.staticFiles[].immutableHash` 包含完整内容哈希，可用于验证是否发生哈希碰撞。

如果出于任何原因希望轮换哈希（例如检测到哈希碰撞之后），可以使用 `config.outputHashSalt` 为内容哈希设置盐值。

请注意，你仍需继续支持非不可变静态资源（它们可能在部署之间发生变化，且请求时仍带有 `?dpl` 查询参数），例如 `public` 文件夹中的资源或旧版 Next.js 的资源。

> **须知**：使用 `output: 'standalone'` 时，只有配置了适配器才会启用不可变静态资源。构建仍然会在写入 standalone 目录之前调用适配器的 `onBuildComplete`，使适配器能够部署不可变文件。没有适配器时，standalone 构建忽略 `config.supportsImmutableAssets`。

## 适配器实现 {#adapter-implementation}

你需要：

1. 在 `modifyConfig` 中，将 `config.supportsImmutableAssets` 属性设为 `true`（前提是用户尚未将其设为 `false`），表明你支持部署不可变静态资源；并且
2. 在 `onBuildComplete` 中，读取 `outputs.staticFiles[].immutableHash` 属性，确定哪些静态资源不可变，且必须在不带 `?dpl` 查询参数的情况下请求。

```js filename="my-adapter.js"
/** @type {import('next').NextAdapter} */
const adapter = {
  name: 'my-custom-adapter',

  async modifyConfig(config, { phase }) {
    if (phase === 'phase-production-build') {
      config.supportsImmutableAssets =
        // Default to true, but allow users to opt-out
        config.supportsImmutableAssets ?? true

      // Optionally, pass a salt for the content hashes
      // config.outputHashSalt = getSaltForCurrentProject()
    }
    return config
  },

  async onBuildComplete({ outputs }) {
    for (const output of outputs.staticFiles) {
      if (output.immutableHash != null) {
        // This has to be requestable at `output.pathname`
        // even without the `?dpl` query parameter.
        uploadOrVerifyImmutableStaticAsset(
          output.filePath,
          output.pathname,
          output.immutableHash
        )
      } else {
        // This is a non-immutable static asset and will be requested with
        // the `?dpl` query parameter, scoped to the deployment.
        uploadStaticAsset(output.filePath, output.pathname)
      }
    }

    // Process other outputs....
  },
}
```
