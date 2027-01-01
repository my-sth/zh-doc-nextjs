---
title: "国际化"
slug: "docs/app/guides/internationalization"
original: "https://nextjs.org/docs/app/guides/internationalization"
sourceHash: "546739658c0b29bc1171cea391425b76c7baffa0f1eba478c2ae24ef3f01ecd4"
---

Next.js 支持通过配置内容的路由和渲染方式来提供多语言支持。让站点适应不同的区域设置，既涉及内容翻译（本地化），也涉及路由国际化。

## 术语 {#terminology}

- **Locale（区域设置）**：一组语言和格式偏好的标识符。它通常包括用户偏好的语言，也可能包含用户所在的地理区域。
  - `en-US`：美国英语
  - `nl-NL`：荷兰地区的荷兰语
  - `nl`：荷兰语，不指定具体区域

## 路由概览 {#routing-overview}

推荐根据用户在浏览器中设置的语言偏好来选择使用哪个 locale。修改偏好语言会改变发送至应用的 `Accept-Language` 请求头。

例如，使用以下库，可以根据传入 `Request` 的 `Headers`、计划支持的 locale 以及默认 locale，确定应选择哪个区域设置。

```js filename="proxy.js"
import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

let headers = { 'accept-language': 'en-US,en;q=0.5' }
let languages = new Negotiator({ headers }).languages()
let locales = ['en-US', 'nl-NL', 'nl']
let defaultLocale = 'en-US'

match(languages, locales, defaultLocale) // -> 'en-US'
```

可以通过子路径（`/fr/products`）或域名（`my-site.fr/products`）实现路由国际化。有了这些信息，现在可以在 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 中根据区域设置重定向用户。

```js filename="proxy.js"
import { NextResponse } from "next/server";

let locales = ['en-US', 'nl-NL', 'nl']

// Get the preferred locale, similar to the above or using a library
function getLocale(request) { ... }

export function proxy(request) {
  // Check if there is any supported locale in the pathname
  const { pathname } = request.nextUrl
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return

  // Redirect if there is no locale
  const locale = getLocale(request)
  request.nextUrl.pathname = `/${locale}${pathname}`
  // e.g. incoming request is /products
  // The new URL is now /en-US/products
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!_next).*)',
    // Optional: only run on root (/) URL
    // '/'
  ],
}
```

最后，确保 `app/` 内的所有特殊文件都嵌套在 `app/[lang]` 下。这样，Next.js 路由器就能动态处理路由中的不同 locale，并将 `lang` 参数传递给每个布局和页面。例如：

```tsx filename="app/[lang]/page.tsx" switcher
// You now have access to the current locale
// e.g. /en-US/products -> `lang` is "en-US"
export default async function Page({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  return ...
}
```

```jsx filename="app/[lang]/page.js" switcher
// You now have access to the current locale
// e.g. /en-US/products -> `lang` is "en-US"
export default async function Page({ params }) {
  const { lang } = await params
  return ...
}
```

:::info[须知]
`PageProps` 和 `LayoutProps` 是全局可用的 TypeScript 辅助类型，能够为路由参数提供强类型支持。详情参见 [PageProps](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper) 与 [LayoutProps](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper)。
:::

根布局也可以嵌套在新文件夹中（例如 `app/[lang]/layout.js`）。

## 本地化 {#localization}

基于用户偏好的区域设置改变展示内容，也就是本地化，并不是 Next.js 特有的功能。下面介绍的模式在任何 Web 应用中都同样适用。

假设我们希望应用同时支持英语和荷兰语内容。可以维护两个不同的“字典”，即将某个键映射到本地化字符串的对象。例如：

```json filename="dictionaries/en.json"
{
  "products": {
    "cart": "Add to Cart"
  }
}
```

```json filename="dictionaries/nl.json"
{
  "products": {
    "cart": "Toevoegen aan Winkelwagen"
  }
}
```

接下来，可以创建 `getDictionary` 函数，为请求的区域设置加载相应的翻译：

```ts filename="app/[lang]/dictionaries.ts" switcher
import 'server-only'

const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  nl: () => import('./dictionaries/nl.json').then((module) => module.default),
}

export type Locale = keyof typeof dictionaries

export const hasLocale = (locale: string): locale is Locale =>
  locale in dictionaries

export const getDictionary = async (locale: Locale) => dictionaries[locale]()
```

```js filename="app/[lang]/dictionaries.js" switcher
import 'server-only'

const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  nl: () => import('./dictionaries/nl.json').then((module) => module.default),
}

export const hasLocale = (locale) => locale in dictionaries

export const getDictionary = async (locale) => dictionaries[locale]()
```

根据当前选中的语言，可以在布局或页面内部获取字典。

由于 `lang` 的类型是 `string`，使用 `hasLocale` 会将该类型收窄为你支持的 locale。对于不支持的 locale，调用 `notFound()` 会渲染未找到页面的 UI。

```tsx filename="app/[lang]/page.tsx" switcher
import { notFound } from 'next/navigation'
import { getDictionary, hasLocale } from './dictionaries'

export default async function Page({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params

  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)
  return <button>{dict.products.cart}</button> // Add to Cart
}
```

```jsx filename="app/[lang]/page.js" switcher
import { notFound } from 'next/navigation'
import { getDictionary, hasLocale } from './dictionaries'

export default async function Page({ params }) {
  const { lang } = await params

  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)
  return <button>{dict.products.cart}</button> // Add to Cart
}
```

由于 `app/` 目录中的全部布局和页面默认为 [Server Component](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，所以无须担心翻译文件的大小影响客户端 JavaScript 包体积。这些代码**只会在服务端运行**，只有生成的 HTML 会被发送至浏览器。

## 在整个应用中共享区域设置 {#sharing-the-locale-across-your-app}

除了接收区域设置的页面本身，其他位置通常也需要 locale，例如共享的数据获取工具函数或深层嵌套的组件。与其逐层传递 `lang` prop，不如直接通过 [`next/root-params`](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/) 读取它。

`next/root-params` 为根布局之上的每一个动态路由片段导出一个 getter。由于每条路由都嵌套在 `app/[lang]` 中，`lang` 就是一个根参数，任何 Server Component 或服务端工具函数都能够调用其 getter。可以将查找 locale 的逻辑移入 `getDictionary`，这样调用方就无须再传递 `lang`：

```ts filename="app/[lang]/dictionaries.ts" highlight={1,2,15,16,17} switcher
import { lang } from 'next/root-params'
import { notFound } from 'next/navigation'

const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  nl: () => import('./dictionaries/nl.json').then((module) => module.default),
}

export type Locale = keyof typeof dictionaries

export const hasLocale = (locale: string): locale is Locale =>
  locale in dictionaries

export const getDictionary = async () => {
  const locale = await lang()
  if (!hasLocale(locale)) notFound()
  return dictionaries[locale]()
}
```

```js filename="app/[lang]/dictionaries.js" highlight={1,2,12,13,14} switcher
import { lang } from 'next/root-params'
import { notFound } from 'next/navigation'

const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  nl: () => import('./dictionaries/nl.json').then((module) => module.default),
}

export const hasLocale = (locale) => locale in dictionaries

export const getDictionary = async () => {
  const locale = await lang()
  if (!hasLocale(locale)) notFound()
  return dictionaries[locale]()
}
```

:::info[须知]
从 `next/root-params` 导入内容的文件无须使用 `import 'server-only'`。如果在 Client Component 中使用该导入，构建阶段本身就会失败。
:::

由于 locale 在内部解析，页面及组件就可以无参数地调用 `getDictionary()`：

```tsx filename="app/[lang]/page.tsx" highlight={4} switcher
import { getDictionary } from './dictionaries'

export default async function Page() {
  const dict = await getDictionary()
  return <button>{dict.products.cart}</button> // Add to Cart
}
```

```jsx filename="app/[lang]/page.js" highlight={4} switcher
import { getDictionary } from './dictionaries'

export default async function Page() {
  const dict = await getDictionary()
  return <button>{dict.products.cart}</button> // Add to Cart
}
```

:::info[须知]
根参数 getter 在 Server Component 和服务端工具函数中运行，但不支持 Client Component、Server Action 或 Route Handler。有关完整 API 及其与缓存配合使用时的行为，参见 [`next/root-params`](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/)。
:::

## 静态渲染 {#static-rendering}

要为一组给定的 locale 生成静态路由，可以在任意页面或布局中使用 `generateStaticParams`。这也可以在全局实现，例如将其放在根布局中：

```tsx filename="app/[lang]/layout.tsx" switcher
export async function generateStaticParams() {
  return [{ lang: 'en-US' }, { lang: 'de' }]
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<'/[lang]'>) {
  return (
    <html lang={(await params).lang}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/[lang]/layout.js" switcher
export async function generateStaticParams() {
  return [{ lang: 'en-US' }, { lang: 'de' }]
}

export default async function RootLayout({ children, params }) {
  return (
    <html lang={(await params).lang}>
      <body>{children}</body>
    </html>
  )
}
```

## 资源 {#resources}

- [最简 i18n 路由和翻译示例](https://github.com/vercel/next.js/tree/canary/examples/i18n-routing)
- [`next-intl`](https://next-intl.dev)
- [`next-international`](https://github.com/QuiiBz/next-international)
- [`next-i18n-router`](https://github.com/i18nexus/next-i18n-router)
- [`paraglide-next`](https://inlang.com/m/osslbuzt/paraglide-next-i18n)
- [`lingui`](https://lingui.dev)
- [`tolgee`](https://tolgee.io/apps-integrations/next)
- [`next-intlayer`](https://intlayer.org/doc/environment/nextjs)
- [`gt-next`](https://generaltranslation.com/en/docs/next)
- [`next-i18next`](https://github.com/i18next/next-i18next)

## 相关内容 {#related}

相关 API 参考及约定：

- [next/root-params](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/)
