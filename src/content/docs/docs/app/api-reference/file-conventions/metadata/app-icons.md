---
title: "favicon、icon 和 apple-icon"
slug: "docs/app/api-reference/file-conventions/metadata/app-icons"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons"
sourceHash: "8f21c80df0450301896a330b306e6395b40812a47e98106bbd300b141e48033f"
---

`favicon`、`icon` 或 `apple-icon` 文件约定可以为应用设置图标。

它们适用于添加显示在浏览器标签页、手机主屏幕和搜索引擎结果等位置的应用图标。

有两种设置应用图标的方式：

- [使用图像文件（.ico、.jpg、.png）](#image-files-ico-jpg-png)
- [使用代码生成图标（.js、.ts、.tsx）](#generate-icons-using-code-js-ts-tsx)

## 图像文件（.ico、.jpg、.png） {#image-files-ico-jpg-png}

在 `/app` 目录内放置 `favicon`、`icon` 或 `apple-icon` 图像文件，即可使用图像文件设置应用图标。`favicon` 图像只能位于 `app/` 的顶层。

Next.js 会解析该文件，并自动将相应的标签添加到应用的 `<head>` 元素中。

| 文件约定 | 支持的文件类型 | 有效位置 |
| --- | --- | --- |
| [`favicon`](#favicon) | `.ico` | `app/` |
| [`icon`](#icon) | `.ico`, `.jpg`, `.jpeg`, `.png`, `.svg` | `app/**/*` |
| [`apple-icon`](#apple-icon) | `.jpg`, `.jpeg`, `.png` | `app/**/*` |

### `favicon` {#favicon}

在根 `/app` 路由段添加 `favicon.ico` 图像文件。

```html filename="<head> output"
<link rel="icon" href="/favicon.ico" sizes="any" />
```

### `icon` {#icon}

添加 `icon.(ico|jpg|jpeg|png|svg)` 图像文件。

```html filename="<head> output"
<link
  rel="icon"
  href="/icon?<generated>"
  type="image/<generated>"
  sizes="<generated>"
/>
```

### `apple-icon` {#apple-icon}

添加 `apple-icon.(jpg|jpeg|png)` 图像文件。

```html filename="<head> output"
<link
  rel="apple-touch-icon"
  href="/apple-icon?<generated>"
  type="image/<generated>"
  sizes="<generated>"
/>
```

> **提示**：
>
> - 可以通过在文件名后添加数字后缀来设置多个图标，例如 `icon1.png`、`icon2.png` 等。带编号的文件按字典序排序。
> - Favicon 只能在根 `/app` 段中设置。如果需要更细粒度的控制，可以使用 [`icon`](#icon)。
> - 相应的 `<link>` 标签及 `rel`、`href`、`type`、`sizes` 等属性由图标类型和解析出的文件元数据决定。
> - 例如，32 × 32 像素的 `.png` 文件将具有 `type="image/png"` 和 `sizes="32x32"` 属性。
> - 扩展名为 `.svg` 或文件图像尺寸无法确定时，会为图标添加 `sizes="any"`。更多细节参见这份 [favicon 手册](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs)。

## 使用代码生成图标（.js、.ts、.tsx） {#generate-icons-using-code-js-ts-tsx}

除了使用[实际的图像文件](#image-files-ico-jpg-png)，你还可以通过代码以编程方式**生成**图标。

创建一个默认导出函数的 `icon` 或 `apple-icon` 路由，即可生成应用图标。

| 文件约定 | 支持的文件类型 |
| --- | --- |
| `icon` | `.js`, `.ts`, `.tsx` |
| `apple-icon` | `.js`, `.ts`, `.tsx` |

生成图标最简单的方式是使用 `next/og` 中的 [`ImageResponse`](/zh-doc-nextjs/docs/app/api-reference/functions/image-response/) API。

```tsx filename="app/icon.tsx" switcher
import { ImageResponse } from 'next/og'

// Image metadata
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      // ImageResponse JSX element
      <div
        style={{
          fontSize: 24,
          background: 'black',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
        }}
      >
        A
      </div>
    ),
    // ImageResponse options
    {
      // For convenience, we can re-use the exported icons size metadata
      // config to also set the ImageResponse's width and height.
      ...size,
    }
  )
}
```

```jsx filename="app/icon.js" switcher
import { ImageResponse } from 'next/og'

// Image metadata
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      // ImageResponse JSX element
      <div
        style={{
          fontSize: 24,
          background: 'black',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
        }}
      >
        A
      </div>
    ),
    // ImageResponse options
    {
      // For convenience, we can re-use the exported icons size metadata
      // config to also set the ImageResponse's width and height.
      ...size,
    }
  )
}
```

```html filename="<head> output"
<link rel="icon" href="/icon?<generated>" type="image/png" sizes="32x32" />
```

> **提示**：
>
> - 默认情况下，生成的图标会进行[**静态优化**](/zh-doc-nextjs/docs/app/glossary/#prerendering)（在构建时生成并缓存），除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或未缓存的数据。
> - 可以通过 [`generateImageMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-image-metadata/) 在同一个文件中生成多个图标。
> - 无法生成 `favicon` 图标。请改用 [`icon`](#icon) 或 [favicon.ico](#favicon) 文件。
> - 应用图标是特殊的路由处理程序，默认会缓存，除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或[动态配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)选项。

### Props {#props}

默认导出的函数接收以下 props：

#### `params`（可选） {#params-optional}

一个 Promise，解析为包含从根路由段到 `icon` 或 `apple-icon` 所在路由段的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)对象。

> **提示**：如果使用 [`generateImageMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-image-metadata/)，函数还会接收一个 `id` prop，它是解析为 `generateImageMetadata` 返回的某一项的 `id` 值的 Promise。

```tsx filename="app/shop/[slug]/icon.tsx" switcher
export default async function Icon({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/shop/[slug]/icon.js" switcher
export default async function Icon({ params }) {
  const { slug } = await params
  // ...
}
```

| 路由 | URL | `params` |
| --- | --- | --- |
| `app/shop/icon.js` | `/shop` | `undefined` |
| `app/shop/[slug]/icon.js` | `/shop/1` | `Promise<{ slug: '1' }>` |
| `app/shop/[tag]/[item]/icon.js` | `/shop/1/2` | `Promise<{ tag: '1', item: '2' }>` |

### 返回值 {#returns}

默认导出的函数应返回 `Blob`、`ArrayBuffer`、`TypedArray`、`DataView`、`ReadableStream` 或 `Response`。

> **提示**：`ImageResponse` 满足此返回类型。

### 配置导出项 {#config-exports}

你可以选择从 `icon` 或 `apple-icon` 路由导出 `size` 和 `contentType` 变量，以配置图标的元数据。

| 选项 | 类型 |
| --- | --- |
| [`size`](#size) | `{ width: number; height: number }` |
| [`contentType`](#contenttype) | `string` - [图像 MIME 类型](https://developer.mozilla.org/docs/Web/HTTP/Basics_of_HTTP/MIME_types#image_types) |

#### `size` {#size}

```tsx filename="icon.tsx | apple-icon.tsx" switcher
export const size = { width: 32, height: 32 }

export default function Icon() {}
```

```jsx filename="icon.js | apple-icon.js" switcher
export const size = { width: 32, height: 32 }

export default function Icon() {}
```

```html filename="<head> output"
<link rel="icon" sizes="32x32" />
```

#### `contentType` {#contenttype}

```tsx filename="icon.tsx | apple-icon.tsx" switcher
export const contentType = 'image/png'

export default function Icon() {}
```

```jsx filename="icon.js | apple-icon.js" switcher
export const contentType = 'image/png'

export default function Icon() {}
```

```html filename="<head> output"
<link rel="icon" type="image/png" />
```

#### 路由段配置 {#route-segment-config}

`icon` 和 `apple-icon` 是特殊的[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，可以使用与页面和布局相同的[路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)选项。

## 故障排查 {#troubleshooting}

### 在捕获所有路由段中使用图标 {#using-an-icon-in-a-catch-all-segment}

`icon` 和 `apple-icon` 文件不能放在[捕获所有](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)（`[...slug]`）或[可选捕获所有](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#optional-catch-all-segments)（`[[...slug]]`）路由段内。捕获所有路由段必须是路由的最后一段，因此 `/docs/[...slug]/icon` 这样的图标路由永远无法匹配。Next.js 会针对这些文件报告错误。

请改为将图标放在捕获所有段之外的父路由段中，或通过[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)提供图标，并通过 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#icons) 的 `icons` 字段引用它。[`opengraph-image` 文档](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#using-an-image-in-a-catch-all-segment)展示了 Open Graph 图像的相同做法。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `params` 现在是解析为对象的 Promise。 |
| `v13.3.0` | 引入 `favicon`、`icon` 和 `apple-icon`。 |
