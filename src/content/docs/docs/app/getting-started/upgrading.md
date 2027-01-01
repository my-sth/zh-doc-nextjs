---
title: "升级"
slug: "docs/app/getting-started/upgrading"
original: "https://nextjs.org/docs/app/getting-started/upgrading"
sourceHash: "ad60e823e50a3f2843f66635d3ce62b3f931543b5d67a55810fdab9b816b9e87"
---

## 最新版本 {#latest-version}

要将 Next.js 更新到最新版本，可以使用 `upgrade` 命令：

```bash package="pnpm"
pnpm next upgrade
```

```bash package="npm"
npx next upgrade
```

```bash package="yarn"
yarn next upgrade
```

```bash package="bun"
bunx next upgrade
```

Next.js 16.1.0 之前的版本不支持 `upgrade` 命令，需要改用独立的软件包：

```bash filename="Terminal"
npx @next/codemod@canary upgrade latest
```

若要让编码 Agent 执行并验证升级，请运行：

```bash filename="Terminal"
npx next@canary upgrade --agent=latest
```

有关其他策略和升级注意事项，参见[使用编码 Agent 升级](/zh-doc-nextjs/docs/app/guides/upgrading/agent-upgrade/)。

如果更倾向于手动升级，请安装最新版本的 Next.js 和 React：

```bash package="pnpm"
pnpm i next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="npm"
npm i next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest eslint-config-next@latest
```

## Canary 版本 {#canary-version}

要更新到最新 Canary 预发布版本，请确保当前已经使用最新的正式版本，并且一切都能正常运行。然后执行以下命令：

```bash package="pnpm"
pnpm add next@canary
```

```bash package="npm"
npm i next@canary
```

```bash package="yarn"
yarn add next@canary
```

```bash package="bun"
bun add next@canary
```

### Canary 中可用的功能 {#features-available-in-canary}

Canary 版本目前支持以下功能：

**身份认证**：

- [`forbidden`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)
- [`unauthorized`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/)
- [`forbidden.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/forbidden/)
- [`unauthorized.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/unauthorized/)
- [`authInterrupts`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/)

## 版本指南 {#version-guides}

参阅各版本指南，了解详细的升级说明。

- [版本 16](/zh-doc-nextjs/docs/app/guides/upgrading/version-16/)
- [版本 15](/zh-doc-nextjs/docs/app/guides/upgrading/version-15/)
- [版本 14](/zh-doc-nextjs/docs/app/guides/upgrading/version-14/)
