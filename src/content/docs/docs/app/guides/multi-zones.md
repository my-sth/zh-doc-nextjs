---
title: "如何使用 Multi-Zones 和 Next.js 构建微前端"
slug: "docs/app/guides/multi-zones"
original: "https://nextjs.org/docs/app/guides/multi-zones"
sourceHash: "43ed8292c61fb94e609525ca7fea20bf7951ac11b85c4b4b30d5b4d5014dbaff"
---

<details open>
<summary>示例</summary>

- [使用 Zones](https://github.com/vercel/next.js/tree/canary/examples/with-zones)

</details>

Multi-Zones（多区域）是一种微前端方案，它将同一域名下的大型应用拆分为多个较小的 Next.js 应用，每个应用负责一组路径。当应用中的某些页面集合与其他页面没有关联时，这一方案就很有用。将这些页面移至单独的区域（即单独的应用），可以缩减各个应用的体积，从而加快构建速度，并移除那些只在某一个区域需要的代码。由于应用之间解耦，Multi-Zones 也允许同一域名下的其他应用自行选择框架。

例如，假设你希望拆分以下一组页面：

- `/blog/*`：所有博客文章。
- `/dashboard/*`：用户登录后仪表盘中的所有页面。
- `/*`：网站中不属于其他区域的其余部分。

借助 Multi-Zones，你可以创建三个在同一域名下提供服务、对用户而言外观一致的应用，但分别独立开发和部署它们。

:::info[原文图示]
三个区域 A、B、C：在不同区域的路由之间进行硬导航，在同一区域的路由之间进行软导航。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/guides/multi-zones)。
:::

在同一区域内的页面之间导航会进行软导航（soft navigation），这种导航不需要重新加载页面。例如，在图中，从 `/` 导航到 `/products` 属于软导航。

从一个区域中的页面导航到另一区域中的页面，例如从 `/` 导航到 `/dashboard`，会执行硬导航（hard navigation），卸载当前页面的资源并加载新页面的资源。经常被一同访问的页面应该位于同一区域内，以避免硬导航。

## 如何定义区域 {#how-to-define-a-zone}

一个区域就是一个普通的 Next.js 应用，只不过还需要配置 [assetPrefix](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/assetPrefix/)，避免与其他区域中的页面和静态文件发生冲突。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  assetPrefix: '/blog-static',
}
```

JavaScript 和 CSS 等 Next.js 资源会添加 `assetPrefix` 前缀，确保不与其他区域的资源冲突。每个区域的这些资源都会在 `/assetPrefix/_next/...` 路径下提供。

负责处理其他更具体区域未覆盖路径的默认应用，不需要 `assetPrefix`。

在早于 Next.js 15 的版本中，可能还需要一条额外的重写规则来处理静态资源。Next.js 15 中不再需要这样做。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  assetPrefix: '/blog-static',
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/blog-static/_next/:path+',
          destination: '/_next/:path+',
        },
      ],
    }
  },
}
```

## 如何将请求路由到正确的区域 {#how-to-route-requests-to-the-right-zone}

在 Multi-Zones 架构中，不同路径由不同应用提供服务，因此需要将路径路由到正确的区域。你可以使用任意 HTTP 代理实现此目的，也可以使用其中一个 Next.js 应用来路由整个域名下的请求。

若要使用 Next.js 应用将请求路由到正确的区域，可以使用 [`rewrites`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/)。对于由另一区域提供服务的每条路径，需要添加一条重写规则，将请求发送到该区域的域名；同时还需要重写静态资源的请求。例如：

```js filename="next.config.js"
async rewrites() {
    return [
        {
            source: '/blog',
            destination: `${process.env.BLOG_DOMAIN}/blog`,
        },
        {
            source: '/blog/:path+',
            destination: `${process.env.BLOG_DOMAIN}/blog/:path+`,
        },
        {
            source: '/blog-static/:path+',
            destination: `${process.env.BLOG_DOMAIN}/blog-static/:path+`,
        }
    ];
}
```

`destination` 应该是由该区域提供服务的 URL，包括协议和域名。它应该指向该区域的生产域名，但在本地开发时，也可以用来将请求路由到 `localhost`。

> **值得了解：** URL 路径应该只属于一个区域。例如，如果两个区域都尝试提供 `/blog`，就会发生路由冲突。

### 使用 Proxy 路由请求 {#routing-requests-using-proxy}

为了尽可能降低请求的延迟开销，推荐使用 [`rewrites`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/) 路由请求。但在路由时需要做出动态决定的情况下，也可以使用 Proxy。例如在迁移期间使用功能开关来决定某条路径应该路由到哪里时，就可以使用 Proxy。

```js filename="proxy.js"
export async function proxy(request) {
  const { pathname, search } = request.nextUrl
  if (pathname === '/your-path' && myFeatureFlag.isEnabled()) {
    return NextResponse.rewrite(`${rewriteDomain}${pathname}${search}`)
  }
}
```

## 区域之间的链接 {#linking-between-zones}

指向其他区域路径的链接应该使用 `a` 标签，而不是 Next.js 的 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 组件。这是因为 Next.js 会尝试预取 `<Link>` 组件中的任意相对路径并执行软导航，而跨区域时这种方式无法工作。

## 共享代码 {#sharing-code}

构成不同区域的 Next.js 应用可以存放在任何仓库中。不过，将各区域放在一个 [monorepo](https://en.wikipedia.org/wiki/Monorepo) 中，往往能更方便地共享代码。对于位于不同仓库中的区域，也可通过公开或私有的 npm 包共享代码。

由于不同区域中的页面可能会在不同时间发布，功能开关可以帮助你在不同区域中同步启用或禁用功能。

## Server Actions {#server-actions}

在 Multi-Zones 中使用 [Server Actions](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 时，你必须显式允许面向用户的源（origin），因为面向用户的域名可能同时为多个应用提供服务。在 `next.config.js` 文件中添加以下内容：

```js filename="next.config.js"
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['your-production-domain.com'],
    },
  },
}
```

更多信息请参见 [`experimental.serverActions.allowedOrigins`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/#allowedorigins)。
