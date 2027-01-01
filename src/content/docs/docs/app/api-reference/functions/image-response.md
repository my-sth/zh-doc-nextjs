---
title: "ImageResponse"
slug: "docs/app/api-reference/functions/image-response"
original: "https://nextjs.org/docs/app/api-reference/functions/image-response"
sourceHash: "bcedfc5d3f2e70c186282cfe30e922d90007d61d057ba818e58b535becc7f0ea"
---

`ImageResponse` 构造函数允许使用 JSX 和 CSS 生成动态图片，适合生成 Open Graph 图片、Twitter 卡片等社交媒体图片。

## 参考 {#reference}

### 参数 {#parameters}

`ImageResponse` 支持以下参数：

```jsx
import { ImageResponse } from 'next/og'

new ImageResponse(
  element: ReactElement,
  options: {
    width?: number = 1200
    height?: number = 630
    emoji?: 'twemoji' | 'blobmoji' | 'noto' | 'openmoji' = 'twemoji',
    fonts?: {
      name: string,
      data: ArrayBuffer,
      weight: number,
      style: 'normal' | 'italic'
    }[]
    debug?: boolean = false
    renderer?: 'resvg' | 'sharp' = 'resvg'

    // Options that will be passed to the HTTP response
    status?: number = 200
    statusText?: string
    headers?: Record<string, string>
  },
)
```

默认渲染器为 `resvg`。`sharp` 渲染器仅在 Node.js 运行时可用，需要安装 `sharp` 包；未安装时会回退到 `resvg`。Edge 运行时始终使用 `resvg`。图片来源由用户控制时不要使用 `sharp`，因为它通过原生库对不可信的 SVG 进行栅格化。除此之外，如果需要与其输出一致，可以切换到 `sharp`，其输出可能与 `resvg` 略有差异。

> 示例可在 [Vercel OG Playground](https://og-playground.vercel.app/) 中查看。

### 支持的 HTML 和 CSS 特性 {#supported-html-and-css-features}

`ImageResponse` 支持常见 CSS 属性，包括 Flexbox 和绝对定位、自定义字体、文本换行、居中以及嵌套图片。

支持的 HTML 和 CSS 特性列表请参阅 [Satori 文档](https://github.com/vercel/satori#css)。

## 行为 {#behavior}

- `ImageResponse` 使用 [@vercel/og](https://vercel.com/docs/og-image-generation)、[Satori](https://github.com/vercel/satori) 和 Resvg 将 HTML 和 CSS 转换为 PNG。
- 仅支持 Flexbox 和 CSS 属性的子集。高级布局（例如 `display: grid`）不起作用。
- 最大包体积为 `500KB`，包括 JSX、CSS、字体、图片和任何其他资源。超出限制时，可考虑减小资源体积，或在运行时获取资源。
- 仅支持 `ttf`、`otf` 和 `woff` 字体格式。为最大限度提高字体解析速度，优先使用 `ttf` 或 `otf`，而非 `woff`。

## 示例 {#examples}

### 路由处理器 {#route-handlers}

可以在路由处理器中使用 `ImageResponse`，在请求时动态生成图片。

```jsx filename="app/api/route.js"
import { ImageResponse } from 'next/og'

export async function GET() {
  try {
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'white',
            padding: '40px',
          }}
        >
          <div
            style={{
              fontSize: 60,
              fontWeight: 'bold',
              color: 'black',
              textAlign: 'center',
            }}
          >
            Welcome to My Site
          </div>
          <div
            style={{
              fontSize: 30,
              color: '#666',
              marginTop: '20px',
            }}
          >
            Generated with Next.js ImageResponse
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    )
  } catch (e) {
    console.log(`${e.message}`)
    return new Response(`Failed to generate the image`, {
      status: 500,
    })
  }
}
```

### 基于文件的元数据 {#file-based-metadata}

可以在 [`opengraph-image.tsx`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/) 文件中使用 `ImageResponse`，在构建时生成 Open Graph 图片，或在请求时动态生成。

```tsx filename="app/opengraph-image.tsx"
import { ImageResponse } from 'next/og'

// Image metadata
export const alt = 'My site'
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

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
        My site
      </div>
    ),
    // ImageResponse options
    {
      // For convenience, we can re-use the exported opengraph-image
      // size config to also set the ImageResponse's width and height.
      ...size,
    }
  )
}
```

### 自定义字体 {#custom-fonts}

在选项中提供 `fonts` 数组，即可在 `ImageResponse` 中使用自定义字体。字体不依赖请求数据，因此应在模块作用域读取一次。参见[可预测的值](/zh-doc-nextjs/docs/app/getting-started/caching/#predictable-values)。

```tsx filename="app/opengraph-image.tsx"
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Image metadata
export const alt = 'My site'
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
      // ...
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

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v14.0.0` | `ImageResponse` 从 `next/server` 移至 `next/og`。 |
| `v13.3.0` | 可从 `next/server` 导入 `ImageResponse`。 |
| `v13.0.0` | 通过 `@vercel/og` 包引入 `ImageResponse`。 |
