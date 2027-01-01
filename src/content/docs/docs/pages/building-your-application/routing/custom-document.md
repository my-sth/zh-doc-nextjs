---
title: "自定义 Document"
slug: "docs/pages/building-your-application/routing/custom-document"
original: "https://nextjs.org/docs/pages/building-your-application/routing/custom-document"
sourceHash: "9e61e23467f30426844c35515fda87f71d8cc0e27850c4afa5f66a65d728071f"
---

自定义 `Document` 可以更新渲染[页面](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/)时使用的 `<html>` 与 `<body>` 标签。

要覆盖默认 `Document`，请创建如下所示的 `pages/_document` 文件：

```tsx filename="pages/_document.tsx" switcher
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

```jsx filename="pages/_document.jsx" switcher
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

> **值得了解**：
>
> - `_document` 仅在服务器上渲染，因此不能在此文件中使用 `onClick` 等事件处理器。
> - 为了正确渲染页面，必须包含 `<Html>`、`<Head />`、`<Main />` 和 `<NextScript />`。

## 注意事项 {#caveats}

- `_document` 中使用的 `<Head />` 组件与 [`next/head`](/zh-doc-nextjs/docs/pages/api-reference/components/head/) 不同。这里使用的 `<Head />` 组件仅应用于所有页面共用的 `<head>` 代码。其他情况（例如 `<title>` 标签）建议在页面或组件内使用 [`next/head`](/zh-doc-nextjs/docs/pages/api-reference/components/head/)。
- `<Main />` 外部的 React 组件不会由浏览器初始化。**不要**在这里添加应用逻辑或自定义 CSS（如 `styled-jsx`）。如果所有页面都需要共享组件（例如菜单或工具栏），请改为阅读[布局](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/#layout-pattern)。
- `Document` 目前不支持 Next.js 的[数据获取方法](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)，例如 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 或 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。

## 自定义 `renderPage` {#customizing-renderpage}

自定义 `renderPage` 是进阶用法，仅在 CSS-in-JS 等库需要支持服务端渲染时才有必要。内置的 `styled-jsx` 支持不需要此操作。

**我们不推荐使用这一模式。** 请考虑[逐步采用](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/) App Router，从而更轻松地为页面和布局获取数据。

```tsx filename="pages/_document.tsx" switcher
import Document, {
  Html,
  Head,
  Main,
  NextScript,
  DocumentContext,
  DocumentInitialProps,
} from 'next/document'

class MyDocument extends Document {
  static async getInitialProps(
    ctx: DocumentContext
  ): Promise<DocumentInitialProps> {
    const originalRenderPage = ctx.renderPage

    // Run the React rendering logic synchronously
    ctx.renderPage = () =>
      originalRenderPage({
        // Useful for wrapping the whole react tree
        enhanceApp: (App) => App,
        // Useful for wrapping in a per-page basis
        enhanceComponent: (Component) => Component,
      })

    // Run the parent `getInitialProps`, it now includes the custom `renderPage`
    const initialProps = await Document.getInitialProps(ctx)

    return initialProps
  }

  render() {
    return (
      <Html lang="en">
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
```

```jsx filename="pages/_document.jsx" switcher
import Document, { Html, Head, Main, NextScript } from 'next/document'

class MyDocument extends Document {
  static async getInitialProps(ctx) {
    const originalRenderPage = ctx.renderPage

    // Run the React rendering logic synchronously
    ctx.renderPage = () =>
      originalRenderPage({
        // Useful for wrapping the whole react tree
        enhanceApp: (App) => App,
        // Useful for wrapping in a per-page basis
        enhanceComponent: (Component) => Component,
      })

    // Run the parent `getInitialProps`, it now includes the custom `renderPage`
    const initialProps = await Document.getInitialProps(ctx)

    return initialProps
  }

  render() {
    return (
      <Html lang="en">
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
```

> **值得了解**：
>
> - 客户端切换期间不会调用 `_document` 中的 `getInitialProps`。
> - `_document` 的 `ctx` 对象与 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/#context-object) 接收到的对象等价，只是新增了 `renderPage`。
