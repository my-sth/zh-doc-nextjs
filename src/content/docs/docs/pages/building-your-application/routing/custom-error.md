---
title: "自定义错误"
slug: "docs/pages/building-your-application/routing/custom-error"
original: "https://nextjs.org/docs/pages/building-your-application/routing/custom-error"
sourceHash: "396474e8ef1855fbb84cfbae237a76c439c66c4fa365b3a81527639f68343e7f"
---

## 404 页面 {#404-page}

404 页面可能会被频繁访问。对于每次访问都在服务端渲染错误页面，会增加 Next.js 服务器的负载，可能导致成本上升、体验变慢。

为避免上述问题，Next.js 默认提供静态 404 页面，无需添加任何额外文件。

> **值得了解**：默认 404 和 500 页面通过 `prefers-color-scheme` 遵循操作系统的配色方案，不会读取应用级主题。由于 `pages/404.js` 和 `pages/500.js` 在自定义 `App` 中渲染，因此提供自己的文件可以应用全局样式和主题。

### 自定义 404 页面 {#customizing-the-404-page}

要创建自定义 404 页面，可以创建 `pages/404.js` 文件。该文件在构建期间静态生成。

```jsx filename="pages/404.js"
export default function Custom404() {
  return <h1>404 - Page Not Found</h1>
}
```

> **值得了解**：如果需要在构建时获取数据，可以在该页面中使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)。

## 500 页面 {#500-page}

对于每次访问都在服务端渲染错误页面，会增加响应错误的复杂度。为了让用户尽快收到错误响应，Next.js 默认提供静态 500 页面，无需添加任何额外文件。

### 自定义 500 页面 {#customizing-the-500-page}

要自定义 500 页面，可以创建 `pages/500.js` 文件。该文件在构建期间静态生成。

```jsx filename="pages/500.js"
export default function Custom500() {
  return <h1>500 - Server-side error occurred</h1>
}
```

> **值得了解**：如果需要在构建时获取数据，可以在该页面中使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)。

### 更高级的错误页面自定义 {#more-advanced-error-page-customizing}

客户端和服务端的 500 错误均由 `Error` 组件处理。如果希望覆盖它，请定义 `pages/_error.js` 文件并添加以下代码：

```jsx
function Error({ statusCode }) {
  return (
    <p>
      {statusCode
        ? `An error ${statusCode} occurred on server`
        : 'An error occurred on client'}
    </p>
  )
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404
  return { statusCode }
}

export default Error
```

> `pages/_error.js` 仅用于生产环境。开发期间你将获得带有调用栈的错误，从而了解错误的来源。

### 复用内置错误页面 {#reusing-the-built-in-error-page}

如果想渲染内置错误页面，可以通过导入 `Error` 组件实现：

```jsx
import Error from 'next/error'

export async function getServerSideProps() {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const errorCode = res.ok ? false : res.status
  const json = await res.json()

  return {
    props: { errorCode, stars: json.stargazers_count },
  }
}

export default function Page({ errorCode, stars }) {
  if (errorCode) {
    return <Error statusCode={errorCode} />
  }

  return <div>Next stars: {stars}</div>
}
```

如果希望在 `statusCode` 之外传入一条文本消息，`Error` 组件还接受 `title` 属性。

如果有自定义 `Error` 组件，请务必改为导入该组件。`next/error` 导出的是 Next.js 使用的默认组件。

### 注意事项 {#caveats}

- `Error` 目前不支持 Next.js 的[数据获取方法](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)，如 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 或 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。
- 与 `_app` 一样，`_error` 是保留的 pathname。`_error` 用于定义错误页面的自定义布局和行为。通过[路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/)直接访问或在[自定义服务器](/zh-doc-nextjs/docs/pages/guides/custom-server/)中渲染 `/_error` 时，将返回 404。
