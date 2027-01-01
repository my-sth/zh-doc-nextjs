---
title: "generateImageMetadata"
slug: "docs/app/api-reference/functions/generate-image-metadata"
original: "https://nextjs.org/docs/app/api-reference/functions/generate-image-metadata"
sourceHash: "d365ad571603a1d942d10b0d026c2b9816d6f3f5a1535144e515a8b946d6fb47"
---

可以使用 `generateImageMetadata` 生成同一图像的不同版本，或为一个路由段返回多个图像。当你希望避免硬编码元数据值（例如图标的元数据）时，它非常有用。

## 参数 {#parameters}

`generateImageMetadata` 函数接受以下参数：

#### `params`（可选） {#params-optional}

一个包含从根路由段到 `generateImageMetadata` 调用所在路由段的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。

```tsx filename="icon.tsx" switcher
export function generateImageMetadata({
  params,
}: {
  params: { slug: string }
}) {
  // ...
}
```

```jsx filename="icon.js" switcher
export function generateImageMetadata({ params }) {
  // ...
}
```

| 路由 | URL | `params` |
| --- | --- | --- |
| `app/shop/icon.js` | `/shop` | `undefined` |
| `app/shop/[slug]/icon.js` | `/shop/1` | `{ slug: '1' }` |
| `app/shop/[tag]/[item]/icon.js` | `/shop/1/2` | `{ tag: '1', item: '2' }` |

## 返回值 {#returns}

`generateImageMetadata` 函数应返回一个对象**数组**，其中包含图像元数据，例如 `alt` 和 `size`。此外，每个条目**必须**包含 `id` 值，它将以 Promise 的形式传递给图像生成函数的 props。

| 图像元数据对象 | 类型 |
| --- | --- |
| `id` | `string`（必填） |
| `alt` | `string` |
| `size` | `{ width: number; height: number }` |
| `contentType` | `string` |

```tsx filename="icon.tsx" switcher
import { ImageResponse } from 'next/og'

export function generateImageMetadata() {
  return [
    {
      contentType: 'image/png',
      size: { width: 48, height: 48 },
      id: 'small',
    },
    {
      contentType: 'image/png',
      size: { width: 72, height: 72 },
      id: 'medium',
    },
  ]
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const iconId = await id
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 88,
          background: '#000',
          color: '#fafafa',
        }}
      >
        Icon {iconId}
      </div>
    )
  )
}
```

```jsx filename="icon.js" switcher
import { ImageResponse } from 'next/og'

export function generateImageMetadata() {
  return [
    {
      contentType: 'image/png',
      size: { width: 48, height: 48 },
      id: 'small',
    },
    {
      contentType: 'image/png',
      size: { width: 72, height: 72 },
      id: 'medium',
    },
  ]
}

export default async function Icon({ id }) {
  const iconId = await id
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 88,
          background: '#000',
          color: '#fafafa',
        }}
      >
        Icon {iconId}
      </div>
    )
  )
}
```

## 图像生成函数的 props {#image-generation-function-props}

使用 `generateImageMetadata` 时，默认导出的图像生成函数接收以下 props：

#### `id` {#id}

一个解析为 `generateImageMetadata` 返回的某个条目的 `id` 值的 Promise。`id` 为 `string` 或 `number`，具体取决于 `generateImageMetadata` 的返回值。

```tsx filename="icon.tsx" switcher
export default async function Icon({ id }: { id: Promise<string | number> }) {
  const iconId = await id
  // Use iconId to generate the image
}
```

```jsx filename="icon.js" switcher
export default async function Icon({ id }) {
  const iconId = await id
  // Use iconId to generate the image
}
```

#### `params`（可选） {#params-optional-1}

一个解析为对象的 Promise，其中包含从根路由段到图像所在路由段的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)。

```tsx filename="icon.tsx" switcher
export default async function Icon({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // Use slug to generate the image
}
```

```jsx filename="icon.js" switcher
export default async function Icon({ params }) {
  const { slug } = await params
  // Use slug to generate the image
}
```

### 示例 {#examples}

#### 使用外部数据 {#using-external-data}

此示例使用 `params` 对象和外部数据为一个路由段生成多个 [Open Graph 图像](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/)。

```tsx filename="app/products/[id]/opengraph-image.tsx" switcher
import { ImageResponse } from 'next/og'
import { getCaptionForImage, getOGImages } from '@/app/utils/images'

export async function generateImageMetadata({
  params,
}: {
  params: { id: string }
}) {
  const images = await getOGImages(params.id)

  return images.map((image, idx) => ({
    id: idx,
    size: { width: 1200, height: 600 },
    alt: image.text,
    contentType: 'image/png',
  }))
}

export default async function Image({
  params,
  id,
}: {
  params: Promise<{ id: string }>
  id: Promise<number>
}) {
  const productId = (await params).id
  const imageId = await id
  const text = await getCaptionForImage(productId, imageId)

  return new ImageResponse(
    (
      <div
        style={
          {
            // ...
          }
        }
      >
        {text}
      </div>
    )
  )
}
```

```jsx filename="app/products/[id]/opengraph-image.js" switcher
import { ImageResponse } from 'next/og'
import { getCaptionForImage, getOGImages } from '@/app/utils/images'

export async function generateImageMetadata({ params }) {
  const images = await getOGImages(params.id)

  return images.map((image, idx) => ({
    id: idx,
    size: { width: 1200, height: 600 },
    alt: image.text,
    contentType: 'image/png',
  }))
}

export default async function Image({ params, id }) {
  const productId = (await params).id
  const imageId = await id
  const text = await getCaptionForImage(productId, imageId)

  return new ImageResponse(
    (
      <div
        style={
          {
            // ...
          }
        }
      >
        {text}
      </div>
    )
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | 传给图像生成函数的 `id` 现在是解析为 `string` 或 `number` 的 Promise。 |
| `v16.0.0` | 传给图像生成函数的 `params` 现在是解析为对象的 Promise。 |
| `v13.3.0` | 引入 `generateImageMetadata`。 |

## 后续步骤 {#next-steps}

查看所有 Metadata API 选项。

- [元数据文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)：元数据文件约定的 API 文档。
