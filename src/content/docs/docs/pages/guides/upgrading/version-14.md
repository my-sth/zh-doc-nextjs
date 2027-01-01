---
title: "如何升级到版本 14"
slug: "docs/pages/guides/upgrading/version-14"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-14"
sourceHash: "3df54c6eebc42b43d3802b807c01053c700c158f57aa8ff8ca81322d17e6099d"
---

## 从 13 升级到 14 {#upgrading-from-13-to-14}

若要更新至 Next.js 14，请使用你偏好的包管理器运行以下命令：

```bash filename="Terminal"
npm i next@next-14 react@18 react-dom@18 && npm i eslint-config-next@next-14 -D
```

```bash filename="Terminal"
yarn add next@next-14 react@18 react-dom@18 && yarn add eslint-config-next@next-14 -D
```

```bash filename="Terminal"
pnpm i next@next-14 react@18 react-dom@18 && pnpm i eslint-config-next@next-14 -D
```

```bash filename="Terminal"
bun add next@next-14 react@18 react-dom@18 && bun add eslint-config-next@next-14 -D
```

:::info[提示]
如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级到最新版本。
:::

### v14 概览 {#v14-summary}

- 由于 Node.js 16.x 已结束生命周期，Node.js 最低版本要求由 16.14 提高至 18.17。
- `next export` 命令已移除，改用 `output: 'export'` 配置。详情请参阅[文档](/zh-doc-nextjs/docs/app/guides/static-exports/)。
- `ImageResponse` 的导入路径从 `next/server` 改为 `next/og`。[可以使用 Codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#next-og-import) 安全地自动修改导入。
- `@next/font` 包已完全移除，改用内置的 `next/font`。[可以使用 Codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#built-in-next-font) 安全地自动修改导入。
- `next-swc` 的 WASM 目标已移除。

## 检查迁移清单 {#review-migration-checklist}

- [ ] 应用使用 Node.js 18.17 或更高版本，以及兼容的 React 18 依赖和类型。
- [ ] 静态导出使用 `output: 'export'` 和 `next build`，而非 `next export`。
- [ ] `ImageResponse` 的导入使用 `next/og`，而非 `next/server`。
- [ ] 字体导入使用 `next/font`，而非 `@next/font`。
- [ ] 应用不依赖已移除的 `next-swc` WASM 目标。
- [ ] 应用支持的检查及受到影响的运行时行为均通过验证。
