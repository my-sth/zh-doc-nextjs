---
title: "getServerSideProps"
slug: "docs/pages/api-reference/functions/get-server-side-props"
original: "https://nextjs.org/docs/pages/api-reference/functions/get-server-side-props"
sourceHash: "7392d943462a6111361a9c0774b50390f9901fef23807ae09bba88d2b54f1214"
---

在页面中导出名为 `getServerSideProps` 的函数（服务端渲染）时，Next.js 会使用 `getServerSideProps` 返回的数据，在每次请求时预渲染页面。如果希望获取经常变化的数据，并更新页面以展示最新数据，这一方式就很有用。

```tsx filename="pages/index.tsx" switcher
import type { InferGetServerSidePropsType, GetServerSideProps } from 'next'

type Repo = {
  name: string
  stargazers_count: number
}

export const getServerSideProps = (async () => {
  // Fetch data from external API
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo: Repo = await res.json()
  // Pass data to the page via props
  return { props: { repo } }
}) satisfies GetServerSideProps<{ repo: Repo }>

export default function Page({
  repo,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <p>{repo.stargazers_count}</p>
    </main>
  )
}
```

```jsx filename="pages/index.js" switcher
export async function getServerSideProps() {
  // Fetch data from external API
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  // Pass data to the page via props
  return { props: { repo } }
}

export default function Page({ repo }) {
  return (
    <main>
      <p>{repo.stargazers_count}</p>
    </main>
  )
}
```

可以在顶层作用域中导入模块，供 `getServerSideProps` 使用。此处使用的导入项**不会打包到客户端**。这意味着可以**直接在 `getServerSideProps` 中编写服务端代码**，包括从数据库获取数据。

## Context 参数 {#context-parameter}

`context` 参数是一个包含以下键的对象：

| 名称 | 说明 |
| --- | --- |
| `params` | 如果此页面使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)，则 `params` 包含路由参数。例如页面名为 `[id].js` 时，`params` 的形式为 `{ id: ... }`。 |
| `req` | [HTTP IncomingMessage 对象](https://nodejs.org/api/http.html#http_class_http_incomingmessage)，另有 `cookies` 属性，它是一个字符串键映射到 Cookie 字符串值的对象。 |
| `res` | [HTTP 响应对象](https://nodejs.org/api/http.html#http_class_http_serverresponse)。 |
| `query` | 表示查询字符串的对象，包括动态路由参数。 |
| `preview` | （已弃用，改用 `draftMode`）页面处于[预览模式](/zh-doc-nextjs/docs/pages/guides/preview-mode/)时为 `true`，否则为 `false`。 |
| `previewData` | （已弃用，改用 `draftMode`）由 `setPreviewData` 设置的[预览](/zh-doc-nextjs/docs/pages/guides/preview-mode/)数据。 |
| `draftMode` | 页面处于[草稿模式](/zh-doc-nextjs/docs/pages/guides/draft-mode/)时为 `true`，否则为 `false`。 |
| `resolvedUrl` | 规范化的请求 `URL`，会移除客户端切换时的 `_next/data` 前缀，并包含原始查询值。 |
| `locale` | 包含当前语言区域（启用时）。 |
| `locales` | 包含所有支持的语言区域（启用时）。 |
| `defaultLocale` | 包含配置的默认语言区域（启用时）。 |

## getServerSideProps 返回值 {#getserversideprops-return-values}

`getServerSideProps` 函数应返回一个包含以下**任一**属性的对象：

### `props` {#props}

`props` 对象由键值对组成，其每个值都会被页面组件接收。它应该是一个[可序列化对象](https://developer.mozilla.org/docs/Glossary/Serialization)，以便所有传递的 props 都能够使用 [`JSON.stringify`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) 序列化。

```jsx
export async function getServerSideProps(context) {
  return {
    props: { message: `Next.js is awesome` }, // will be passed to the page component as props
  }
}
```

### `notFound` {#notfound}

布尔值 `notFound` 允许页面返回 `404` 状态及 [404 页面](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-error/#404-page)。使用 `notFound: true` 时，即使之前已成功生成过页面，也会返回 `404`。这旨在支持用户生成内容被其作者删除等场景。

```js
export async function getServerSideProps(context) {
  const res = await fetch(`https://.../data`)
  const data = await res.json()

  if (!data) {
    return {
      notFound: true,
    }
  }

  return {
    props: { data }, // will be passed to the page component as props
  }
}
```

### `redirect` {#redirect}

`redirect` 对象允许重定向到内部和外部资源，其结构应符合 `{ destination: string, permanent: boolean }`。在某些少见情况下，可能需要为较旧的 HTTP 客户端指定自定义状态码，以便正常重定向。此时可以使用 `statusCode` 属性替代 `permanent` 属性，但两者不能同时使用。

```js
export async function getServerSideProps(context) {
  const res = await fetch(`https://.../data`)
  const data = await res.json()

  if (!data) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  return {
    props: {}, // will be passed to the page component as props
  }
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.4.0` | [App Router](/zh-doc-nextjs/docs/app/getting-started/fetching-data/) 已稳定，提供更简洁的数据获取方式。 |
| `v10.0.0` | 增加 `locale`、`locales`、`defaultLocale` 和 `notFound` 选项。 |
| `v9.3.0` | 引入 `getServerSideProps`。 |
