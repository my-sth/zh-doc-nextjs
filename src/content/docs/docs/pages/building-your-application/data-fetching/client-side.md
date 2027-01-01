---
title: "客户端数据获取"
slug: "docs/pages/building-your-application/data-fetching/client-side"
original: "https://nextjs.org/docs/pages/building-your-application/data-fetching/client-side"
sourceHash: "fc87e6007947e854e542150f7f86de02408967ec2960e2dd812fc7e681354c32"
---

当页面不要求 SEO 索引、不需要预渲染数据，或者页面内容需要频繁更新时，客户端数据获取很有用。不同于服务端渲染 API，你可以在组件级别使用客户端数据获取。

在页面级别获取时，数据在运行时获取，页面内容随着数据改变而更新。在组件级别使用时，数据在组件挂载时获取，组件内容随着数据改变而更新。

需要注意的是，使用客户端数据获取可能影响应用性能和页面加载速度。这是因为数据获取发生在组件或页面挂载时，并且数据不会被缓存。

## 使用 useEffect 获取客户端数据 {#client-side-data-fetching-with-useeffect}

以下示例展示如何使用 useEffect Hook 在客户端获取数据。

```jsx
import { useState, useEffect } from 'react'

function Profile() {
  const [data, setData] = useState(null)
  const [isLoading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/profile-data')
      .then((res) => res.json())
      .then((data) => {
        setData(data)
        setLoading(false)
      })
  }, [])

  if (isLoading) return <p>Loading...</p>
  if (!data) return <p>No profile data</p>

  return (
    <div>
      <h1>{data.name}</h1>
      <p>{data.bio}</p>
    </div>
  )
}
```

## 使用 SWR 获取客户端数据 {#client-side-data-fetching-with-swr}

Next.js 背后的团队创建了一个用于数据获取的 React Hook 库，名为 [**SWR**](https://swr.vercel.app/)。如果需要在客户端获取数据，**强烈推荐**使用它。它处理缓存、重新验证、焦点跟踪、按时间间隔重新获取数据等功能。

沿用上面的示例，这次可以使用 SWR 获取用户资料数据。SWR 会自动为我们缓存数据，并在数据过期时进行重新验证。

有关 SWR 的更多信息，请查看 [SWR 文档](https://swr.vercel.app/docs/getting-started)。

```jsx
import useSWR from 'swr'

const fetcher = (...args) => fetch(...args).then((res) => res.json())

function Profile() {
  const { data, error } = useSWR('/api/profile-data', fetcher)

  if (error) return <div>Failed to load</div>
  if (!data) return <div>Loading...</div>

  return (
    <div>
      <h1>{data.name}</h1>
      <p>{data.bio}</p>
    </div>
  )
}
```
