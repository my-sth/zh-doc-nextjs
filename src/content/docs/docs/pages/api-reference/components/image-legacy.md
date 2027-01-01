---
title: "Image（旧版）"
slug: "docs/pages/api-reference/components/image-legacy"
original: "https://nextjs.org/docs/pages/api-reference/components/image-legacy"
sourceHash: "97bc6d8ee2aae109ec037a009a53fc14742b689aa4b58b3d5a4c28f1818cdb73"
---

从 Next.js 13 开始，`next/image` 组件经过重写，以提升性能和开发体验。为提供向后兼容的升级方案，旧版 `next/image` 更名为 `next/legacy/image`。

> **警告**：`next/legacy/image` 已弃用，将在未来版本的 Next.js 中移除。请改用 [`next/image`](/zh-doc-nextjs/docs/app/api-reference/components/image/)。

## 对比 {#comparison}

与 `next/legacy/image` 相比，新版 `next/image` 组件有以下变化：

- 移除 `<img>` 外层的 `<span>`，改用[浏览器原生计算的宽高比](https://caniuse.com/mdn-html_elements_img_aspect_ratio_computed_from_attributes)
- 新增对标准 `style` 属性的支持
  - 移除 `layout` 属性，改用 `style` 或 `className`
  - 移除 `objectFit` 属性，改用 `style` 或 `className`
  - 移除 `objectPosition` 属性，改用 `style` 或 `className`
- 移除 `IntersectionObserver` 实现，改用[原生懒加载](https://caniuse.com/loading-lazy-attr)
  - 移除 `lazyBoundary` 属性，因为没有对应的原生能力
  - 移除 `lazyRoot` 属性，因为没有对应的原生能力
- 移除 `loader` 配置，改用 [`loader`](#loader) 属性
- 将 `alt` 属性由可选改为必填
- `onLoadingComplete` 回调改为接收 `<img>` 元素引用

## 必填属性 {#required-props}

`<Image />` 组件需要以下属性。

### src {#src}

必须是以下之一：

- [静态导入](/zh-doc-nextjs/docs/pages/api-reference/components/image/#src)的图片文件
- 路径字符串。根据 [loader](#loader) 属性或 [loader 配置](#loader-configuration)，可以是外部绝对 URL，也可以是内部路径。

使用默认 [loader](#loader) 时，源图片还需注意以下事项：

- 当 src 是外部 URL 时，必须同时配置 [remotePatterns](#remote-patterns)
- 当 src 是[动画图片](#animated-images)或格式未知（JPEG、PNG、WebP、AVIF、GIF 之外）时，将直接提供原图
- 当 src 是 SVG 格式时，除非启用 `unoptimized` 或 `dangerouslyAllowSVG`，否则会被拦截

### width {#width}

`width` 属性可以表示以像素为单位的*渲染宽度*或*原始宽度*，具体取决于 [`layout`](#layout) 和 [`sizes`](#sizes) 属性。

当使用 `layout="intrinsic"` 或 `layout="fixed"` 时，`width` 属性表示渲染宽度（像素），因此影响图片显示的大小。

当使用 `layout="responsive"`、`layout="fill"` 时，`width` 属性表示原始宽度（像素），因此只影响宽高比。

除[静态导入图片](/zh-doc-nextjs/docs/pages/api-reference/components/image/#src)及使用 `layout="fill"` 的图片外，`width` 属性是必填的。

### height {#height}

`height` 属性可以表示以像素为单位的*渲染高度*或*原始高度*，具体取决于 [`layout`](#layout) 和 [`sizes`](#sizes) 属性。

当使用 `layout="intrinsic"` 或 `layout="fixed"` 时，`height` 属性表示渲染高度（像素），因此影响图片显示的大小。

当使用 `layout="responsive"`、`layout="fill"` 时，`height` 属性表示原始高度（像素），因此只影响宽高比。

除[静态导入图片](/zh-doc-nextjs/docs/pages/api-reference/components/image/#src)及使用 `layout="fill"` 的图片外，`height` 属性是必填的。

## 可选属性 {#optional-props}

除了必填属性，`<Image />` 组件还接受许多其他属性。本节介绍最常用的属性。较少使用的属性见[高级属性](#advanced-props)一节。

### layout {#layout}

视口尺寸变化时图片的布局行为。

| `layout` | 行为 | `srcSet` | `sizes` | 有包裹元素和尺寸占位元素 |
| --- | --- | --- | --- | --- |
| `intrinsic`（默认） | 缩小至容器宽度，最大为图片原始尺寸 | `1x`、`2x`（基于 [imageSizes](#image-sizes)） | 不适用 | 是 |
| `fixed` | 严格按照 `width` 和 `height` 设置尺寸 | `1x`、`2x`（基于 [imageSizes](#image-sizes)） | 不适用 | 是 |
| `responsive` | 缩放以适应容器宽度 | `640w`、`750w`、… `2048w`、`3840w`（基于 [imageSizes](#image-sizes) 和 [deviceSizes](#device-sizes)） | `100vw` | 是 |
| `fill` | 在 X 和 Y 轴上扩展以填满容器 | `640w`、`750w`、… `2048w`、`3840w`（基于 [imageSizes](#image-sizes) 和 [deviceSizes](#device-sizes)） | `100vw` | 是 |

- [体验 `intrinsic` 布局（默认）](https://image-legacy-component.nextjs.gallery/layout-intrinsic)
  - 使用 `intrinsic` 时，图片在较小视口中缩小，但在较大视口中保持原始尺寸。
- [体验 `fixed` 布局](https://image-legacy-component.nextjs.gallery/layout-fixed)
  - 使用 `fixed` 时，图片尺寸不随视口变化（不具有响应式行为），类似于原生 `img` 元素。
- [体验 `responsive` 布局](https://image-legacy-component.nextjs.gallery/layout-responsive)
  - 使用 `responsive` 时，图片在较小视口中缩小，在较大视口中放大。
  - 确保父元素的样式表中使用 `display: block`。
- [体验 `fill` 布局](https://image-legacy-component.nextjs.gallery/layout-fill)
  - 使用 `fill` 时，若父元素采用相对定位，图片的宽高都会拉伸至父元素的尺寸。
  - 通常与 [`objectFit`](#objectfit) 属性配合使用。
  - 确保父元素的样式表中具有 `position: relative`。
- [体验背景图片](https://image-legacy-component.nextjs.gallery/background)

### loader {#loader}

用于解析 URL 的自定义函数。在 Image 组件中将 loader 设置为属性，会覆盖 [`next.config.js` 的 `images` 部分](#loader-configuration)中定义的默认 loader。

`loader` 是一个返回图片 URL 字符串的函数，接收以下参数：

- [`src`](#src)
- [`width`](#width)
- [`quality`](#quality)

以下是使用自定义 loader 的示例：

```js
import Image from 'next/legacy/image'

const myLoader = ({ src, width, quality }) => {
  return `https://example.com/${src}?w=${width}&q=${quality || 75}`
}

const MyImage = (props) => {
  return (
    <Image
      loader={myLoader}
      src="me.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

### sizes {#sizes}

一个字符串，描述不同断点下图片将具有的宽度。`sizes` 的值会极大地影响使用 `layout="responsive"` 或 `layout="fill"` 的图片性能。对于使用 `layout="intrinsic"` 或 `layout="fixed"` 的图片，该属性会被忽略。

`sizes` 属性在图片性能方面有两个重要作用：

首先，浏览器使用 `sizes` 的值，从 `next/legacy/image` 自动生成的候选资源集合中确定应下载哪种尺寸的图片。浏览器做选择时尚不知道图片在页面中的尺寸，因此会选择与视口同样大或更大的图片。`sizes` 属性允许你告诉浏览器，图片实际上将比整个屏幕小。如果没有指定 `sizes` 的值，则使用默认值 `100vw`（全屏宽度）。

其次，`sizes` 的值会被解析，以精简自动生成的候选资源集合。如果 `sizes` 属性包含 `50vw` 等表示视口宽度百分比的尺寸，候选集合就会被精简，去除那些小到永远不会被需要的尺寸。

例如，若已知样式将使图片在移动设备上占满宽度、平板上采用两列布局、桌面显示器上采用三列布局，就应包含如下 `sizes` 属性：

```js
import Image from 'next/legacy/image'
const Example = () => (
  <div className="grid-element">
    <Image
      src="/example.png"
      layout="fill"
      sizes="(max-width: 768px) 100vw,
              (max-width: 1200px) 50vw,
              33vw"
    />
  </div>
)
```

上述 `sizes` 示例可能显著影响性能指标。没有 `33vw` 这一尺寸时，从服务器选取的图片宽度将达到所需的三倍。由于文件大小与宽度的平方成正比，没有 `sizes` 时，用户将下载比实际需要大九倍的图片。

进一步了解 `srcset` 与 `sizes`：

- [web.dev](https://web.dev/learn/design/responsive-images/#sizes)
- [MDN](https://developer.mozilla.org/docs/Web/HTML/Element/img#attr-sizes)

### quality {#quality}

优化后图片的质量，为 `1` 至 `100` 之间的整数，其中 `100` 表示最佳质量。默认值为 `75`。

### priority {#priority}

为 true 时，图片会被视为高优先级并[预加载](https://web.dev/preload-responsive-images/)。使用 `priority` 的图片会自动禁用懒加载。

应对任何被识别为[最大内容绘制（LCP）](https://nextjs.org/learn/seo/web-performance/lcp)元素的图片使用 `priority` 属性。不同视口尺寸可能对应不同的 LCP 元素，因此设置多张高优先级图片也可能是合理的。

仅应在图片位于首屏可见区域时使用。默认值为 `false`。

### placeholder {#placeholder}

图片加载期间使用的占位内容。可选值为 `blur` 或 `empty`，默认值为 `empty`。

当设为 `blur` 时，[ `blurDataURL`](#blurdataurl) 属性将用于占位。如果 `src` 是[静态导入](/zh-doc-nextjs/docs/pages/api-reference/components/image/#src)的对象，且导入的图片为 `.jpg`、`.png`、`.webp` 或 `.avif`，则会自动填充 `blurDataURL`。

对于动态图片，必须提供 [`blurDataURL`](#blurdataurl) 属性。[Plaiceholder](https://github.com/joe-bell/plaiceholder) 等方案可帮助生成 `base64`。

当设为 `empty` 时，图片加载期间不会显示任何占位内容，仅保留空白空间。

试一试：

- [体验 `blur` 占位效果](https://image-legacy-component.nextjs.gallery/placeholder)
- [体验使用 `blurDataURL` 属性的微光闪烁效果](https://image-legacy-component.nextjs.gallery/shimmer)
- [体验使用 `blurDataURL` 属性的纯色效果](https://image-legacy-component.nextjs.gallery/color)

## 高级属性 {#advanced-props}

某些情况下可能需要更高级的用法。`<Image />` 组件可选择接受以下高级属性。

### style {#style}

允许向底层图片元素[传递 CSS 样式](https://developer.mozilla.org/docs/Web/HTML/Element/style)。

请注意，所有 `layout` 模式都会将自身的样式应用到图片元素上，且这些自动样式优先于 `style` 属性。

还需注意，必填的 `width` 和 `height` 属性可能与样式相互影响。如果使用样式修改图片的 `width`，也必须设置 `height="auto"` 样式，否则图片将变形。

### objectFit {#objectfit}

定义使用 `layout="fill"` 时图片如何适应其父容器。

此值会传递给 `src` 图片的 [CSS object-fit 属性](https://developer.mozilla.org/docs/Web/CSS/object-fit)。

### objectPosition {#objectposition}

定义使用 `layout="fill"` 时图片在其父容器中的位置。

此值会传递给应用于图片的 [CSS object-position 属性](https://developer.mozilla.org/docs/Web/CSS/object-position)。

### onLoadingComplete {#onloadingcomplete}

图片完全加载且[占位内容](#placeholder)移除后调用的回调函数。

`onLoadingComplete` 函数接收一个参数，即包含以下属性的对象：

- [`naturalWidth`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/naturalWidth)
- [`naturalHeight`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/naturalHeight)

### loading {#loading}

图片的加载行为，默认为 `lazy`。

当设为 `lazy` 时，推迟加载图片，直到图片进入距视口一定距离（经计算确定）的范围内。

当设为 `eager` 时，立即加载图片。

[了解更多](https://developer.mozilla.org/docs/Web/HTML/Element/img#attr-loading)

### blurDataURL {#blurdataurl}

一个 [Data URL](https://developer.mozilla.org/docs/Web/HTTP/Basics_of_HTTP/Data_URIs)，在 `src` 图片成功加载之前用作占位图片。仅与 [`placeholder="blur"`](#placeholder) 结合使用时才生效。

必须是经过 base64 编码的图片。它会被放大并模糊处理，因此建议使用非常小的图片（10px 或更小）。使用较大的图片作为占位内容可能损害应用性能。

试一试：

- [体验默认的 `blurDataURL` 属性](https://image-legacy-component.nextjs.gallery/placeholder)
- [体验使用 `blurDataURL` 属性的微光闪烁效果](https://image-legacy-component.nextjs.gallery/shimmer)
- [体验使用 `blurDataURL` 属性的纯色效果](https://image-legacy-component.nextjs.gallery/color)

也可以[生成纯色 Data URL](https://png-pixel.com)，以匹配图片颜色。

### lazyBoundary {#lazyboundary}

一个字符串（语法类似于 margin 属性），用作检测视口与图片相交并触发懒[加载](#loading)的边界框。默认值为 `"200px"`。

如果图片嵌套在根文档之外的可滚动父元素中，还需要设置 [lazyRoot](#lazyroot) 属性。

[了解更多](https://developer.mozilla.org/docs/Web/API/IntersectionObserver/rootMargin)

### lazyRoot {#lazyroot}

指向可滚动父元素的 React [Ref](https://react.dev/learn/referencing-values-with-refs)。默认值为 `null`（文档视口）。

该 Ref 必须指向 DOM 元素，或者一个将 [Ref 转发](https://react.dev/reference/react/forwardRef)给底层 DOM 元素的 React 组件。

**指向 DOM 元素的示例**

```jsx
import Image from 'next/legacy/image'
import React from 'react'

const Example = () => {
  const lazyRoot = React.useRef(null)

  return (
    <div ref={lazyRoot} style={{ overflowX: 'scroll', width: '500px' }}>
      <Image lazyRoot={lazyRoot} src="/one.jpg" width="500" height="500" />
      <Image lazyRoot={lazyRoot} src="/two.jpg" width="500" height="500" />
    </div>
  )
}
```

**指向 React 组件的示例**

```jsx
import Image from 'next/legacy/image'
import React from 'react'

const Container = React.forwardRef((props, ref) => {
  return (
    <div ref={ref} style={{ overflowX: 'scroll', width: '500px' }}>
      {props.children}
    </div>
  )
})

const Example = () => {
  const lazyRoot = React.useRef(null)

  return (
    <Container ref={lazyRoot}>
      <Image lazyRoot={lazyRoot} src="/one.jpg" width="500" height="500" />
      <Image lazyRoot={lazyRoot} src="/two.jpg" width="500" height="500" />
    </Container>
  )
}
```

[了解更多](https://developer.mozilla.org/docs/Web/API/IntersectionObserver/root)

### unoptimized {#unoptimized}

为 true 时，直接提供 `src` 对应的源图片，不修改质量、尺寸或格式。默认值为 `false`。

这对无法从优化中受益的图片很有用，例如小图片（小于 1KB）、矢量图片（SVG）或动画图片（GIF）。

```js
import Image from 'next/image'

const UnoptimizedImage = (props) => {
  return <Image {...props} unoptimized />
}
```

从 Next.js 12.3.0 开始，可以通过如下配置更新 `next.config.js`，将此属性应用到所有图片：

```js filename="next.config.js"
module.exports = {
  images: {
    unoptimized: true,
  },
}
```

## 其他属性 {#other-props}

`<Image />` 组件上的其他属性将传递给底层 `img` 元素，但以下属性除外：

- `srcSet`。请改用[设备尺寸](#device-sizes)。
- `ref`。请改用 [`onLoadingComplete`](#onloadingcomplete)。
- `decoding`。其值始终为 `"async"`。

## 配置选项 {#configuration-options}

### 远程匹配模式 {#remote-patterns}

为保护应用免受恶意用户的影响，使用外部图片需要配置。这确保 Next.js 图片优化 API 只能提供来自你账户的外部图片。可使用 `next.config.js` 文件中的 `remotePatterns` 属性配置这些外部图片，如下所示：

```js filename="next.config.js"
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'example.com',
        port: '',
        pathname: '/account123/**',
        search: '',
      },
    ],
  },
}
```

> **提示**：上述示例确保 `next/legacy/image` 的 `src` 属性必须以 `https://example.com/account123/` 开头且不得包含查询字符串。其他协议、主机名、端口或不匹配的路径均会返回 400 Bad Request。

以下是在 `next.config.js` 文件的 `remotePatterns` 属性中使用带通配符的 `hostname` 的示例：

```js filename="next.config.js"
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.example.com',
        port: '',
        search: '',
      },
    ],
  },
}
```

> **提示**：上述示例确保 `next/legacy/image` 的 `src` 属性必须以 `https://img1.example.com` 或 `https://me.avatar.example.com` 或任意数量的子域名开头。不得包含端口或查询字符串。其他协议或不匹配的主机名均会返回 400 Bad Request。

`pathname` 和 `hostname` 都可以使用通配符模式，其语法如下：

- `*` 匹配单个路径段或子域名
- `**` 匹配末尾任意数量的路径段或开头任意数量的子域名

`**` 语法不适用于模式中间。

> **提示**：省略 `protocol`、`port`、`pathname` 或 `search` 时，隐含使用通配符 `**`。不推荐这样做，因为这可能让恶意行为者优化你未打算允许的 URL。

以下是在 `next.config.js` 文件的 `remotePatterns` 属性中使用 `search` 的示例：

```js filename="next.config.js"
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.example.com',
        search: '?v=1727111025337',
      },
    ],
  },
}
```

> **提示**：上述示例确保 `next/legacy/image` 的 `src` 属性必须以 `https://assets.example.com` 开头，且必须具有完全相同的查询字符串 `?v=1727111025337`。其他协议或查询字符串均会返回 400 Bad Request。

### 域名 {#domains}

> **警告**：自 Next.js 14 起弃用，改用严格的 [`remotePatterns`](#remote-patterns)，以保护应用免受恶意用户的影响。仅在你拥有该域名提供的所有内容时才使用 `domains`。

与 [`remotePatterns`](#remote-patterns) 类似，可使用 `domains` 配置提供外部图片允许使用的主机名列表。

然而，`domains` 配置不支持通配符匹配，也无法限制协议、端口或路径名。

以下是在 `next.config.js` 文件中使用 `domains` 属性的示例：

```js filename="next.config.js"
module.exports = {
  images: {
    domains: ['assets.acme.com'],
  },
}
```

### Loader 配置 {#loader-configuration}

如果想使用云服务提供商来优化图片，而不是 Next.js 内置的图片优化 API，可以在 `next.config.js` 文件中配置 `loader` 和 `path` 前缀。这样，就能在图片的 [`src`](#src) 中使用相对 URL，并自动生成对应提供商的正确绝对 URL。

```js filename="next.config.js"
module.exports = {
  images: {
    loader: 'imgix',
    path: 'https://example.com/myaccount/',
  },
}
```

#### 自定义内置图片路径 {#customizing-the-built-in-image-path}

使用默认 loader 时，`path` 设置 `next/legacy/image` 对优化图片使用的 URL。`path` 的默认值为 `/_next/image`。

```js filename="next.config.js"
module.exports = {
  images: {
    path: '/my-prefix/_next/image',
  },
}
```

使用上述示例时，`next/legacy/image` 会渲染出诸如 `/my-prefix/_next/image?url=...&w=...&q=...` 的 `src` 值。

`path` 不会改变 Next.js 提供内置图片优化服务的位置。服务器始终在 `/_next/image` 提供该服务，如果设置了 [`basePath`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/basePath/)，则会在前面加上该前缀。Next.js 不会将 `basePath` 添加到自定义 `path` 中。当修改 `path` 时，Next.js 前面的设施（如反向代理或 CDN）必须将发往该路径的请求保留相同查询字符串地路由到 `/_next/image`，如果设置了 `basePath`，则路由到 `<basePath>/_next/image`。否则这些请求会返回 `404`。

对于 `imgix`、`cloudinary` 或 `akamai` 等[内置 loader](#built-in-loaders)，`path` 则是提供商的基础 URL，且为必填项。

### 内置 Loader {#built-in-loaders}

内置支持以下图片优化云服务提供商：

- 默认：在 `next dev`、`next start` 或自定义服务器中自动生效
- [Vercel](https://vercel.com)：部署到 Vercel 时自动生效，无需配置。[了解更多](https://vercel.com/docs/image-optimization?utm_source=next-site&utm_medium=docs&utm_campaign=next-website)
- [Imgix](https://www.imgix.com)：`loader: 'imgix'`
- [Cloudinary](https://cloudinary.com)：`loader: 'cloudinary'`
- [Akamai](https://www.akamai.com)：`loader: 'akamai'`
- 自定义：`loader: 'custom'`，通过在 `next/legacy/image` 组件上实现 [`loader`](#loader) 属性使用自定义云服务提供商

如果需要其他提供商，可以在 `next/legacy/image` 上使用 [`loader`](#loader) 属性。

> 使用 [`output: 'export'`](/zh-doc-nextjs/docs/pages/guides/static-exports/) 时，无法在构建阶段优化图片，只能按需优化。要在 `output: 'export'` 下使用 `next/legacy/image`，需要使用不同于默认 loader 的其他 loader。[阅读相关讨论了解更多。](https://github.com/vercel/next.js/discussions/19065)

## 高级配置 {#advanced}

以下配置用于高级场景，通常不需要设置。如果选择配置下述属性，将覆盖未来更新中对 Next.js 默认值的任何修改。

### 设备尺寸 {#device-sizes}

如果已知用户预期使用的设备宽度，可以通过 `next.config.js` 中的 `deviceSizes` 属性指定设备宽度断点列表。当 `next/legacy/image` 组件使用 `layout="responsive"` 或 `layout="fill"` 时，会使用这些宽度，以确保针对用户设备提供合适的图片。

如果未提供配置，则使用以下默认值。

```js filename="next.config.js"
module.exports = {
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
}
```

### 图片尺寸 {#image-sizes}

可以通过 `next.config.js` 文件中的 `images.imageSizes` 属性指定图片宽度列表。这些宽度会与[设备尺寸](#device-sizes)数组合并，形成用于生成图片 [srcset](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/srcset) 的完整尺寸数组。

之所以有两个独立列表，是因为 imageSizes 只用于提供了 [`sizes`](#sizes) 属性的图片，而该属性表明图片宽度小于屏幕全宽。**因此，imageSizes 中的尺寸都应该小于 deviceSizes 中的最小尺寸。**

如果未提供配置，则使用以下默认值。

```js filename="next.config.js"
module.exports = {
  images: {
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
  },
}
```

### 接受的格式 {#acceptable-formats}

默认 [图片优化 API](#loader-configuration) 会通过请求的 `Accept` 头自动检测浏览器支持的图片格式，以确定最佳输出格式。

如果 `Accept` 头匹配了多种已配置的格式，就采用数组中第一个匹配项。因此，数组顺序很重要。如果没有匹配项（或源图片是[动画图片](#animated-images)），图片优化 API 将回退到原始图片格式。

如果未提供配置，则使用以下默认值。

```js filename="next.config.js"
module.exports = {
  images: {
    formats: ['image/webp'],
  },
}
```

可以启用 AVIF 支持，如果浏览器[不支持 AVIF](https://caniuse.com/avif)，则会回退到 src 图片的原始格式：

```js filename="next.config.js"
module.exports = {
  images: {
    formats: ['image/avif'],
  },
}
```

也可以同时启用 AVIF 和 WebP 格式。支持 AVIF 的浏览器会优先使用它，并以 WebP 作为回退格式：

```js filename="next.config.js"
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
}
```

> **提示**：
>
> - 对大多数场景，我们仍推荐使用 WebP。
> - 与 WebP 相比，AVIF 通常需要多 50% 的编码时间，但压缩后体积小 20%。这意味着图片首次请求通常更慢，后续命中缓存的请求则更快。
> - 使用多种格式时，Next.js 会分别缓存每种格式。由于不同浏览器支持的格式有所不同，会同时存储 AVIF 和 WebP 版本，因此存储需求高于单一格式。
> - 如果自行托管，并在 Next.js 前设置代理/CDN，必须配置代理转发 `Accept` 头。

## 缓存行为 {#caching-behavior}

以下介绍默认 [loader](#loader) 的缓存算法。对于其他 loader，请参考对应云服务提供商的文档。

图片在请求时动态优化并存储于 `<distDir>/cache/images` 目录。后续请求都会提供已优化的图片文件，直到过期。当请求匹配一个已缓存但已过期的文件时，会立即提供过期图片。随后，图片在后台再次优化（又称重新验证），并以新的过期时间存入缓存。

可通过读取响应头 `x-nextjs-cache`（部署到 Vercel 时为 `x-vercel-cache`）的值来判断图片缓存状态。可能的值如下：

- `MISS`：路径不在缓存中（最多发生一次，即首次访问）
- `STALE`：路径在缓存中，但已超过重新验证时间，因此将在后台更新
- `HIT`：路径在缓存中，且尚未超过重新验证时间

过期时间（更准确地说是 Max Age）由 [`minimumCacheTTL`](#minimum-cache-ttl) 配置或上游图片的 `Cache-Control` 头定义，以较大者为准。具体使用 `Cache-Control` 头的 `max-age` 值。如果同时存在 `s-maxage` 和 `max-age`，则优先使用 `s-maxage`。`max-age` 也会透传给任何下游客户端，包括 CDN 和浏览器。

- 当上游图片没有 `Cache-Control` 头或其值很小时，可以配置 [`minimumCacheTTL`](#minimum-cache-ttl) 来延长缓存时间。
- 可以配置 [`deviceSizes`](#device-sizes) 和 [`imageSizes`](#image-sizes)，减少可能生成的图片总数。
- 可以配置 [formats](#acceptable-formats)，禁用多种格式而采用单一图片格式。

### 最小缓存 TTL {#minimum-cache-ttl}

可以为缓存中的已优化图片配置生存时间（TTL），单位为秒。许多情况下，更推荐使用[静态图片导入](/zh-doc-nextjs/docs/pages/api-reference/components/image/#src)，它会自动对文件内容计算哈希，并使用长期有效的 `immutable` Cache-Control 头缓存图片。

如果未提供配置，则使用以下默认值。

```js filename="next.config.js"
module.exports = {
  images: {
    minimumCacheTTL: 14400, // 4 hours
  },
}
```

可以提高 TTL，减少重新验证次数，并可能降低成本：

```js filename="next.config.js"
module.exports = {
  images: {
    minimumCacheTTL: 2678400, // 31 days
  },
}
```

优化图片的过期时间（更准确地说是 Max Age）由 `minimumCacheTTL` 或上游图片的 `Cache-Control` 头定义，以较大者为准。

如果需要针对每张图片修改缓存行为，可以配置 [`headers`](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/headers/)，为上游图片设置 `Cache-Control` 头（例如 `/some-asset.jpg`，而不是 `/_next/image` 本身）。

目前没有使缓存失效的机制，因此最好将 `minimumCacheTTL` 保持在较低水平。否则可能需要手动修改 [`src`](#src) 属性，或删除 `<distDir>/cache/images`。

### 禁用静态导入 {#disable-static-imports}

默认行为允许导入静态文件，例如 `import icon from './icon.png'`，然后将其传递给 `src` 属性。

某些情况下，如果此功能与期望导入采用不同方式的其他插件冲突，你可能希望禁用它。

可以在 `next.config.js` 中禁用静态图片导入：

```js filename="next.config.js"
module.exports = {
  images: {
    disableStaticImages: true,
  },
}
```

### 危险地允许 SVG {#dangerously-allow-svg}

默认 [loader](#loader) 不优化 SVG 图片，原因有几个。首先，SVG 是矢量格式，可以无损调整尺寸。其次，SVG 具有许多与 HTML/CSS 相同的特性，如果没有适当的[内容安全策略（CSP）头](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/#content-security-policy)，可能导致安全漏洞。

因此，当已知 [`src`](#src) 属性指向 SVG 时，建议使用 [`unoptimized`](#unoptimized) 属性。当 `src` 以 `".svg"` 结尾时，此行为会自动启用。

不过，如果需要使用默认图片优化 API 提供 SVG 图片，可以在 `next.config.js` 中设置 `dangerouslyAllowSVG`：

```js filename="next.config.js"
module.exports = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy:
      "default-src 'self'; script-src 'none'; frame-src 'none'; sandbox;",
  },
}
```

此外，强烈建议同时设置 `contentDispositionType`，强制浏览器下载图片，以及设置 `contentSecurityPolicy`，防止图片中嵌入的脚本执行。

### `contentDispositionType` {#contentdispositiontype}

默认 [loader](#loader) 会将 [`Content-Disposition`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition#as_a_response_header_for_the_main_body) 头设为 `attachment`，以增加保护，因为该 API 可以提供任意远程图片。

默认值 `attachment` 会强制浏览器在直接访问图片时下载它。这在 [`dangerouslyAllowSVG`](#dangerously-allow-svg) 为 true 时尤其重要。

也可选择配置 `inline`，允许浏览器直接访问时渲染图片，而无需下载。

```js filename="next.config.js"
module.exports = {
  images: {
    contentDispositionType: 'inline',
  },
}
```

### 动画图片 {#animated-images}

默认 [loader](#loader) 会自动跳过动画图片的图片优化，直接提供原图。

动画文件的自动检测是尽力而为的，支持 GIF、APNG 和 WebP。如果希望明确对指定动画图片跳过图片优化，请使用 [unoptimized](#unoptimized) 属性。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `next/legacy/image` 已弃用，将在未来版本的 Next.js 中移除。请改用 `next/image`。 |
| `v13.0.0` | `next/image` 更名为 `next/legacy/image`。 |
