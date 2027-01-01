---
title: "如何在 Next.js 中实现国际化"
slug: "docs/pages/guides/internationalization"
original: "https://nextjs.org/docs/pages/guides/internationalization"
sourceHash: "f5052bec57ca68b9793421f38d0fb0df60b04f548fc7eb41e5dde4b3ef5605e0"
---

:::details[示例]

- [i18n 路由](https://github.com/vercel/next.js/tree/canary/examples/i18n-routing-pages)

:::

从 `v10.0.0` 起，Next.js 内置对国际化（[i18n](https://en.wikipedia.org/wiki/Internationalization_and_localization#Naming)）路由的支持。可以提供 locale 列表、默认 locale 和域名专用的 locale，让 Next.js 自动处理路由。

目前，i18n 路由支持旨在通过简化路由和 locale 解析，补充已有的 i18n 库解决方案，例如 [`react-intl`](https://formatjs.io/docs/getting-started/installation)、[`react-i18next`](https://react.i18next.com/)、[`next-i18next`](https://github.com/i18next/next-i18next)、[`lingui`](https://lingui.dev/)、[`rosetta`](https://github.com/lukeed/rosetta)、[`next-intl`](https://github.com/amannn/next-intl)、[`next-translate`](https://github.com/aralroca/next-translate)、[`next-multilingual`](https://github.com/Avansai/next-multilingual)、[`tolgee`](https://tolgee.io/integrations/next)、[`paraglide-next`](https://inlang.com/m/osslbuzt/paraglide-next-i18n)、[`next-intlayer`](https://intlayer.org/doc/environment/nextjs/next-with-page-router)、[`gt-react`](https://generaltranslation.com/en/docs/react) 等。

## 入门 {#getting-started}

首先，在 `next.config.js` 文件中添加 `i18n` 配置。

Locale 使用 [UTS Locale Identifier（语言区域标识符）](https://www.unicode.org/reports/tr35/tr35-59/tr35.html#Identifiers)，这是定义语言区域的标准格式。

一般来说，Locale Identifier 由通过连字符分隔的语言、区域和文字体系组成：`language-region-script`。区域及文字体系是可选的。例如：

- `en-US`：美国使用的英语
- `nl-NL`：荷兰使用的荷兰语
- `nl`：荷兰语，无特定区域

如果用户 locale 为 `nl-BE`，但它未列在配置中，则会将用户重定向至 `nl`（如有），否则重定向至默认 locale。如果不打算支持某个国家的所有区域，包含可以作为后备的国家级 locale 是良好实践。

```js filename="next.config.js"
module.exports = {
  i18n: {
    // These are all the locales you want to support in
    // your application
    locales: ['en-US', 'fr', 'nl-NL'],
    // This is the default locale you want to be used when visiting
    // a non-locale prefixed path e.g. `/hello`
    defaultLocale: 'en-US',
    // This is a list of locale domains and the default locale they
    // should handle (these are only required when setting up domain routing)
    // Note: subdomains must be included in the domain value to be matched e.g. "fr.example.com".
    domains: [
      {
        domain: 'example.com',
        defaultLocale: 'en-US',
      },
      {
        domain: 'example.nl',
        defaultLocale: 'nl-NL',
      },
      {
        domain: 'example.fr',
        defaultLocale: 'fr',
        // an optional http field can also be used to test
        // locale domains locally with http instead of https
        http: true,
      },
    ],
  },
}
```

## Locale 策略 {#locale-strategies}

有两种处理 locale 的策略：子路径路由和域名路由。

### 子路径路由 {#sub-path-routing}

子路径路由将 locale 放在 URL 路径中。

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['en-US', 'fr', 'nl-NL'],
    defaultLocale: 'en-US',
  },
}
```

通过上述配置，可以路由至 `en-US`、`fr` 和 `nl-NL`，默认 locale 为 `en-US`。如果具有 `pages/blog.js`，则以下 URL 可用：

- `/blog`
- `/fr/blog`
- `/nl-nl/blog`

默认 locale 没有前缀。

### 域名路由 {#domain-routing}

使用域名路由，可以配置由不同域名提供不同的 locale：

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['en-US', 'fr', 'nl-NL', 'nl-BE'],
    defaultLocale: 'en-US',

    domains: [
      {
        // Note: subdomains must be included in the domain value to be matched
        // e.g. www.example.com should be used if that is the expected hostname
        domain: 'example.com',
        defaultLocale: 'en-US',
      },
      {
        domain: 'example.fr',
        defaultLocale: 'fr',
      },
      {
        domain: 'example.nl',
        defaultLocale: 'nl-NL',
        // specify other locales that should be redirected
        // to this domain
        locales: ['nl-BE'],
      },
    ],
  },
}
```

例如，如果有 `pages/blog.js`，则以下 URL 可用：

- `example.com/blog`
- `www.example.com/blog`
- `example.fr/blog`
- `example.nl/blog`
- `example.nl/nl-BE/blog`

## 自动 Locale 检测 {#automatic-locale-detection}

用户访问应用根路径（通常为 `/`）时，Next.js 会尝试根据 [`Accept-Language`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Accept-Language) 请求头和当前域名自动检测用户偏好的 locale。

如果检测到默认 locale 以外的 locale，用户将被重定向至：

- **使用子路径路由时：** 带有 locale 前缀的路径。
- **使用域名路由时：** 将该 locale 指定为默认值的域名。

使用域名路由时，如果带有 `fr;q=0.9` 这一 `Accept-Language` 请求头的用户访问 `example.com`，会被重定向到 `example.fr`，因为该域名默认处理 `fr` locale。

使用子路径路由时，用户则会重定向至 `/fr`。

### 为默认 Locale 添加前缀 {#prefixing-the-default-locale}

借助 Next.js 12 和 [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/)，可以通过一种[变通方案](https://github.com/vercel/next.js/discussions/18419)为默认 locale 添加前缀。

例如，这是一个支持几种语言的 `next.config.js` 文件。请注意，`"default"` locale 是特意添加的。

```js filename="next.config.js"
module.exports = {
  i18n: {
    locales: ['default', 'en', 'de', 'fr'],
    defaultLocale: 'default',
    localeDetection: false,
  },
  trailingSlash: true,
}
```

接下来，可以使用 [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/) 添加自定义路由规则：

```ts filename="proxy.ts"
import { NextRequest, NextResponse } from 'next/server'

const PUBLIC_FILE = /\.(.*)$/

export async function proxy(req: NextRequest) {
  if (
    req.nextUrl.pathname.startsWith('/_next') ||
    req.nextUrl.pathname.includes('/api/') ||
    PUBLIC_FILE.test(req.nextUrl.pathname)
  ) {
    return
  }

  if (req.nextUrl.locale === 'default') {
    const locale = req.cookies.get('NEXT_LOCALE')?.value || 'en'

    return NextResponse.redirect(
      new URL(`/${locale}${req.nextUrl.pathname}${req.nextUrl.search}`, req.url)
    )
  }
}
```

此 [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/) 不会向 [API 路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)及字体或图片等 [public 文件](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/public-folder/)添加默认前缀。如果请求发送至默认 locale，则重定向至我们的前缀 `/en`。

### 禁用自动 Locale 检测 {#disabling-automatic-locale-detection}

可以通过以下配置禁用自动 locale 检测：

```js filename="next.config.js"
module.exports = {
  i18n: {
    localeDetection: false,
  },
}
```

当 `localeDetection` 设为 `false` 时，Next.js 不再根据用户偏好的 locale 自动重定向，只提供如上所述从基于 locale 的域名或 locale 路径检测到的 locale 信息。

## 访问 Locale 信息 {#accessing-the-locale-information}

可以通过 Next.js 路由器访问 locale 信息。例如，使用 [`useRouter()`](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/) Hook 时，可以访问以下属性：

- `locale` 包含当前激活的 locale。
- `locales` 包含所有已配置的 locale。
- `defaultLocale` 包含已配置的默认 locale。

使用 `getStaticProps` 或 `getServerSideProps` [预渲染](/zh-doc-nextjs/docs/pages/building-your-application/rendering/static-site-generation/)页面时，locale 信息会包含在传递给函数的[上下文](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)中。

使用 `getStaticPaths` 时，已配置的 locale 将通过上下文参数中的 `locales` 提供给函数，已配置的默认 locale 则通过 `defaultLocale` 提供。

## 在 Locale 之间切换 {#transition-between-locales}

可以使用 `next/link` 或 `next/router` 在 locale 之间切换。

对于 `next/link`，可以提供一个 `locale` prop，从当前激活的 locale 切换到不同的 locale。若未提供 `locale` prop，客户端导航时会使用当前激活的 `locale`。例如：

```jsx
import Link from 'next/link'

export default function IndexPage(props) {
  return (
    <Link href="/another" locale="fr">
      To /fr/another
    </Link>
  )
}
```

直接使用 `next/router` 的方法时，可以通过导航选项指定所用的 `locale`。例如：

```jsx
import { useRouter } from 'next/router'

export default function IndexPage(props) {
  const router = useRouter()

  return (
    <div
      onClick={() => {
        router.push('/another', '/another', { locale: 'fr' })
      }}
    >
      to /fr/another
    </div>
  )
}
```

请注意，如果只切换 `locale`，同时保留全部路由信息，例如[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的查询参数值或隐藏的 href 查询参数值，可以将 `href` 参数作为对象提供：

```jsx
import { useRouter } from 'next/router'
const router = useRouter()
const { pathname, asPath, query } = router
// change just the locale and maintain all other route information including href's query
router.push({ pathname, query }, asPath, { locale: nextLocale })
```

有关 `router.push` 的对象结构的更多信息，[参见这里](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#with-url-object)。

如果已有包含 locale 的 `href`，则可以选择不自动处理 locale 前缀：

```jsx
import Link from 'next/link'

export default function IndexPage(props) {
  return (
    <Link href="/fr/another" locale={false}>
      To /fr/another
    </Link>
  )
}
```

## 利用 `NEXT_LOCALE` Cookie {#leveraging-the-next_locale-cookie}

Next.js 允许设置 `NEXT_LOCALE=the-locale` Cookie，它的优先级高于 accept-language 请求头。可以使用语言切换器设置此 Cookie；当用户再次访问网站时，从 `/` 重定向至正确的 locale 位置将使用该 Cookie 指定的 locale。

例如，如果用户通过 accept-language 请求头表明偏好 `fr`，但访问 `/` 时设置了 `NEXT_LOCALE=en` Cookie，则在 Cookie 被删除或过期之前，用户会重定向到 `en` 对应的 locale 位置。

## 搜索引擎优化 {#search-engine-optimization}

由于 Next.js 知道用户访问的是哪种语言，会自动为 `<html>` 标签添加 `lang` 属性。

Next.js 不知道页面有哪些变体，所以应由你使用 [`next/head`](/zh-doc-nextjs/docs/pages/api-reference/components/head/) 添加 `hreflang` 元标签。关于 `hreflang` 的更多信息，参见 [Google 站长文档](https://support.google.com/webmasters/answer/189077)。

## 国际化路由如何与静态生成配合工作？ {#how-does-this-work-with-static-generation}

> 请注意，国际化路由不能与 [`output: 'export'`](/zh-doc-nextjs/docs/pages/guides/static-exports/) 集成，因为后者不使用 Next.js 路由层。不使用 `output: 'export'` 的混合式 Next.js 应用则受到完整支持。

### 动态路由与 `getStaticProps` 页面 {#dynamic-routes-and-getstaticprops-pages}

对于使用 `getStaticProps` 和[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)的页面，需要从 [`getStaticPaths`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/) 返回所有希望预渲染的页面 locale 变体。除了为 `paths` 返回的 `params` 对象，还可以返回一个 `locale` 字段，指定希望渲染的 locale。例如：

```jsx filename="pages/blog/[slug].js"
export const getStaticPaths = ({ locales }) => {
  return {
    paths: [
      // if no `locale` is provided only the defaultLocale will be generated
      { params: { slug: 'post-1' }, locale: 'en-US' },
      { params: { slug: 'post-1' }, locale: 'fr' },
    ],
    fallback: true,
  }
}
```

对于[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)和非动态的 `getStaticProps` 页面，**每个 locale 都会生成一个页面版本**。这点十分重要，因为构建时间可能随 `getStaticProps` 中配置的 locale 数量而增加。

例如，如果配置了 50 个 locale，且有 10 个使用 `getStaticProps` 的非动态页面，这意味着 `getStaticProps` 将被调用 500 次。每次构建期间都会生成这 10 个页面的 50 个版本。

要缩短采用 `getStaticProps` 的动态页面的构建时间，可以使用 [`fallback` 模式](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-true)。这样就能从 `getStaticPaths` 返回最常访问的路径和 locale，在构建期间预渲染它们。随后，Next.js 将在运行时随着请求到来构建剩余页面。

### 自动静态优化的页面 {#automatically-statically-optimized-pages}

对于[自动静态优化](/zh-doc-nextjs/docs/pages/building-your-application/rendering/automatic-static-optimization/)的页面，每个 locale 都会生成一个页面版本。

### 非动态 getStaticProps 页面 {#non-dynamic-getstaticprops-pages}

对于非动态 `getStaticProps` 页面，同样会为各个 locale 生成一个版本。`getStaticProps` 会以正在渲染的每个 `locale` 进行调用。如果想让某个 locale 不进行预渲染，可以从 `getStaticProps` 返回 `notFound: true`，这样便不会生成该页面变体。

```js
export async function getStaticProps({ locale }) {
  // Call an external API endpoint to get posts.
  // You can use any data fetching library
  const res = await fetch(`https://.../posts?locale=${locale}`)
  const posts = await res.json()

  if (posts.length === 0) {
    return {
      notFound: true,
    }
  }

  // By returning { props: posts }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      posts,
    },
  }
}
```

## i18n 配置的限制 {#limits-for-the-i18n-config}

- `locales`：总共 100 个 locale
- `domains`：总共 100 个 locale 域名条目

> **须知**：这些限制最初是为防止潜在的[构建时性能问题](#dynamic-routes-and-getstaticprops-pages)而添加的。可在 Next.js 12 中使用 [Proxy](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/proxy/) 实现自定义路由，以绕过这些限制。
