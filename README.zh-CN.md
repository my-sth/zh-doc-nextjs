# Next.js 中文文档

[English](README.md)

基于 Next.js 16.5.3 固定英文文档快照的非官方独立简体中文译本。

- 阅读[中文文档](https://my-sth.github.io/zh-doc-nextjs/)或[官方英文文档](https://nextjs.org/docs)。
- 收录 487 篇译文，保留官方路由、App Router 与 Pages Router 的导航、代码示例和标题锚点。两篇动态生成的 Supported Providers 页面保留英文原文链接。
- 使用 Astro、Shiki 和 Pagefind 构建静态阅读器，交互式示例链接至原文。

## 本地开发

需要 Node.js 24.24+ 和 pnpm 11.24。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
```

源目录记录官方文档 URL 和 SHA-256 哈希；`source/snapshot.json` 保留固定版本的英文正文和原始 MDX。运行 `pnpm verify:source` 可核验译文与源目录的一致性。

GitHub Actions 构建静态产物并发布至 GitHub Pages。

## 来源与许可

英文文档来自 [vercel/next.js](https://github.com/vercel/next.js/tree/975316f40fa35190800c810527eeeeba42f09310/docs)，版权归 Vercel, Inc. 及贡献者所有，遵循 [MIT 许可](public/LICENSE.txt)。来源和译文声明见 [NOTICE](public/NOTICE.txt)，第三方图标许可见 [licenses](public/licenses/)。
