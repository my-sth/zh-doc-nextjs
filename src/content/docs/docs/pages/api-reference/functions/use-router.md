---
title: "useRouter"
slug: "docs/pages/api-reference/functions/use-router"
original: "https://nextjs.org/docs/pages/api-reference/functions/use-router"
sourceHash: "083583cc92fef1c1214fe431982566825049f4856b6ee03a5b3943f80a33f88a"
---

<span id="top"></span>

如果希望在应用中的任何函数组件内访问 [`router` 对象](#router-object)，可以使用 `useRouter` Hook，参见以下示例：

```jsx
import { useRouter } from 'next/router'

function ActiveLink({ children, href }) {
  const router = useRouter()
  const style = {
    marginRight: 10,
    color: router.asPath === href ? 'red' : 'black',
  }

  const handleClick = (e) => {
    e.preventDefault()
    router.push(href)
  }

  return (
    <a href={href} onClick={handleClick} style={style}>
      {children}
    </a>
  )
}

export default ActiveLink
```

> `useRouter` 是 [React Hook](https://react.dev/learn#using-hooks)，也就是说，它不能用于类组件。可以使用 [withRouter](#withrouter)，或者将类组件包裹在函数组件中。

## `router` 对象 {#router-object}

以下是 [`useRouter`](#top) 和 [`withRouter`](#withrouter) 所返回的 `router` 对象的定义：

- `pathname`：`String`，当前路由文件位于 `/pages` 之后的路径。因此，不包含 `basePath`、`locale` 和尾部斜杠（`trailingSlash: true`）。
- `query`：`Object`，解析为对象的查询字符串，包括[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)参数。如果页面不使用[服务端渲染](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)，则预渲染期间它为空对象。默认值为 `{}`。
- `asPath`：`String`，浏览器中显示的路径，包括查询参数，并遵循 `trailingSlash` 配置。不包含 `basePath` 和 `locale`。
- `isFallback`：`boolean`，当前页面是否处于[回退模式](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)。
- `basePath`：`String`，当前生效的 [basePath](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)（启用时）。
- `locale`：`String`，当前语言区域（启用时）。
- `locales`：`String[]`，所有支持的语言区域（启用时）。
- `defaultLocale`：`String`，当前默认语言区域（启用时）。
- `domainLocales`：`Array<{domain, defaultLocale, locales}>`，配置的域名语言区域。
- `isReady`：`boolean`，路由器字段是否已在客户端更新并准备就绪。仅应在 `useEffect` 方法中使用，而不是用于服务器端条件渲染。有关[自动静态优化页面](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)的场景，参阅相关文档。
- `isPreview`：`boolean`，应用当前是否处于[预览模式](/zh-doc-nextjs/docs/pages/guides/preview-mode/)。

> 如果页面通过服务端渲染或[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)进行渲染，使用 `asPath` 字段可能导致客户端和服务端之间的不一致。在 `isReady` 字段为 `true` 之前，请避免使用 `asPath`。

`router` 包含以下方法：

### router.push {#routerpush}

处理客户端页面切换。对于 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 不足以满足需求的场景，此方法很有用。

```js
router.push(url, as, options)
```

- `url`：`UrlObject | String`，要导航到的 URL（`UrlObject` 的属性请参阅 [Node.js URL 模块文档](https://nodejs.org/api/url.html#legacy-urlobject)）。
- `as`：`UrlObject | String`，可选的路径修饰参数，用于浏览器地址栏中显示的路径。在 Next.js 9.5.3 之前，此参数用于动态路由。
- `options`：可选对象，包含以下配置选项：
  - `scroll`：可选布尔值，控制导航后是否滚动到页面顶部。默认值为 `true`。
  - [`shallow`](/zh-doc-nextjs/docs/pages/building-your-application/routing/linking-and-navigating/#shallow-routing)：更新当前页面路径而不重新运行 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)、[`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 或 [`getInitialProps`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-initial-props/)。默认值为 `false`。
  - `locale`：可选字符串，指定新页面的语言区域。

> 无需使用 `router.push` 导航到外部 URL。[window.location](https://developer.mozilla.org/docs/Web/API/Window/location) 更适合这些场景。

导航到预定义路由 `pages/about.js`：

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/about')}>
      Click me
    </button>
  )
}
```

导航到动态路由 `pages/post/[pid].js`：

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/post/abc')}>
      Click me
    </button>
  )
}
```

将用户重定向到 `pages/login.js`，这对于需要[身份验证](/zh-doc-nextjs/docs/pages/guides/authentication/)的页面很有用：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

// Here you would fetch and return the user
const useUser = () => ({ user: null, loading: false })

export default function Page() {
  const { user, loading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!(user || loading)) {
      router.push('/login')
    }
  }, [user, loading])

  return <p>Redirecting...</p>
}
```

#### 导航后重置状态 {#resetting-state-after-navigation}

在 Next.js 中导航到同一页面时，默认情况下页面状态**不会**重置，因为除非父组件发生变化，否则 React 不会卸载组件。

```jsx filename="pages/[slug].js"
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Page(props) {
  const router = useRouter()
  const [count, setCount] = useState(0)
  return (
    <div>
      <h1>Page: {router.query.slug}</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increase count</button>
      <Link href="/one">one</Link> <Link href="/two">two</Link>
    </div>
  )
}
```

在上述示例中，在 `/one` 和 `/two` 之间导航**不会**重置 count。由于顶层 React 组件 `Page` 保持相同，所以 `useState` 会在多次渲染之间保留。

如果不希望有这种行为，有以下几种选择：

- 使用 `useEffect` 手动确保每个状态都得到更新。在上述示例中，可以这样做：

  ```jsx
  useEffect(() => {
    setCount(0)
  }, [router.query.slug])
  ```

- 使用 React 的 `key` [告诉 React 重新挂载组件](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key)。要对所有页面执行此操作，可以使用自定义 App：

  ```jsx filename="pages/_app.js"
  import { useRouter } from 'next/router'

  export default function MyApp({ Component, pageProps }) {
    const router = useRouter()
    return <Component key={router.asPath} {...pageProps} />
  }
  ```

#### 使用 URL 对象 {#with-url-object}

可以像为 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/#passing-a-url-object) 使用 URL 对象一样来使用 URL 对象。`url` 和 `as` 两个参数都支持：

```jsx
import { useRouter } from 'next/router'

export default function ReadMore({ post }) {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => {
        router.push({
          pathname: '/post/[pid]',
          query: { pid: post.id },
        })
      }}
    >
      Click here to read more
    </button>
  )
}
```

如果省略 `pathname`，查询参数将应用于浏览器显示的 URL（[`asPath`](#router-object)），而不是当前页面的路由（`pathname`）。这样能够保持[重写规则](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/rewrites/)完整：对于通过重写提供的页面，仅更改查询参数的导航会保留访客请求的 URL，而不会暴露重写目标。

当使用 `as` 参数自行掩盖 URL 时，这两个值也会不同。此时应显式传递 `pathname`，否则查询参数会应用到被掩盖后的 URL 上，并可能解析到其他页面：

```jsx
// On the `/` page, with the URL masked as `/p/1`
router.push({ pathname: '/', query: { photoId: 2 } }, '/p/2', { shallow: true })
```

### router.replace {#routerreplace}

类似于 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 的 `replace` 属性，`router.replace` 会阻止向 `history` 栈中添加新的 URL 记录。

```js
router.replace(url, as, options)
```

- `router.replace` 的 API 与 [`router.push`](#routerpush) 的 API 完全相同。

参见以下示例：

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.replace('/home')}>
      Click me
    </button>
  )
}
```

### router.prefetch {#routerprefetch}

预取页面，实现更快的客户端切换。此方法仅适用于不使用 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 的导航，因为 `next/link` 会自动负责预取页面。

> 此功能仅在生产环境可用。Next.js 在开发环境中不会预取页面。

```js
router.prefetch(url, as, options)
```

- `url`：要预取的 URL，包括显式路由（例如 `/dashboard`）和动态路由（例如 `/product/[id]`）。
- `as`：`url` 的可选修饰参数。在 Next.js 9.5.3 之前，此参数用于预取动态路由。
- `options`：可选对象，允许使用以下字段：
  - `locale`：允许指定不同于当前语言区域的语言区域。如果设为 `false`，则 `url` 必须包含语言区域，因为不会使用当前语言区域。

假设你有一个登录页面，登录后将用户重定向到仪表盘。在这种情况下，可预取仪表盘页面来加快切换，如下例所示：

```jsx
import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/router'

export default function Login() {
  const router = useRouter()
  const handleSubmit = useCallback((e) => {
    e.preventDefault()

    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        /* Form data */
      }),
    }).then((res) => {
      // Do a fast client-side transition to the already prefetched dashboard page
      if (res.ok) router.push('/dashboard')
    })
  }, [])

  useEffect(() => {
    // Prefetch the dashboard page
    router.prefetch('/dashboard')
  }, [router])

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit">Login</button>
    </form>
  )
}
```

### router.beforePopState {#routerbeforepopstate}

某些情况下（例如使用[自定义服务器](/zh-doc-nextjs/docs/pages/guides/custom-server/)时），可能希望监听 [popstate](https://developer.mozilla.org/docs/Web/API/Window/popstate_event)，并在路由器处理事件之前执行某些操作。

```js
router.beforePopState(cb)
```

- `cb`：收到 `popstate` 事件时执行的函数。该函数接收事件状态对象，其中包含以下属性：
  - `url`：`String`，新状态的路由，通常为 `page` 的名称。
  - `as`：`String`，将在浏览器中显示的 URL。
  - `options`：`Object`，[router.push](#routerpush) 发送的额外选项。

如果 `cb` 返回 `false`，Next.js 路由器就不会处理 `popstate`，此时将由你负责处理。参见[禁用文件系统路由](/zh-doc-nextjs/docs/pages/guides/custom-server/#disabling-file-system-routing)。

可以使用 `beforePopState` 操纵请求或强制进行 SSR 刷新，如下例所示：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  useEffect(() => {
    router.beforePopState(({ url, as, options }) => {
      // I only want to allow these two routes!
      if (as !== '/' && as !== '/other') {
        // Have SSR render bad routes as a 404.
        window.location.href = as
        return false
      }

      return true
    })
  }, [router])

  return <p>Welcome to the page</p>
}
```

### router.back {#routerback}

在历史记录中后退。等同于点击浏览器的后退按钮。它会执行 `window.history.back()`。

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.back()}>
      Click here to go back
    </button>
  )
}
```

### router.reload {#routerreload}

重新加载当前 URL。等同于点击浏览器的刷新按钮。它会执行 `window.location.reload()`。

```jsx
import { useRouter } from 'next/router'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.reload()}>
      Click here to reload
    </button>
  )
}
```

### router.events {#routerevents}

可以监听 Next.js Router 中发生的各种事件。以下是支持的事件列表：

- `routeChangeStart(url, { shallow })`：路由开始变化时触发。
- `routeChangeComplete(url, { shallow })`：路由完全切换时触发。
- `routeChangeError(err, url, { shallow })`：路由切换发生错误或路由加载被取消时触发。
  - `err.cancelled`：表示导航是否已取消。
- `beforeHistoryChange(url, { shallow })`：浏览器历史记录发生变化之前触发。
- `hashChangeStart(url, { shallow })`：哈希即将发生变化，但页面不会变化时触发。
- `hashChangeComplete(url, { shallow })`：哈希发生变化，但页面未变化时触发。

> **提示**：这里的 `url` 是浏览器中显示的 URL，包括 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)。

例如，要监听路由器的 `routeChangeStart` 事件，请打开或创建 `pages/_app.js`，并订阅该事件，如下所示：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function MyApp({ Component, pageProps }) {
  const router = useRouter()

  useEffect(() => {
    const handleRouteChange = (url, { shallow }) => {
      console.log(
        `App is changing to ${url} ${
          shallow ? 'with' : 'without'
        } shallow routing`
      )
    }

    router.events.on('routeChangeStart', handleRouteChange)

    // If the component is unmounted, unsubscribe
    // from the event with the `off` method:
    return () => {
      router.events.off('routeChangeStart', handleRouteChange)
    }
  }, [router])

  return <Component {...pageProps} />
}
```

> 本示例使用[自定义 App](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)（`pages/_app.js`）订阅事件，因为它不会在页面导航期间卸载。不过，可以在应用的任意组件上订阅路由器事件。

应在组件挂载时（使用 [useEffect](https://react.dev/reference/react/useEffect) 或 [componentDidMount](https://react.dev/reference/react/Component#componentdidmount) / [componentWillUnmount](https://react.dev/reference/react/Component#componentwillunmount)）注册路由器事件，或者在事件发生时以命令式方式注册。

如果路由加载被取消（例如快速连续点击两个链接），将触发 `routeChangeError`，传入的 `err` 将包含设为 `true` 的 `cancelled` 属性，如下例所示：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function MyApp({ Component, pageProps }) {
  const router = useRouter()

  useEffect(() => {
    const handleRouteChangeError = (err, url) => {
      if (err.cancelled) {
        console.log(`Route to ${url} was cancelled!`)
      }
    }

    router.events.on('routeChangeError', handleRouteChangeError)

    // If the component is unmounted, unsubscribe
    // from the event with the `off` method:
    return () => {
      router.events.off('routeChangeError', handleRouteChangeError)
    }
  }, [router])

  return <Component {...pageProps} />
}
```

## `next/compat/router` 导出项 {#the-nextcompatrouter-export}

这是同一个 `useRouter` Hook，但可在 `app` 和 `pages` 两个目录中使用。

它不同于 `next/router` 的地方在于，当 Pages Router 未挂载时不会抛出错误，且返回类型为 `NextRouter | null`。这样，开发者便可以在向 `app` Router 迁移时，将组件转换为同时支持在 `app` 和 `pages` 中运行。

假设组件此前如下：

```jsx
import { useRouter } from 'next/router'
const MyComponent = () => {
  const { isReady, query } = useRouter()
  // ...
}
```

将其转换为 `next/compat/router` 时会报错，因为不能对 `null` 进行解构。开发者可以改为利用新的 Hook：

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/compat/router'
import { useSearchParams } from 'next/navigation'
const MyComponent = () => {
  const router = useRouter() // may be null or a NextRouter instance
  const searchParams = useSearchParams()
  useEffect(() => {
    if (router && !router.isReady) {
      return
    }
    // In `app/`, searchParams will be ready immediately with the values, in
    // `pages/` it will be available after the router is ready.
    const search = searchParams.get('search')
    // ...
  }, [router, searchParams])
  // ...
}
```

此组件现在可以在 `pages` 和 `app` 两个目录中工作。当组件不再用于 `pages` 时，可以移除对兼容路由器的引用：

```jsx
import { useSearchParams } from 'next/navigation'
const MyComponent = () => {
  const searchParams = useSearchParams()
  // As this component is only used in `app/`, the compat router can be removed.
  const search = searchParams.get('search')
  // ...
}
```

### 在 pages 中的 Next.js 上下文之外使用 `useRouter` {#using-userouter-outside-of-nextjs-context-in-pages}

另一种特定场景是在 Next.js 应用上下文之外渲染组件，例如在 `pages` 目录中的 `getServerSideProps` 内部渲染组件。此时可以使用兼容路由器来避免错误：

```jsx
import { renderToString } from 'react-dom/server'
import { useRouter } from 'next/compat/router'
const MyComponent = () => {
  const router = useRouter() // may be null or a NextRouter instance
  // ...
}
export async function getServerSideProps() {
  const renderedComponent = renderToString(<MyComponent />)
  return {
    props: {
      renderedComponent,
    },
  }
}
```

## 可能出现的 ESLint 错误 {#potential-eslint-errors}

`router` 对象中的某些方法会返回 Promise。如果启用了 ESLint 规则 [no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises)，可考虑全局禁用它，或仅针对受到影响的代码行禁用。

如果应用需要此规则，应当使用 `void` 处理 Promise，或者使用 `async` 函数，`await` Promise 后再对函数调用使用 `void`。**此情况不适用于在 `onClick` 处理程序内调用方法。**

受影响的方法为：

- `router.push`
- `router.replace`
- `router.prefetch`

### 可能的解决方案 {#potential-solutions}

```jsx
import { useEffect } from 'react'
import { useRouter } from 'next/router'

// Here you would fetch and return the user
const useUser = () => ({ user: null, loading: false })

export default function Page() {
  const { user, loading } = useUser()
  const router = useRouter()

  useEffect(() => {
    // disable the linting on the next line - This is the cleanest solution
    // eslint-disable-next-line no-floating-promises
    router.push('/login')

    // void the Promise returned by router.push
    if (!(user || loading)) {
      void router.push('/login')
    }
    // or use an async function, await the Promise, then void the function call
    async function handleRouteChange() {
      if (!(user || loading)) {
        await router.push('/login')
      }
    }
    void handleRouteChange()
  }, [user, loading])

  return <p>Redirecting...</p>
}
```

## withRouter {#withrouter}

如果 [`useRouter`](#router-object) 不是最适合你的方案，`withRouter` 也能向任意组件添加相同的 [`router` 对象](#router-object)。

### 用法 {#usage}

```jsx
import { withRouter } from 'next/router'

function Page({ router }) {
  return <p>{router.pathname}</p>
}

export default withRouter(Page)
```

### TypeScript {#typescript}

要在类组件中使用 `withRouter`，该组件需要接收 router 属性：

```tsx
import React from 'react'
import { withRouter, NextRouter } from 'next/router'

interface WithRouterProps {
  router: NextRouter
}

interface MyComponentProps extends WithRouterProps {}

class MyComponent extends React.Component<MyComponentProps> {
  render() {
    return <p>{this.props.router.pathname}</p>
  }
}

export default withRouter(MyComponent)
```
