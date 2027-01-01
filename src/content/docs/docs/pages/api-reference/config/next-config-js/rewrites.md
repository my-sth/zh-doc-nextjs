---
title: "rewrites"
slug: "docs/pages/api-reference/config/next-config-js/rewrites"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/rewrites"
sourceHash: "e7beddd01361b2b58e573e034fca54d8562302bc1d211760f2f9a30d41e1d934"
---

重写（rewrites）允许将传入的请求路径映射到不同的目标路径。

重写充当 URL 代理并隐藏目标路径，让用户看起来没有改变在站点上的位置。相比之下，[重定向](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/redirects/)会转到新页面，并显示 URL 的变化。

要使用重写，可以在 `next.config.js` 中使用 `rewrites` 键：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/about',
        destination: '/',
      },
    ]
  },
}
```

重写也应用于客户端路由。在上述示例中，导航到 `<Link href="/about">` 会提供来自 `/` 的内容，同时 URL 保持为 `/about`。

`rewrites` 可定义为同步或异步函数。它应返回数组或由数组组成的对象（见下文），或者解析为这样的值，其中包含具有 `source` 和 `destination` 属性的对象：

- `source`：`String`，传入请求的路径模式。
- `destination`：`String`，要路由到的路径。
- `basePath`：`false` 或 `undefined`，为 false 时匹配不包含 basePath，仅可用于外部重写。
- `locale`：`false` 或 `undefined`，决定匹配时是否不包含区域语言。
- `has` 是 [has 对象](#header-cookie-and-query-matching)的数组，包含 `type`、`key` 和 `value` 属性。
- `missing` 是 [missing 对象](#header-cookie-and-query-matching)的数组，包含 `type`、`key` 和 `value` 属性。

当 `rewrites` 函数返回数组时，会在检查文件系统（页面和 `/public` 文件）之后、动态路由之前应用重写。从 Next.js `v10.1` 起，当 `rewrites` 函数返回具有特定结构的数组对象时，可以改变这一行为，实现更细粒度的控制：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return {
      beforeFiles: [
        // These rewrites are checked after headers/redirects
        // and before all files including _next/static and public files which
        // allows overriding page files
        {
          source: '/some-page',
          destination: '/somewhere-else',
          has: [{ type: 'query', key: 'overrideMe' }],
        },
      ],
      afterFiles: [
        // These rewrites are checked after pages/public files
        // are checked but before dynamic routes
        {
          source: '/non-existent',
          destination: '/somewhere-else',
        },
      ],
      fallback: [
        // These rewrites are checked after both pages/public files
        // and dynamic routes are checked
        {
          source: '/:path*',
          destination: `https://my-old-site.com/:path*`,
        },
      ],
    }
  },
}
```

> **提示：** `beforeFiles` 中的重写不会在匹配 source 后立即检查文件系统/动态路由，而是继续检查所有 `beforeFiles` 条目。

Next.js 检查路由的顺序如下：

1. 检查并应用 [headers](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/headers/)。
2. 检查并应用 [redirects](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/redirects/)。
3. `beforeFiles` 重写：对于每个条目，如果 `source` 匹配请求，则将其重写到 `destination`。
4. 检查并提供 [public 目录](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/public-folder/)中的静态文件、`_next/static` 文件及非动态页面。
5. 按顺序尝试 `afterFiles` 重写。如果 `source` 匹配请求，则将其重写到 `destination`；提供第一个解析为静态文件、页面或动态路由的重写结果。
6. 将动态路由（例如 `pages/blog/[slug].tsx`）与当前路径匹配。
7. 检查并应用 `fallback` 重写，在检查动态路由和所有静态资源之后、渲染 404 页面之前应用。如果在 `getStaticPaths` 中使用 [fallback: true/'blocking'](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)，则*不会*执行 `next.config.js` 中定义的 fallback `rewrites`。

## 重写参数 {#rewrite-parameters}

在重写中使用参数时，如果 `destination` 没有用到任何参数，则默认将参数通过查询字符串传递。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/old-about/:path*',
        destination: '/about', // The :path parameter isn't used here so will be automatically passed in the query
      },
    ]
  },
}
```

如果在目标路径中使用了某个参数，则不会自动通过查询字符串传递任何参数。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/docs/:path*',
        destination: '/:path*', // The :path parameter is used here so will not be automatically passed in the query
      },
    ]
  },
}
```

如果目标路径已使用某个参数，仍可以通过在 `destination` 中指定查询字符串来手动传递参数。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/:first/:second',
        destination: '/:first?second=:second',
        // Since the :first parameter is used in the destination the :second parameter
        // will not automatically be added in the query although we can manually add it
        // as shown above
      },
    ]
  },
}
```

> **提示：** 对于通过[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)或[预渲染](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)生成的静态页面，重写中的参数会在水合后在客户端解析，并通过查询参数提供。

## 路径匹配 {#path-matching}

重写在 `beforeFiles`、`afterFiles` 和 `fallback` 中匹配 `source` 路径时不区分大小写，`next.config.js` 没有使其区分大小写的稳定选项。例如，source 为 `/blog/:slug` 的重写也会匹配 `/Blog/first-post` 和 `/BLOG/first-post`。

要匹配某个准确的拼写形式，请在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中检查 `request.nextUrl.pathname`，并在那里调用 `NextResponse.rewrite()`。

允许使用路径匹配，例如 `/blog/:slug` 会匹配 `/blog/first-post`（不匹配嵌套路径）：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/blog/:slug',
        destination: '/news/:slug', // Matched parameters can be used in the destination
      },
    ]
  },
}
```

模式 `/blog/:slug` 匹配 `/blog/first-post` 和 `/blog/post-1`，但不匹配 `/blog/a/b`（不匹配嵌套路径）。模式从路径开头匹配：`/blog/:slug` 不会匹配 `/archive/blog/first-post`。

可以在参数后使用修饰符：`*`（零次或多次）、`+`（一次或多次）、`?`（零次或一次）。例如，`/blog/:slug*` 匹配 `/blog`、`/blog/a` 和 `/blog/a/b/c`。

更多详情请参阅 [path-to-regexp](https://github.com/pillarjs/path-to-regexp) 文档。

### 通配符路径匹配 {#wildcard-path-matching}

要匹配通配符路径，可以在参数后使用 `*`，例如 `/blog/:slug*` 会匹配 `/blog/a/b/c/d/hello-world`：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/blog/:slug*',
        destination: '/news/:slug*', // Matched parameters can be used in the destination
      },
    ]
  },
}
```

### 正则表达式路径匹配 {#regex-path-matching}

要匹配正则表达式路径，可以在参数后用括号包裹正则表达式，例如 `/blog/:slug(\\d{1,})` 会匹配 `/blog/123`，但不匹配 `/blog/abc`：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/old-blog/:post(\\d{1,})',
        destination: '/blog/:post', // Matched parameters can be used in the destination
      },
    ]
  },
}
```

以下字符 `(`、`)`、`{`、`}`、`[`、`]`、`|`、`\`、`^`、`.`、`:`、`*`、`+`、`-`、`?` 和 `$` 用于正则表达式路径匹配，因此在 `source` 中将它们用作普通值时，必须在前面添加 `\\` 来转义：

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        // this will match `/english(default)/something` being requested
        source: '/english\\(default\\)/:slug',
        destination: '/en-us/:slug',
      },
    ]
  },
}
```

## 请求头、Cookie 和查询参数匹配 {#header-cookie-and-query-matching}

如果仅希望在请求头、Cookie 或查询参数值也匹配时才应用重写，可使用 `has` 字段指定匹配条件，或使用 `missing` 字段指定不匹配条件。只有 `source` 和所有 `has` 条目均匹配，并且所有 `missing` 条目均不匹配时，才会应用重写。

`has` 和 `missing` 条目可以包含以下字段：

- `type`：`String`，必须为 `header`、`cookie`、`host` 或 `query` 之一。
- `key`：`String`，所选类型中用于匹配的键。
- `value`：`String` 或 `undefined`，要检查的值；如果为 undefined，则任何值都匹配。可以使用类似正则表达式的字符串捕获值中特定部分，例如对 `first-second` 使用 `first-(?<paramName>.*)` 时，可以在目标路径中通过 `:paramName` 使用 `second`。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      // if the header `x-rewrite-me` is present,
      // this rewrite will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'x-rewrite-me',
          },
        ],
        destination: '/another-page',
      },
      // if the header `x-rewrite-me` is not present,
      // this rewrite will be applied
      {
        source: '/:path*',
        missing: [
          {
            type: 'header',
            key: 'x-rewrite-me',
          },
        ],
        destination: '/another-page',
      },
      // if the source, query, and cookie are matched,
      // this rewrite will be applied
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
        destination: '/:path*/home',
      },
      // if the header `x-authorized` is present and
      // contains a matching value, this rewrite will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'x-authorized',
            value: '(?<authorized>yes|true)',
          },
        ],
        destination: '/home?authorized=:authorized',
      },
      // if the host is `example.com`,
      // this rewrite will be applied
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'example.com',
          },
        ],
        destination: '/another-page',
      },
    ]
  },
}
```

## 重写到外部 URL {#rewriting-to-an-external-url}

<details>
  <summary>示例</summary>

- [使用多个 Zone](https://github.com/vercel/next.js/tree/canary/examples/with-zones)

</details>

重写支持将请求重写到外部 URL。这对于逐步采用 Next.js 尤为有用。以下示例将主应用的 `/blog` 路由重写到外部站点。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return [
      {
        source: '/blog',
        destination: 'https://example.com/blog',
      },
      {
        source: '/blog/:slug',
        destination: 'https://example.com/blog/:slug', // Matched parameters can be used in the destination
      },
    ]
  },
}
```

如果使用了 `trailingSlash: true`，则也需要在 `source` 参数中插入尾部斜杠。如果目标服务器也要求尾部斜杠，那么 `destination` 参数也应包含它。

```js filename="next.config.js"
module.exports = {
  trailingSlash: true,
  rewrites() {
    return [
      {
        source: '/blog/',
        destination: 'https://example.com/blog/',
      },
      {
        source: '/blog/:path*/',
        destination: 'https://example.com/blog/:path*/',
      },
    ]
  },
}
```

### 逐步采用 Next.js {#incremental-adoption-of-nextjs}

还可以让 Next.js 在检查完所有 Next.js 路由后，回退到代理现有网站。

这样在将更多页面迁移到 Next.js 时，无需更改重写配置。

```js filename="next.config.js"
module.exports = {
  rewrites() {
    return {
      fallback: [
        {
          source: '/:path*',
          destination: `https://custom-routes-proxying-endpoint.vercel.app/:path*`,
        },
      ],
    }
  },
}
```

### 支持 basePath 的重写 {#rewrites-with-basepath-support}

重写利用 [`basePath` 支持](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)时，每个 `source` 和 `destination` 会自动加上 `basePath` 前缀，除非在重写配置中添加 `basePath: false`：

```js filename="next.config.js"
module.exports = {
  basePath: '/docs',

  rewrites() {
    return [
      {
        source: '/with-basePath', // automatically becomes /docs/with-basePath
        destination: '/another', // automatically becomes /docs/another
      },
      {
        // does not add /docs to /without-basePath since basePath: false is set
        // Note: this cannot be used for internal rewrites e.g. `destination: '/another'`
        source: '/without-basePath',
        destination: 'https://example.com',
        basePath: false,
      },
    ]
  },
}
```

### 支持 i18n 的重写 {#rewrites-with-i18n-support}

将 [`i18n` 支持](/zh-doc-nextjs/docs/pages/guides/internationalization/)与重写配合使用时，除非在重写中添加 `locale: false`，否则会自动为每个 `source` 和 `destination` 加上前缀，以处理配置的 `locales`。如果使用 `locale: false`，则必须为 `source` 和 `destination` 添加语言区域前缀，才能正确匹配。

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['en', 'fr', 'de'],
    defaultLocale: 'en',
  },

  rewrites() {
    return [
      {
        source: '/with-locale', // automatically handles all locales
        destination: '/another', // automatically passes the locale on
      },
      {
        // does not handle locales automatically since locale: false is set
        source: '/nl/with-locale-manual',
        destination: '/nl/another',
        locale: false,
      },
      {
        // this matches '/' since `en` is the defaultLocale
        source: '/en',
        destination: '/en/another',
        locale: false,
      },
      {
        // it's possible to match all locales even when locale: false is set
        source: '/:locale/api-alias/:path*',
        destination: '/api/:path*',
        locale: false,
      },
      {
        // this gets converted to /(en|fr|de)/(.*) so will not match the top-level
        // `/` or `/fr` routes like /:path* would
        source: '/(.*)',
        destination: '/another',
      },
    ]
  },
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| `v13.3.0` | 新增 `missing`。 |
| `v10.2.0` | 新增 `has`。 |
| `v9.5.0` | 新增 Headers。 |
