---
title: "next/root-params"
slug: "docs/app/api-reference/functions/next-root-params"
original: "https://nextjs.org/docs/app/api-reference/functions/next-root-params"
sourceHash: "7daac9e6ffae7c0191fd7580343e1c8c862c5825b811a4008c19d2d02a619d64"
---

`next/root-params` 模块提供 getter 函数，用于在[**服务器组件**](/zh-doc-nextjs/docs/app/glossary/#server-component)中访问根级[参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。每个根参数都导出为异步函数，解析为当前路由的参数值。

导出名称根据动态路由段的文件夹名称生成。例如，如果根布局位于 `app/[locale]` 中，就从 `next/root-params` 导入 `locale`。

对于需要在整个应用中访问的语言或 locale 路由段等值（例如在共享工具函数、布局及深层嵌套组件中），此模块非常适用，无需通过 props 向下传递。

```tsx filename="app/[lang]/layout.tsx" highlight={1,5} switcher
import { lang } from 'next/root-params'

export default async function RootLayout(props: LayoutProps<'/[lang]'>) {
  return (
    <html lang={await lang()}>
      <body>{props.children}</body>
    </html>
  )
}
```

```jsx filename="app/[lang]/layout.js" highlight={1,5} switcher
import { lang } from 'next/root-params'

export default async function RootLayout({ children }) {
  return (
    <html lang={await lang()}>
      <body>{children}</body>
    </html>
  )
}
```

根参数是位于[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)之前的[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。不同于普通的 [`params` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional)，可以在应用中任何服务器组件里调用根参数 getter，无需逐层传递 props。更多细节参见[根参数为何特殊](#why-root-parameters-are-special)。

> **注意：**
>
> - 根参数名称必须是有效的 JavaScript 函数标识符。不支持连字符命名（kebab-case）的路由段（例如 `[post-slug]`），否则在开发期间或构建时会报错。
> - `next/root-params` 可用于服务器组件。不可用于客户端组件、Server Actions 或[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)。计划在未来版本中支持路由处理器。
> - `next/root-params` 导出的类型在 `next dev`、`next build` 或 [`next typegen`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#next-typegen-options) 期间生成，与 [`PageProps` 和 `LayoutProps`](/zh-doc-nextjs/docs/app/api-reference/config/typescript/#route-aware-type-helpers) 相同。

## 根参数和 `generateStaticParams` {#root-parameters-and-generatestaticparams}

一旦创建定义根参数的路由，就可以使用根参数。仅在使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，才要求提供 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 函数；此时每个根参数必须至少有一个值，否则构建失败。

使用单个根参数：

```tsx filename="app/[lang]/layout.tsx" highlight={11,12,13} switcher
import { lang } from 'next/root-params'

export default async function RootLayout(props: LayoutProps<'/[lang]'>) {
  return (
    <html lang={await lang()}>
      <body>{props.children}</body>
    </html>
  )
}

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'fr' }]
}
```

```jsx filename="app/[lang]/layout.js" highlight={11,12,13} switcher
import { lang } from 'next/root-params'

export default async function RootLayout({ children }) {
  return (
    <html lang={await lang()}>
      <body>{children}</body>
    </html>
  )
}

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'fr' }]
}
```

使用多个根参数时，为每个参数返回一个值：

```tsx filename="app/[lang]/[locale]/layout.tsx"
export async function generateStaticParams() {
  return [
    { lang: 'en', locale: 'us' },
    { lang: 'en', locale: 'uk' },
  ]
}
```

### 在嵌套的 `generateStaticParams` 中读取根参数 {#reading-root-parameters-in-a-nested-generatestaticparams}

在嵌套路由段的 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 中，可以直接通过 getter 读取根参数，而不必从 `params` 参数中解构：

```tsx filename="app/[lang]/posts/[slug]/page.tsx" highlight={1,4} switcher
import { lang } from 'next/root-params'

export async function generateStaticParams() {
  const language = await lang()
  const posts = await fetch(
    `https://api.example.com/posts?lang=${language}`
  ).then((res) => res.json())
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function Page() {
  // ...
}
```

```jsx filename="app/[lang]/posts/[slug]/page.js" highlight={1,4} switcher
import { lang } from 'next/root-params'

export async function generateStaticParams() {
  const language = await lang()
  const posts = await fetch(
    `https://api.example.com/posts?lang=${language}`
  ).then((res) => res.json())
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function Page() {
  // ...
}
```

## 根参数和其他路由参数 {#root-parameters-and-other-route-parameters}

根参数来自路径中直到根布局文件为止出现的[动态路由段](/zh-doc-nextjs/docs/app/glossary/#dynamic-route-segments)。路由树更深层的其他路由参数通过 [`params` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) 访问。

给定以下文件结构：

- `app/[lang]/layout.tsx`（根布局）
- `app/[lang]/posts/[slug]/page.tsx`

只有 `lang` 是根参数，`slug` 是普通路由参数：

```tsx filename="app/[lang]/posts/[slug]/page.tsx" highlight={1,7} switcher
import { lang } from 'next/root-params'

export default async function PostPage(
  props: PageProps<'/[lang]/posts/[slug]'>
) {
  const { slug } = await props.params
  const language = await lang()

  return (
    <article>
      <p>Language: {language}</p>
      <p>Post: {slug}</p>
    </article>
  )
}
```

```jsx filename="app/[lang]/posts/[slug]/page.js" highlight={1,5} switcher
import { lang } from 'next/root-params'

export default async function PostPage({ params }) {
  const { slug } = await params
  const language = await lang()

  return (
    <article>
      <p>Language: {language}</p>
      <p>Post: {slug}</p>
    </article>
  )
}
```

## 在共享代码中访问根参数 {#accessing-root-parameters-in-shared-code}

根参数 getter 是模块导入，因此不仅能在布局和页面里调用，还可在任何服务器组件或服务器端工具函数中调用：

```tsx filename="lib/get-translations.ts" highlight={4}
import { lang } from 'next/root-params'

export async function getTranslations() {
  const language = await lang()
  // Load translations based on the root language parameter
  return import(`@/locales/${language}.json`)
}
```

> **注意：** 使用 `next/root-params` 的文件无需添加 `import 'server-only'`。如果在客户端组件中使用，导入本身就会在构建时失败。

## 与缓存指令一起使用时的行为 {#behavior-with-caching-directives}

因为根参数 getter 是导入的函数，Next.js 能跟踪[缓存](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)函数使用了其中哪些 getter。只有这些根参数成为[缓存键](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#cache-keys)的一部分，缓存条目不会被无关参数值拆分。

```tsx filename="app/[lang]/components/cached-nav.tsx" highlight={7} switcher
import { lang } from 'next/root-params'

// The cache key for this function only includes `lang`,
// not every dynamic segment in the route.
async function getNavigation() {
  'use cache'
  const language = await lang()
  const res = await fetch(`https://api.example.com/nav?lang=${language}`)
  return res.json()
}

export default async function CachedNav() {
  const nav = await getNavigation()
  return <nav>{/* render nav items */}</nav>
}
```

```jsx filename="app/[lang]/components/cached-nav.js" highlight={7} switcher
import { lang } from 'next/root-params'

// The cache key for this function only includes `lang`,
// not every dynamic segment in the route.
async function getNavigation() {
  'use cache'
  const language = await lang()
  const res = await fetch(`https://api.example.com/nav?lang=${language}`)
  return res.json()
}

export default async function CachedNav() {
  const nav = await getNavigation()
  return <nav>{/* render nav items */}</nav>
}
```

使用普通 `params` prop 时，需要在缓存函数之外先 `await params`，再将该值作为参数传入：

```tsx filename="app/[lang]/page.tsx" highlight={6,17} switcher
import { lang } from 'next/root-params'

// With root params: call directly inside the cached function
async function getDataWithRootParams() {
  'use cache'
  const language = await lang()
  return fetch(`https://api.example.com/data?lang=${language}`)
}

// Without root params: await params outside, pass as argument
async function getDataWithParams(language: string) {
  'use cache'
  return fetch(`https://api.example.com/data?lang=${language}`)
}

export default async function Page(props: PageProps<'/[lang]'>) {
  const { lang: language } = await props.params
  const data = await getDataWithParams(language)
  // ...
}
```

```jsx filename="app/[lang]/page.js" highlight={6,17} switcher
import { lang } from 'next/root-params'

// With root params: call directly inside the cached function
async function getDataWithRootParams() {
  'use cache'
  const language = await lang()
  return fetch(`https://api.example.com/data?lang=${language}`)
}

// Without root params: await params outside, pass as argument
async function getDataWithParams(language) {
  'use cache'
  return fetch(`https://api.example.com/data?lang=${language}`)
}

export default async function Page({ params }) {
  const { lang: language } = await params
  const data = await getDataWithParams(language)
  // ...
}
```

## 多个根布局 {#multiple-root-layouts}

当应用拥有多个参数不同的根布局时，getter 函数的类型会考虑在所有可能路由中的使用情况。并非每个根布局都存在的参数，其类型为 `string | undefined`。

给定以下文件结构：

- `app/dashboard/[id]/layout.tsx`（包含 `id` 的根布局）
- `app/marketing/layout.tsx`（不包含 `id` 的根布局）

```tsx filename="app/dashboard/[id]/page.tsx" highlight={4} switcher
import { id } from 'next/root-params'

export default async function DashboardPage() {
  const dashboardId = await id() // string | undefined
  return <div>Dashboard: {dashboardId}</div>
}
```

```jsx filename="app/dashboard/[id]/page.js" highlight={4} switcher
import { id } from 'next/root-params'

export default async function DashboardPage() {
  const dashboardId = await id() // string | undefined
  return <div>Dashboard: {dashboardId}</div>
}
```

由于 marketing 根布局中没有 `id`，从 marketing 路由访问时，`await id()` 返回 `undefined`。

## 捕获所有路径和可选捕获所有路径的路由段 {#catch-all-and-optional-catch-all-segments}

根参数支持[捕获所有路径和可选捕获所有路径](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)的路由段：

```tsx filename="app/docs/[...path]/layout.tsx" highlight={6} switcher
import { path } from 'next/root-params'

export default async function DocsLayout(
  props: LayoutProps<'/docs/[...path]'>
) {
  const segments = await path() // string[] | undefined
  return (
    <div>
      <nav>Path: {segments?.join(' / ')}</nav>
      {props.children}
    </div>
  )
}
```

```jsx filename="app/docs/[...path]/layout.js" highlight={4} switcher
import { path } from 'next/root-params'

export default async function DocsLayout({ children }) {
  const segments = await path() // string[] | undefined
  return (
    <div>
      <nav>Path: {segments?.join(' / ')}</nav>
      {children}
    </div>
  )
}
```

## 返回值 {#returns}

每个根参数 getter 返回一个 `Promise`，解析为以下类型之一：

| 路由段类型 | 示例 | 返回类型 |
| --- | --- | --- |
| 动态 | `[id]` | `string` |
| 捕获所有路径 | `[...path]` | `string[]` |
| 可选捕获所有路径 | `[[...path]]` | `string[] \| undefined` |

如果参数不存在于当前路由的根布局中（参见[多个根布局](#multiple-root-layouts)），则返回类型包含 `undefined`。

## 限制 {#restrictions}

这些限制大多是根参数工作方式的永久约束。例外是[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，目前尚不支持，但计划在未来版本中支持。

### 仅限服务器组件 {#server-components-only}

根参数 getter 仅可在服务器组件中使用：

```tsx
// This will cause a build error
'use client'

import { lang } from 'next/root-params' // Error: Cannot import in Client Component
```

### 不可用于 `unstable_cache` {#not-available-in-unstable_cache}

在 `unstable_cache` 内调用根参数 getter 会抛出运行时错误。请改用 [`"use cache"`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)。

```tsx
import { lang } from 'next/root-params'
import { unstable_cache } from 'next/cache'

const getCachedData = unstable_cache(async () => {
  const language = await lang() // Error: Not supported inside unstable_cache
  return fetch(`https://api.example.com/data?lang=${language}`)
})
```

### 不可用于 Server Actions {#not-available-in-server-actions}

```tsx
import { lang } from 'next/root-params'

async function submitForm() {
  'use server'
  const language = await lang() // Error: Not supported in Server Actions
}
```

## 根参数为何特殊 {#why-root-parameters-are-special}

[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)是顶层渲染边界。它之前的路由参数为该根布局下的所有路由所共享，因此可以安全地从树中任何服务器组件访问这些参数。而路由更深层的路由参数因当前渲染的子页面而异，所以只能通过定义它们的页面或布局中的 [`params` prop](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) 访问。

```txt
app/
  [lang]/              ← root parameter (shared by all routes below)
    layout.tsx         ← root layout
    page.tsx           ← has no slug, doesn't know about blog or store
    blog/
      [slug]/          ← route parameter
        page.tsx
    store/
      [...slug]/       ← catch-all route parameter with the same name
        page.tsx
```

在此示例中，`lang` 是唯一的根参数。根布局直属的 `page.tsx` 根本没有 `slug`。blog 和 store 分支都定义了 `slug`，但路由段类型不同（`[slug]` 与 `[...slug]`）。每条路由仅知道自身的路由参数。同一名称在不同路由中可能拥有不同类型、含义，甚至根本不存在。这就是为什么根布局下方的路由参数需要通过 `params` prop 访问，而不能通过全局 getter 访问。

例外是[多个根布局](#multiple-root-layouts)。当不同根布局定义不同路由参数时，getter 函数会在其返回类型中包含 `undefined`，以考虑给定参数可能不存在的路由。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | 引入 `next/root-params`。 |

相关 API 参考与约定。

- [layout.js](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)：layout.js 文件的 API 参考。
- [generateStaticParams](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/)：generateStaticParams 函数的 API 参考。
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 "use cache" 指令在 Next.js 应用中缓存数据。
- [动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)：使用动态路由段读取 URL 路径参数，并根据动态数据生成路由。
