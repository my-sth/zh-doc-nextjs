---
title: "pageExtensions"
slug: "docs/pages/api-reference/config/next-config-js/pageExtensions"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/pageExtensions"
sourceHash: "40963fe524a16ed973c588d8947029b0c38cea9115414891eefdbab9afe2ef35"
---

可以扩展 Next.js 使用的默认页面文件扩展名（`.tsx`、`.ts`、`.jsx`、`.js`）。在 `next.config.js` 中添加 `pageExtensions` 配置：

```js filename="next.config.js"
module.exports = {
  pageExtensions: ['mdx', 'md', 'jsx', 'js', 'tsx', 'ts'],
}
```

修改这些值会影响 Next.js 的*所有*页面，包括以下文件：

- [`proxy.js`](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/)
- [`instrumentation.js`](/zh-doc-nextjs/docs/pages/guides/instrumentation/)
- `pages/_document.js`
- `pages/_app.js`
- `pages/api/`

例如，如果将 `.ts` 页面扩展名重新配置为 `.page.ts`，则需要将相关文件重命名为 `proxy.page.ts`、`instrumentation.page.ts`、`_app.page.ts` 等。

## 在 `pages` 目录中包含非页面文件 {#including-non-page-files-in-the-pages-directory}

可以将测试文件或组件使用的其他文件与页面一起放在 `pages` 目录中。在 `next.config.js` 中添加 `pageExtensions` 配置：

```js filename="next.config.js"
module.exports = {
  pageExtensions: ['page.tsx', 'page.ts', 'page.jsx', 'page.js'],
}
```

然后重命名页面，使其文件扩展名包含 `.page`（例如，将 `MyPage.tsx` 重命名为 `MyPage.page.tsx`）。请确保重命名 Next.js 的*所有*页面，包括上面提到的文件。
