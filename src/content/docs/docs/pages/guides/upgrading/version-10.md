---
title: "如何升级至版本 10"
slug: "docs/pages/guides/upgrading/version-10"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-10"
sourceHash: "8dd01051cd5e38a45e5f56bdbca957f055ff5956164bc5140c25b660df7f64ba"
---

版本 9 与版本 10 之间没有破坏性变更。

若要升级至版本 10，请运行以下命令：

```bash filename="Terminal"
npm i next@10
```

```bash filename="Terminal"
yarn add next@10
```

```bash filename="Terminal"
pnpm up next@10
```

```bash filename="Terminal"
bun add next@10
```

> **值得了解**：如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级至相应版本。
