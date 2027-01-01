---
title: "opengraph-image 和 twitter-image"
slug: "docs/app/api-reference/file-conventions/metadata/opengraph-image"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image"
sourceHash: "2b8372001e18f2f8bafeacbbe86f2ec98fdd54bd69800ed6f91ec249f40e849c"
---

`opengraph-image` 和 `twitter-image` 文件约定允许你为路由段设置 Open Graph 和 Twitter 图像。

当用户分享站点链接时，这些图像会显示在社交网络及消息应用中。

有两种设置 Open Graph 和 Twitter 图像的方式：

- [使用图像文件（.jpg、.png、.gif）](#image-files-jpg-png-gif)
- [使用代码生成图像（.js、.ts、.tsx）](#generate-images-using-code-js-ts-tsx)

## 与元数据导出项的优先级关系 {#precedence-with-metadata-exports}

按照[元数据顺序](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#ordering)，以下规则同时适用于静态图像文件和生成的图像：

- **页面元数据**：页面的 [`metadata` 对象或 `generateMetadata` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)中显式设置的 `openGraph.images` 或 `twitter.images` 会覆盖相应的 `opengraph-image` 或 `twitter-image` 文件，包括同一路由段中的文件以及从父路由段继承的图像。
- **布局元数据**：页面同一位置的图像文件可以替换由同一路由段或父路由段的布局配置的图像。这适用于页面省略相应 `images` 属性的情况。

例如，如果 `app/blog/page.tsx` 将 `openGraph.images` 设置为 `['/custom-og.png']`，即使存在 `app/blog/opengraph-image.png`，页面也会使用 `/custom-og.png`。

## 图像文件（.jpg、.png、.gif） {#image-files-jpg-png-gif}

在路由段中放置 `opengraph-image` 或 `twitter-image` 图像文件，即可为该路由段设置分享图像。

Next.js 会解析该文件，并自动将相应的标签添加到应用的 `<head>` 元素中。

| 文件约定 | 支持的文件类型 |
| --- | --- |
| [`opengraph-image`](#opengraph-image) | `.jpg`, `.jpeg`, `.png`, `.gif` |
| [`twitter-image`](#twitter-image) | `.jpg`, `.jpeg`, `.png`, `.gif` |
| [`opengraph-image.alt`](#opengraph-imagealttxt) | `.txt` |
| [`twitter-image.alt`](#twitter-imagealttxt) | `.txt` |

> **提示**：
>
> `twitter-image` 文件大小不得超过 [5 MB](https://developer.x.com/en/docs/x-for-websites/cards/overview/summary)，`opengraph-image` 文件大小不得超过 [8 MB](https://developers.facebook.com/docs/sharing/webmasters/images)。超过限制将导致构建失败。

### `opengraph-image` {#opengraph-image}

在任意路由段添加 `opengraph-image.(jpg|jpeg|png|gif)` 图像文件。

```html filename="<head> output"
<meta property="og:image" content="<generated>" />
<meta property="og:image:type" content="<generated>" />
<meta property="og:image:width" content="<generated>" />
<meta property="og:image:height" content="<generated>" />
```

### `twitter-image` {#twitter-image}

在任意路由段添加 `twitter-image.(jpg|jpeg|png|gif)` 图像文件。

```html filename="<head> output"
<meta name="twitter:image" content="<generated>" />
<meta name="twitter:image:type" content="<generated>" />
<meta name="twitter:image:width" content="<generated>" />
<meta name="twitter:image:height" content="<generated>" />
```

### `opengraph-image.alt.txt` {#opengraph-imagealttxt}

在 `opengraph-image.(jpg|jpeg|png|gif)` 图像所在的同一路由段添加配套的 `opengraph-image.alt.txt` 文件，作为图像的替代文本。

```txt filename="opengraph-image.alt.txt"
About Acme
```

```html filename="<head> output"
<meta property="og:image:alt" content="About Acme" />
```

### `twitter-image.alt.txt` {#twitter-imagealttxt}

在 `twitter-image.(jpg|jpeg|png|gif)` 图像所在的同一路由段添加配套的 `twitter-image.alt.txt` 文件，作为图像的替代文本。

```txt filename="twitter-image.alt.txt"
About Acme
```

```html filename="<head> output"
<meta name="twitter:image:alt" content="About Acme" />
```

## 使用代码生成图像（.js、.ts、.tsx） {#generate-images-using-code-js-ts-tsx}

除了使用[实际的图像文件](#image-files-jpg-png-gif)，还可以通过代码以编程方式**生成**图像。

创建一个默认导出函数的 `opengraph-image` 或 `twitter-image` 路由，即可生成路由段的分享图像。

| 文件约定 | 支持的文件类型 |
| --- | --- |
| `opengraph-image` | `.js`, `.ts`, `.tsx` |
| `twitter-image` | `.js`, `.ts`, `.tsx` |

> **提示**：
>
> - 默认情况下，生成的图像会进行[**静态优化**](/zh-doc-nextjs/docs/app/glossary/#prerendering)（在构建时生成并缓存），除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或未缓存的数据。
> - 可以通过 [`generateImageMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-image-metadata/) 在同一个文件中生成多个图像。
> - `opengraph-image.js` 和 `twitter-image.js` 是特殊的路由处理程序，默认会缓存，除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或[动态配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)选项。

生成图像最简单的方式是使用 `next/og` 中的 [ImageResponse](/zh-doc-nextjs/docs/app/api-reference/functions/image-response/) API。

```tsx filename="app/about/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Image metadata
export const alt = 'About Acme'
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

const interSemiBold = await readFile(
  join(process.cwd(), 'assets/Inter-SemiBold.ttf')
)

// Image generation
export default async function Image() {
  return new ImageResponse(
    (
      // ImageResponse JSX element
      <div
        style={{
          fontSize: 128,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        About Acme
      </div>
    ),
    // ImageResponse options
    {
      // For convenience, we can re-use the exported opengraph-image
      // size config to also set the ImageResponse's width and height.
      ...size,
      fonts: [
        {
          name: 'Inter',
          data: interSemiBold,
          style: 'normal',
          weight: 400,
        },
      ],
    }
  )
}
```

```jsx filename="app/about/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Image metadata
export const alt = 'About Acme'
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

const interSemiBold = await readFile(
  join(process.cwd(), 'assets/Inter-SemiBold.ttf')
)

// Image generation
export default async function Image() {
  return new ImageResponse(
    (
      // ImageResponse JSX element
      <div
        style={{
          fontSize: 128,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        About Acme
      </div>
    ),
    // ImageResponse options
    {
      // For convenience, we can re-use the exported opengraph-image
      // size config to also set the ImageResponse's width and height.
      ...size,
      fonts: [
        {
          name: 'Inter',
          data: interSemiBold,
          style: 'normal',
          weight: 400,
        },
      ],
    }
  )
}
```

```html filename="<head> output"
<meta property="og:image" content="<generated>" />
<meta property="og:image:alt" content="About Acme" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
```

### Props {#props}

默认导出的函数接收以下 props：

#### `params`（可选） {#params-optional}

一个 Promise，解析为包含从根路由段到 `opengraph-image` 或 `twitter-image` 所在路由段的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)对象。

> **提示**：如果使用 [`generateImageMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-image-metadata/)，函数还会接收一个 `id` prop，它是解析为 `generateImageMetadata` 返回的某一项的 `id` 值的 Promise。

```tsx filename="app/shop/[slug]/opengraph-image.tsx" switcher
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // ...
}
```

```jsx filename="app/shop/[slug]/opengraph-image.js" switcher
export default async function Image({ params }) {
  const { slug } = await params
  // ...
}
```

| 路由 | URL | `params` |
| --- | --- | --- |
| `app/shop/opengraph-image.js` | `/shop` | `undefined` |
| `app/shop/[slug]/opengraph-image.js` | `/shop/1` | `Promise<{ slug: '1' }>` |
| `app/shop/[tag]/[item]/opengraph-image.js` | `/shop/1/2` | `Promise<{ tag: '1', item: '2' }>` |

### 返回值 {#returns}

默认导出的函数应返回 `Response`。

> **提示**：`ImageResponse` 满足此返回类型。

### 配置导出项 {#config-exports}

你可以选择从 `opengraph-image` 或 `twitter-image` 路由导出 `alt`、`size` 和 `contentType` 变量，以配置图像的元数据。

| 选项 | 类型 |
| --- | --- |
| [`alt`](#alt) | `string` |
| [`size`](#size) | `{ width: number; height: number }` |
| [`contentType`](#contenttype) | `string` - [图像 MIME 类型](https://developer.mozilla.org/docs/Web/HTTP/Basics_of_HTTP/MIME_types#image_types) |

#### `alt` {#alt}

```tsx filename="opengraph-image.tsx | twitter-image.tsx" switcher
export const alt = 'My images alt text'

export default function Image() {}
```

```jsx filename="opengraph-image.js | twitter-image.js" switcher
export const alt = 'My images alt text'

export default function Image() {}
```

```html filename="<head> output"
<meta property="og:image:alt" content="My images alt text" />
```

#### `size` {#size}

```tsx filename="opengraph-image.tsx | twitter-image.tsx" switcher
export const size = { width: 1200, height: 630 }

export default function Image() {}
```

```jsx filename="opengraph-image.js | twitter-image.js" switcher
export const size = { width: 1200, height: 630 }

export default function Image() {}
```

```html filename="<head> output"
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
```

#### `contentType` {#contenttype}

```tsx filename="opengraph-image.tsx | twitter-image.tsx" switcher
export const contentType = 'image/png'

export default function Image() {}
```

```jsx filename="opengraph-image.js | twitter-image.js" switcher
export const contentType = 'image/png'

export default function Image() {}
```

```html filename="<head> output"
<meta property="og:image:type" content="image/png" />
```

#### 路由段配置 {#route-segment-config}

`opengraph-image` 和 `twitter-image` 是特殊的[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，可以使用与页面和布局相同的[路由段配置](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/)选项。

### 示例 {#examples}

#### 使用外部数据 {#using-external-data}

此示例使用 `params` 对象和外部数据生成图像。

> **提示**：
> 默认情况下，生成的图像会进行静态优化。可以配置单个 `fetch` 的[选项](/zh-doc-nextjs/docs/app/api-reference/functions/fetch/)或路由段的[选项](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#route-segment-config-revalidate)来改变这一行为。

```tsx filename="app/posts/[slug]/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'

export const alt = 'About Acme'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await fetch(`https://.../posts/${slug}`).then((res) =>
    res.json()
  )

  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 48,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {post.title}
      </div>
    ),
    {
      ...size,
    }
  )
}
```

```jsx filename="app/posts/[slug]/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'

export const alt = 'About Acme'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image({ params }) {
  const { slug } = await params
  const post = await fetch(`https://.../posts/${slug}`).then((res) =>
    res.json()
  )

  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 48,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {post.title}
      </div>
    ),
    {
      ...size,
    }
  )
}
```

#### 使用 Node.js 运行时和本地资源 {#using-nodejs-runtime-with-local-assets}

以下示例使用 Node.js 运行时从文件系统读取本地图像，并将其作为 base64 字符串或 `ArrayBuffer` 传入 `<img>` 元素的 `src` 属性。请按照相对于项目根目录的路径放置本地资源，而不是相对于示例源文件。

该资源不依赖请求数据，因此可以在模块作用域内读取一次。参见[可预测的值](/zh-doc-nextjs/docs/app/getting-started/caching/#predictable-values)。

```tsx filename="app/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'

const logoData = await readFile(join(process.cwd(), 'logo.png'), 'base64')
const logoSrc = `data:image/png;base64,${logoData}`

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img src={logoSrc} height="100" />
      </div>
    )
  )
}
```

```jsx filename="app/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'

const logoData = await readFile(join(process.cwd(), 'logo.png'), 'base64')
const logoSrc = `data:image/png;base64,${logoData}`

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img src={logoSrc} height="100" />
      </div>
    )
  )
}
```

将 `ArrayBuffer` 传入 `<img>` 元素的 `src` 属性并不符合 HTML 规范。虽然 `next/og` 使用的渲染引擎支持这种做法，但由于 TypeScript 类型定义遵循规范，要使用这一[特性](https://github.com/vercel/satori/issues/606#issuecomment-2144000453)，就需要添加 `@ts-expect-error` 指令或类似的处理。

```tsx filename="app/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'

const logoData = await readFile(join(process.cwd(), 'logo.png'))
const logoSrc = Uint8Array.from(logoData).buffer

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* @ts-expect-error Satori accepts ArrayBuffer/typed arrays for <img src> at runtime */}
        <img src={logoSrc} height="100" />
      </div>
    )
  )
}
```

```jsx filename="app/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'

const logoData = await readFile(join(process.cwd(), 'logo.png'))
const logoSrc = Uint8Array.from(logoData).buffer

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img src={logoSrc} height="100" />
      </div>
    )
  )
}
```

## 故障排查 {#troubleshooting}

### 基于文件的图像未被使用 {#a-file-based-image-isnt-used}

如果页面使用了与其同位置的 `opengraph-image` 或 `twitter-image` 文件不同的图像：

1. 检查页面渲染后的 `og:image` 或 `twitter:image` meta 标签，找出实际选中的图像 URL。即使页面的元数据指向其他位置，基于文件的图像路由仍然可以提供图像。
2. 检查页面的[元数据导出项](#precedence-with-metadata-exports)中是否存在 `openGraph.images` 或 `twitter.images`，包括从共享对象复制的属性。
3. 要使用同位置的文件，请完全省略对应的 `images` 属性。

> **提示**：将 `images` 设置为 `[]`、`null` 或 `undefined` 仍会覆盖基于文件的图像。对于 Twitter，只有 `[]` 还会阻止回退到已解析的 Open Graph 图像。

### 继承的图像消失 {#an-inherited-image-disappears}

当子路由定义了不含 `images` 的 `openGraph` 或 `twitter`，且没有同位置的图像文件时，它可能会丢失继承的图像。有关如何保留继承的字段，参见[元数据合并](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#merging)。

### 在捕获所有路由段中使用图像 {#using-an-image-in-a-catch-all-segment}

`opengraph-image` 和 `twitter-image` 文件不能放在[捕获所有](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#catch-all-segments)（`[...slug]`）或[可选捕获所有](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/#optional-catch-all-segments)（`[[...slug]]`）路由段内。捕获所有路由段必须是路由的最后一段，因此 `/blog/[...slug]/opengraph-image` 这样的图像路由永远无法匹配。Next.js 会针对这些文件报告错误。

请改为通过捕获所有段之外的[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)提供图像，并在 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 中引用它：

```tsx filename="app/og/[...slug]/route.tsx" switcher
import { ImageResponse } from 'next/og'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await params

  return new ImageResponse(
    <div style={{ fontSize: 64, display: 'flex' }}>{slug.join(' / ')}</div>,
    { width: 1200, height: 630 }
  )
}
```

```jsx filename="app/og/[...slug]/route.js" switcher
import { ImageResponse } from 'next/og'

export async function GET(request, { params }) {
  const { slug } = await params

  return new ImageResponse(
    <div style={{ fontSize: 64, display: 'flex' }}>{slug.join(' / ')}</div>,
    { width: 1200, height: 630 }
  )
}
```

```tsx filename="app/blog/[...slug]/page.tsx" switcher
import type { Metadata } from 'next'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  const image = `/og/${slug.map(encodeURIComponent).join('/')}`

  return {
    openGraph: { images: [image] },
    twitter: { images: [image] },
  }
}
```

```jsx filename="app/blog/[...slug]/page.js" switcher
export async function generateMetadata({ params }) {
  const { slug } = await params
  const image = `/og/${slug.map(encodeURIComponent).join('/')}`

  return {
    openGraph: { images: [image] },
    twitter: { images: [image] },
  }
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `params` 现在是解析为对象的 Promise。 |
| `v13.3.0` | 引入 `opengraph-image` 和 `twitter-image`。 |
