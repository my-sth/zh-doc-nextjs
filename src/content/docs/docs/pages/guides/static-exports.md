---
title: "如何静态导出 Next.js 应用"
slug: "docs/pages/guides/static-exports"
original: "https://nextjs.org/docs/pages/guides/static-exports"
sourceHash: "f53869fb781277b5311b3b21322f904c097f352ecb97b4302a522e382344a6a5"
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

你可以利用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 和 [`getStaticPaths`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/)，为 `pages` 目录中的每个页面生成一个 HTML 文件（对于[动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)，可以生成更多文件）。

## 支持的功能 {#supported-features}

构建静态站点所需的大多数 Next.js 核心功能均受支持，包括：

- [使用 `getStaticPaths` 的动态路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)
- 使用 `next/link` 进行预取
- 预加载 JavaScript
- [动态导入](/zh-doc-nextjs/docs/pages/guides/lazy-loading/)
- 任意样式方案（例如 CSS Modules、styled-jsx）
- [客户端数据获取](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/client-side/)
- [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)
- [`getStaticPaths`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/)

### 图片优化 {#image-optimization}

通过在 `next.config.js` 中定义自定义图片加载器，静态导出也可以使用 `next/image` 提供的[图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)。例如，使用 Cloudinary 这样的服务来优化图片：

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

自定义加载器将定义如何从远程源获取图片。例如，以下加载器会为 Cloudinary 构造 URL：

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

随后，可以在应用中使用 `next/image`，指定 Cloudinary 中图片的相对路径：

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

## 不支持的功能 {#unsupported-features}

需要 Node.js 服务器的功能，以及无法在构建期间计算出的动态逻辑，均**不受支持**：

- [国际化路由](/zh-doc-nextjs/docs/pages/guides/internationalization/)
- [API Routes](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)
- [重写](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/rewrites/)
- [重定向](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/redirects/)
- [响应头](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/headers/)
- [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/)
- [增量静态再生成](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)
- 使用默认 `loader` 的[图片优化](/zh-doc-nextjs/docs/pages/api-reference/components/image/)
- [草稿模式](/zh-doc-nextjs/docs/pages/guides/draft-mode/)
- [`getStaticPaths` 与 `fallback: true`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)
- [`getStaticPaths` 与 `fallback: 'blocking'`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-blocking)
- [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)

## 部署 {#deploying}

借助静态导出，Next.js 可以部署并托管在任何能够提供 HTML/CSS/JS 静态资源的 Web 服务器上。

运行 `next build` 时，Next.js 将静态导出结果生成到 `out` 文件夹。例如，假设有以下路由：

- `/`
- `/blog/[id]`

运行 `next build` 后，Next.js 将生成以下文件：

- `/out/index.html`
- `/out/404.html`
- `/out/blog/post-1.html`
- `/out/blog/post-2.html`

如果使用 Nginx 这样的静态托管服务器，可以配置重写规则，将传入请求映射到正确的文件：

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

要部署到 GitHub Pages，可以使用我们的[模板](https://github.com/nextjs/deploy-github-pages)创建新项目，或者将其作为配置现有项目的参考。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.0.0` | 移除 `next export`，改用 `"output": "export"`。 |
| `v13.4.0` | 稳定版 App Router 增强了对静态导出的支持，包括使用 React Server Components 和 Route Handlers。 |
| `v13.3.0` | `next export` 已弃用，由 `"output": "export"` 取代。 |
