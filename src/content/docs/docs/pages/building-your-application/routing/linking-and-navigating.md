---
title: "链接与导航"
slug: "docs/pages/building-your-application/routing/linking-and-navigating"
original: "https://nextjs.org/docs/pages/building-your-application/routing/linking-and-navigating"
sourceHash: "f68ca11f1ee522a3ff90334a83794cbf3a825bbc3e9edf2c131275e4198b43e3"
---

Next.js 路由器允许你在页面之间进行客户端路由切换，类似单页应用。

Next.js 提供了名为 `Link` 的 React 组件来执行这种客户端路由切换。

```jsx
import Link from 'next/link'

function Home() {
  return (
    <ul>
      <li>
        <Link href="/">Home</Link>
      </li>
      <li>
        <Link href="/about">About Us</Link>
      </li>
      <li>
        <Link href="/blog/hello-world">Blog Post</Link>
      </li>
    </ul>
  )
}

export default Home
```

上面的示例使用了多个链接，每个链接都将路径（`href`）映射到一个已知页面：

- `/` → `pages/index.js`
- `/about` → `pages/about.js`
- `/blog/hello-world` → `pages/blog/[slug].js`

对于使用[静态生成](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)的页面，只要 `<Link />` 处于视口内（初始时在视口内或因滚动进入视口），默认就会预取对应页面（包括相应数据）。[服务端渲染](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)路由的数据则**仅在**点击 `<Link />` 时才获取。

## 链接到动态路径 {#linking-to-dynamic-paths}

还可以使用插值创建路径，这对于[动态路由段](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)非常方便。例如，展示通过 prop 传递给组件的一组文章：

```jsx
import Link from 'next/link'

function Posts({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link href={`/blog/${encodeURIComponent(post.slug)}`}>
            {post.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default Posts
```

> 示例中使用了 [`encodeURIComponent`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent)，以保持路径与 UTF-8 兼容。

或者，可以使用 URL 对象：

```jsx
import Link from 'next/link'

function Posts({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={{
              pathname: '/blog/[slug]',
              query: { slug: post.slug },
            }}
          >
            {post.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default Posts
```

现在不再通过插值创建路径，而是在 `href` 中使用 URL 对象，其中：

- `pathname` 是 `pages` 目录中的页面名称，本例中为 `/blog/[slug]`。
- `query` 是含有动态路由段的对象，本例中为 `slug`。

## 注入路由器 {#injecting-the-router}

要在 React 组件中访问 [`router` 对象](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object)，可以使用 [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 或 [`withRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#withrouter)。

通常我们建议使用 [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)。

## 命令式路由 {#imperative-routing}

[`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 应当能够覆盖大多数路由需求，但也可在不使用它的情况下执行客户端导航，请参考 [`next/router` 文档](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/)。

以下示例展示如何使用 [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 进行基本页面导航：

```jsx
import { useRouter } from 'next/router'

export default function ReadMore() {
  const router = useRouter()

  return (
    <button onClick={() => router.push('/about')}>
      Click here to read more
    </button>
  )
}
```

## 浅层路由 {#shallow-routing}

:::details[示例]

- [浅层路由示例](https://github.com/vercel/next.js/tree/canary/examples/with-shallow-routing)

:::

浅层路由（Shallow Routing）允许你更改 URL，而不重新执行数据获取方法，包括 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)、[`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 和 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/)。

你会通过 [`router` 对象](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object)（由 [`useRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) 或 [`withRouter`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#withrouter) 添加）收到更新后的 `pathname` 与 `query`，同时不会丢失状态。

要启用浅层路由，将 `shallow` 选项设置为 `true`。请考虑以下示例：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

// Current URL is '/'
function Page() {
  const router = useRouter()

  useEffect(() => {
    // Always do navigations after the first render
    router.push('/?counter=10', undefined, { shallow: true })
  }, [])

  useEffect(() => {
    // The counter changed!
  }, [router.query.counter])
}

export default Page
```

URL 将更新至 `/?counter=10`，页面不会被替换，只改变路由状态。

你还可以像下方所示，通过 [`componentDidUpdate`](https://react.dev/reference/react/Component#componentdidupdate) 监视 URL 变化：

```jsx
componentDidUpdate(prevProps) {
  const { pathname, query } = this.props.router
  // verify props have changed to avoid an infinite loop
  if (query.counter !== prevProps.router.query.counter) {
    // fetch data based on the new query
  }
}
```

### 注意事项 {#caveats}

浅层路由**仅**适用于当前页面的 URL 变更。例如，假设有另一个页面 `pages/about.js`，然后执行以下代码：

```js
router.push('/?counter=10', '/about?counter=10', { shallow: true })
```

由于这是一个新页面，即使要求进行浅层路由，它也会卸载当前页面、加载新页面并等待数据获取。

当浅层路由与 Proxy 一起使用时，它不会像以前未使用 Proxy 时那样确保新页面与当前页面匹配。这是因为 Proxy 可以动态重写请求，而浅层路由会跳过数据获取，因此无法在客户端验证匹配。浅层路由变更必须始终被视为浅层变更。
