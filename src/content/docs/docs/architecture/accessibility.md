---
title: "可访问性"
slug: "docs/architecture/accessibility"
original: "https://nextjs.org/docs/architecture/accessibility"
sourceHash: "4e7ec466f1384524976f122c9ddd3c325f59e649d56333ef99c26884d2f3a5f8"
---

Next.js 团队致力于让所有开发者（及其最终用户）都能无障碍地使用 Next.js。通过默认在 Next.js 中加入可访问性功能，我们希望让 Web 对每个人都更加包容。

## 路由播报 {#route-announcements}

在服务端渲染的页面之间切换时（例如使用 `<a href>` 标签），屏幕阅读器及其他辅助技术会在页面加载后播报页面标题，以便用户了解页面已经发生变化。

除了传统页面导航，Next.js 还支持客户端切换（使用 `next/link`），以提升性能。为了确保辅助技术也能播报客户端切换，Next.js 默认内置了路由播报器。

Next.js 路由播报器首先检查 `document.title`，其次检查 `<h1>` 元素，最后检查 URL 路径名，从而找到要播报的页面名称。为提供尽可能无障碍的用户体验，请确保应用中的每个页面都拥有唯一且具有描述性的标题。

## 代码检查 {#linting}

Next.js 开箱即用地提供[集成的 ESLint 体验](/zh-doc-nextjs/docs/pages/api-reference/config/eslint/)，其中包含 Next.js 的自定义规则。默认情况下，Next.js 包含 `eslint-plugin-jsx-a11y`，有助于及早发现可访问性问题，包括以下警告规则：

- [aria-props](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/HEAD/docs/rules/aria-props.md?rgh-link-date=2021-06-04T02%3A10%3A36Z)
- [aria-proptypes](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/HEAD/docs/rules/aria-proptypes.md?rgh-link-date=2021-06-04T02%3A10%3A36Z)
- [aria-unsupported-elements](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/HEAD/docs/rules/aria-unsupported-elements.md?rgh-link-date=2021-06-04T02%3A10%3A36Z)
- [role-has-required-aria-props](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/HEAD/docs/rules/role-has-required-aria-props.md?rgh-link-date=2021-06-04T02%3A10%3A36Z)
- [role-supports-aria-props](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/HEAD/docs/rules/role-supports-aria-props.md?rgh-link-date=2021-06-04T02%3A10%3A36Z)

例如，此插件有助于确保为 `img` 标签添加替代文本、正确使用 `aria-*` 属性、正确使用 `role` 属性等。

## 可访问性资源 {#accessibility-resources}

- [WebAIM WCAG 检查清单](https://webaim.org/standards/wcag/checklist)
- [WCAG 2.2 指南](https://www.w3.org/TR/WCAG22/)
- [The A11y Project](https://www.a11yproject.com/)
- 检查前景和背景元素间的[颜色对比度](https://developer.mozilla.org/docs/Web/Accessibility/Understanding_WCAG/Perceivable/Color_contrast)
- 处理动画时使用 [`prefers-reduced-motion`](https://web.dev/prefers-reduced-motion/)
