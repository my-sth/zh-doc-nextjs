---
title: "typescript"
slug: "docs/pages/api-reference/config/next-config-js/typescript"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/typescript"
sourceHash: "954cf9b32775ac6d066ba5f2ad638f92f6d66f12b4c60f4b726604b80b3df4b5"
---

使用 `next.config.js` 中的 `typescript` 选项配置 TypeScript 的行为：

```js filename="next.config.js"
module.exports = {
  typescript: {
    ignoreBuildErrors: false,
    tsconfigPath: 'tsconfig.json',
  },
}
```

## 选项 {#options}

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ignoreBuildErrors` | `boolean` | `false` | 即使存在 TypeScript 错误，也允许完成生产构建。 |
| `tsconfigPath` | `string` | `'tsconfig.json'` | 自定义 `tsconfig.json` 文件的路径。 |

## `ignoreBuildErrors` {#ignorebuilderrors}

当项目存在 TypeScript 错误时，Next.js 会使**生产构建**（`next build`）失败。

如果希望 Next.js 即使在应用存在错误时也冒险生成生产代码，可以禁用内置的类型检查步骤。

请注意，这会完全跳过 TypeScript 类型检查步骤。并非运行 TypeScript 然后屏蔽错误，而是彻底绕过检查。

如果禁用此步骤，请务必保证类型检查仍作为构建或部署流程的一部分运行，否则可能非常危险。

```js filename="next.config.js"
module.exports = {
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },
}
```

## `tsconfigPath` {#tsconfigpath}

为构建或工具使用不同的 TypeScript 配置文件：

```js filename="next.config.js"
module.exports = {
  typescript: {
    tsconfigPath: 'tsconfig.build.json',
  },
}
```

更多详情请参阅 [TypeScript 配置](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#custom-tsconfig-path)页面。
