---
title: "图片优化"
slug: "docs/app/getting-started/images"
original: "https://nextjs.org/docs/app/getting-started/images"
sourceHash: "f7d5576fd4ef10597b72e2d9d8064408593abc3b9631783c108d5810572194ad"
---

Next.js 的 [`<Image>`](/zh-doc-nextjs/docs/app/api-reference/components/image/) 组件扩展了 HTML `<img>` 元素，提供以下功能：

- **尺寸优化：** 使用 WebP 等现代图片格式，自动为每种设备提供尺寸合适的图片。
- **视觉稳定性：** 图片加载时自动防止[布局偏移](https://web.dev/articles/cls)。
- **更快的页面加载：** 使用浏览器原生懒加载，图片进入视口时才加载，并可选用先模糊后清晰的占位效果。
- **灵活处理资源：** 按需调整图片尺寸，即使图片存放在远程服务器上也可以。

要开始使用 `<Image>`，从 `next/image` 导入它，并在组件中渲染：

```tsx filename="app/page.tsx" switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="" alt="" />
}
```

```jsx filename="app/page.js" switcher
import Image from 'next/image'

export default function Page() {
  return <Image src="" alt="" />
}
```

`src` 属性可以指向[本地](#local-images)或[远程](#remote-images)图片。

> **视频：**进一步了解如何使用 `next/image` → [YouTube（9 分钟）](https://youtu.be/IU_qq_c_lKA)。

## 本地图片 {#local-images}

可以将图片、字体等静态文件存放于根目录下名为 [`public`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) 的文件夹。代码可通过以基础 URL（`/`）开头的路径引用 `public` 中的文件。

:::info[原文图例]
展示 app 和 public 文件夹的目录结构。[查看官方图例（含明暗主题）](https://nextjs.org/docs/app/getting-started/images#local-images)。
:::

```tsx filename="app/page.tsx" switcher
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="/profile.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

```jsx filename="app/page.js" switcher
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="/profile.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

如果以静态方式导入图片，Next.js 会自动确定图片的固有 [`width`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height) 和 [`height`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height)。这些值用于推断图片宽高比，防止图片加载期间出现[累积布局偏移（CLS）](https://web.dev/articles/cls)。

```tsx filename="app/page.tsx" switcher
import Image from 'next/image'
import ProfileImage from './profile.png'

export default function Page() {
  return (
    <Image
      src={ProfileImage}
      alt="Picture of the author"
      // width={500} automatically provided
      // height={500} automatically provided
      // blurDataURL="data:..." automatically provided
      // placeholder="blur" // Optional blur-up while loading
    />
  )
}
```

```jsx filename="app/page.js" switcher
import Image from 'next/image'
import ProfileImage from './profile.png'

export default function Page() {
  return (
    <Image
      src={ProfileImage}
      alt="Picture of the author"
      // width={500} automatically provided
      // height={500} automatically provided
      // blurDataURL="data:..." automatically provided
      // placeholder="blur" // Optional blur-up while loading
    />
  )
}
```

### 不使用静态导入的图片 {#images-without-static-imports}

如果无法对图片使用静态 `import`，则可在服务端组件中使用动态 `import()`，仍能自动获得 `width`、`height` 和 `blurDataURL`：

```tsx filename="app/blog/[slug]/page.tsx" switcher
import Image from 'next/image'

async function PostImage({
  imageFilename,
  alt,
}: {
  imageFilename: string
  alt: string
}) {
  const { default: image } = await import(
    `../content/blog/images/${imageFilename}`
  )
  // image contains width, height, and blurDataURL
  return <Image src={image} alt={alt} />
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
import Image from 'next/image'

async function PostImage({ imageFilename, alt }) {
  const { default: image } = await import(
    `../content/blog/images/${imageFilename}`
  )
  // image contains width, height, and blurDataURL
  return <Image src={image} alt={alt} />
}
```

如果配置了[路径别名](https://www.typescriptlang.org/tsconfig/#paths)（例如 `@/`），也可使用别名代替相对路径：

```tsx
const { default: image } = await import(
  `@/content/blog/images/${imageFilename}`
)
```

路径必须包含静态前缀（例如 `../content/blog/images/`）。请尽可能具体，因为匹配该前缀的**所有**文件都会被打包。只包含你指定目录中的文件，因此外部输入无法访问目录之外的资源。

## 远程图片 {#remote-images}

若要使用远程图片，可以向 `src` 属性提供 URL 字符串。

```tsx filename="app/page.tsx" switcher
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="https://s3.amazonaws.com/my-bucket/profile.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

```jsx filename="app/page.js" switcher
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="https://s3.amazonaws.com/my-bucket/profile.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

由于 Next.js 在构建过程中无法访问远程文件，需要手动提供 [`width`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height)、[`height`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height) 以及可选的 [`blurDataURL`](/zh-doc-nextjs/docs/app/api-reference/components/image/#blurdataurl) props。`width` 与 `height` 用于推断正确的图片宽高比，避免图片加载造成布局偏移。也可以使用 [`fill` 属性](/zh-doc-nextjs/docs/app/api-reference/components/image/#fill)，使图片填满父元素。

为了安全地允许远程服务器提供的图片，需要在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) 中定义受支持的 URL 模式列表。应尽可能具体，防止恶意使用。例如，下面的配置仅允许来自某个指定 AWS S3 存储桶的图片：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const config: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 's3.amazonaws.com',
        port: '',
        pathname: '/my-bucket/**',
        search: '',
      },
    ],
  },
}

export default config
```

```js filename="next.config.js" switcher
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 's3.amazonaws.com',
        port: '',
        pathname: '/my-bucket/**',
        search: '',
      },
    ],
  },
}
```

## API 参考 {#api-reference}

Next.js Image 的完整功能见 [Image 组件 API 参考](/zh-doc-nextjs/docs/app/api-reference/components/image/)。
