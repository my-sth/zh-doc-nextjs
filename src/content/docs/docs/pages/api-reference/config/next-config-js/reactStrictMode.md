---
title: "reactStrictMode"
slug: "docs/pages/api-reference/config/next-config-js/reactStrictMode"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/reactStrictMode"
sourceHash: "f1066654d9a1bff376f8c3c620da2adae94752d385e255fb7ca240c1ab949da4"
---

> **提示：** 从 Next.js 13.5.1 开始，App Router 默认启用严格模式（`true`），因此上述配置仅对 `pages` 有必要。仍可通过设置 `reactStrictMode: false` 禁用严格模式。

> **建议：** 强烈建议在 Next.js 应用中启用严格模式，让应用更好地为 React 的未来做好准备。

React 的[严格模式（Strict Mode）](https://react.dev/reference/react/StrictMode)是仅在开发模式下可用的功能，用于突出显示应用中的潜在问题。它有助于识别不安全的生命周期、旧版 API 的用法以及多种其他问题。

Next.js 运行时符合严格模式要求。要启用严格模式，请在 `next.config.js` 中配置以下选项：

```js filename="next.config.js"
module.exports = {
  reactStrictMode: true,
}
```

如果你或团队还没有准备好在整个应用中使用严格模式，也没关系！可以使用 `<React.StrictMode>` 逐个页面地迁移。
