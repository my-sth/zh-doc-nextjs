---
title: "getInitialProps"
slug: "docs/pages/api-reference/functions/get-initial-props"
original: "https://nextjs.org/docs/pages/api-reference/functions/get-initial-props"
sourceHash: "57d7cca525a1a6c348116f576274c5987bc1e2f0b9f7479f84c986cdc92cc6ae"
---

> **提示**：`getInitialProps` 是旧版 API。我们建议改用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 或 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。

`getInitialProps` 是一个可添加到页面默认导出的 React 组件上的 `async` 函数。它会在服务端运行，并在页面切换期间于客户端再次运行。函数结果将作为 `props` 转发给 React 组件。

```tsx filename="pages/index.tsx" switcher
import { NextPageContext } from 'next'

Page.getInitialProps = async (ctx: NextPageContext) => {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const json = await res.json()
  return { stars: json.stargazers_count }
}

export default function Page({ stars }: { stars: number }) {
  return stars
}
```

```jsx filename="pages/index.js" switcher
Page.getInitialProps = async (ctx) => {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const json = await res.json()
  return { stars: json.stargazers_count }
}

export default function Page({ stars }) {
  return stars
}
```

> **提示**：
>
> - 服务端渲染时会序列化 `getInitialProps` 返回的数据。请确保返回的对象为普通 `Object`，而非 `Date`、`Map` 或 `Set`。
> - 首次加载页面时，`getInitialProps` 仅在服务器端运行。之后，当通过 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 组件或 [`next/router`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 导航到其他路由时，`getInitialProps` 也会在客户端运行。
> - 如果在自定义 `_app.js` 中使用 `getInitialProps`，且导航目标页面使用 `getServerSideProps`，则 `getInitialProps` 将**仅**在服务器端运行。

## Context 对象 {#context-object}

`getInitialProps` 接收一个名为 `context` 的参数，它是具有以下属性的对象：

| 名称 | 说明 |
| --- | --- |
| `pathname` | 当前路由，即页面在 `/pages` 中的路径。 |
| `query` | URL 查询字符串，解析为对象。 |
| `asPath` | 浏览器中显示的实际路径（含查询字符串）的 `String`。 |
| `req` | [HTTP 请求对象](https://nodejs.org/api/http.html#http_class_http_incomingmessage)（仅服务端）。 |
| `res` | [HTTP 响应对象](https://nodejs.org/api/http.html#http_class_http_serverresponse)（仅服务端）。 |
| `err` | 如果渲染期间遇到错误，则为错误对象。 |

## 注意事项 {#caveats}

- `getInitialProps` 只能在 `pages/` 顶层页面文件中使用，不能用于嵌套组件。如果希望在组件层级进行嵌套数据获取，请考虑了解 [App Router](/zh-doc-nextjs/docs/app/getting-started/fetching-data/)。
- 无论路由是静态还是动态的，`getInitialProps` 作为 `props` 返回的任何数据都可在客户端的初始 HTML 中查看。这是为了保证页面能正确[水合](https://react.dev/reference/react-dom/hydrate)。请确保不要在 `props` 中传递不应暴露给客户端的敏感信息。
