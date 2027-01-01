---
title: "generateBuildId"
slug: "docs/pages/api-reference/config/next-config-js/generateBuildId"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/generateBuildId"
sourceHash: "7d1b0031828c63deeb61764f675ac982aca0fab1419fcc7c470a78037aac5f13"
---

Next.js 在执行 `next build` 时生成一个 ID，用于标识当前提供服务的应用版本。多个容器应使用同一份构建产物启动。

如果你要在环境的各个阶段分别重新构建，就需要生成一个在各容器间保持一致的构建 ID。请在 `next.config.js` 中使用 `generateBuildId`：

```jsx filename="next.config.js"
module.exports = {
  generateBuildId: async () => {
    // This could be anything, using the latest git hash
    return process.env.GIT_HASH
  },
}
```

> **提示：** 设置 [`deploymentId`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/deploymentId/) 后，除非显式配置 `generateBuildId`，否则 Next.js 会使用固定的构建 ID。此时会通过部署 ID 检测[版本偏差](/zh-doc-nextjs/docs/app/guides/self-hosting/#version-skew)。
