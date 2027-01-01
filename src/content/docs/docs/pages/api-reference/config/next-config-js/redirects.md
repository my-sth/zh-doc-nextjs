---
title: "redirects"
slug: "docs/pages/api-reference/config/next-config-js/redirects"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/redirects"
sourceHash: "980a1d6bd41292bd1174eeaef0e89569e255655f16dff7fa6a36c9ef052bdc80"
---

重定向（redirects）允许将传入的请求路径重定向到不同的目标路径。

要使用重定向，可以在 `next.config.js` 中使用 `redirects` 键：

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      {
        source: '/about',
        destination: '/',
        permanent: true,
      },
    ]
  },
}
```

`redirects` 可定义为同步或异步函数。它应该返回一个对象数组或解析为该数组，每个对象包含 `source`、`destination` 和 `permanent` 属性：

- `source` 是用于匹配传入请求的[路径模式](#path-matching)。
- `destination` 是要重定向到的路径。
- `permanent`：`true` 或 `false`。为 `true` 时，使用 308 状态码，指示客户端/搜索引擎永久缓存重定向；为 `false` 时，使用临时且不被缓存的 307 状态码。

> **为什么 Next.js 使用 307 和 308？** 传统上临时重定向使用 302，永久重定向使用 301，但许多浏览器会将重定向后的请求方法改为 `GET`，而不考虑原始请求方法。例如，浏览器向 `POST /v1/users` 发出请求，收到状态码 `302` 且 Location 为 `/v2/users` 的响应，后续请求可能变成 `GET /v2/users`，而不是预期的 `POST /v2/users`。Next.js 使用 307 临时重定向和 308 永久重定向状态码，明确保留所使用的请求方法。

- `basePath`：`false` 或 `undefined`。为 false 时，匹配时不包含 `basePath`，仅可用于外部重定向。
- `locale`：`false` 或 `undefined`，决定匹配时是否不包含区域语言。
- `has` 是[ has 对象](#header-cookie-and-query-matching)的数组，包含 `type`、`key` 和 `value` 属性。
- `missing` 是[ missing 对象](#header-cookie-and-query-matching)的数组，包含 `type`、`key` 和 `value` 属性。

重定向会在检查文件系统（包括页面和 `/public` 文件）之前检查。

使用 Pages Router 时，重定向不会应用于客户端路由（`Link`、`router.push`），除非存在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 且它与路径匹配。

应用重定向时，请求中提供的任何查询参数值都会传递到重定向目标。例如，以下重定向配置：

```js
{
  source: '/old-blog/:path*',
  destination: '/blog/:path*',
  permanent: false
}
```

> **提示：** 记得在 `source` 和 `destination` 路径参数的冒号 `:` 前加上正斜杠 `/`，否则路径将被当作字面字符串处理，并可能导致无限重定向。

请求 `/old-blog/post-1?hello=world` 时，客户端将被重定向到 `/blog/post-1?hello=world`。

## 路径匹配 {#path-matching}

重定向匹配 `source` 路径时不区分大小写，`next.config.js` 没有使其区分大小写的稳定选项。例如，从 `/About` 到 `/about` 的重定向也会匹配 `/about`，因此目标会重定向到自身。[重写](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/rewrites/#path-matching)和[响应头](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/#path-matching)对 `source` 的匹配方式相同。

若要匹配某个准确的拼写形式，例如只改变字母大小写的重定向，请将 `next.config.js` 规则替换为[在 Proxy 中重定向](/zh-doc-nextjs/docs/app/guides/redirecting/#nextresponseredirect-in-proxy)。在重定向前检查 `request.nextUrl.pathname === '/About'`，让小写路径继续进入页面。

允许使用路径匹配，例如 `/old-blog/:slug` 会匹配 `/old-blog/first-post`（不匹配嵌套路径）：

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      {
        source: '/old-blog/:slug',
        destination: '/news/:slug', // Matched parameters can be used in the destination
        permanent: true,
      },
    ]
  },
}
```

模式 `/old-blog/:slug` 匹配 `/old-blog/first-post` 和 `/old-blog/post-1`，但不匹配 `/old-blog/a/b`（不匹配嵌套路径）。模式从路径开头匹配：`/old-blog/:slug` 不会匹配 `/archive/old-blog/first-post`。

可以在参数后使用修饰符：`*`（零次或多次）、`+`（一次或多次）、`?`（零次或一次）。例如，`/blog/:slug*` 匹配 `/blog`、`/blog/a` 和 `/blog/a/b/c`。

更多详情请参阅 [path-to-regexp](https://github.com/pillarjs/path-to-regexp) 文档。

### 通配符路径匹配 {#wildcard-path-matching}

要匹配通配符路径，可以在参数后使用 `*`，例如 `/blog/:slug*` 会匹配 `/blog/a/b/c/d/hello-world`：

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      {
        source: '/blog/:slug*',
        destination: '/news/:slug*', // Matched parameters can be used in the destination
        permanent: true,
      },
    ]
  },
}
```

### 正则表达式路径匹配 {#regex-path-matching}

要匹配正则表达式路径，可以在参数后用括号包裹正则表达式，例如 `/post/:slug(\\d{1,})` 会匹配 `/post/123`，但不会匹配 `/post/abc`：

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      {
        source: '/post/:slug(\\d{1,})',
        destination: '/news/:slug', // Matched parameters can be used in the destination
        permanent: false,
      },
    ]
  },
}
```

以下字符 `(`、`)`、`{`、`}`、`:`、`*`、`+`、`?` 用于正则表达式路径匹配，因此在 `source` 中将它们用作普通值时，必须在前面添加 `\\` 来转义：

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      {
        // this will match `/english(default)/something` being requested
        source: '/english\\(default\\)/:slug',
        destination: '/en-us/:slug',
        permanent: false,
      },
    ]
  },
}
```

## 请求头、Cookie 和查询参数匹配 {#header-cookie-and-query-matching}

如果仅希望在请求头、Cookie 或查询参数值也匹配时才应用重定向，可使用 `has` 字段指定匹配条件，或使用 `missing` 字段指定不匹配条件。只有 `source` 和所有 `has` 条目均匹配，并且所有 `missing` 条目均不匹配时，才会应用重定向。

`has` 和 `missing` 条目可以包含以下字段：

- `type`：`String`，必须为 `header`、`cookie`、`host` 或 `query` 之一。
- `key`：`String`，所选类型中用于匹配的键。
- `value`：`String` 或 `undefined`，要检查的值；如果为 undefined，则任何值都匹配。可以使用类似正则表达式的字符串捕获值中特定部分，例如对 `first-second` 使用 `first-(?<paramName>.*)` 时，可以在目标路径中通过 `:paramName` 使用 `second`。

```js filename="next.config.js"
module.exports = {
  redirects() {
    return [
      // if the header `x-redirect-me` is present,
      // this redirect will be applied
      {
        source: '/:path((?!another-page$).*)',
        has: [
          {
            type: 'header',
            key: 'x-redirect-me',
          },
        ],
        permanent: false,
        destination: '/another-page',
      },
      // if the header `x-do-not-redirect` is present,
      // this redirect will NOT be applied
      {
        source: '/:path((?!another-page$).*)',
        missing: [
          {
            type: 'header',
            key: 'x-do-not-redirect',
          },
        ],
        permanent: false,
        destination: '/another-page',
      },
      // if the source, query, and cookie are matched,
      // this redirect will be applied
      {
        source: '/specific/:path*',
        has: [
          {
            type: 'query',
            key: 'page',
            // the page value will not be available in the
            // destination since value is provided and doesn't
            // use a named capture group e.g. (?<page>home)
            value: 'home',
          },
          {
            type: 'cookie',
            key: 'authorized',
            value: 'true',
          },
        ],
        permanent: false,
        destination: '/another/:path*',
      },
      // if the header `x-authorized` is present and
      // contains a matching value, this redirect will be applied
      {
        source: '/',
        has: [
          {
            type: 'header',
            key: 'x-authorized',
            value: '(?<authorized>yes|true)',
          },
        ],
        permanent: false,
        destination: '/home?authorized=:authorized',
      },
      // if the host is `example.com`,
      // this redirect will be applied
      {
        source: '/:path((?!another-page$).*)',
        has: [
          {
            type: 'host',
            value: 'example.com',
          },
        ],
        permanent: false,
        destination: '/another-page',
      },
    ]
  },
}
```

### 支持 basePath 的重定向 {#redirects-with-basepath-support}

重定向利用 [`basePath` 支持](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)时，每个 `source` 和 `destination` 会自动加上 `basePath` 前缀，除非在重定向配置中添加 `basePath: false`：

```js filename="next.config.js"
module.exports = {
  basePath: '/docs',

  redirects() {
    return [
      {
        source: '/with-basePath', // automatically becomes /docs/with-basePath
        destination: '/another', // automatically becomes /docs/another
        permanent: false,
      },
      {
        // does not add /docs since basePath: false is set
        source: '/without-basePath',
        destination: 'https://example.com',
        basePath: false,
        permanent: false,
      },
    ]
  },
}
```

### 支持 i18n 的重定向 {#redirects-with-i18n-support}

将 [`i18n` 支持](/zh-doc-nextjs/docs/pages/guides/internationalization/)与重定向配合使用时，除非在重定向中添加 `locale: false`，否则会自动为每个 `source` 和 `destination` 加上前缀，以处理配置的 `locales`。如果使用 `locale: false`，则必须为 `source` 和 `destination` 添加语言区域前缀，才能正确匹配。

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['en', 'fr', 'de'],
    defaultLocale: 'en',
  },

  redirects() {
    return [
      {
        source: '/with-locale', // automatically handles all locales
        destination: '/another', // automatically passes the locale on
        permanent: false,
      },
      {
        // does not handle locales automatically since locale: false is set
        source: '/nl/with-locale-manual',
        destination: '/nl/another',
        locale: false,
        permanent: false,
      },
      {
        // this matches '/' since `en` is the defaultLocale
        source: '/en',
        destination: '/en/another',
        locale: false,
        permanent: false,
      },
      // it's possible to match all locales even when locale: false is set
      {
        source: '/:locale/page',
        destination: '/en/newpage',
        permanent: false,
        locale: false,
      },
      {
        // this gets converted to /(en|fr|de)/(.*) so will not match the top-level
        // `/` or `/fr` routes like /:path* would
        source: '/(.*)',
        destination: '/another',
        permanent: false,
      },
    ]
  },
}
```

在某些少见的情况下，可能需要分配自定义状态码，使较旧的 HTTP 客户端正确重定向。此时可以使用 `statusCode` 属性代替 `permanent` 属性，但不能同时使用二者。为确保 IE11 兼容性，308 状态码会自动添加 `Refresh` 响应头。

## 其他重定向 {#other-redirects}

- 在 [API Routes](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/) 和 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 中，可以根据传入请求进行重定向。
- 在 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/) 和 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 中，可以在请求时重定向特定页面。

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v13.3.0` | 新增 `missing`。 |
| `v10.2.0` | 新增 `has`。 |
| `v9.5.0` | 新增 `redirects`。 |
