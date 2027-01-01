---
title: "如何静态导出 Next.js 应用"
slug: "docs/app/guides/static-exports"
original: "https://nextjs.org/docs/app/guides/static-exports"
sourceHash: "56dc50c7a8eb6c551c1e67120fcedccc8e82c546d62a136e0b9a134f012af338"
---

Next.js 支持从静态站点或单页应用（SPA）起步，然后根据需要升级使用必须依赖服务端的功能。

运行 `next build` 时，Next.js 会为每条路由生成一个 HTML 文件。通过将严格意义上的 SPA 拆分成独立的 HTML 文件，Next.js 可以避免在客户端加载不必要的 JavaScript 代码，减小 bundle 体积并加快页面加载速度。

由于 Next.js 支持静态导出，因此可以部署并托管在任何能够提供 HTML/CSS/JS 静态资源的 Web 服务器上。

## 配置 {#configuration}

要启用静态导出，请在 `next.config.js` 中更改输出模式：

```js filename="next.config.js" highlight={5}
/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',

  // Optional: Change links `/me` -> `/me/` and emit `/me.html` -> `/me/index.html`
  // trailingSlash: true,

  // Optional: Prevent automatic `/me` -> `/me/`, instead preserve `href`
  // skipTrailingSlashRedirect: true,

  // Optional: Change the output directory `out` -> `dist`
  // distDir: 'dist',
}

module.exports = nextConfig
```

运行 `next build` 后，Next.js 将创建一个 `out` 文件夹，包含应用的 HTML/CSS/JS 资源。

## 支持的功能 {#supported-features}

Next.js 的核心设计支持静态导出。

### Server Components {#server-components}

运行 `next build` 生成静态导出时，`app` 目录中使用的 Server Components 会在构建期间运行，与传统的静态站点生成类似。

最终的组件会被渲染成用于初次页面加载的静态 HTML，以及用于路由间客户端导航的静态 Payload。使用静态导出时，无需修改 Server Components，除非它们使用了[动态服务端函数](#unsupported-features)。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  // This fetch will run on the server during `next build`
  const res = await fetch('https://api.example.com/...')
  const data = await res.json()

  return <main>...</main>
}
```

### Client Components {#client-components}

如果希望在客户端获取数据，可以使用 Client Component 配合 [SWR](https://github.com/vercel/swr) 对请求进行记忆化。

```tsx filename="app/other/page.tsx" switcher
'use client'

import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function Page() {
  const { data, error } = useSWR(
    `https://jsonplaceholder.typicode.com/posts/1`,
    fetcher
  )
  if (error) return 'Failed to load'
  if (!data) return 'Loading...'

  return data.title
}
```

```jsx filename="app/other/page.js" switcher
'use client'

import useSWR from 'swr'

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function Page() {
  const { data, error } = useSWR(
    `https://jsonplaceholder.typicode.com/posts/1`,
    fetcher
  )
  if (error) return 'Failed to load'
  if (!data) return 'Loading...'

  return data.title
}
```

由于路由切换发生在客户端，这种方式的行为与传统 SPA 类似。例如，以下索引路由允许你在客户端导航到不同的文章：

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <>
      <h1>Index Page</h1>
      <hr />
      <ul>
        <li>
          <Link href="/post/1">Post 1</Link>
        </li>
        <li>
          <Link href="/post/2">Post 2</Link>
        </li>
      </ul>
    </>
  )
}
```

```jsx filename="app/page.js" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <>
      <h1>Index Page</h1>
      <hr />
      <ul>
        <li>
          <Link href="/post/1">Post 1</Link>
        </li>
        <li>
          <Link href="/post/2">Post 2</Link>
        </li>
      </ul>
    </>
  )
}
```

### 图片优化 {#image-optimization}

通过在 `next.config.js` 中定义自定义图片 loader，可以在静态导出中使用 `next/image` 提供的[图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)能力。例如，可以使用 Cloudinary 之类的服务优化图片：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    loader: 'custom',
    loaderFile: './my-loader.ts',
  },
}

module.exports = nextConfig
```

这个自定义 loader 将定义如何从远程来源获取图片。例如，以下 loader 会构造 Cloudinary 的 URL：

```ts filename="my-loader.ts" switcher
export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}) {
  const params = ['f_auto', 'c_limit', `w_${width}`, `q_${quality || 'auto'}`]
  return `https://res.cloudinary.com/demo/image/upload/${params.join(
    ','
  )}${src}`
}
```

```js filename="my-loader.js" switcher
export default function cloudinaryLoader({ src, width, quality }) {
  const params = ['f_auto', 'c_limit', `w_${width}`, `q_${quality || 'auto'}`]
  return `https://res.cloudinary.com/demo/image/upload/${params.join(
    ','
  )}${src}`
}
```

接下来，你可以在应用中使用 `next/image`，指定图片在 Cloudinary 中的相对路径：

```tsx filename="app/page.tsx" switcher
import Image from 'next/image'

export default function Page() {
  return <Image alt="turtles" src="/turtles.jpg" width={300} height={300} />
}
```

```jsx filename="app/page.js" switcher
import Image from 'next/image'

export default function Page() {
  return <Image alt="turtles" src="/turtles.jpg" width={300} height={300} />
}
```

### Route Handlers {#route-handlers}

运行 `next build` 时，Route Handlers 会渲染静态响应。仅支持 `GET` HTTP 方法。它可以根据已缓存或未缓存的数据，生成静态 HTML、JSON、TXT 或其他文件。启用静态导出时，要确保 Route Handlers 被预渲染，必须通过添加 `export const dynamic = 'force-static'` 显式地将 Handler 标记为静态。例如：

```ts filename="app/data.json/route.ts" switcher
export const dynamic = 'force-static'

export async function GET() {
  return Response.json({ name: 'Lee' })
}
```

```js filename="app/data.json/route.js" switcher
export const dynamic = 'force-static'

export async function GET() {
  return Response.json({ name: 'Lee' })
}
```

上面的 `app/data.json/route.ts` 文件会在 `next build` 过程中被渲染为静态文件，生成包含 `{ name: 'Lee' }` 的 `data.json`。

如果需要读取传入请求中的动态值，就不能使用静态导出。

### 浏览器 API {#browser-apis}

在 `next build` 期间，Client Components 会被预渲染成 HTML。由于 `window`、`localStorage` 和 `navigator` 等 [Web API](https://developer.mozilla.org/docs/Web/API) 在服务端不可用，因此需要确保仅在浏览器中运行时，才安全地访问这些 API。例如：

```jsx
'use client';

import { useEffect } from 'react';

export default function ClientComponent() {
  useEffect(() => {
    // You now have access to `window`
    console.log(window.innerHeight);
  }, [])

  return ...;
}
```

## 不支持的功能 {#unsupported-features}

**不支持**需要 Node.js 服务端，或者需要在构建过程中无法计算的动态逻辑的功能：

- 带有 `dynamicParams: true` 的[动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)
- 不包含 `generateStaticParams()` 的[动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)
- 依赖 Request 的 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)
- [Cookies](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/)
- [重写（Rewrites）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)
- [重定向（Redirects）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/redirects/)
- [响应头（Headers）](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/)
- [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)
- [增量静态再生成](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration/)
- 使用默认 `loader` 的[图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)
- [草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)
- [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)
- [拦截路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/intercepting-routes/)

如果尝试在 `next dev` 中使用这些功能，就会报错，类似于在根布局中将 [`dynamic`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic) 选项设为 `error)。

```jsx
export const dynamic = 'error'
```

### 与 Cache Components 配合使用 {#with-cache-components}

静态导出暂时不支持 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 和[部分预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)。使用 `output: 'export'` 时，请禁用 `cacheComponents` 和 `partialPrefetching`。

静态导出在请求时没有 Next.js 服务端，因此所有服务端渲染的内容都必须在构建时生成。

## 部署 {#deploying}

使用静态导出时，Next.js 可以部署并托管在任何能够提供 HTML/CSS/JS 静态资源的 Web 服务器上。

运行 `next build` 时，Next.js 会将静态导出产物生成到 `out` 文件夹中。例如，假设有以下路由：

- `/`
- `/blog/[id]`

运行 `next build` 后，Next.js 会生成如下文件：

- `/out/index.html`
- `/out/404.html`
- `/out/blog/post-1.html`
- `/out/blog/post-2.html`

如果使用 Nginx 等静态托管服务，可以配置重写规则，将传入请求映射到正确的文件：

```nginx filename="nginx.conf"
server {
  listen 80;
  server_name acme.com;

  root /var/www/out;

  location / {
      try_files $uri $uri.html $uri/ =404;
  }

  # This is necessary when `trailingSlash: false`.
  # You can omit this when `trailingSlash: true`.
  location /blog/ {
      rewrite ^/blog/(.*)$ /blog/$1.html break;
  }

  error_page 404 /404.html;
  location = /404.html {
      internal;
  }
}
```

要部署到 GitHub Pages，可以使用我们的[模板](https://github.com/nextjs/deploy-github-pages)创建新项目，或将它作为配置现有项目的参考。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.0.0` | 移除 `next export`，改用 `"output": "export"`。 |
| `v13.4.0` | 稳定版 App Router 增强了对静态导出的支持，包括使用 React Server Components 和 Route Handlers。 |
| `v13.3.0` | `next export` 已弃用，由 `"output": "export"` 取代。 |
