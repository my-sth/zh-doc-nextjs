---
title: "Fast Refresh"
slug: "docs/architecture/fast-refresh"
original: "https://nextjs.org/docs/architecture/fast-refresh"
sourceHash: "c43bec497874611dbbfa657df233f2293a5037783edd981d90124f48b54069ad"
---

Fast Refresh 是集成到 Next.js 中的 React 功能，允许在保存文件改动时实时重新加载浏览器页面，同时保留临时客户端状态。所有 **9.4 或更高版本**的 Next.js 应用默认启用此功能。启用 Fast Refresh 后，大多数修改应在一秒内可见。

## 工作原理 {#how-it-works}

- 如果编辑的文件**仅导出 React 组件**，Fast Refresh 只会更新该文件的代码，并重新渲染组件。可以编辑文件中的任意内容，包括样式、渲染逻辑、事件处理程序或 Effect。
- 如果编辑的文件导出了*不是* React 组件的内容，Fast Refresh 会重新运行该文件以及其他导入它的文件。因此，如果 `Button.js` 和 `Modal.js` 都导入了 `theme.js`，编辑 `theme.js` 会更新两个组件。
- 最后，如果**编辑了一个文件**，而它被 **React 树之外的文件导入**，Fast Refresh **将回退到完整重新加载**。可能存在这样一个文件：它渲染 React 组件，但也导出了被**非 React 组件**导入的值。例如，组件可能还导出一个常量，而某个非 React 工具文件导入了这个常量。此时可以考虑将常量迁移到单独的文件中，然后在两个文件中分别导入它。这样就能让 Fast Refresh 恢复工作。其他情况通常也可以用类似方式解决。

## 错误恢复能力 {#error-resilience}

### 语法错误 {#syntax-errors}

如果在开发期间出现语法错误，可以修复错误并再次保存文件。错误会自动消失，无需重新加载应用。**不会丢失组件状态**。

### 运行时错误 {#runtime-errors}

如果犯错导致组件内部发生运行时错误，将显示一个与上下文相关的错误遮罩。修复错误后，遮罩将自动关闭，无需重新加载应用。

如果错误未发生在渲染期间，组件状态将会保留。如果错误发生在渲染期间，React 会使用更新后的代码重新挂载应用。

如果应用中有[错误边界](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)（这有利于在生产环境中优雅地处理故障），它们会在渲染出错后的下一次编辑时重试渲染。这意味着错误边界可以避免每次都重置到应用的根状态。不过，请记住，错误边界不应*过于*细粒度。它们在生产环境中也会被 React 使用，因此应始终有意识地设计它们。

## 限制 {#limitations}

Fast Refresh 会尝试保留正在编辑的组件的局部 React 状态，但只有在安全的情况下才这样做。以下是每次编辑文件时局部状态可能被重置的几个原因：

- 类组件不会保留局部状态（只有函数组件和 Hook 会保留状态）。
- 正在编辑的文件除了 React 组件以外，可能还有*其他*导出。
- 有时，文件会导出调用高阶组件的结果，例如 `HOC(WrappedComponent)`。如果返回的是类组件，其状态会被重置。
- `export default () => <div />;` 这样的匿名箭头函数会导致 Fast Refresh 无法保留组件局部状态。对于大型代码库，可以使用我们的 [`name-default-component` codemod](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#name-default-component)。

随着代码库中越来越多的代码迁移到函数组件和 Hook，可以预期在更多情况下保留状态。

## 技巧 {#tips}

- Fast Refresh 默认保留函数组件（及其 Hook）中的 React 局部状态。
- 有时可能希望*强制*重置状态并重新挂载组件。例如，调整只在挂载时发生的动画时，这会很方便。可以在正在编辑的文件的任意位置添加 `// @refresh reset`。这条指令仅作用于该文件，并指示 Fast Refresh 每次编辑时重新挂载在该文件中定义的组件。
- 开发期间，可以在编辑的组件中放置 `console.log` 或 `debugger;`。
- 请记住导入路径区分大小写。当导入路径与实际文件名不匹配时，快速刷新和完整刷新都可能失败。例如，`'./header'` 与 `'./Header'`。

## Fast Refresh 与 Hook {#fast-refresh-and-hooks}

在可能的情况下，Fast Refresh 会尝试在编辑之间保留组件状态。特别是，只要不改变 Hook 的参数或调用顺序，`useState` 和 `useRef` 就会保留先前的值。

带依赖项的 Hook（如 `useEffect`、`useMemo` 和 `useCallback`）在 Fast Refresh 期间会*始终*更新。Fast Refresh 发生时会忽略它们的依赖项列表。

例如，将 `useMemo(() => x * 2, [x])` 编辑为 `useMemo(() => x * 10, [x])` 时，即使 `x`（依赖项）没有变化，它也会重新运行。如果 React 不这样做，修改就不会反映在屏幕上！

有时，这可能导致意外结果。例如，即使 `useEffect` 的依赖项数组为空，在 Fast Refresh 期间仍然会重新运行一次。

然而，即使没有 Fast Refresh，编写能够应对 `useEffect` 偶尔重新运行的代码也是一种良好实践。这会让你日后更容易引入新的依赖项，而且强烈建议启用的 [React Strict Mode](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/reactStrictMode/) 也会强制执行这一行为。
