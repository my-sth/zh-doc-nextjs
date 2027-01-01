---
title: "自定义 App"
slug: "docs/pages/building-your-application/routing/custom-app"
original: "https://nextjs.org/docs/pages/building-your-application/routing/custom-app"
sourceHash: "8e5bef6622f352e9b187d8b89ca280a70ceebb4b448d3eeff327a3bcc60e48f6"
---

Next.js 使用 `App` 组件来初始化页面。你可以覆盖它来控制页面初始化，并且可以：

- 创建页面切换期间保留的共享布局
- 向页面注入额外数据
- [添加全局 CSS](/zh-doc-nextjs/docs/app/getting-started/css/)

## 用法 {#usage}

要覆盖默认 `App`，请创建如下所示的 `pages/_app` 文件：

```tsx filename="pages/_app.tsx" switcher
import type { AppProps } from 'next/app'

export default function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
```

```jsx filename="pages/_app.jsx" switcher
export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

`Component` prop 是当前激活的 `page`，因此在路由间导航时，`Component` 将变为新的 `page`。这样，传递给 `Component` 的任何 props 都会由 `page` 接收。

`pageProps` 是一个对象，包含通过我们的某种[数据获取方法](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)为页面预先加载的初始 props，否则它是空对象。

> **值得了解**：
>
> - 如果应用正在运行，并且添加了自定义 `App`，就需要重启开发服务器。仅当此前不存在 `pages/_app.js` 时才需要这样做。
> - `App` 不支持 Next.js 的[数据获取方法](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)，例如 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 或 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。

## 在 `App` 中使用 `getInitialProps` {#getinitialprops-with-app}

在 `App` 中使用 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/) 将禁用不含 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 的页面的[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)。

**我们不推荐使用这一模式。** 请考虑[逐步采用](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/) App Router，从而更轻松地为页面和布局获取数据。

```tsx filename="pages/_app.tsx" switcher
import App, { AppContext, AppInitialProps, AppProps } from 'next/app'

type AppOwnProps = { example: string }

export default function MyApp({
  Component,
  pageProps,
  example,
}: AppProps & AppOwnProps) {
  return (
    <>
      <p>Data: {example}</p>
      <Component {...pageProps} />
    </>
  )
}

MyApp.getInitialProps = async (
  context: AppContext
): Promise<AppOwnProps & AppInitialProps> => {
  const ctx = await App.getInitialProps(context)

  return { ...ctx, example: 'data' }
}
```

```jsx filename="pages/_app.jsx" switcher
import App from 'next/app'

export default function MyApp({ Component, pageProps, example }) {
  return (
    <>
      <p>Data: {example}</p>
      <Component {...pageProps} />
    </>
  )
}

MyApp.getInitialProps = async (context) => {
  const ctx = await App.getInitialProps(context)

  return { ...ctx, example: 'data' }
}
```
