---
title: "Image 组件"
slug: "docs/app/api-reference/components/image"
original: "https://nextjs.org/docs/app/api-reference/components/image"
sourceHash: "1105c4ea929332ebde76ddd8428ac31d913b742ab60f530ee951e95143b5859a"
---

Next.js Image 组件扩展了 HTML 的 `<img>` 元素，可自动进行图像优化。

```jsx filename="app/page.js"
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="/profile.png"
      width={500}
      height={500}
      alt="Picture of the author"
    />
  )
}
```

## API 参考 {#reference}

### Props {#props}

支持以下 props：

| Prop | 示例 | 类型 | 状态 |
| --- | --- | --- | --- |
| [`src`](#src) | `src="/profile.png"` | 字符串 | 必填 |
| [`alt`](#alt) | `alt="Picture of the author"` | 字符串 | 必填 |
| [`width`](#width-and-height) | `width={500}` | 整数（px） | - |
| [`height`](#width-and-height) | `height={500}` | 整数（px） | - |
| [`fill`](#fill) | `fill={true}` | 布尔值 | - |
| [`loader`](#loader) | `loader={imageLoader}` | 函数 | - |
| [`sizes`](#sizes) | `sizes="(max-width: 768px) 100vw, 33vw"` | 字符串 | - |
| [`quality`](#quality) | `quality={80}` | 整数（1-100） | - |
| [`preload`](#preload) | `preload={true}` | 布尔值 | - |
| [`placeholder`](#placeholder) | `placeholder="blur"` | 字符串 | - |
| [`style`](#style) | <code v-pre>style={{objectFit: "contain"}}</code> | 对象 | - |
| [`onLoadingComplete`](#onloadingcomplete) | `onLoadingComplete={img => done())}` | 函数 | 已弃用 |
| [`onLoad`](#onload) | `onLoad={event => done())}` | 函数 | - |
| [`onError`](#onerror) | `onError(event => fail()}` | 函数 | - |
| [`loading`](#loading) | `loading="lazy"` | 字符串 | - |
| [`blurDataURL`](#blurdataurl) | `blurDataURL="data:image/jpeg..."` | 字符串 | - |
| [`unoptimized`](#unoptimized) | `unoptimized={true}` | 布尔值 | - |
| [`overrideSrc`](#overridesrc) | `overrideSrc="/seo.png"` | 字符串 | - |
| [`decoding`](#decoding) | `decoding="async"` | 字符串 | - |

#### `src` {#src}

图像的来源，可以是以下几种形式：

内部路径字符串。

```jsx
<Image src="/profile.png" />
```

绝对外部 URL（必须通过 [remotePatterns](#remotepatterns) 配置）。

```jsx
<Image src="https://example.com/profile.png" />
```

静态导入。

```jsx
import profile from './profile.png'

export default function Page() {
  return <Image src={profile} />
}
```

> **了解一下：** 出于安全考虑，使用默认[加载器](#loader)的 Image Optimization API 在获取 `src` 图像时*不会*转发请求头。
> 如果 `src` 图像需要身份验证，可以考虑使用 [unoptimized](#unoptimized) 属性禁用图像优化。

#### `alt` {#alt}

`alt` 属性用于向屏幕阅读器和搜索引擎描述图像。在图像被禁用或加载图像时发生错误的情况下，它也是替代文本。

它应包含能够替换图像、同时[不改变页面含义](https://html.spec.whatwg.org/multipage/images.html#general-guidelines)的文字。它并非用于补充图像说明，也不应重复图像上下方图注中已经提供的信息。

如果图像[仅用于装饰](https://html.spec.whatwg.org/multipage/images.html#a-purely-decorative-image-that-doesn't-add-any-information)或[并非面向用户](https://html.spec.whatwg.org/multipage/images.html#an-image-not-intended-for-the-user)，则 `alt` 属性应为空字符串（`alt=""`）。

> 进一步了解[图像无障碍指南](https://html.spec.whatwg.org/multipage/images.html#alt)。

#### `width` 和 `height` {#width-and-height}

`width` 和 `height` 属性表示图像以像素为单位的[固有尺寸](https://developer.mozilla.org/en-US/docs/Glossary/Intrinsic_Size)。这些属性用于推断正确的**宽高比**，浏览器据此为图像预留空间，避免加载时产生布局偏移。它们并不决定图像的*渲染尺寸*，后者由 CSS 控制。

```jsx
<Image src="/profile.png" width={500} height={500} />
```

除非满足以下条件之一，否则**必须**同时设置 `width` 和 `height` 属性：

- 图像通过静态导入获取。
- 图像使用了 [`fill` 属性](#fill)。

如果不知道图像的宽度和高度，我们建议使用 [`fill` 属性](#fill)。

#### `fill` {#fill}

布尔值，使图像扩展至父元素的尺寸。

```js
<Image src="/profile.png" fill={true} />
```

**定位：**

- 父元素**必须**设置 `position: "relative"`、`"fixed"` 或 `"absolute"`。
- 默认情况下，`<img>` 元素使用 `position: "absolute"`。

**图像适配（Object Fit）：**

如果没有向图像应用样式，图像会被拉伸至容器的尺寸。可以使用 `objectFit` 控制裁剪和缩放。

- `"contain"`：缩小图像使其适应容器，并保持宽高比。
- `"cover"`：图像填满容器，并被裁剪。

> 进一步了解 [`position`](https://developer.mozilla.org/en-US/docs/Web/CSS/position) 和 [`object-fit`](https://developer.mozilla.org/docs/Web/CSS/object-fit)。

#### `loader` {#loader}

用于生成图像 URL 的自定义函数。此函数接收以下参数并返回图像的 URL 字符串：

- [`src`](#src)
- [`width`](#width-and-height)
- [`quality`](#quality)

```js
'use client'

import Image from 'next/image'

const imageLoader = ({ src, width, quality }) => {
  return `https://example.com/${src}?w=${width}&q=${quality || 75}`
}

export default function Page() {
  return (
    <Image
      loader={imageLoader}
      src="me.png"
      alt="Picture of the author"
      width={500}
      height={500}
    />
  )
}
```

> **了解一下：** 使用 `onLoad` 这类接收函数的 props，需要使用[客户端组件](https://react.dev/reference/rsc/use-client)来序列化提供的函数。

或者，可以在 `next.config.js` 中使用 [loaderFile](#loaderfile) 配置应用中每个 `next/image` 实例，无需传入 prop。

`next.config.js` 中大多数 `images` 选项用于配置内置的 Image Optimization API，不适用于由自定义加载器提供的图像。这包括与安全有关的 [`images.remotePatterns`](#remotepatterns)、[`images.localPatterns`](#localpatterns)、[`images.dangerouslyAllowLocalIP`](#dangerouslyallowlocalip)、[`images.dangerouslyAllowSVG`](#dangerouslyallowsvg)、[`images.contentDispositionType`](#contentdispositiontype) 和 [`images.contentSecurityPolicy`](#contentsecuritypolicy)。加载器需要自行实现类似的保护措施。

#### `sizes` {#sizes}

定义图像在不同断点下的尺寸。浏览器用它从生成的 `srcset` 中选择最合适的尺寸。

```jsx
import Image from 'next/image'

export default function Page() {
  return (
    <div className="grid-element">
      <Image
        fill
        src="/example.png"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  )
}
```

以下情况应使用 `sizes`：

- 图像使用 [`fill`](#fill) prop。
- 通过 CSS 使图像具有响应式布局。

如果未提供 `sizes`，浏览器会假定图像与视口一样宽（`100vw`）。这可能导致下载不必要的大图像。

此外，`sizes` 会影响 `srcset` 的生成方式：

- 对具有 `width` 的图像，不使用 `sizes`：Next.js 生成有限的 `srcset`（例如 1x、2x），适用于固定尺寸图像。
- 对 `fill` 图像，不使用 `sizes`：Next.js 仅根据 [`deviceSizes`](#devicesizes) 生成 `srcset`，就像图像横跨整个视口一样。
- 使用 `sizes`：Next.js 生成完整的 `srcset`（例如 640w、750w 等），针对响应式布局进行优化。

> 在 [web.dev](https://web.dev/learn/design/responsive-images/#sizes) 和 [MDN](https://developer.mozilla.org/docs/Web/HTML/Element/img#sizes) 上进一步了解 `srcset` 和 `sizes`。

#### `quality` {#quality}

`1` 到 `100` 之间的整数，用于设置优化后图像的质量。较高的值会增加文件大小和视觉保真度；较低的值会减小文件大小，但可能影响清晰度。

```jsx
// Default quality is 75
<Image quality={75} />
```

如果已在 `next.config.js` 中配置 [qualities](#qualities)，不在列表中的值会被转换为最接近的允许值。例如，配置 `qualities: [50, 75, 100]` 时，`quality` 为 `80` 的请求将以 `75` 的质量提供。开发环境会记录一条警告，以便你将该值添加到允许列表中。

> **了解一下：** 如果原始图像本身质量较低，设置较高的质量值会增加文件大小，但并不会改善图像观感。

#### `style` {#style}

允许向底层图像元素传入 CSS 样式。

```jsx
const imageStyle = {
  borderRadius: '50%',
  border: '1px solid #fff',
  width: '100px',
  height: 'auto',
}

export default function ProfileImage() {
  return <Image src="..." style={imageStyle} />
}
```

> **了解一下：** 如果使用 `style` prop 设置自定义宽度，请确保同时设置 `height: 'auto'` 来保留图像的宽高比。

#### `preload` {#preload}

布尔值，表示是否预加载图像。

```jsx
// Default preload is false
<Image preload={false} />
```

- `true`：通过在 `<head>` 中插入 `<link>`，[预加载](https://web.dev/preload-responsive-images/)图像。
- `false`：不预加载图像。

**何时使用：**

对于已知是[最大内容绘制（LCP）](https://nextjs.org/learn/seo/web-performance/lcp)元素的图像（例如首屏主视觉图），如果希望浏览器在发现 `<body>` 中的 `<img>` 元素之前便开始加载它，请使用 `preload`。

**何时不使用：**

- 多张图像可能随视口变化而成为[最大内容绘制（LCP）](https://nextjs.org/learn/seo/web-performance/lcp)元素时。
- 使用 `loading` 属性时。

`preload` 不会设置获取优先级。单独使用时，图像及其预加载提示使用浏览器的默认优先级。如果同时设置 [`fetchPriority`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/fetchPriority)，Next.js 会将其值同时传递给 `<img>` 元素和预加载提示。因此，如果图像还需要优先于其他请求加载，可以组合使用 `preload` 与 `fetchPriority="high"`。

大多数情况下，可以对首屏图像使用 [`loading="eager"`](#loading) 禁用懒加载。添加 [`fetchPriority="high"`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/fetchPriority) 可请求浏览器优先获取此图像，而不是其他图像。仅设置 `fetchPriority` 并不会禁用懒加载。

React 也可能在服务器渲染期间自动预加载立即加载的图像。进一步了解 [React 的图像预加载行为](https://react.dev/reference/react-dom/components/img#controlling-image-preloading-during-server-rendering)。

#### `priority` {#priority}

从 Next.js 16 开始，`priority` 属性已弃用。使用 [`preload`](#preload) 保持相同的预加载行为；如果仅需禁用懒加载，则使用 [`loading="eager"`](#loading)。

#### `loading` {#loading}

控制图像何时开始加载。

```jsx
// Defaults to lazy
<Image loading="lazy" />
```

- `lazy`：推迟加载图像，直至图像与视口之间的距离达到计算出的阈值。
- `eager`：立即加载图像，不受其在页面中位置的影响。

仅在希望确保图像立即加载时使用 `eager`。

> 进一步了解 [`loading` 属性](https://developer.mozilla.org/docs/Web/HTML/Element/img#loading)。

#### `placeholder` {#placeholder}

指定图像加载期间使用的占位图，从而改善用户感知到的加载性能。

```jsx
// defaults to empty
<Image placeholder="empty" />
```

- `empty`：图像加载期间不使用占位图。
- `blur`：使用图像的模糊版本作为占位图，必须与 [`blurDataURL`](#blurdataurl) 属性一起使用。
- `data:image/...`：使用 [Data URL](https://developer.mozilla.org/docs/Web/HTTP/Basics_of_HTTP/Data_URIs) 作为占位图。

**示例：**

- [`blur` 占位图](https://image-component.nextjs.gallery/placeholder)
- [通过 Data URL 形式的 `placeholder` prop 实现流光效果](https://image-component.nextjs.gallery/shimmer)
- [通过 `blurDataURL` prop 实现色彩效果](https://image-component.nextjs.gallery/color)

> 进一步了解 [`placeholder` 属性](https://developer.mozilla.org/docs/Web/HTML/Element/img#placeholder)。

#### `blurDataURL` {#blurdataurl}

用于在图像成功加载前作为占位图的 [Data URL](https://developer.mozilla.org/docs/Web/HTTP/Basics_of_HTTP/Data_URIs)。可以自动设置，也可以与 [`placeholder="blur"`](#placeholder) 属性配合使用。

```jsx
<Image placeholder="blur" blurDataURL="..." />
```

图像会自动放大并模糊，因此建议使用很小的图像（10px 或更小）。

**自动设置**

如果 `src` 是对 `jpg`、`png`、`webp` 或 `avif` 文件的静态导入，会自动添加 `blurDataURL`，但动态图像除外。

**手动设置**

如果图像是动态获得的或远程图像，必须自行提供 `blurDataURL`。可以使用以下工具来生成：

- [在线工具，例如 png-pixel.com](https://png-pixel.com)
- [库，例如 Plaiceholder](https://github.com/joe-bell/plaiceholder)

较大的 blurDataURL 可能影响性能，因此请保持它小巧、简单。

**示例：**

- [默认 `blurDataURL` prop](https://image-component.nextjs.gallery/placeholder)
- [通过 `blurDataURL` prop 实现色彩效果](https://image-component.nextjs.gallery/color)

#### `onLoad` {#onload}

在图像完全加载且[占位图](#placeholder)已移除后调用的回调函数。

```jsx
<Image onLoad={(e) => console.log(e.target.naturalWidth)} />
```

回调函数调用时会接收一个参数，即事件，其 `target` 引用底层 `<img>` 元素。

> **了解一下：** 使用 `onLoad` 等接收函数的 props，需要使用[客户端组件](https://react.dev/reference/rsc/use-client)来序列化提供的函数。

#### `onError` {#onerror}

图像加载失败时调用的回调函数。

```jsx
<Image onError={(e) => console.error(e.target.id)} />
```

> **了解一下：** 使用 `onError` 等接收函数的 props，需要使用[客户端组件](https://react.dev/reference/rsc/use-client)来序列化提供的函数。

#### `unoptimized` {#unoptimized}

布尔值，表示是否跳过 Image Optimization API，原样提供图像。对于无法从优化中受益的图像，此选项很有用，例如小图像（小于 1KB）、矢量图像（SVG）或动态图像（GIF）。

```js
import Image from 'next/image'

const UnoptimizedImage = (props) => {
  // Default is false
  return <Image {...props} unoptimized />
}
```

- `true`：直接提供来自 `src` 的源图像，不改变质量、尺寸或格式。
- `false`：优化源图像。

从 Next.js 12.3.0 开始，可以通过使用以下配置更新 `next.config.js`，为所有图像设置此 prop：

```js filename="next.config.js"
module.exports = {
  images: {
    unoptimized: true,
  },
}
```

`next.config.js` 中大多数 `images` 选项用于配置内置 Image Optimization API，不适用于未经优化的图像。这包括 [`contentDispositionType`](#contentdispositiontype) 和 [`contentSecurityPolicy`](#contentsecuritypolicy)。

#### `overrideSrc` {#overridesrc}

向 `<Image>` 组件提供 `src` prop 时，会为生成的 `<img>` 自动生成 `srcset` 和 `src` 属性。

```jsx filename="input.js"
<Image src="/profile.jpg" />
```

```html filename="output.html"
<img
  srcset="
    /_next/image?url=%2Fprofile.jpg&w=640&q=75 1x,
    /_next/image?url=%2Fprofile.jpg&w=828&q=75 2x
  "
  src="/_next/image?url=%2Fprofile.jpg&w=828&q=75"
/>
```

某些情况下，不希望自动生成 `src` 属性，而希望通过 `overrideSrc` prop 覆盖它。

例如，将现有网站从 `<img>` 升级到 `<Image>` 时，出于 SEO 考虑（例如图像排名或避免重新抓取），可能希望维持原有 `src` 属性。

```jsx filename="input.js"
<Image src="/profile.jpg" overrideSrc="/override.jpg" />
```

```html filename="output.html"
<img
  srcset="
    /_next/image?url=%2Fprofile.jpg&w=640&q=75 1x,
    /_next/image?url=%2Fprofile.jpg&w=828&q=75 2x
  "
  src="/override.jpg"
/>
```

#### `decoding` {#decoding}

向浏览器提供提示，表示在呈现其他内容更新之前是否需要等待图像解码完成。

```jsx
// Default is async
<Image decoding="async" />
```

- `async`：异步解码图像，允许在解码完成前渲染其他内容。
- `sync`：同步解码图像，使之与其他内容一起原子化呈现。
- `auto`：无偏好。由浏览器选择最佳方式。

> 进一步了解 [`decoding` 属性](https://developer.mozilla.org/docs/Web/HTML/Element/img#decoding)。

### 其他 Props {#other-props}

`<Image />` 组件上的其他属性会传给底层 `img` 元素，但以下属性除外：

- `srcSet`：请改用[设备尺寸](#devicesizes)。

### 已弃用的 props {#deprecated-props}

#### `onLoadingComplete` {#onloadingcomplete}

> **警告：** Next.js 14 中已弃用，请改用 [`onLoad`](#onload)。

在图像完全加载且[占位图](#placeholder)已移除后调用的回调函数。

回调函数调用时会接收一个参数，即对底层 `<img>` 元素的引用。

```jsx
'use client'

<Image onLoadingComplete={(img) => console.log(img.naturalWidth)} />
```

> **了解一下：** 使用 `onLoadingComplete` 等接收函数的 props，需要使用[客户端组件](https://react.dev/reference/rsc/use-client)来序列化提供的函数。

### 配置选项 {#configuration-options}

可以在 `next.config.js` 中配置 Image 组件。支持以下选项：

#### `localPatterns` {#localpatterns}

在 `next.config.js` 文件中使用 `localPatterns`，允许优化特定本地路径的图像，并阻止其他所有路径。

```js filename="next.config.js"
module.exports = {
  images: {
    localPatterns: [
      {
        pathname: '/assets/images/**',
        search: '',
      },
    ],
  },
}
```

上述示例确保 `next/image` 的 `src` 属性必须以 `/assets/images/` 开头，并且不能带查询字符串。尝试优化任何其他路径都将返回 `400` Bad Request 错误。

> **了解一下：** 省略 `search` 属性将允许任意查询参数，这可能让恶意用户优化非预期的 URL。建议尝试使用具体值，例如 `search: '?v=2'`，以确保精确匹配。

#### `remotePatterns` {#remotepatterns}

在 `next.config.js` 文件中使用 `remotePatterns`，允许提供来自指定外部路径的图像，并阻止所有其他路径。这样能确保仅提供来自你自己账户的外部图像。

```js filename="next.config.js"
module.exports = {
  images: {
    remotePatterns: [new URL('https://example.com/account123/**')],
  },
}
```

也可以使用对象配置 `remotePatterns`：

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

上述示例确保 `next/image` 的 `src` 属性必须以 `https://example.com/account123/` 开头，并且不能带查询字符串。任何其他协议、主机名、端口或不匹配的路径都会返回 `400` Bad Request。

**通配符模式：**

`pathname` 和 `hostname` 均可使用通配符模式，语法如下：

- `*`：匹配单个路径段或子域名。
- `**`：匹配末尾任意数量的路径段，或开头任意数量的子域名。此语法不适用于模式中间。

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

这允许 `image.example.com` 等子域名。查询字符串和自定义端口仍被阻止。

> **了解一下：** 省略 `protocol`、`port`、`pathname` 或 `search` 时，隐式使用通配符 `**`。不建议这么做，因为可能让恶意用户优化非预期的 URL。

**查询字符串：**

也可使用 `search` 属性限制查询字符串：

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

上述示例确保 `next/image` 的 `src` 属性必须以 `https://assets.example.com` 开头，并且具有完全匹配的查询字符串 `?v=1727111025337`。其他任何协议或查询字符串都会返回 `400` Bad Request。

请注意，如果符合 `remotePatterns` 的远程图像服务器返回重定向，会跟随这一重定向，而不会针对重定向后的地址再次验证 `remotePatterns`。可以通过配置 [maximumRedirects](#maximumredirects) 来减少或禁用重定向。

#### `loaderFile` {#loaderfile}

`loaderFile` 允许使用自定义图像优化服务替代 Next.js。

```js filename="next.config.js"
module.exports = {
  images: {
    loader: 'custom',
    loaderFile: './my/image/loader.js',
  },
}
```

路径必须相对于项目根目录。文件必须默认导出一个返回 URL 字符串的函数：

```js filename="my/image/loader.js"
'use client'

export default function myImageLoader({ src, width, quality }) {
  return `https://example.com/${src}?w=${width}&q=${quality || 75}`
}
```

**示例：**

- [自定义图像加载器配置](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/images/#example-loader-configuration)

> 或者，可以使用 [`loader` prop](#loader) 配置每个 `next/image` 实例。

#### `path` {#path}

`path` 设置 `next/image` 用于优化后图像的 URL。`path` 默认值为 `/_next/image`。

```js filename="next.config.js"
module.exports = {
  images: {
    path: '/my-prefix/_next/image',
  },
}
```

使用上述示例时，`next/image` 会渲染类似 `/my-prefix/_next/image?url=...&w=...&q=...` 的 `src` 值。

`path` 并不会改变 Next.js 提供 Image Optimization API 的位置。服务器始终在 `/_next/image` 提供该 API，如果设置了 [`basePath`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/basePath/)，则加上该前缀。Next.js 不会将 `basePath` 添加到自定义 `path` 中。更改 `path` 后，位于 Next.js 前方的反向代理或 CDN 等组件必须将这个路径的请求转发到 `/_next/image`，保留相同的查询字符串；如果设置了 `basePath`，则转发到 `<basePath>/_next/image`。否则这些请求会返回 `404`。

#### `deviceSizes` {#devicesizes}

`deviceSizes` 允许指定一组设备宽度断点。当 `next/image` 组件使用 [`sizes`](#sizes) prop，或使用没有 `sizes` 的 [`fill`](#fill) prop 时，会使用这些宽度来确保为用户的设备提供正确尺寸的图像。

如果没有提供配置，则使用如下默认值：

```js filename="next.config.js"
module.exports = {
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
}
```

#### `imageSizes` {#imagesizes}

`imageSizes` 允许指定一组图像宽度。这些宽度与[设备尺寸](#devicesizes)数组合并，构成用于生成图像 [srcset](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/srcset) 的完整尺寸数组。

如果没有提供配置，则使用如下默认值：

```js filename="next.config.js"
module.exports = {
  images: {
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
  },
}
```

`imageSizes` 仅用于提供 [`sizes`](#sizes) prop 的图像，该 prop 表示图像宽度小于屏幕全宽。因此，`imageSizes` 中的尺寸都应小于 `deviceSizes` 中的最小尺寸。

#### `qualities` {#qualities}

`qualities` 允许指定一组图像质量值。

如果没有提供配置，则使用如下默认值：

```js filename="next.config.js"
module.exports = {
  images: {
    qualities: [75],
  },
}
```

> **了解一下：** 从 Next.js 16 开始，此字段为必需项，因为不受限制的访问可能让恶意用户优化比预期更多种质量的图像。

可以向允许列表中添加更多图像质量值，例如：

```js filename="next.config.js"
module.exports = {
  images: {
    qualities: [25, 50, 75, 100],
  },
}
```

上述示例只允许四种质量：25、50、75 和 100。

如果 [`quality`](#quality) prop 不匹配数组中的值，会使用最接近的允许值。

如果直接访问 REST API 时提供的质量与数组中的值不匹配，服务器将返回 400 Bad Request 响应。

#### `formats` {#formats}

`formats` 允许指定要使用的图像格式列表。

```js filename="next.config.js"
module.exports = {
  images: {
    // Default
    formats: ['image/webp'],
  },
}
```

Next.js 会通过请求的 `Accept` 头自动检测浏览器支持的图像格式，以确定最佳输出格式。

如果 `Accept` 头匹配多个已配置的格式，将使用数组中第一个匹配项。因此，数组顺序很重要。如果没有匹配项（或源图像是动态图像），则使用原图的格式。

可以启用 AVIF 支持。如果浏览器[不支持 AVIF](https://caniuse.com/avif)，则回退到 src 图像的原始格式：

```js filename="next.config.js"
module.exports = {
  images: {
    formats: ['image/avif'],
  },
}
```

还可以同时启用 AVIF 和 WebP 格式。支持 AVIF 的浏览器将优先使用 AVIF，并以 WebP 作为后备：

```js filename="next.config.js"
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
}
```

> **了解一下：**
>
> - 大多数场景下，我们仍推荐使用 WebP。
> - AVIF 编码通常比 WebP 多花 50% 的时间，但压缩后的体积小 20%。因此，首次请求图像通常会更慢，而后续命中缓存的请求会更快。
> - 使用多种格式时，Next.js 会分别缓存每种格式。与使用单一格式相比，这会增加存储需求，因为针对不同浏览器的支持情况，AVIF 和 WebP 版本都会被保存。
> - 如果自行托管 Next.js 且前面有代理或 CDN，必须配置代理以转发 `Accept` 头。

#### `minimumCacheTTL` {#minimumcachettl}

`minimumCacheTTL` 允许配置缓存中优化后图像的存活时间（TTL），以秒为单位。许多情况下，更适合使用[静态图像导入](/zh-doc-nextjs/docs/app/getting-started/images/#local-images)，它会自动对文件内容计算哈希值，并使用带 `immutable` 的长期 `Cache-Control` 头缓存图像。

如果没有提供配置，则使用如下默认值。

```js filename="next.config.js"
module.exports = {
  images: {
    minimumCacheTTL: 14400, // 4 hours
  },
}
```

可以增大 TTL 来减少重新验证次数，并可能降低成本：

```js filename="next.config.js"
module.exports = {
  images: {
    minimumCacheTTL: 2678400, // 31 days
  },
}
```

优化后图像的过期时间（更确切地说是 Max Age）取决于 `minimumCacheTTL` 或上游图像 `Cache-Control` 头，取两者中的较大值。

如果需要针对单张图像更改缓存行为，可以配置 [`headers`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/)，为上游图像设置 `Cache-Control` 头（例如 `/some-asset.jpg`，而不是 `/_next/image` 本身）。

目前没有使缓存失效的机制，因此最好保持较低的 `minimumCacheTTL`。否则可能需要手动更改 [`src`](#src) prop，或删除缓存文件 `<distDir>/cache/images`。

#### `disableStaticImages` {#disablestaticimages}

`disableStaticImages` 允许禁用静态图像导入。

默认行为允许导入静态文件，例如 `import icon from './icon.png'`，再传给 `src` 属性。某些情况下，如果该功能与预期导入行为不同的其他插件发生冲突，可能希望禁用它。

可以在 `next.config.js` 中禁用静态图像导入：

```js filename="next.config.js"
module.exports = {
  images: {
    disableStaticImages: true,
  },
}
```

#### `maximumRedirects` {#maximumredirects}

默认的图像优化加载器在获取本地或远程图像时，最多跟随 3 次 HTTP 重定向。

```js filename="next.config.js"
module.exports = {
  images: {
    maximumRedirects: 3,
  },
}
```

为方便使用，这些重定向无需满足 [remotePatterns](#remotepatterns)。

可以配置获取图像时跟随重定向的次数。将值设置为 `0` 可禁止跟随重定向。

```js filename="next.config.js"
module.exports = {
  images: {
    maximumRedirects: 0,
  },
}
```

#### `maximumDiskCacheSize` {#maximumdiskcachesize}

默认的图像优化加载器会将优化后的图像写入磁盘，从而使后续请求更快地从磁盘缓存获得响应。

可以配置最大磁盘缓存大小（以字节为单位），例如 500 MB：

```js filename="next.config.js"
module.exports = {
  images: {
    maximumDiskCacheSize: 500_000_000,
  },
}
```

也可以将值设为 `0`，完全禁用磁盘缓存。

```js filename="next.config.js"
module.exports = {
  images: {
    maximumDiskCacheSize: 0,
  },
}
```

如果没有配置值，默认行为是在启动时检查一次当前可用磁盘空间，并使用其中的 50%。

当磁盘缓存超过配置的大小时，会删除最近最少使用的优化后图像，直到缓存大小重新降至上限以下。

或者，可以通过 [`cacheHandler`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath/) 实现自己的缓存处理器，此时会忽略 `maximumDiskCacheSize` 配置。

#### `maximumResponseBody` {#maximumresponsebody}

默认的图像优化加载器会获取大小不超过 50 MB 的源图像。

```js filename="next.config.js"
module.exports = {
  images: {
    maximumResponseBody: 50_000_000,
  },
}
```

如果确认所有源图像都较小，可以将此值减小至例如 5 MB，以保护内存受限的服务器。

```js filename="next.config.js"
module.exports = {
  images: {
    maximumResponseBody: 5_000_000,
  },
}
```

#### `dangerouslyAllowLocalIP` {#dangerouslyallowlocalip}

在少数情况下，例如在私有网络中自行托管 Next.js 时，可能需要允许优化同一网络中本地 IP 地址提供的图像。对于大多数用户，不建议启用该功能，因为它可能让恶意用户访问内部网络中的内容。

默认值为 false。

```js filename="next.config.js"
module.exports = {
  images: {
    dangerouslyAllowLocalIP: false,
  },
}
```

如果确实需要优化托管在本地网络其他位置的远程图像，可以将值设为 true。

```js filename="next.config.js"
module.exports = {
  images: {
    dangerouslyAllowLocalIP: true,
  },
}
```

当在使用分视 DNS（split-horizon DNS）的 VPC 中托管 Next.js 并收到 400 Bad Request 状态时，可能需要此设置。只有在充分了解 SSRF 风险后才应启用。

#### `dangerouslyAllowSVG` {#dangerouslyallowsvg}

Next.js 从不调整 SVG 图像的大小或压缩 SVG。SVG 是矢量格式，意味着浏览器可以无损调整图像大小，无需在服务器端进行栅格化。

SVG 支持许多与 HTML/CSS 相同的功能，包括内联 `<script>` 标签。使用默认[加载器](#loader)的 Image Optimization API 会通过应用的同一域名提供图像。如果不受信任的 SVG 在应用源（origin）下提供，而未设置适当的 [`contentDispositionType`](#contentdispositiontype) 和 [内容安全策略（CSP）](#contentsecuritypolicy) 响应头，就可能引入漏洞。

当 [`src`](#src) prop 为 SVG 时，我们建议使用 [`unoptimized`](#unoptimized) prop，而不是 `dangerouslyAllowSVG`。当 `src` 以 `".svg"` 结尾时，此行为会自动启用。

```jsx
<Image src="/my-image.svg" unoptimized />
```

这会跳过 Image Optimization API，直接从源地址提供 SVG。

使用 [`unoptimized`](#unoptimized) 时，Next.js 不会通过你的域名代理不受信任的远程图像。由于[同源策略](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy)的作用，这降低了 [XSS 风险](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS)。不得从自己的域名提供不受信任的 SVG。

如果无法使用 [`unoptimized`](#unoptimized) prop，且已了解相关风险，可以通过 `dangerouslyAllowSVG: true` 在 Image Optimization API 中启用 SVG 透传。SVG 将通过你的域名进行代理，而不对其内容作任何修改。

使用 `dangerouslyAllowSVG` 时，强烈建议保留默认的 `contentDispositionType: 'attachment'`，以强制浏览器下载图像，同时保留默认的 [`contentSecurityPolicy`](#contentsecuritypolicy)，避免图像中嵌入的脚本执行。

```js filename="next.config.js"
module.exports = {
  images: {
    dangerouslyAllowSVG: true,
  },
}
```

`dangerouslyAllowSVG` 的默认值为 `false`。

#### `contentDispositionType` {#contentdispositiontype}

`contentDispositionType` 允许配置 [`Content-Disposition`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition) 响应头。

默认值为 `attachment`，直接访问图像时会强制浏览器下载。当 [`dangerouslyAllowSVG`](#dangerouslyallowsvg) 为 true 时，这一点尤其重要，因为该 API 可以提供任意远程图像。

也可以选择配置 `inline`，允许浏览器直接访问图像时渲染它而不是下载。

```js filename="next.config.js"
module.exports = {
  images: {
    contentDispositionType: 'inline',
  },
}
```

此选项仅适用于 Image Optimization API，不适用于 [`unoptimized`](#unoptimized) 图像或使用自定义 [`loader`](#loader) 的图像。

#### `contentSecurityPolicy` {#contentsecuritypolicy}

`contentSecurityPolicy` 允许为图像配置 [`Content-Security-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) 响应头。

默认值确保通过 [`dangerouslyAllowSVG`](#dangerouslyallowsvg) 提供的 SVG 文件，在未使用 [`contentDispositionType: 'attachment'`](#contentdispositiontype) 而被直接访问时，不会执行脚本或包含 iframe。

```js filename="next.config.js"
module.exports = {
  images: {
    contentSecurityPolicy: "script-src 'none'; frame-src 'none'; sandbox;", // default value
  },
}
```

可以配置更严格的策略，例如，将图像、样式和字体等其他资源也限制在应用的同源范围内：

```js filename="next.config.js"
module.exports = {
  images: {
    contentSecurityPolicy:
      "default-src 'self'; script-src 'none'; frame-src 'none'; sandbox;",
  },
}
```

此选项仅适用于 Image Optimization API，不适用于 [`unoptimized`](#unoptimized) 图像或使用自定义 [`loader`](#loader) 的图像。

### 已弃用的配置选项 {#deprecated-configuration-options}

#### `domains` {#domains}

> **警告：** 从 Next.js 14 开始已弃用，推荐使用严格的 [`remotePatterns`](#remotepatterns)，以保护应用免受恶意用户影响。

与 [`remotePatterns`](#remotepatterns) 类似，`domains` 配置可用于提供允许的外部图像主机名列表。但 `domains` 配置不支持通配符模式匹配，也无法限制协议、端口或路径名。

由于大多数远程图像服务器由多个租户共享，使用 `remotePatterns` 更安全，可确保只优化预期的图像。

以下是 `next.config.js` 文件中 `domains` 属性的示例：

```js filename="next.config.js"
module.exports = {
  images: {
    domains: ['assets.acme.com'],
  },
}
```

## 函数 {#functions}

### `getImageProps` {#getimageprops}

可以使用 `getImageProps` 函数获取原本会传给底层 `<img>` 元素的 props，转而将它们传给其他组件、样式、canvas 等。

```jsx
import { getImageProps } from 'next/image'

const { props } = getImageProps({
  src: 'https://example.com/image.jpg',
  alt: 'A scenic mountain view',
  width: 1200,
  height: 800,
})

function ImageWithCaption() {
  return (
    <figure>
      <img {...props} />
      <figcaption>A scenic mountain view</figcaption>
    </figure>
  )
}
```

由于这种方式也避免调用 React 的 `useState()`，因此可能带来更好的性能，但不能与 [`placeholder`](#placeholder) prop 一起使用，因为占位图永远不会被移除。

## 已知浏览器问题 {#known-browser-bugs}

`next/image` 组件使用浏览器原生[懒加载](https://caniuse.com/loading-lazy-attr)，在 Safari 15.4 之前的旧版浏览器中可能回退为立即加载。使用渐进模糊占位图时，Safari 12 之前的旧版浏览器会回退为空占位图。在样式中将 `width`/`height` 设为 `auto` 时，Safari 15 之前不支持[保留宽高比](https://caniuse.com/mdn-html_elements_img_aspect_ratio_computed_from_attributes)的旧版浏览器可能产生[布局偏移](https://web.dev/cls/)。更多详细信息请参见[此 MDN 视频](https://www.youtube.com/watch?v=4-d_SoCHeWE)。

- [Safari 15 - 16.3](https://bugs.webkit.org/show_bug.cgi?id=243601) 在加载期间会显示灰色边框。Safari 16.4 [修复了这一问题](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/#:`:text=Now%20in%20Safari%2016.4%2C%20a%20gray%20line%20no%20longer%20appears%20to%20mark%20the%20space%20where%20a%20lazy%2Dloaded%20image%20will%20appear%20once%20it%E2%80%99s%20been%20loaded.)。可能的解决办法：
  - 使用 CSS `@supports (font: -apple-system-body) and (-webkit-appearance: none) { img[loading="lazy"] { clip-path: inset(0.6px) } }`
  - 如果图像位于首屏，使用 [`loading="eager"`](#loading)。
- [Firefox 67+](https://bugzilla.mozilla.org/show_bug.cgi?id=1556156) 在加载期间显示白色背景。可能的解决办法：
  - 启用 [AVIF `formats`](#formats)。
  - 使用 [`placeholder`](#placeholder)。

## 示例 {#examples}

### 设置图像样式 {#styling-images}

为 Image 组件设置样式与为普通 `<img>` 元素设置样式类似，但有一些准则需要注意：

使用 `className` 或 `style`，而不是 `styled-jsx`。大多数情况下我们建议使用 `className` prop。可以是导入的 [CSS Module](/zh-doc-nextjs/docs/app/getting-started/css/)、[全局样式表](/zh-doc-nextjs/docs/app/getting-started/css/#global-css) 等。

```jsx
import styles from './styles.module.css'

export default function MyImage() {
  return <Image className={styles.image} src="/my-image.png" alt="My Image" />
}
```

还可以使用 `style` prop 设置内联样式。

```jsx
export default function MyImage() {
  return (
    <Image style={{ borderRadius: '8px' }} src="/my-image.png" alt="My Image" />
  )
}
```

使用 `fill` 时，父元素必须通过 `position: relative`、`fixed` 或 `absolute` 定位。图像本身使用 `position: absolute`，所以根据最近的已定位祖先元素确定尺寸。

```jsx
<div style={{ position: 'relative' }}>
  <Image fill src="/my-image.png" alt="My Image" />
</div>
```

不能使用 [styled-jsx](/zh-doc-nextjs/docs/app/guides/css-in-js/)，因为它的作用域限于当前组件（除非将样式标记为 `global`）。

### 使用静态导出的响应式图像 {#responsive-images-with-a-static-export}

导入静态图像时，Next.js 根据文件自动设置宽度和高度。可以通过设置样式，使图像具有响应式布局：

:::info[原文图例]
响应式图像填满父容器的宽度和高度。 [查看原文中的图例（含浅色、深色版本）](https://nextjs.org/docs/app/api-reference/components/image#responsive-images-with-a-static-export)。
:::

```jsx
import Image from 'next/image'
import mountains from '../public/mountains.jpg'

export default function Responsive() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Image
        alt="Mountains"
        // Importing an image will
        // automatically set the width and height
        src={mountains}
        sizes="100vw"
        // Make the image display full width
        // and preserve its aspect ratio
        style={{
          width: '100%',
          height: 'auto',
        }}
      />
    </div>
  )
}
```

### 使用远程 URL 的响应式图像 {#responsive-images-with-a-remote-url}

如果源图像是动态获得的或远程 URL，则必须提供 width 和 height props，让 Next.js 计算宽高比：

```jsx filename="components/page.js"
import Image from 'next/image'

export default function Page({ photoUrl }) {
  return (
    <Image
      src={photoUrl}
      alt="Picture of the author"
      sizes="100vw"
      style={{
        width: '100%',
        height: 'auto',
      }}
      width={500}
      height={300}
    />
  )
}
```

试试看：

- [演示响应视口的图像](https://image-component.nextjs.gallery/responsive)

### 使用 `fill` 的响应式图像 {#responsive-image-with-fill}

如果不知道图像的宽高比，可以添加 [`fill` prop](#fill)，并将 `objectFit` prop 设为 `cover`。这样图像就会填满父容器的整个宽度。

:::info[原文图例]
图像网格填满父容器的宽度。 [查看原文中的图例（含浅色、深色版本）](https://nextjs.org/docs/app/api-reference/components/image#responsive-image-with-fill)。
:::

```jsx
import Image from 'next/image'
import mountains from '../public/mountains.jpg'

export default function Fill() {
  return (
    <div
      style={{
        display: 'grid',
        gridGap: '8px',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, auto))',
      }}
    >
      <div style={{ position: 'relative', width: '400px' }}>
        <Image
          alt="Mountains"
          src={mountains}
          fill
          sizes="(min-width: 808px) 50vw, 100vw"
          style={{
            objectFit: 'cover', // cover, contain, none
          }}
        />
      </div>
      {/* And more images in the grid... */}
    </div>
  )
}
```

### 背景图像 {#background-image}

使用 `fill` prop 使图像覆盖整个屏幕区域：

:::info[原文图例]
背景图像占据页面的全部宽度和高度。 [查看原文中的图例（含浅色、深色版本）](https://nextjs.org/docs/app/api-reference/components/image#background-image)。
:::

```jsx
import Image from 'next/image'
import mountains from '../public/mountains.jpg'

export default function Background() {
  return (
    <Image
      alt="Mountains"
      src={mountains}
      placeholder="blur"
      quality={100}
      fill
      sizes="100vw"
      style={{
        objectFit: 'cover',
      }}
    />
  )
}
```

有关 Image 组件配合各种样式使用的示例，请参见 [Image 组件演示](https://image-component.nextjs.gallery)。

### 远程图像 {#remote-images}

使用远程图像时，`src` 属性应该是 URL 字符串。

```jsx filename="app/page.js"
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

由于 Next.js 在构建过程中无法访问远程文件，因此需要手动提供 [`width`](https://nextjs.org/docs/app/api-reference/components/image#width-and-height)、[`height`](https://nextjs.org/docs/app/api-reference/components/image#width-and-height) 及可选的 [`blurDataURL`](https://nextjs.org/docs/app/api-reference/components/image#blurdataurl) props。

`width` 和 `height` 属性用于推断图像的正确宽高比，并避免图像加载造成布局偏移。`width` 和 `height` 并*不*决定图像文件的渲染尺寸。

为了安全地允许优化图像，请在 `next.config.js` 中定义受支持的 URL 模式列表。应尽可能具体以防止恶意使用。例如，以下配置仅允许来自特定 AWS S3 存储桶的图像：

```js filename="next.config.js"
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

### 主题检测 {#theme-detection}

如果想在浅色和深色模式下显示不同的图像，可以创建一个新组件，包装两个 `<Image>` 组件，并通过 CSS 媒体查询显示对应的图像。

```css filename="components/theme-image.module.css"
.imgDark {
  display: none;
}

@media (prefers-color-scheme: dark) {
  .imgLight {
    display: none;
  }
  .imgDark {
    display: unset;
  }
}
```

```tsx filename="components/theme-image.tsx" switcher
import styles from './theme-image.module.css'
import Image, { ImageProps } from 'next/image'

type Props = Omit<ImageProps, 'src' | 'preload' | 'loading'> & {
  srcLight: string
  srcDark: string
}

const ThemeImage = (props: Props) => {
  const { srcLight, srcDark, ...rest } = props

  return (
    <>
      <Image {...rest} src={srcLight} className={styles.imgLight} />
      <Image {...rest} src={srcDark} className={styles.imgDark} />
    </>
  )
}
```

```jsx filename="components/theme-image.js" switcher
import styles from './theme-image.module.css'
import Image from 'next/image'

const ThemeImage = (props) => {
  const { srcLight, srcDark, ...rest } = props

  return (
    <>
      <Image {...rest} src={srcLight} className={styles.imgLight} />
      <Image {...rest} src={srcDark} className={styles.imgDark} />
    </>
  )
}
```

> **了解一下：** `loading="lazy"` 的默认行为确保只加载正确的图像。不能使用 `preload` 或 `loading="eager"`，因为这会导致两张图像都被加载。可以改用 [`fetchPriority="high"`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/fetchPriority)。

试试看：

- [演示浅色/深色模式主题检测](https://image-component.nextjs.gallery/theme)

### 艺术指导（Art Direction） {#art-direction}

如果想在移动设备和桌面设备上显示不同的图像（有时称为[艺术指导](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images#art_direction)），可以向 `getImageProps()` 提供不同的 `src`、`width`、`height` 和 `quality` props。

```jsx filename="app/page.js"
import { getImageProps } from 'next/image'

export default function Home() {
  const common = { alt: 'Art Direction Example', sizes: '100vw' }
  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    width: 1440,
    height: 875,
    quality: 80,
    src: '/desktop.jpg',
  })
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({
    ...common,
    width: 750,
    height: 1334,
    quality: 70,
    src: '/mobile.jpg',
  })

  return (
    <picture>
      <source media="(min-width: 1000px)" srcSet={desktop} />
      <source media="(min-width: 500px)" srcSet={mobile} />
      <img {...rest} style={{ width: '100%', height: 'auto' }} />
    </picture>
  )
}
```

### CSS 背景图像 {#background-css}

甚至可以将 `srcSet` 字符串转换为 CSS 函数 [`image-set()`](https://developer.mozilla.org/en-US/docs/Web/CSS/image/image-set)，从而优化背景图像。

```jsx filename="app/page.js"
import { getImageProps } from 'next/image'

function getBackgroundImage(srcSet = '') {
  const imageSet = srcSet
    .split(', ')
    .map((str) => {
      const [url, dpi] = str.split(' ')
      return `url("${url}") ${dpi}`
    })
    .join(', ')
  return `image-set(${imageSet})`
}

export default function Home() {
  const {
    props: { srcSet },
  } = getImageProps({ alt: '', width: 128, height: 128, src: '/img.png' })
  const backgroundImage = getBackgroundImage(srcSet)
  const style = { height: '100vh', width: '100vw', backgroundImage }

  return (
    <main style={style}>
      <h1>Hello World</h1>
    </main>
  )
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.1.7` | 新增 `maximumDiskCacheSize` 配置。 |
| `v16.1.2` | 新增 `maximumResponseBody` 配置。 |
| `v16.0.0` | `qualities` 默认配置改为 `[75]`，新增 `preload` prop，弃用 `priority` prop，新增 `dangerouslyAllowLocalIP` 和 `maximumRedirects` 配置。 |
| `v15.3.0` | `remotePatterns` 新增对 `URL` 对象数组的支持。 |
| `v15.0.0` | `contentDispositionType` 配置默认值改为 `attachment`。 |
| `v14.2.23` | 新增 `qualities` 配置。 |
| `v14.2.15` | 新增 `decoding` prop 和 `localPatterns` 配置。 |
| `v14.2.14` | 新增 `remotePatterns.search` prop。 |
| `v14.2.0` | 新增 `overrideSrc` prop。 |
| `v14.1.0` | `getImageProps()` 已稳定。 |
| `v14.0.0` | `onLoadingComplete` prop 和 `domains` 配置已弃用。 |
| `v13.4.14` | `placeholder` prop 支持 `data:/image...`。 |
| `v13.2.0` | 新增 `contentDispositionType` 配置。 |
| `v13.0.6` | 新增 `ref` prop。 |
| `v13.0.0` | `next/image` 导入更名为 `next/legacy/image`。`next/future/image` 导入更名为 `next/image`。提供 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#next-image-to-legacy-image)，可安全、自动地重命名导入。移除 `<span>` 包装元素。移除 `layout`、`objectFit`、`objectPosition`、`lazyBoundary`、`lazyRoot` props。`alt` 为必填项。`onLoadingComplete` 接收 `img` 元素的引用。移除内置加载器配置。 |
| `v12.3.0` | `remotePatterns` 和 `unoptimized` 配置已稳定。 |
| `v12.2.0` | 新增实验性的 `remotePatterns` 和 `unoptimized` 配置。移除 `layout="raw"`。 |
| `v12.1.1` | 新增 `style` prop。新增对 `layout="raw"` 的实验性支持。 |
| `v12.1.0` | 新增 `dangerouslyAllowSVG` 和 `contentSecurityPolicy` 配置。 |
| `v12.0.9` | 新增 `lazyRoot` prop。 |
| `v12.0.0` | 新增 `formats` 配置。<br/>新增 AVIF 支持。<br/>包装元素由 `<div>` 改为 `<span>`。 |
| `v11.1.0` | 新增 `onLoadingComplete` 和 `lazyBoundary` props。 |
| `v11.0.0` | `src` prop 支持静态导入。<br/>新增 `placeholder` prop。<br/>新增 `blurDataURL` prop。 |
| `v10.0.5` | 新增 `loader` prop。 |
| `v10.0.1` | 新增 `layout` prop。 |
| `v10.0.0` | 引入 `next/image`。 |
