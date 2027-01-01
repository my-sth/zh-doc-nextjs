---
title: "如何使用和优化视频"
slug: "docs/app/guides/videos"
original: "https://nextjs.org/docs/app/guides/videos"
sourceHash: "9f71bf7d95cf9bdb11ec89d09d5290f2d921a503b1eeb8f92edfafd5f0b81307"
---

本页介绍如何在 Next.js 应用中使用视频，以及如何在不影响性能的情况下存储和展示视频文件。

## 使用 `<video>` 和 `<iframe>` {#using-video-and-iframe}

可以使用 HTML **`<video>`** 标签在页面中嵌入直接提供的视频文件，使用 **`<iframe>`** 嵌入由外部平台托管的视频。

### `<video>` {#video}

HTML [`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video) 标签可以嵌入自行托管或直接提供的视频内容，让你能够完全控制播放和外观。

```jsx filename="app/ui/video.jsx"
export function Video() {
  return (
    <video
      width="320"
      height="240"
      poster="/path/to/poster.jpg"
      controls
      preload="none"
    >
      <source src="/path/to/video.mp4" type="video/mp4" />
      <track
        src="/path/to/captions.vtt"
        kind="subtitles"
        srcLang="en"
        label="English"
      />
      Your browser does not support the video tag.
    </video>
  )
}
```

### 常用 `<video>` 标签属性 {#common-video-tag-attributes}

| 属性 | 说明 | 示例值 |
| --- | --- | --- |
| `src` | 指定视频文件的来源。 | `<video src="/path/to/video.mp4" />` |
| `width` | 设置视频播放器的宽度。 | `<video width="320" />` |
| `height` | 设置视频播放器的高度。 | `<video height="240" />` |
| `controls` | 如果存在，则显示默认的一组播放控件。 | `<video controls />` |
| `autoPlay` | 页面加载时自动开始播放视频。注意：不同浏览器的自动播放策略有所区别。 | `<video autoPlay />` |
| `loop` | 循环播放视频。 | `<video loop />` |
| `muted` | 默认将音频静音，通常与 `autoPlay` 一同使用。 | `<video muted />` |
| `poster` | 第一帧可用之前在视频框中显示的图片。 | `<video poster="/poster.jpg" />` |
| `preload` | 指定视频预加载方式。可选值：`none`、`metadata`、`auto`。 | `<video preload="none" />` |
| `playsInline` | 在 iOS 设备上启用内联播放，通常为 iOS Safari 自动播放所必需。 | `<video playsInline />` |

:::info[小提示]
使用 `autoPlay` 属性时，应同时包含 `muted` 属性以确保视频可以在大多数浏览器中自动播放，并包含 `playsInline` 属性以兼容 iOS 设备。
:::

完整的视频属性列表，请参阅 [MDN 文档](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video#attributes)。

### 视频最佳实践 {#video-best-practices}

- **尺寸**：设置 `width` 和 `height`，或者 CSS `aspect-ratio`，让浏览器在文件加载前预留空间。没有尺寸的视频会先折叠，随后将页面的其他内容向下推移，从而增加[累积布局偏移（CLS）](https://web.dev/articles/cls)。
- **封面图片**：使用 `poster` 在视频加载时填充预留的空间，特别是使用 `preload="none"` 时，开始播放前不会获取任何视频帧。
- **后备内容**：使用 `<video>` 标签时，在标签内部包含后备内容，供不支持视频播放的浏览器使用。
- **字幕或隐藏字幕**：为失聪或听力受损的用户提供字幕或隐藏字幕。在 `<video>` 元素中使用 [`<track>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/track) 标签，指定字幕文件的来源。
- **无障碍播放控件**：建议使用标准 HTML5 视频控件，以兼容键盘导航和屏幕阅读器。如果有高级需求，可考虑 [react-player](https://github.com/cookpete/react-player) 或 [video.js](https://videojs.com/) 等第三方播放器，它们提供无障碍控件和一致的浏览器体验。

### `<iframe>` {#iframe}

HTML `<iframe>` 标签可以嵌入 YouTube、Vimeo 等外部平台的视频。

```jsx filename="app/page.jsx"
export default function Page() {
  return (
    <iframe src="https://www.youtube.com/embed/19g66ezsKAg" allowFullScreen />
  )
}
```

### 常用 `<iframe>` 标签属性 {#common-iframe-tag-attributes}

| 属性 | 说明 | 示例值 |
| --- | --- | --- |
| `src` | 要嵌入页面的 URL。 | `<iframe src="https://example.com" />` |
| `width` | 设置 iframe 的宽度。 | `<iframe width="500" />` |
| `height` | 设置 iframe 的高度。 | `<iframe height="300" />` |
| `allowFullScreen` | 允许在全屏模式显示 iframe 的内容。 | `<iframe allowFullScreen />` |
| `sandbox` | 对 iframe 中的内容启用额外的限制。 | `<iframe sandbox />` |
| `loading` | 优化加载行为（例如懒加载）。 | `<iframe loading="lazy" />` |
| `style` | 应用 CSS，例如通过 `aspect-ratio` 保持框的形状。 | <code v-pre>&lt;iframe style=&#123;&#123; border: 0 &#125;&#125; /&gt;</code> |
| `title` | 为 iframe 提供标题，支持无障碍访问。 | `<iframe title="Description" />` |

与视频一样，没有指定尺寸的 iframe 在内容加载前会折叠。为其设置 `width` 和 `height`，或者 `aspect-ratio`，尤其在使用 `loading="lazy"` 时，嵌入内容可能在周围页面完成绘制很久后才加载完成。

完整的 iframe 属性列表，请参阅 [MDN 文档](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe#attributes)。

### 选择视频嵌入方式 {#choosing-a-video-embedding-method}

在 Next.js 应用中，可以通过两种方式嵌入视频：

- **自行托管或直接提供的视频文件**：需要详细控制播放器功能和外观时，通过 `<video>` 标签嵌入自行托管的视频。这种 Next.js 集成方式可以让你自定义并控制视频内容。
- **使用视频托管服务（YouTube、Vimeo 等）**：对于 YouTube、Vimeo 等视频托管服务，使用 `<iframe>` 标签嵌入它们基于 iframe 的播放器。虽然这种方式限制了对播放器的部分控制，但使用方便，而且能利用平台提供的功能。

请选择符合应用需求及预期用户体验的嵌入方式。

### 嵌入外部托管的视频 {#embedding-externally-hosted-videos}

要嵌入外部平台的视频，可以使用 Next.js 获取视频信息，并借助 React Suspense 处理加载期间的后备状态。

**1. 创建用于嵌入视频的 Server Component**

第一步是创建一个 [Server Component](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/)，生成用于嵌入视频的合适 iframe。此组件会获取视频的来源 URL 并渲染 iframe。

```jsx filename="app/ui/video-component.jsx"
export default async function VideoComponent() {
  const src = await getVideoSrc()

  return <iframe src={src} allowFullScreen />
}
```

**2. 使用 React Suspense 流式传输视频组件**

创建嵌入视频的 Server Component 后，下一步是使用 [React Suspense](https://react.dev/reference/react/Suspense) [流式传输](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)该组件。

```jsx filename="app/page.jsx"
import { Suspense } from 'react'
import VideoComponent from '../ui/VideoComponent.jsx'

export default function Page() {
  return (
    <section>
      <Suspense fallback={<p>Loading video...</p>}>
        <VideoComponent />
      </Suspense>
      {/* Other content of the page */}
    </section>
  )
}
```

:::info[小提示]
嵌入外部平台的视频时，建议遵循以下最佳实践：

- 确保嵌入的视频是响应式的。使用 CSS 让 iframe 或视频播放器适应不同屏幕尺寸。
- 根据网络条件实现[视频加载策略](https://yoast.com/site-speed-tips-for-faster-video/)，尤其是对于流量套餐有限的用户。
:::

这种方式可以提升用户体验，因为它不会阻塞页面。也就是说，在视频组件通过流式传输到达时，用户仍可与页面进行交互。

为了让加载体验更有吸引力且能提供更多信息，可以考虑采用加载骨架屏作为后备 UI。因此，与其显示简单的加载提示，不如像下面这样显示一个类似视频播放器的骨架屏：

```jsx filename="app/page.jsx"
import { Suspense } from 'react'
import VideoComponent from '../ui/VideoComponent.jsx'
import VideoSkeleton from '../ui/VideoSkeleton.jsx'

export default function Page() {
  return (
    <section>
      <Suspense fallback={<VideoSkeleton />}>
        <VideoComponent />
      </Suspense>
      {/* Other content of the page */}
    </section>
  )
}
```

## 自行托管视频 {#self-hosted-videos}

在以下几种情况下，自行托管视频可能是更合适的选择：

- **完全控制与独立性**：自行托管让你能够直接管理视频内容的播放和外观，确保拥有完整的所有权与控制权，不受外部平台的限制。
- **针对特定需求自定义**：适用于动态背景视频等特殊需求，可以按照设计和功能要求灵活自定义。
- **性能与可扩展性考虑**：选择性能良好且可扩展的存储解决方案，有效支持不断增长的访问量和内容规模。
- **成本与集成**：在存储及带宽成本与便捷集成 Next.js 框架及更广泛技术生态的需求之间取得平衡。

### 使用 Vercel Blob 托管视频 {#using-vercel-blob-for-video-hosting}

[Vercel Blob](https://vercel.com/docs/vercel-blob?utm_source=next-site&utm_medium=docs&utm_campaign=next-website) 是一种高效的视频托管方式，提供可扩展的云存储解决方案，并与 Next.js 良好配合。以下是使用 Vercel Blob 托管视频的方法：

**1. 将视频上传到 Vercel Blob**

在 Vercel 控制面板中进入“Storage”选项卡，选择你的 [Vercel Blob](https://vercel.com/docs/vercel-blob?utm_source=next-site&utm_medium=docs&utm_campaign=next-website) 存储。在 Blob 表格的右上角找到并点击“Upload”按钮，然后选择要上传的视频文件。上传完成后，视频文件将出现在 Blob 表格中。

你也可以使用 Server Action 上传视频。有关详细说明，请参阅 Vercel 的[服务端上传文档](https://vercel.com/docs/vercel-blob/server-upload)。Vercel 同样支持[客户端上传](https://vercel.com/docs/vercel-blob/client-upload)，对于某些场景，该方式可能更合适。

**2. 在 Next.js 中展示视频**

视频上传并存储完成后，即可在 Next.js 应用中展示视频。下面展示如何使用 `<video>` 标签和 React Suspense 来实现：

```jsx filename="app/page.jsx"
import { Suspense } from 'react'
import { list } from '@vercel/blob'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading video...</p>}>
      <VideoComponent fileName="my-video.mp4" />
    </Suspense>
  )
}

async function VideoComponent({ fileName }) {
  const { blobs } = await list({
    prefix: fileName,
    limit: 1,
  })
  const { url } = blobs[0]

  return (
    <video controls preload="none" aria-label="Video player">
      <source src={url} type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  )
}
```

这种方式通过 `VideoComponent` 使用视频的 `@vercel/blob` URL 展示视频。React Suspense 用于显示后备内容，直到成功获取视频 URL，且视频做好展示准备。

### 为视频添加字幕 {#adding-subtitles-to-your-video}

如果视频有字幕，可以在 `<video>` 标签内部使用 `<track>` 元素轻松添加字幕。可以像获取视频文件一样，从 [Vercel Blob](https://vercel.com/docs/vercel-blob?utm_source=next-site&utm_medium=docs&utm_campaign=next-website) 获取字幕文件。下面展示如何更新 `<VideoComponent>` 以包含字幕。

```jsx filename="app/page.jsx"
async function VideoComponent({ fileName }) {
  const { blobs } = await list({
    prefix: fileName,
    limit: 2,
  })
  const { url } = blobs[0]
  const { url: captionsUrl } = blobs[1]

  return (
    <video controls preload="none" aria-label="Video player">
      <source src={url} type="video/mp4" />
      <track src={captionsUrl} kind="subtitles" srcLang="en" label="English" />
      Your browser does not support the video tag.
    </video>
  )
}
```

遵循以上方式，便可以高效地自行托管视频并将其集成到 Next.js 应用中。

## 资源 {#resources}

要进一步了解视频优化和最佳实践，请参阅以下资源：

- **了解视频格式和编码器**：根据需求选择合适的格式与编码器，例如为了兼容性选择 MP4，或为了 Web 优化选择 WebM。更多详情请参阅 [Mozilla 视频编码器指南](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Video_codecs)。
- **视频压缩**：使用 FFmpeg 等工具有效压缩视频，在画质与文件大小之间取得平衡。可以在 [FFmpeg 官网](https://www.ffmpeg.org/) 了解压缩技巧。
- **分辨率与码率调整**：根据观看平台调整[分辨率与码率](https://www.dacast.com/blog/bitrate-vs-resolution/#:~:text=The%20two%20measure%20different%20aspects,yield%20different%20qualities%20of%20video)，针对移动设备采用较低的设置。
- **内容分发网络（CDN）**：使用 CDN 提升视频分发速度并应对高访问量。采用 Vercel Blob 等部分存储方案时，CDN 功能会自动处理。[进一步了解](https://vercel.com/docs/cdn?utm_source=next-site&utm_medium=docs&utm_campaign=next-website) CDN 及其优势。

可以探索以下视频流媒体平台，将视频集成到 Next.js 项目中：

### 开源 `next-video` 组件 {#open-source-next-video-component}

- 提供用于 Next.js 的 `<Video>` 组件，兼容 [Vercel Blob](https://vercel.com/docs/vercel-blob?utm_source=next-site&utm_medium=docs&utm_campaign=next-website)、S3、Backblaze 和 Mux 等多种托管服务。
- 参阅[详细文档](https://next-video.dev/docs)，了解如何配合不同托管服务使用 `next-video.dev`。

### 集成 Cloudinary {#cloudinary-integration}

- 在 Next.js 中使用 Cloudinary 的官方[文档与集成指南](https://next.cloudinary.dev/)。
- 包含用于[开箱即用的视频支持](https://next.cloudinary.dev/cldvideoplayer/basic-usage)的 `<CldVideoPlayer>` 组件。
- 查看 Cloudinary 与 Next.js 集成的[示例](https://github.com/cloudinary-community/cloudinary-examples/?tab=readme-ov-file#nextjs)，包括[自适应码率流式传输](https://github.com/cloudinary-community/cloudinary-examples/tree/main/examples/nextjs-cldvideoplayer-abr)。
- 还提供其他 [Cloudinary 库](https://cloudinary.com/documentation)，包括 Node.js SDK。

### Mux Video API {#mux-video-api}

- Mux 提供了[入门模板](https://github.com/muxinc/video-course-starter-kit)，用于借助 Mux 和 Next.js 创建视频课程。
- 了解 Mux 针对在 Next.js 应用中嵌入[高性能视频](https://www.mux.com/for/nextjs)的建议。
- 探索一个演示 Next.js 与 Mux 配合使用的[示例项目](https://with-mux-video.vercel.app/)。

### Fastly {#fastly}

- 进一步了解如何在 Next.js 中集成 Fastly 的[视频点播](https://www.fastly.com/products/streaming-media/video-on-demand)和流媒体解决方案。

### 集成 ImageKit.io {#imagekitio-integration}

- 查看 ImageKit 与 Next.js 集成的[官方快速入门指南](https://imagekit.io/docs/integration/nextjs)。
- 该集成提供 `<IKVideo>` 组件，带来[无缝的视频支持](https://imagekit.io/docs/integration/nextjs#rendering-videos)。
- 你也可以探索其他 [ImageKit 库](https://imagekit.io/docs)，例如其提供的 Node.js SDK。
