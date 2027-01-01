---
title: "服务端渲染（SSR）"
slug: "docs/pages/building-your-application/rendering/server-side-rendering"
original: "https://nextjs.org/docs/pages/building-your-application/rendering/server-side-rendering"
sourceHash: "3647d5f62ddc4de4e4ab718a7daf6bc6c92df6fd5f48814e26b1a92cd47ddcea"
---

> 也称为「SSR」或「动态渲染」。

如果页面使用**服务端渲染**，则页面 HTML 会在**每次请求时**生成。

要对页面使用服务端渲染，需要 `export` 一个名为 `getServerSideProps` 的 `async` 函数。服务器会在每次请求时调用此函数。

例如，假设页面需要预渲染经常更新的数据（从外部 API 获取）。可以像下面这样编写 `getServerSideProps`，获取数据并传递给 `Page`：

```jsx
export default function Page({ data }) {
  // Render data...
}

// This gets called on every request
export async function getServerSideProps() {
  // Fetch data from external API
  const res = await fetch(`https://.../data`)
  const data = await res.json()

  // Pass data to the page via props
  return { props: { data } }
}
```

可以看到，`getServerSideProps` 与 `getStaticProps` 类似，区别是 `getServerSideProps` 在每次请求时运行，而不是在构建时运行。

要进一步了解 `getServerSideProps` 的工作原理，请参阅我们的[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)。
