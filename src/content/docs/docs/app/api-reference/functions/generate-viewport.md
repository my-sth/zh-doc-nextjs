---
title: "generateViewport"
slug: "docs/app/api-reference/functions/generate-viewport"
original: "https://nextjs.org/docs/app/api-reference/functions/generate-viewport"
sourceHash: "d198f5a582dc5214842f48b376e647fe609b0714825401bef7fcfb5caddf2996"
---

可以使用静态 `viewport` 对象或动态 `generateViewport` 函数自定义页面的初始视口。

> **注意：**
>
> - `viewport` 对象和 `generateViewport` 函数仅支持在**服务器组件**中导出。
> - 同一个路由段不能同时导出 `viewport` 对象和 `generateViewport` 函数。
> - 从 `metadata` 导出迁移时，可以使用 [metadata-to-viewport-export codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#metadata-to-viewport-export) 更新代码。

## `viewport` 对象 {#the-viewport-object}

若要定义视口选项，请从 `layout.jsx` 或 `page.jsx` 文件中导出 `viewport` 对象。

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: 'black',
}

export default function Page() {}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  themeColor: 'black',
}

export default function Page() {}
```

## `generateViewport` 函数 {#generateviewport-function}

`generateViewport` 应返回包含一个或多个视口字段的 [`Viewport` 对象](#viewport-fields)。

```tsx filename="layout.tsx | page.tsx" switcher
export function generateViewport({ params }) {
  return {
    themeColor: '...',
  }
}
```

```jsx filename="layout.js | page.js" switcher
export function generateViewport({ params }) {
  return {
    themeColor: '...',
  }
}
```

在 TypeScript 中，根据 `generateViewport` 的定义位置，可以使用 [`PageProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper) 或 [`LayoutProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper) 为 `params` 参数标注类型。

> **注意：**
>
> - 如果视口不依赖请求信息，应该使用静态 [`viewport` 对象](#the-viewport-object)定义，而不是使用 `generateViewport`。

## 视口字段 {#viewport-fields}

视口字段用于配置 viewport、主题色和配色方案的 meta 标签。

### `themeColor` {#themecolor}

`themeColor` 设置 `theme-color` meta 标签。使用媒体查询可为不同条件提供不同颜色。

了解更多 [`theme-color`](https://developer.mozilla.org/docs/Web/HTML/Element/meta/name/theme-color)。

**简单的主题色**

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: 'black',
}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  themeColor: 'black',
}
```

```html filename="<head> output" hideLineNumbers
<meta name="theme-color" content="black" />
```

**使用 media 属性**

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'cyan' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'cyan' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}
```

```html filename="<head> output" hideLineNumbers
<meta name="theme-color" media="(prefers-color-scheme: light)" content="cyan" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="black" />
```

`themeColor` 接受颜色字符串、`{ color: string, media?: string }` 描述符或描述符数组。

### `width`、`initialScale`、`maximumScale` 和 `userScalable` {#width-initialscale-maximumscale-and-userscalable}

Next.js 默认设置 `width: 'device-width'` 和 `initialScale: 1`。`viewport` 导出或 `generateViewport` 返回值仅覆盖其提供的字段。省略的字段保留继承值或默认值。如需移除默认的 `initial-scale` 指令，请设置 `initialScale: undefined`。

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}
```

```html filename="<head> output" hideLineNumbers
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
/>
```

Next.js 接受下列布局字段。指令的含义和浏览器支持情况见 [`viewport` 参考](https://developer.mozilla.org/docs/Web/HTML/Reference/Elements/meta/name/viewport)。

| 字段 | 接受的输入 |
| --- | --- |
| `width`、`height` | `string` 或 `number` |
| `initialScale`、`minimumScale`、`maximumScale` | `number` |
| `userScalable` | `boolean`（输出 `yes` 或 `no`） |
| [`viewportFit`](#viewportfit) | `'auto'`、`'contain'` 或 `'cover'` |
| `interactiveWidget` | `'resizes-visual'`、`'resizes-content'` 或 `'overlays-content'` |

### `viewportFit` {#viewportfit}

`viewportFit` 设置 viewport meta 标签中的 `viewport-fit` 指令。

使用 `'cover'` 填满设备显示区域。使用 CSS [安全区域内边距变量](https://developer.mozilla.org/docs/Web/CSS/env#parameters)使内容远离显示屏的缺口。

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  viewportFit: 'cover',
}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  viewportFit: 'cover',
}
```

默认的 `width` 和 `initialScale` 值仍然保留：

```html filename="<head> output" hideLineNumbers
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover"
/>
```

### `colorScheme` {#colorscheme}

`colorScheme` 设置 `color-scheme` meta 标签。

了解更多 [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name#:~:text=color%2Dscheme%3A%20specifies,of%20the%20following%3A)。

```tsx filename="layout.tsx | page.tsx" switcher
import type { Viewport } from 'next'

export const viewport: Viewport = {
  colorScheme: 'dark',
}
```

```jsx filename="layout.jsx | page.jsx" switcher
export const viewport = {
  colorScheme: 'dark',
}
```

```html filename="<head> output" hideLineNumbers
<meta name="color-scheme" content="dark" />
```

`colorScheme` 接受 `'normal'`、`'light'`、`'dark'`、`'light dark'`、`'dark light'` 或 `'only light'`。

## 与 Cache Components 一起使用 {#with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 后，`generateViewport` 遵循与其他组件相同的规则。如果视口访问运行时数据（`cookies()`、`headers()`、`params`、`searchParams`）或执行未缓存的数据获取，就会推迟到请求时执行。

与元数据不同，视口无法流式传输，因为它会影响页面初始加载时的 UI。如果 `generateViewport` 推迟到请求时执行，页面就必须阻塞直至其解析完成。

如果视口依赖外部数据但不依赖运行时数据，请使用 `use cache`：

```tsx filename="app/layout.tsx" highlight={2}
export async function generateViewport() {
  'use cache'
  const { width, initialScale } = await db.query('viewport-size')
  return { width, initialScale }
}
```

如果视口确实需要运行时数据，请将文档的 `<body>` 包裹在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 边界中，以接受完全动态的渲染：

```tsx filename="app/layout.tsx" highlight={1,13,17}
import { Suspense } from 'react'
import { cookies } from 'next/headers'

export async function generateViewport() {
  const cookieJar = await cookies()
  return {
    themeColor: cookieJar.get('theme-color')?.value,
  }
}

export default function RootLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <html>
        <body>{children}</body>
      </html>
    </Suspense>
  )
}
```

此边界的[空 fallback](/zh-doc-nextjs/docs/app/guides/streaming/#choosing-a-fallback) 接受空白的初始加载状态，直到视口解析完成。

或者使用 [`instant = false`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/)，使该路由段不参与即时导航验证。每次请求都会渲染路由，导航将阻塞直至渲染完成：

```tsx filename="app/dashboard/layout.tsx" highlight={1,3}
import { cookies } from 'next/headers'

export const instant = false

export async function generateViewport() {
  const cookieJar = await cookies()
  return {
    themeColor: cookieJar.get('theme-color')?.value,
  }
}

export default function DashboardLayout({ children }) {
  return <section>{children}</section>
}
```

设置 `instant = false` 仅会使导出该设置的路由段退出验证。后代路由段仍会按全局默认设置进行验证。完整修复选项、权衡以及整个子树退出验证的做法，参见 [Next.js 在 `generateViewport()` 中遇到运行时数据](https://nextjs.org/docs/messages/blocking-prerender-viewport-runtime)。

> **注意：** 使用[多个根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)将完全动态的视口隔离到特定路由，同时使应用中的其他路由仍能生成静态外壳。

## 类型 {#types}

可以使用 `Viewport` 类型为视口对象提供类型安全。如果在 IDE 中使用[内置 TypeScript 插件](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)，则无需手动添加类型，但仍可以根据需要显式添加。

### `viewport` 对象 {#viewport-object}

```tsx
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: 'black',
}
```

### `generateViewport` 函数 {#generateviewport-function-1}

#### 普通函数 {#regular-function}

```tsx
import type { Viewport } from 'next'

export function generateViewport(): Viewport {
  return {
    themeColor: 'black',
  }
}
```

#### 使用路由段 props {#with-segment-props}

```tsx
import type { Viewport } from 'next'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export function generateViewport({ params, searchParams }: Props): Viewport {
  return {
    themeColor: 'black',
  }
}

export default function Page({ params, searchParams }: Props) {}
```

#### JavaScript 项目 {#javascript-projects}

对于 JavaScript 项目，可以使用 JSDoc 提供类型安全。

```js
/** @type {import("next").Viewport} */
export const viewport = {
  themeColor: 'black',
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.0.0` | 引入 `viewport` 和 `generateViewport`。 |

## 后续步骤 {#next-steps}

查看所有 Metadata API 选项。

- [元数据文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)：元数据文件约定的 API 文档。
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 `cacheComponents` 标志。
