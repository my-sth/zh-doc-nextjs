---
title: "客户端渲染（CSR）"
slug: "docs/pages/building-your-application/rendering/client-side-rendering"
original: "https://nextjs.org/docs/pages/building-your-application/rendering/client-side-rendering"
sourceHash: "0e05a5ae4c2e259cd0bcc9bc918b833e51b6c4c3da4361042be1318780f4c41a"
---

在 React 客户端渲染（CSR）中，浏览器下载一个最精简的 HTML 页面及页面所需的 JavaScript。随后由 JavaScript 更新 DOM 并渲染页面。应用首次加载时，用户可能需要稍等片刻才能看到完整页面，这是因为只有全部 JavaScript 下载、解析并执行完毕，页面才会完全渲染。

页面首次加载完成后，导航至同一网站的其他页面通常会更快，因为只需要获取必要的数据，JavaScript 就能重新渲染页面的部分内容，无需刷新整个页面。

在 Next.js 中，有两种方式可以实现客户端渲染：

1. 在页面中使用 React 的 `useEffect()` Hook，而不是使用服务端渲染方法（[`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 和 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)）。
2. 使用 [SWR](https://swr.vercel.app/) 或 [TanStack Query](https://tanstack.com/query/latest/) 等数据获取库在客户端获取数据（推荐）。

以下是在 Next.js 页面中使用 `useEffect()` 的示例：

```jsx filename="pages/index.js"
import React, { useState, useEffect } from 'react'

export function Page() {
  const [data, setData] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch('https://api.example.com/data')
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result = await response.json()
      setData(result)
    }

    fetchData().catch((e) => {
      // handle the error as needed
      console.error('An error occurred while fetching the data: ', e)
    })
  }, [])

  return <p>{data ? `Your data: ${data}` : 'Loading...'}</p>
}
```

上方示例中，组件开始时渲染 `Loading...`。然后，数据获取完成后重新渲染并展示数据。

尽管在 `useEffect` 中获取数据是你可能在较早的 React 应用中见到的模式，我们仍建议使用数据获取库，从而获得更好的性能、缓存、乐观更新等能力。以下是使用 [SWR](https://swr.vercel.app/) 在客户端获取数据的最小示例：

```jsx filename="pages/index.js"
import useSWR from 'swr'

export function Page() {
  const { data, error, isLoading } = useSWR(
    'https://api.example.com/data',
    fetcher
  )

  if (error) return <p>Failed to load.</p>
  if (isLoading) return <p>Loading...</p>

  return <p>Your Data: {data}</p>
}
```

> **值得了解**：
>
> 请注意，CSR 可能影响 SEO。某些搜索引擎爬虫可能不会执行 JavaScript，因此只能看到应用初始的空状态或加载状态。此外，对于网络连接或设备较慢的用户来说，也可能造成性能问题，因为他们必须等待所有 JavaScript 加载并运行后才能看到完整页面。Next.js 提倡混合方式，让你能**根据应用中各页面的需求**组合使用[服务端渲染](/zh-doc-nextjs/docs/pages/building-your-application/rendering/server-side-rendering/)、[静态站点生成](/zh-doc-nextjs/docs/pages/building-your-application/rendering/static-site-generation/)与客户端渲染。在 App Router 中，还可使用 [Suspense 加载 UI](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)，在页面渲染期间展示加载指示器。

**延伸阅读**

了解 Next.js 中其他渲染方法。

- [服务端渲染（SSR）](/zh-doc-nextjs/docs/pages/building-your-application/rendering/server-side-rendering/)：在每次请求时使用服务端渲染来渲染页面。
- [静态站点生成（SSG）](/zh-doc-nextjs/docs/pages/building-your-application/rendering/static-site-generation/)：使用静态站点生成（SSG）在构建时预渲染页面。
- [ISR](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)：了解如何使用增量静态再生成在运行时创建或更新静态页面。
