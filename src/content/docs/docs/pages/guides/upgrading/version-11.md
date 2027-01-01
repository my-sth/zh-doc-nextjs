---
title: "如何升级至版本 11"
slug: "docs/pages/guides/upgrading/version-11"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-11"
sourceHash: "1da6c3ac15dfb8c597147af8ab43174d4a13ab6b812397b760176a2b8346cc3a"
---

若要升级至版本 11，请运行以下命令：

```bash filename="Terminal"
npm i next@11 react@17 react-dom@17
```

```bash filename="Terminal"
yarn add next@11 react@17 react-dom@17
```

```bash filename="Terminal"
pnpm up next@11 react@17 react-dom@17
```

```bash filename="Terminal"
bun add next@11 react@17 react-dom@17
```

> **值得了解**：如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级至相应版本。

### Webpack 5 {#webpack-5}

现在所有 Next.js 应用默认使用 Webpack 5。如果没有自定义 webpack 配置，那么你的应用已经在使用 webpack 5。如果有自定义 webpack 配置，可以参考 [Next.js webpack 5 文档](https://nextjs.org/docs/messages/webpack5) 获取升级指南。

### 默认清理 `distDir` {#cleaning-the-distdir-is-now-a-default}

现在默认清理构建输出目录（默认为 `.next`），但保留 Next.js 缓存。更多信息请参阅[清理 `distDir` 的 RFC](https://github.com/vercel/next.js/discussions/6009)。

如果你的应用之前依赖旧行为，可以在 `next.config.js` 中添加 `cleanDistDir: false` 标志，禁用新的默认行为。

### `next dev` 与 `next start` 现在支持 `PORT` {#port-is-now-supported-for-next-dev-and-next-start}

Next.js 11 支持 `PORT` 环境变量，用于设置应用运行的端口。仍建议使用 `-p`/`--port`，但如果由于某种原因无法使用 `-p`，现在可以改用 `PORT`。

例如：

```
PORT=4000 next start
```

### 自定义 `next.config.js` 以导入图片 {#nextconfigjs-customization-to-import-images}

Next.js 11 支持通过 `next/image` 静态导入图片。这项新功能依赖处理图片导入的能力。如果之前添加了 `next-images` 或 `next-optimized-images` 包，那么可以迁移至使用 `next/image` 的新内置支持，或者禁用该功能：

```js filename="next.config.js"
module.exports = {
  images: {
    disableStaticImages: true,
  },
}
```

### 从 `pages/_app.js` 中移除 `super.componentDidCatch()` {#remove-supercomponentdidcatch-from-pages_appjs}

`next/app` 组件的 `componentDidCatch` 在 Next.js 9 中已被弃用，因为不再需要它，此后它也不执行任何操作。Next.js 11 已移除该方法。

如果 `pages/_app.js` 包含自定义 `componentDidCatch` 方法，可以移除 `super.componentDidCatch`，因为它已不再需要。

### 从 `pages/_app.js` 中移除 `Container` {#remove-container-from-pages_appjs}

该导出在 Next.js 9 中已弃用，因为它不再需要，此后它也不执行任何操作，只会在开发期间发出警告。Next.js 11 已移除该导出。

如果 `pages/_app.js` 从 `next/app` 导入了 `Container`，可以移除它，因为它已被删除。更多信息请参阅[文档](https://nextjs.org/docs/messages/app-container-deprecated)。

### 移除页面组件对 `props.url` 的使用 {#remove-propsurl-usage-from-page-components}

该属性在 Next.js 4 中已弃用，此后会在开发阶段显示警告。随着 `getStaticProps` / `getServerSideProps` 的引入，这些方法已经禁止使用 `props.url`。Next.js 11 已彻底移除它。

更多详情请参阅[文档](https://nextjs.org/docs/messages/url-deprecated)。

### 移除 `next/image` 上的 `unsized` 属性 {#remove-unsized-property-on-nextimage}

`next/image` 的 `unsized` 属性在 Next.js 10.0.1 中已弃用。可改用 `layout="fill"`。Next.js 11 已移除 `unsized`。

### 移除 `next/dynamic` 上的 `modules` 属性 {#remove-modules-property-on-nextdynamic}

`next/dynamic` 的 `modules` 和 `render` 选项在 Next.js 9.5 中已弃用，目的是使 `next/dynamic` API 更接近 `React.lazy`。Next.js 11 已移除这两个选项。

从 Next.js 8 起，文档中就不再提及该选项，因此你的应用使用它的可能性较小。

如果确实使用了 `modules` 和 `render`，可以参阅[文档](https://nextjs.org/docs/messages/next-dynamic-modules)。

### 移除 `Head.rewind` {#remove-headrewind}

`Head.rewind` 从 Next.js 9.5 起就不再执行任何操作，Next.js 11 已将它移除。你可以安全地删除对它的使用。

### 默认排除 Moment.js 的区域设置 {#momentjs-locales-excluded-by-default}

Moment.js 默认包含许多区域设置的翻译。现在 Next.js 默认自动排除这些区域设置，以优化使用 Moment.js 的应用的 bundle 体积。

若要加载特定区域设置，请使用以下代码片段：

```js
import moment from 'moment'
import 'moment/locale/ja'

moment.locale('ja')
```

如果不希望采用新行为，可以在 `next.config.js` 中添加 `excludeDefaultMomentLocales: false` 来退出这个默认行为。不过强烈建议不要禁用此优化，因为它可以显著减小 Moment.js 的体积。

### 更新 `router.events` 的用法 {#update-usage-of-routerevents}

如果在渲染期间访问 `router.events`，请注意 Next.js 11 在预渲染期间不再提供 `router.events`。确保在 `useEffect` 中访问 `router.events`：

```js
useEffect(() => {
  const handleRouteChange = (url, { shallow }) => {
    console.log(
      `App is changing to ${url} ${
        shallow ? 'with' : 'without'
      } shallow routing`
    )
  }

  router.events.on('routeChangeStart', handleRouteChange)

  // If the component is unmounted, unsubscribe
  // from the event with the `off` method:
  return () => {
    router.events.off('routeChangeStart', handleRouteChange)
  }
}, [router])
```

如果应用使用 `router.router.events`（它是未公开的内部属性），也请确保改用 `router.events`。

## 从 React 16 升级至 17 {#react-16-to-17}

React 17 引入了新的 [JSX 转换](https://reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)，将 Next.js 长期拥有的一个特性带到了更广泛的 React 生态：使用 JSX 时不必再 `import React from 'react'`。使用 React 17 时，Next.js 将自动采用新的转换。这种转换不会使 `React` 变量成为全局变量，此行为是此前 Next.js 实现中意外产生的副作用。[现有 Codemod](/zh-doc-nextjs/docs/pages/guides/upgrading/codemods/#add-missing-react-import) 可以自动修复未导入 `React` 却意外使用它的情况。

大部分应用已使用 React 最新版本。Next.js 11 将 React 的最低版本更新为 17.0.2。

若要升级，可以运行以下命令：

```
npm install react@latest react-dom@latest
```

或者使用 `yarn`：

```
yarn add react@latest react-dom@latest
```
