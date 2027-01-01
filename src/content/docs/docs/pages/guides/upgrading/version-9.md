---
title: "如何升级至版本 9"
slug: "docs/pages/guides/upgrading/version-9"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-9"
sourceHash: "2564d4b3fcefbe1509711a5eaf4b9febc9a6ae9be2e817d0bfc2da050ea4f5fa"
---

若要升级至版本 9，请运行以下命令：

```bash filename="Terminal"
npm i next@9
```

```bash filename="Terminal"
yarn add next@9
```

```bash filename="Terminal"
pnpm up next@9
```

```bash filename="Terminal"
bun add next@9
```

> **值得了解**：如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级至相应版本。

## 检查自定义 App 文件（`pages/_app.js`） {#check-your-custom-app-file-pages_appjs}

如果此前复制了[自定义 `<App>`](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/) 示例，你也许可以移除 `getInitialProps`。

尽可能从 `pages/_app.js` 中移除 `getInitialProps`，对于充分利用 Next.js 的新功能很重要！

下面这个 `getInitialProps` 没有实际作用，可以移除：

```js
class MyApp extends App {
  // Remove me, I do nothing!
  static async getInitialProps({ Component, ctx }) {
    let pageProps = {}

    if (Component.getInitialProps) {
      pageProps = await Component.getInitialProps(ctx)
    }

    return { pageProps }
  }

  render() {
    // ... etc
  }
}
```

## 破坏性变更 {#breaking-changes}

### 不再需要 `@zeit/next-typescript` {#zeitnext-typescript-is-no-longer-necessary}

Next.js 现在会忽略 `@zeit/next-typescript` 的使用，并警告你将其移除。请从 `next.config.js` 中移除这个插件。

从自定义 `.babelrc`（如果存在）中移除对 `@zeit/next-typescript/babel` 的引用。

还应从 `next.config.js` 中移除对 [`fork-ts-checker-webpack-plugin`](https://github.com/Realytics/fork-ts-checker-webpack-plugin/issues) 的使用。

TypeScript 类型定义已随 `next` 包发布，因此你需要卸载 `@types/next`，否则两者会发生冲突。

以下类型有所不同：

> 此列表由社区创建，旨在帮助你升级。如果发现其他差异，请提交 Pull Request 到该列表，帮助其他用户。

从：

```tsx
import { NextContext } from 'next'
import { NextAppContext, DefaultAppIProps } from 'next/app'
import { NextDocumentContext, DefaultDocumentIProps } from 'next/document'
```

改为：

```tsx
import { NextPageContext } from 'next'
import { AppContext, AppInitialProps } from 'next/app'
import { DocumentContext, DocumentInitialProps } from 'next/document'
```

### `config` 现在是页面的一个导出项 {#the-config-key-is-now-an-export-on-a-page}

不能再从页面导出名为 `config` 的自定义变量（即 `export { config }` / `export const config ...`）。

现在这个导出的变量用于指定页面级 Next.js 配置，例如主动启用 AMP 和 API Route 功能。

必须将并非用于 Next.js 配置的 `config` 导出重命名为其他名称。

### `next/dynamic` 加载时默认不再渲染 "loading..." {#nextdynamic-no-longer-renders-loading-by-default-while-loading}

动态组件加载时默认不渲染任何内容。仍可以通过设置 `loading` 属性来自定义这一行为：

```jsx
import dynamic from 'next/dynamic'

const DynamicComponentWithCustomLoading = dynamic(
  () => import('../components/hello2'),
  {
    loading: () => <p>Loading</p>,
  }
)
```

### 移除 `withAmp`，改用导出的配置对象 {#withamp-has-been-removed-in-favor-of-an-exported-configuration-object}

Next.js 现在引入了页面级配置的概念，为保持一致性，移除了 `withAmp` 高阶组件。

**在 Next.js 项目根目录运行以下命令即可自动迁移此变更：**

```bash filename="Terminal"
curl -L https://github.com/vercel/next-codemod/archive/master.tar.gz | tar -xz --strip=2 next-codemod-master/transforms/withamp-to-config.js npx jscodeshift -t ./withamp-to-config.js pages/**/*.js
```

若要手动迁移，或查看 Codemod 的输出，请参阅以下内容：

**之前**

```jsx
import { withAmp } from 'next/amp'

function Home() {
  return <h1>My AMP Page</h1>
}

export default withAmp(Home)
// or
export default withAmp(Home, { hybrid: true })
```

**之后**

```jsx
export default function Home() {
  return <h1>My AMP Page</h1>
}

export const config = {
  amp: true,
  // or
  amp: 'hybrid',
}
```

### `next export` 不再将页面导出为 `index.html` {#next-export-no-longer-exports-pages-as-indexhtml}

此前，导出 `pages/about.js` 会生成 `out/about/index.html`。现在此行为已变更为生成 `out/about.html`。

可以创建一个包含以下内容的 `next.config.js`，来恢复此前的行为：

```js filename="next.config.js"
module.exports = {
  trailingSlash: true,
}
```

### 对 `pages/api/` 的处理不同 {#pagesapi-is-treated-differently}

现在 `pages/api/` 中的页面被视为 [API Routes](https://nextjs.org/blog/next-9#api-routes)。

此目录中的页面不再包含客户端 bundle。

## 已弃用的功能 {#deprecated-features}

### `next/dynamic` 已弃用一次加载多个模块的功能 {#nextdynamic-has-deprecated-loading-multiple-modules-at-once}

`next/dynamic` 已弃用一次加载多个模块的能力，以更接近 React 的实现（`React.lazy` 和 `Suspense`）。

更新依赖这种行为的代码相对简单！我们提供了一个变更前后的示例，帮助你迁移应用：

**之前**

```jsx
import dynamic from 'next/dynamic'

const HelloBundle = dynamic({
  modules: () => {
    const components = {
      Hello1: () => import('../components/hello1').then((m) => m.default),
      Hello2: () => import('../components/hello2').then((m) => m.default),
    }

    return components
  },
  render: (props, { Hello1, Hello2 }) => (
    <div>
      <h1>{props.title}</h1>
      <Hello1 />
      <Hello2 />
    </div>
  ),
})

function DynamicBundle() {
  return <HelloBundle title="Dynamic Bundle" />
}

export default DynamicBundle
```

**之后**

```jsx
import dynamic from 'next/dynamic'

const Hello1 = dynamic(() => import('../components/hello1'))
const Hello2 = dynamic(() => import('../components/hello2'))

function HelloBundle({ title }) {
  return (
    <div>
      <h1>{title}</h1>
      <Hello1 />
      <Hello2 />
    </div>
  )
}

function DynamicBundle() {
  return <HelloBundle title="Dynamic Bundle" />
}

export default DynamicBundle
```
