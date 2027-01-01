---
title: "src 文件夹"
slug: "docs/app/api-reference/file-conventions/src-folder"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/src-folder"
sourceHash: "b02fe0e19fab2af07d3fe8057d0fbb1a58b2089c276d05a051e052f41da2aa27"
---

除了将 Next.js 的特殊目录 `app` 或 `pages` 放在项目根目录中以外，Next.js 还支持一种常见的组织方式，即将应用代码放在 `src` 文件夹下。

这样可以将应用代码与项目配置文件分离，而项目配置文件通常位于项目根目录。这也是一些开发者和团队偏好的组织方式。

要使用 `src` 文件夹，请将 `app` 或 `pages` 路由器目录分别移动到 `src/app` 或 `src/pages`。

:::info[原文图示]
包含 `src` 文件夹的目录结构示例。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/src-folder)。
:::

:::info[须知]

- `/public` 目录应保留在项目根目录。
- `package.json`、`next.config.js` 和 `tsconfig.json` 等配置文件应保留在项目根目录。
- `.env.*` 文件应保留在项目根目录。
- 如果项目根目录存在 `app` 或 `pages`，相应的 `src/app` 或 `src/pages` 将被忽略。
- 如果使用 `src`，你可能还会移动 `/components` 或 `/lib` 等其他应用目录。
- 如果使用 Proxy，请确保将它放在 `src` 文件夹内。
- 如果使用 Tailwind CSS，需要在 `tailwind.config.js` 文件的 [content 部分](https://tailwindcss.com/docs/content-configuration)添加 `/src` 前缀。
- 如果使用 TypeScript 的路径映射来导入 `@/*` 等路径，应更新 `tsconfig.json` 中的 `paths` 对象，使它包含 `src/`。
:::

**相关文档**

- [项目结构](/zh-doc-nextjs/docs/app/getting-started/project-structure/)
