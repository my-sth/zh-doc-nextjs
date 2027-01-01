---
title: "元数据与 OG 图片"
slug: "docs/app/getting-started/metadata-and-og-images"
original: "https://nextjs.org/docs/app/getting-started/metadata-and-og-images"
sourceHash: "76c7b626838fc34d8657b742d178baf4fa857543016b7a0c8c537b75253f9110"
---

元数据（Metadata）API 用于定义应用的元数据，改善搜索引擎优化（SEO）和网页分享体验，包括：

1. [静态 `metadata` 对象](#static-metadata)
2. [动态 `generateMetadata` 函数](#generated-metadata)
3. 用于添加静态或动态生成的 [favicon](#favicons) 和 [OG 图片](#static-open-graph-images) 的特殊[文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)。

以上方式都会让 Next.js 自动为页面生成相应的 `<head>` 标签，可以在浏览器开发者工具中查看。

只有服务端组件支持导出 `metadata` 对象和 `generateMetadata` 函数。

## 默认字段 {#default-fields}

即使路由没有定义元数据，也始终会添加两个默认的 `meta` 标签：

- [meta charset 标签](https://developer.mozilla.org/docs/Web/HTML/Element/meta#attr-charset) 设置网站的字符编码。
- [meta viewport 标签](https://developer.mozilla.org/docs/Web/HTML/Viewport_meta_tag) 设置网站的视口宽度与缩放比例，使其适配不同设备。

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

其他元数据字段可以使用 `Metadata` 对象（定义[静态元数据](#static-metadata)），或 `generateMetadata` 函数（定义[动态生成的元数据](#generated-metadata)）。

## 静态元数据 {#static-metadata}

要定义静态元数据，从静态的 [`layout.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/) 或 [`page.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/) 文件中导出一个 [`Metadata` 对象](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#metadata-object)。例如，为博客路由添加标题和简介：

```tsx filename="app/blog/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Blog',
  description: '...',
}

export default function Layout() {}
```

```jsx filename="app/blog/layout.js" switcher
export const metadata = {
  title: 'My Blog',
  description: '...',
}

export default function Layout() {}
```

可以在 [`generateMetadata` 文档](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#metadata-fields)中查看全部可用选项。

## 动态生成的元数据 {#generated-metadata}

可以使用 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 函数，通过 `fetch` 获取依赖数据的元数据。例如，获取某篇博客文章的标题和简介：

```tsx filename="app/blog/[slug]/page.tsx" switcher
import type { Metadata, ResolvingMetadata } from 'next'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const slug = (await params).slug

  // fetch post information
  const post = await fetch(`https://api.vercel.app/blog/${slug}`).then((res) =>
    res.json()
  )

  return {
    title: post.title,
    description: post.description,
  }
}

export default function Page({ params, searchParams }: Props) {}
```

```jsx filename="app/blog/[slug]/page.js" switcher
export async function generateMetadata({ params, searchParams }, parent) {
  const slug = (await params).slug

  // fetch post information
  const post = await fetch(`https://api.vercel.app/blog/${slug}`).then((res) =>
    res.json()
  )

  return {
    title: post.title,
    description: post.description,
  }
}

export default function Page({ params, searchParams }) {}
```

### 流式元数据 {#streaming-metadata}

对于动态渲染的页面，Next.js 会单独以流式方式传输元数据，等 `generateMetadata` 解析完成后将其注入 HTML，而不阻塞 UI 渲染。

流式元数据让可视内容率先传输，提高用户感知到的性能。

对于要求元数据出现在 `<head>` 标签中的机器人和爬虫（如 `Twitterbot`、`Slackbot`、`Bingbot`），会**禁用流式元数据**。Next.js 根据传入请求的 User Agent 请求头识别这些客户端。

可以在 Next.js 配置文件中使用 [`htmlLimitedBots`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/#disabling) 选项自定义流式元数据，或将其完全**禁用**。

预渲染的页面不使用流式传输，因为其元数据已在构建时解析。

进一步了解[流式元数据](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#streaming-metadata)。

### 对数据请求进行记忆化 {#memoizing-data-requests}

有时元数据和页面本身需要获取**相同**的数据。为了避免重复请求，可以使用 React 的 [`cache` 函数](https://react.dev/reference/react/cache) 对返回值进行记忆化，只获取一次数据。例如，为元数据和页面同时获取博客文章信息：

```ts filename="app/lib/data.ts" highlight={5} switcher
import { cache } from 'react'
import { db } from '@/app/lib/db'

// getPost will be used twice, but execute only once
export const getPost = cache(async (slug: string) => {
  const res = await db.query.posts.findFirst({ where: eq(posts.slug, slug) })
  return res
})
```

```js filename="app/lib/data.js" highlight={5} switcher
import { cache } from 'react'
import { db } from '@/app/lib/db'

// getPost will be used twice, but execute only once
export const getPost = cache(async (slug) => {
  const res = await db.query.posts.findFirst({ where: eq(posts.slug, slug) })
  return res
})
```

```tsx filename="app/blog/[slug]/page.tsx" switcher
import { getPost } from '@/app/lib/data'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)
  return {
    title: post.title,
    description: post.description,
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)
  return <div>{post.title}</div>
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
import { getPost } from '@/app/lib/data'

export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = await getPost(slug)
  return {
    title: post.title,
    description: post.description,
  }
}

export default async function Page({ params }) {
  const { slug } = await params
  const post = await getPost(slug)
  return <div>{post.title}</div>
}
```

## 基于文件的元数据 {#file-based-metadata}

以下特殊文件可用于定义元数据：

- [favicon.ico、apple-icon.jpg 和 icon.jpg](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)
- [opengraph-image.jpg 和 twitter-image.jpg](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)
- [robots.txt](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/)
- [sitemap.xml](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)

可以利用这些文件定义静态元数据，也可以通过代码以编程方式生成它们。

## Favicon {#favicons}

Favicon 是在书签及搜索结果中代表网站的小图标。要为应用添加 favicon，创建 `favicon.ico` 并将其放在 app 文件夹的根目录下。

:::info[原文图例]
App 文件夹中的 Favicon 特殊文件，与 layout 和 page 文件同级。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/metadata-and-og-images#favicons)。
:::

> 也可以通过代码以编程方式生成 favicon。详情参见 [favicon 文档](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)。

## 静态 Open Graph 图片 {#static-open-graph-images}

Open Graph（OG）图片是在社交媒体中代表网站的图片。要为应用添加静态 OG 图片，在 app 文件夹的根目录下创建 `opengraph-image.jpg` 文件。

:::info[原文图例]
App 文件夹中的 OG 图片特殊文件，与 layout 和 page 文件同级。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/metadata-and-og-images#static-open-graph-images)。
:::

也可以通过在更深层的文件夹中创建 `opengraph-image.jpg`，为特定路由添加 OG 图片。例如，要为 `/blog` 路由添加专属 OG 图片，在 `blog` 文件夹中添加 `opengraph-image.jpg`。

:::info[原文图例]
blog 文件夹中的 OG 图片特殊文件。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/metadata-and-og-images#static-open-graph-images)。
:::

更具体的图片优先于文件夹层级中位于其上方的 OG 图片。

> 还支持 `jpeg`、`png`、`gif` 等其他图片格式。详情参见 [Open Graph 图片文档](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)。

## 动态生成 Open Graph 图片 {#generated-open-graph-images}

[`ImageResponse` 构造函数](/zh-doc-nextjs/docs/app/api-reference/functions/image-response/) 允许使用 JSX 和 CSS 动态生成图片，适合生成依赖数据的 OG 图片。

例如，要为每篇博客文章生成独一无二的 OG 图片，在 `blog/[slug]` 文件夹内添加 `opengraph-image.tsx` 文件，并从 `next/og` 导入 `ImageResponse` 构造函数：

```tsx filename="app/blog/[slug]/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'
import { getPost } from '@/app/lib/data'

// Image metadata
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

// Image generation
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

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
        {post.title}
      </div>
    )
  )
}
```

```jsx filename="app/blog/[slug]/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'
import { getPost } from '@/app/lib/data'

// Image metadata
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

// Image generation
export default async function Image({ params }) {
  const { slug } = await params
  const post = await getPost(slug)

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
        {post.title}
      </div>
    )
  )
}
```

`ImageResponse` 支持常见 CSS 属性，包括 flexbox 和绝对定位、自定义字体、文本换行、居中、嵌套图片。[查看支持的 CSS 属性完整列表](/zh-doc-nextjs/docs/app/api-reference/functions/image-response/)。

> **补充说明**：
>
> - [Vercel OG Playground](https://og-playground.vercel.app/) 中提供了示例。
> - `ImageResponse` 使用 [`@vercel/og`](https://vercel.com/docs/og-image-generation)、[`satori`](https://github.com/vercel/satori) 和 `resvg` 将 HTML 和 CSS 转换为 PNG。
> - 仅支持 flexbox 和部分 CSS 属性。不支持高级布局（如 `display: grid`）。

## API 参考 {#api-reference}

进一步了解本页提到的元数据 API：

- [generateMetadata](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/)
- [generateViewport](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)
- [ImageResponse](/zh-doc-nextjs/docs/app/api-reference/functions/image-response/)
- [元数据文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)
- [应用图标](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/)
- [Open Graph 图片](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)
- [robots](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/robots/)
- [sitemap](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)
- [htmlLimitedBots](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/)
