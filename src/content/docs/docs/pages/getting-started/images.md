---
title: "图片优化"
slug: "docs/pages/getting-started/images"
original: "https://nextjs.org/docs/pages/getting-started/images"
sourceHash: "d67ecb1f331f7563728468c321c51db538c8a228960afcaa3dd694a03337c419"
---

Next.js 的 [`<Image>`](/zh-doc-nextjs/docs/app/api-reference/components/image/) 组件扩展了 HTML `<img>` 元素，提供以下能力：

- **尺寸优化：** 自动为每种设备提供尺寸合适的图片，并使用 WebP 等现代图片格式。
- **视觉稳定性：** 在图片加载时自动防止[布局偏移](https://web.dev/articles/cls)。
- **加快页面加载：** 利用浏览器原生懒加载，仅在图片进入视口时才加载，并可选择使用模糊占位图。
- **资源灵活性：** 按需调整图片尺寸，甚至支持存储在远程服务器上的图片。

要开始使用 `<Image>`，请从 `next/image` 导入它，并在组件中渲染。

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

`src` 属性可以是[本地](#local-images)或[远程](#remote-images)图片。

> **🎥 观看视频：** 进一步了解如何使用 `next/image` → [YouTube（9 分钟）](https://youtu.be/IU_qq_c_lKA)。

## 本地图片 {#local-images}

可以将图片和字体等静态文件存储在根目录下名为 [`public`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) 的文件夹中。代码随后可以从根 URL（`/`）开始引用 `public` 中的文件。

> **图示：** 显示 app 和 public 文件夹的目录结构（1600×282，明暗主题图）。[查看官方原图所在章节](https://nextjs.org/docs/pages/getting-started/images#local-images)。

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

如果静态导入图片，Next.js 将自动确定图片的固有 [`width`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height) 和 [`height`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height)。这些值用于确定图片宽高比，并在加载图片期间避免[累积布局偏移](https://web.dev/articles/cls)。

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

如果无法对图片使用静态 `import`，可以在服务端组件中使用动态 `import()`，仍然能够自动获得 `width`、`height` 和 `blurDataURL`：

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

如果配置了[路径别名](https://www.typescriptlang.org/tsconfig/#paths)（例如 `@/`），可以使用别名替代相对路径：

```tsx
const { default: image } = await import(
  `@/content/blog/images/${imageFilename}`
)
```

路径必须包含静态前缀（例如 `../content/blog/images/`）。请尽可能具体，因为匹配此前缀的**所有**文件都将被打包。仅包含指定目录中的文件，因此外部输入无法访问目录之外的内容。

## 远程图片 {#remote-images}

要使用远程图片，可以为 `src` 属性提供 URL 字符串。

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

由于 Next.js 在构建过程中无法访问远程文件，需要手动提供 [`width`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height)、[`height`](/zh-doc-nextjs/docs/app/api-reference/components/image/#width-and-height) 和可选的 [`blurDataURL`](/zh-doc-nextjs/docs/app/api-reference/components/image/#blurdataurl) props。`width` 和 `height` 用于推断正确的图片宽高比，避免图片加载时发生布局偏移。也可使用 [`fill` 属性](/zh-doc-nextjs/docs/app/api-reference/components/image/#fill)，使图片填满其父元素的尺寸。

要安全地允许远程服务器上的图片，需要在 [`next.config.js`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/) 中定义支持的 URL 模式列表。请尽可能具体，避免恶意使用。例如，以下配置仅允许来自特定 AWS S3 存储桶的图片：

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

查看 API 参考，了解 Next.js Image 的完整功能集。

- [Image](/zh-doc-nextjs/docs/pages/api-reference/components/image/)：使用内置的 Image 组件优化图片。
