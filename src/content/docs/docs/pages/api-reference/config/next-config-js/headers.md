---
title: "headers"
slug: "docs/pages/api-reference/config/next-config-js/headers"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/headers"
sourceHash: "da5851b49f8d7f139ef74bfd1850e72a49b36552ec9c7e1b463d4c32106f399e"
---

Headers 允许你针对给定路径上的传入请求，在响应中设置自定义 HTTP 响应头。

要设置自定义 HTTP 响应头，可以使用 `next.config.js` 中的 `headers` 配置项：

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        source: '/about',
        headers: [
          {
            key: 'x-custom-header',
            value: 'my custom header value',
          },
          {
            key: 'x-another-custom-header',
            value: 'my other custom header value',
          },
        ],
      },
    ]
  },
}
```

`headers` 可以定义为同步或异步函数。它应该返回一个对象数组，或解析为该数组，其中每个对象都包含 `source` 和 `headers` 属性：

- `source`：传入请求的路径模式。
- `headers`：响应头对象数组，每个对象都包含 `key` 和 `value` 属性。
- `basePath`：`false` 或 `undefined`。如果为 false，匹配时就不包含 basePath，仅可用于外部重写。
- `locale`：`false` 或 `undefined`。是否在匹配时排除语言区域。
- `has`：包含 `type`、`key` 和 `value` 属性的 [has 对象](#header-cookie-and-query-matching)数组。
- `missing`：包含 `type`、`key` 和 `value` 属性的 [missing 对象](#header-cookie-and-query-matching)数组。

响应头规则的检查早于文件系统（包括页面和 `/public` 文件）。

## 响应头覆盖行为 {#header-overriding-behavior}

如果两条响应头规则匹配同一路径并设置相同的响应头名称，后一条会覆盖前一条。按照下方的响应头配置，请求路径 `/hello` 会得到值为 `world` 的 `x-hello` 响应头，因为最后设置的值是 `world`。

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-hello',
            value: 'there',
          },
        ],
      },
      {
        source: '/hello',
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
    ]
  },
}
```

## 路径匹配 {#path-matching}

响应头规则匹配 `source` 路径时不区分大小写，`next.config.js` 没有稳定的选项可以将其改为区分大小写。例如，source 为 `/blog/:slug` 的响应头也会设置在 `/Blog/first-post` 和 `/BLOG/first-post` 上。

要精确匹配某一种拼写，请改为在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中检查 `request.nextUrl.pathname`，并在那里设置响应头。

支持路径模式匹配，例如 `/blog/:slug` 会匹配 `/blog/first-post`（不含嵌套路径）：

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        source: '/blog/:slug',
        headers: [
          {
            key: 'x-slug',
            value: ':slug', // Matched parameters can be used in the value
          },
          {
            key: 'x-slug-:slug', // Matched parameters can be used in the key
            value: 'my other custom header value',
          },
        ],
      },
    ]
  },
}
```

模式 `/blog/:slug` 会匹配 `/blog/first-post` 和 `/blog/post-1`，但不会匹配 `/blog/a/b` 这样的嵌套路径。模式从路径开头进行匹配，`/blog/:slug` 不会匹配 `/archive/blog/first-post`。

可以对参数使用修饰符：`*`（零个或多个）、`+`（一个或多个）、`?`（零个或一个）。例如，`/blog/:slug*` 会匹配 `/blog`、`/blog/a` 和 `/blog/a/b/c`。

更多细节请参阅 [path-to-regexp](https://github.com/pillarjs/path-to-regexp) 文档。

### 通配符路径匹配 {#wildcard-path-matching}

要匹配通配符路径，可以在参数后加 `*`，例如 `/blog/:slug*` 会匹配 `/blog/a/b/c/d/hello-world`：

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        source: '/blog/:slug*',
        headers: [
          {
            key: 'x-slug',
            value: ':slug*', // Matched parameters can be used in the value
          },
          {
            key: 'x-slug-:slug*', // Matched parameters can be used in the key
            value: 'my other custom header value',
          },
        ],
      },
    ]
  },
}
```

### 正则表达式路径匹配 {#regex-path-matching}

要匹配正则表达式路径，可以在参数后用括号包裹正则表达式。例如 `/blog/:slug(\\d{1,})` 会匹配 `/blog/123`，但不会匹配 `/blog/abc`：

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        source: '/blog/:post(\\d{1,})',
        headers: [
          {
            key: 'x-post',
            value: ':post',
          },
        ],
      },
    ]
  },
}
```

下列字符 `(`、`)`、`{`、`}`、`:`、`*`、`+`、`?` 用于正则表达式路径匹配。因此，在 `source` 中将它们作为普通字符使用时，必须在前面添加 `\\` 进行转义：

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      {
        // this will match `/english(default)/something` being requested
        source: '/english\\(default\\)/:slug',
        headers: [
          {
            key: 'x-header',
            value: 'value',
          },
        ],
      },
    ]
  },
}
```

## 请求头、Cookie 和查询参数匹配 {#header-cookie-and-query-matching}

要仅在请求头、Cookie 或查询参数的值符合条件时应用响应头，可以使用 `has` 字段判断匹配，或使用 `missing` 字段判断不匹配。必须同时满足 `source` 和所有 `has` 项，并且所有 `missing` 项都不匹配，才会应用该响应头。

`has` 和 `missing` 项可以包含以下字段：

- `type`：`String`，必须为 `header`、`cookie`、`host` 或 `query`。
- `key`：`String`，选定类型中用于匹配的键。
- `value`：`String` 或 `undefined`，要检查的值。如果为 undefined，则任意值都匹配。可以使用类似正则表达式的字符串捕获值的特定部分。例如，用值 `first-(?<paramName>.*)` 匹配 `first-second` 时，可以在目标中通过 `:paramName` 使用 `second`。

```js filename="next.config.js"
module.exports = {
  headers() {
    return [
      // if the header `x-add-header` is present,
      // the `x-another-header` header will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'x-add-header',
          },
        ],
        headers: [
          {
            key: 'x-another-header',
            value: 'hello',
          },
        ],
      },
      // if the header `x-no-header` is not present,
      // the `x-another-header` header will be applied
      {
        source: '/:path*',
        missing: [
          {
            type: 'header',
            key: 'x-no-header',
          },
        ],
        headers: [
          {
            key: 'x-another-header',
            value: 'hello',
          },
        ],
      },
      // if the source, query, and cookie are matched,
      // the `x-authorized` header will be applied
      {
        source: '/specific/:path*',
        has: [
          {
            type: 'query',
            key: 'page',
            // the page value will not be available in the
            // header key/values since value is provided and
            // doesn't use a named capture group e.g. (?<page>home)
            value: 'home',
          },
          {
            type: 'cookie',
            key: 'authorized',
            value: 'true',
          },
        ],
        headers: [
          {
            key: 'x-authorized',
            value: ':authorized',
          },
        ],
      },
      // if the header `x-authorized` is present and
      // contains a matching value, the `x-another-header` will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'x-authorized',
            value: '(?<authorized>yes|true)',
          },
        ],
        headers: [
          {
            key: 'x-another-header',
            value: ':authorized',
          },
        ],
      },
      // if the host is `example.com`,
      // this header will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'example.com',
          },
        ],
        headers: [
          {
            key: 'x-another-header',
            value: ':authorized',
          },
        ],
      },
    ]
  },
}
```

## 支持 basePath 的响应头 {#headers-with-basepath-support}

响应头配合 [`basePath` 支持](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/) 使用时，每个 `source` 都会自动加上 `basePath` 前缀，除非在响应头规则中添加 `basePath: false`：

```js filename="next.config.js"
module.exports = {
  basePath: '/docs',

  headers() {
    return [
      {
        source: '/with-basePath', // becomes /docs/with-basePath
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
      {
        source: '/without-basePath', // is not modified since basePath: false is set
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
        basePath: false,
      },
    ]
  },
}
```

## 支持 i18n 的响应头 {#headers-with-i18n-support}

响应头配合 [`i18n` 支持](/zh-doc-nextjs/docs/pages/guides/internationalization/) 使用时，每个 `source` 都会自动添加前缀以处理配置的 `locales`，除非在响应头规则中添加 `locale: false`。如果使用 `locale: false`，必须为 `source` 加上语言区域前缀才能正确匹配。

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['en', 'fr', 'de'],
    defaultLocale: 'en',
  },

  headers() {
    return [
      {
        source: '/with-locale', // automatically handles all locales
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
      {
        // does not handle locales automatically since locale: false is set
        source: '/nl/with-locale-manual',
        locale: false,
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
      {
        // this matches '/' since `en` is the defaultLocale
        source: '/en',
        locale: false,
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
      {
        // this gets converted to /(en|fr|de)/(.*) so will not match the top-level
        // `/` or `/fr` routes like /:path* would
        source: '/(.*)',
        headers: [
          {
            key: 'x-hello',
            value: 'world',
          },
        ],
      },
    ]
  },
}
```

## Cache-Control {#cache-control}

Next.js 会对真正不可变的资源设置 `public, max-age=31536000, immutable` 的 `Cache-Control` 响应头，且无法覆盖。这些不可变文件的文件名中包含 SHA 哈希，因此可以安全地无限期缓存，例如[静态图片导入](/zh-doc-nextjs/docs/app/getting-started/images/#local-images)。不能在 `next.config.js` 中为这些资源设置 `Cache-Control`。

不过，可以为其他响应或数据设置 `Cache-Control` 响应头。

如果需要重新验证[静态生成](/zh-doc-nextjs/docs/pages/building-your-application/rendering/static-site-generation/)页面的缓存，可以在该页面的 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 函数中设置 `revalidate` 属性。

要缓存 [API 路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)的响应，可以使用 `res.setHeader`：

```ts filename="pages/api/hello.ts" switcher
import type { NextApiRequest, NextApiResponse } from 'next'

type ResponseData = {
  message: string
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  res.setHeader('Cache-Control', 's-maxage=86400')
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

```js filename="pages/api/hello.js" switcher
export default function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=86400')
  res.status(200).json({ message: 'Hello from Next.js!' })
}
```

也可以在 `getServerSideProps` 中使用缓存响应头（`Cache-Control`）来缓存动态响应。例如，使用 [`stale-while-revalidate`](https://web.dev/stale-while-revalidate/)：

```ts filename="pages/index.tsx" switcher
import { GetStaticProps, GetStaticPaths, GetServerSideProps } from 'next'

// This value is considered fresh for ten seconds (s-maxage=10).
// If a request is repeated within the next 10 seconds, the previously
// cached value will still be fresh. If the request is repeated before 59 seconds,
// the cached value will be stale but still render (stale-while-revalidate=59).
//
// In the background, a revalidation request will be made to populate the cache
// with a fresh value. If you refresh the page, you will see the new value.
export const getServerSideProps = (async (context) => {
  context.res.setHeader(
    'Cache-Control',
    'public, s-maxage=10, stale-while-revalidate=59'
  )

  return {
    props: {},
  }
}) satisfies GetServerSideProps
```

```js filename="pages/index.js" switcher
// This value is considered fresh for ten seconds (s-maxage=10).
// If a request is repeated within the next 10 seconds, the previously
// cached value will still be fresh. If the request is repeated before 59 seconds,
// the cached value will be stale but still render (stale-while-revalidate=59).
//
// In the background, a revalidation request will be made to populate the cache
// with a fresh value. If you refresh the page, you will see the new value.
export async function getServerSideProps({ req, res }) {
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=10, stale-while-revalidate=59'
  )

  return {
    props: {},
  }
}
```

## 选项 {#options}

### CORS {#cors}

[跨源资源共享（CORS）](https://developer.mozilla.org/docs/Web/HTTP/CORS) 是一项安全功能，允许你控制哪些站点可以访问资源。可以设置 `Access-Control-Allow-Origin` 响应头，允许特定来源访问你的 API 端点。

```js
headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*", // Set your origin
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization",
          },
        ],
      },
    ];
  },
```

### X-DNS-Prefetch-Control {#x-dns-prefetch-control}

[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control) 控制 DNS 预取，让浏览器能够主动对外部链接、图片、CSS、JavaScript 等资源执行域名解析。预取在后台进行，因此在需要这些资源时，[DNS](https://developer.mozilla.org/docs/Glossary/DNS) 更可能已经解析完毕，从而减少用户点击链接时的延迟。

```js
{
  key: 'X-DNS-Prefetch-Control',
  value: 'on'
}
```

### Strict-Transport-Security {#strict-transport-security}

[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/Strict-Transport-Security) 告知浏览器只能使用 HTTPS 而不是 HTTP 访问站点。使用下方配置，当前及未来的所有子域都将在 2 年的 `max-age` 期限内使用 HTTPS。这将阻止访问只支持 HTTP 的页面或子域。

```js
{
  key: 'Strict-Transport-Security',
  value: 'max-age=63072000; includeSubDomains; preload'
}
```

### X-Frame-Options {#x-frame-options}

[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/X-Frame-Options) 指定是否允许站点在 `iframe` 中显示，从而防止点击劫持攻击。

**此响应头已被 CSP 的 `frame-ancestors` 选项取代**，后者在现代浏览器中的支持更好（参见[内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)了解配置详情）。

```js
{
  key: 'X-Frame-Options',
  value: 'SAMEORIGIN'
}
```

### Permissions-Policy {#permissions-policy}

[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/Permissions-Policy) 允许你控制浏览器中可以使用哪些功能和 API。它以前称为 `Feature-Policy`。

```js
{
  key: 'Permissions-Policy',
  value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()'
}
```

### X-Content-Type-Options {#x-content-type-options}

如果没有显式设置 `Content-Type` 响应头，[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/X-Content-Type-Options) 可以阻止浏览器尝试猜测内容类型，从而防止允许用户上传和共享文件的站点遭遇 XSS 攻击。

例如，用户尝试下载一张图片，但浏览器将其作为其他 `Content-Type`（如可执行文件）处理，而它可能包含恶意内容。该响应头同样适用于浏览器扩展的下载，唯一有效的值为 `nosniff`。

```js
{
  key: 'X-Content-Type-Options',
  value: 'nosniff'
}
```

### Referrer-Policy {#referrer-policy}

[此响应头](https://developer.mozilla.org/docs/Web/HTTP/Headers/Referrer-Policy) 控制浏览器从当前站点（源）导航到另一站点时包含多少来源信息。

```js
{
  key: 'Referrer-Policy',
  value: 'origin-when-cross-origin'
}
```

### Content-Security-Policy {#content-security-policy}

了解如何为应用添加[内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v13.3.0` | 添加 `missing`。 |
| `v10.2.0` | 添加 `has`。 |
| `v9.5.0` | 添加 Headers。 |
