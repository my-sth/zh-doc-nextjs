---
title: "generateStaticParams"
slug: "docs/app/api-reference/functions/generate-static-params"
original: "https://nextjs.org/docs/app/api-reference/functions/generate-static-params"
sourceHash: "8b226325271a1f55925c80029e67862e3023d31e9b3a390c210f67c7179571c8"
---

`generateStaticParams` 函数可以与[动态路由段](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)配合使用，以便在构建时[**静态生成**](/zh-doc-nextjs/docs/app/glossary/#prerendering)路由，而不是在请求时按需生成。

`generateStaticParams` 可以与以下文件配合使用：

- [页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)（`page.tsx` / `page.js`）
- [布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)（`layout.tsx` / `layout.js`）
- [路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)（`route.ts` / `route.js`）

```tsx filename="app/blog/[slug]/page.tsx" switcher
// Return a list of `params` to populate the [slug] dynamic segment
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

// Multiple versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
// Return a list of `params` to populate the [slug] dynamic segment
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

// Multiple versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
export default async function Page({ params }) {
  const { slug } = await params
  // ...
}
```

> **注意：**
>
> - [`dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/) 选项控制构建时未生成的路径是否可以渲染，仅在未使用 Cache Components 时可用。
> - 使用 [`ensureStatic = 'navigation'`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/#navigation) 的动态路由必须返回至少一个 params 对象，每个对象都必须包含该路由的所有动态参数。参见 [`generateStaticParams` 错误指南](https://nextjs.org/docs/messages/generate-static-params#with-ensurestatic)。
> - 为了在运行时对[路径重新验证（ISR）](#all-paths-at-runtime)，必须[从 `generateStaticParams` 返回空数组](#all-paths-at-runtime)，或使用 [`export const dynamic = 'force-static'`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)。
> - 执行 `next dev` 时，导航到某个路由会调用 `generateStaticParams`。
> - 执行 `next build` 时，`generateStaticParams` 在生成相应布局或页面之前运行。
> - 重新验证（ISR）期间，不会再调用 `generateStaticParams`。
> - `generateStaticParams` 取代了 Pages Router 中的 [`getStaticPaths`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/) 函数。

## 参数 {#parameters}

`options.params`（可选）

如果某条路由中的多个动态路由段使用 `generateStaticParams`，则父级每生成一组 `params`，子级的 `generateStaticParams` 函数都会执行一次。

`params` 对象包含父级 `generateStaticParams` 已填充的 `params`，可用于[生成子路由段的 `params`](#multiple-dynamic-segments-in-a-route)。

## 返回值 {#returns}

`generateStaticParams` 应返回对象数组，每个对象表示单条路由已填充的动态路由段。

- 对象中的每个属性都是要为路由填充的动态路由段。
- 属性名为路由段的名称，属性值为该路由段应填充的值。

| 示例路由 | `generateStaticParams` 返回类型 |
| --- | --- |
| `/product/[id]` | `{ id: string }[]` |
| `/products/[category]/[product]` | `{ category: string, product: string }[]` |
| `/products/[...slug]` | `{ slug: string[] }[]` |

## 单个动态路由段 {#single-dynamic-segment}

```tsx filename="app/product/[id]/page.tsx" switcher
export function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /product/1
// - /product/2
// - /product/3
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  // ...
}
```

```jsx filename="app/product/[id]/page.js" switcher
export function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /product/1
// - /product/2
// - /product/3
export default async function Page({ params }) {
  const { id } = await params
  // ...
}
```

## 多个动态路由段 {#multiple-dynamic-segments}

```tsx filename="app/products/[category]/[product]/page.tsx" switcher
export function generateStaticParams() {
  return [
    { category: 'a', product: '1' },
    { category: 'b', product: '2' },
    { category: 'c', product: '3' },
  ]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /products/a/1
// - /products/b/2
// - /products/c/3
export default async function Page({
  params,
}: {
  params: Promise<{ category: string; product: string }>
}) {
  const { category, product } = await params
  // ...
}
```

```jsx filename="app/products/[category]/[product]/page.js" switcher
export function generateStaticParams() {
  return [
    { category: 'a', product: '1' },
    { category: 'b', product: '2' },
    { category: 'c', product: '3' },
  ]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /products/a/1
// - /products/b/2
// - /products/c/3
export default async function Page({ params }) {
  const { category, product } = await params
  // ...
}
```

## 捕获所有路径的动态路由段 {#catch-all-dynamic-segment}

```tsx filename="app/product/[...slug]/page.tsx" switcher
export function generateStaticParams() {
  return [{ slug: ['a', '1'] }, { slug: ['b', '2'] }, { slug: ['c', '3'] }]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /product/a/1
// - /product/b/2
// - /product/c/3
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/product/[...slug]/page.js" switcher
export function generateStaticParams() {
  return [{ slug: ['a', '1'] }, { slug: ['b', '2'] }, { slug: ['c', '3'] }]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /product/a/1
// - /product/b/2
// - /product/c/3
export default async function Page({ params }) {
  const { slug } = await params
  // ...
}
```

## 示例 {#examples}

### 预渲染 {#prerendering}

#### 在构建时渲染所有路径 {#all-paths-at-build-time}

若要在构建时静态渲染所有路径，请将完整的路径列表提供给 `generateStaticParams`：

```tsx filename="app/blog/[slug]/page.tsx" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  return posts.map((post) => ({
    slug: post.slug,
  }))
}
```

#### 在构建时渲染部分路径 {#subset-of-paths-at-build-time}

若要在构建时静态渲染部分路径，并在运行时首次访问剩余路径时渲染它们，请返回部分路径列表：

```tsx filename="app/blog/[slug]/page.tsx" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  // Render the first 10 posts at build time
  return posts.slice(0, 10).map((post) => ({
    slug: post.slug,
  }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())

  // Render the first 10 posts at build time
  return posts.slice(0, 10).map((post) => ({
    slug: post.slug,
  }))
}
```

然后，使用 [`dynamicParams`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams/) 路由段配置选项，可以控制访问未通过 `generateStaticParams` 生成的动态路由段时的行为。

```tsx filename="app/blog/[slug]/page.tsx" switcher
// All posts besides the top 10 will be a 404
export const dynamicParams = false

export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())
  const topPosts = posts.slice(0, 10)

  return topPosts.map((post) => ({
    slug: post.slug,
  }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
// All posts besides the top 10 will be a 404
export const dynamicParams = false

export async function generateStaticParams() {
  const posts = await fetch('https://.../posts').then((res) => res.json())
  const topPosts = posts.slice(0, 10)

  return topPosts.map((post) => ({
    slug: post.slug,
  }))
}
```

#### 在运行时渲染所有路径 {#all-paths-at-runtime}

若要在首次访问时静态渲染所有路径，请返回空数组（构建时不会渲染任何路径），或使用 [`export const dynamic = 'force-static'`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)：

```jsx filename="app/blog/[slug]/page.js"
export async function generateStaticParams() {
  return []
}
```

> **注意：**
>
> - 必须始终从 `generateStaticParams` 返回数组，即使数组为空也是如此。否则路由会动态渲染。

```jsx filename="app/changelog/[slug]/page.js"
export const dynamic = 'force-static'
```

#### 与 Cache Components 一起使用 {#with-cache-components}

在动态路由中使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，`generateStaticParams` 必须返回**至少一个参数对象**。空数组会导致[构建错误](https://nextjs.org/docs/messages/empty-generate-static-params)。这样 Cache Components 就可以验证路由不会在运行时错误地访问 `cookies()`、`headers()` 或 `searchParams`。

> **注意：** 如果在构建时不知道实际的参数值，可以返回一个占位参数（例如 `[{ slug: '__placeholder__' }]`）进行验证，再在页面中通过 `notFound()` 处理它。但是，这会影响构建时验证的有效性，并可能导致运行时错误。

详细说明见[动态路由章节](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#with-cache-components)。有关预渲染部分路由并为剩余路由提供应用外壳（App Shell）的做法，参见[与 Cache Components 一起使用 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

### 与路由处理器一起使用 {#with-route-handlers}

可以将 `generateStaticParams` 与[路由处理器](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)配合使用，在构建时静态生成 API 响应：

```ts filename="app/api/posts/[id]/route.ts" switcher
export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/posts/[id]'>
) {
  const { id } = await params
  // This will be statically generated for IDs 1, 2, and 3
  return Response.json({ id, title: `Post ${id}` })
}
```

```js filename="app/api/posts/[id]/route.js" switcher
export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

export async function GET(request, { params }) {
  const { id } = await params
  // This will be statically generated for IDs 1, 2, and 3
  return Response.json({ id, title: `Post ${id}` })
}
```

### 路由处理器与 Cache Components {#route-handlers-with-cache-components}

使用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 时，可结合 `use cache` 实现最佳缓存效果：

```ts filename="app/api/posts/[id]/route.ts"
export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }]
}

async function getPost(id: Promise<string>) {
  'use cache'
  const resolvedId = await id
  const response = await fetch(`https://api.example.com/posts/${resolvedId}`)
  return response.json()
}

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/posts/[id]'>
) {
  const post = await getPost(params.then((p) => p.id))
  return Response.json(post)
}
```

更多细节参见[路由处理器文档](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/#static-generation-with-generatestaticparams)。

### 禁止渲染未指定的路径 {#disable-rendering-for-unspecified-paths}

若要阻止未指定路径在运行时被预渲染，请在路由段中添加 `export const dynamicParams = false` 选项。使用该配置选项时，仅会提供 `generateStaticParams` 指定的路径，未指定路由将返回 404，或匹配（对于[捕获所有路径的路由](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)）。

### 一条路由中的多个动态路由段 {#multiple-dynamic-segments-in-a-route}

可以为当前布局或页面上级的动态路由段生成参数，但**不能**为其下级生成参数。例如，给定 `app/products/[category]/[product]` 路由：

- `app/products/[category]/[product]/page.js` 可以为 `[category]` 和 `[product]` **同时**生成参数。
- `app/products/[category]/layout.js` **只能**为 `[category]` 生成参数。

为具有多个动态路由段的路由生成参数有两种方式：

#### 自底向上生成参数 {#generate-params-from-the-bottom-up}

从子路由段生成多个动态路由段。

```tsx filename="app/products/[category]/[product]/page.tsx" switcher
// Generate segments for both [category] and [product]
export async function generateStaticParams() {
  const products = await fetch('https://.../products').then((res) => res.json())

  return products.map((product) => ({
    category: product.category.slug,
    product: product.id,
  }))
}

export default function Page({
  params,
}: {
  params: Promise<{ category: string; product: string }>
}) {
  // ...
}
```

```jsx filename="app/products/[category]/[product]/page.js" switcher
// Generate segments for both [category] and [product]
export async function generateStaticParams() {
  const products = await fetch('https://.../products').then((res) => res.json())

  return products.map((product) => ({
    category: product.category.slug,
    product: product.id,
  }))
}

export default function Page({ params }) {
  // ...
}
```

#### 自顶向下生成参数 {#generate-params-from-the-top-down}

先生成父级路由段，再使用其结果生成子级路由段。

```tsx filename="app/products/[category]/layout.tsx" switcher
// Generate segments for [category]
export async function generateStaticParams() {
  const products = await fetch('https://.../products').then((res) => res.json())

  return products.map((product) => ({
    category: product.category.slug,
  }))
}

export default function Layout({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  // ...
}
```

```jsx filename="app/products/[category]/layout.js" switcher
// Generate segments for [category]
export async function generateStaticParams() {
  const products = await fetch('https://.../products').then((res) => res.json())

  return products.map((product) => ({
    category: product.category.slug,
  }))
}

export default function Layout({ params }) {
  // ...
}
```

父级 `generateStaticParams` 每生成一个路由段，子路由段的 `generateStaticParams` 函数都会执行一次。

子级 `generateStaticParams` 函数可以使用父级 `generateStaticParams` 函数返回的 `params` 动态生成自身的路由段。

```tsx filename="app/products/[category]/[product]/page.tsx" switcher
// Generate segments for [product] using the `params` passed from
// the parent segment's `generateStaticParams` function
export async function generateStaticParams({
  params: { category },
}: {
  params: { category: string }
}) {
  const products = await fetch(
    `https://.../products?category=${category}`
  ).then((res) => res.json())

  return products.map((product) => ({
    product: product.id,
  }))
}

export default function Page({
  params,
}: {
  params: Promise<{ category: string; product: string }>
}) {
  // ...
}
```

```jsx filename="app/products/[category]/[product]/page.js" switcher
// Generate segments for [product] using the `params` passed from
// the parent segment's `generateStaticParams` function
export async function generateStaticParams({ params: { category } }) {
  const products = await fetch(
    `https://.../products?category=${category}`
  ).then((res) => res.json())

  return products.map((product) => ({
    product: product.id,
  }))
}

export default function Page({ params }) {
  // ...
}
```

请注意，params 参数可以同步访问，且仅包含父级路由段的参数。

> **注意：** 如果某个父级动态路由段是[根参数](/zh-doc-nextjs/docs/app/api-reference/functions/next-root-params/)，也可以在嵌套的 `generateStaticParams` 内调用 `next/root-params` 模块中相应的 getter 来读取它。

如需类型补全，可以将 TypeScript 的 `Awaited` 辅助类型与 [`Page Props` 辅助类型](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper)或 [`Layout Props` 辅助类型](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper)配合使用：

```ts filename="app/products/[category]/[product]/page.tsx" switcher
export async function generateStaticParams({
  params: { category },
}: {
  params: Awaited<LayoutProps<'/products/[category]'>['params']>
}) {
  const products = await fetch(
    `https://.../products?category=${category}`
  ).then((res) => res.json())

  return products.map((product) => ({
    product: product.id,
  }))
}
```

> **注意：** 对于相同数据，`fetch` 请求会在所有以 `generate` 为前缀的函数、布局、页面和服务器组件之间自动进行[记忆化](/zh-doc-nextjs/docs/app/glossary/#memoization)。如果无法使用 `fetch`，可以使用 React 的 [`cache`](https://react.dev/reference/react/cache)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `generateStaticParams`。 |
