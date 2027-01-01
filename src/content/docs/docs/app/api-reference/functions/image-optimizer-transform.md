---
title: "next/experimental/image-optimizer-transform"
slug: "docs/app/api-reference/functions/image-optimizer-transform"
original: "https://nextjs.org/docs/app/api-reference/functions/image-optimizer-transform"
sourceHash: "723fa0e3a35f283f592da09b24c6a70e9001fe63358b9a95970410db0a622512"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

`next/experimental/image-optimizer-transform` 模块将 Next.js [图片优化](/zh-doc-nextjs/docs/app/api-reference/components/image/)的转换步骤暴露为独立的 Node.js 模块，其依赖关系图较小，因此图片尺寸调整和格式转换（由 [sharp](https://sharp.pixelplumbing.com/) 提供支持）可以在主服务器进程之外运行。

```ts filename="optimize.ts" highlight={1,3} switcher
import { imageOptimizerTransform } from 'next/experimental/image-optimizer-transform'

const result = await imageOptimizerTransform(
  {
    buffer: upstreamBuffer, // Buffer of the source image
    contentType: null,
    cacheControl: 'public, max-age=120',
    etag: 'source-etag',
  },
  { href: '/me.png', width: 64, quality: 75, mimeType: 'image/webp' },
  { minimumCacheTTL: 60 }
)
// result.contentType === 'image/webp'
```

```js filename="optimize.js" highlight={1,3} switcher
import { imageOptimizerTransform } from 'next/experimental/image-optimizer-transform'

const result = await imageOptimizerTransform(
  {
    buffer: upstreamBuffer, // Buffer of the source image
    contentType: null,
    cacheControl: 'public, max-age=120',
    etag: 'source-etag',
  },
  { href: '/me.png', width: 64, quality: 75, mimeType: 'image/webp' },
  { minimumCacheTTL: 60 }
)
// result.contentType === 'image/webp'
```

## 参考 {#reference}

### imageOptimizerTransform {#imageoptimizertransform}

```ts
async function imageOptimizerTransform(
  imageUpstream: ImageUpstream,
  paramsResult: ImageOptimizerTransformParams,
  opts?: ImageOptimizerTransformOptions
): Promise<ImageOptimizerResult>
```

验证上游图片，使用 sharp 或 `@next/safe-image-optimization` 进行优化，并返回包含缓存元数据的结果。

#### imageUpstream {#imageupstream}

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| `buffer` | `Buffer` | 源图片的字节数据。 |
| `contentType` | `string \| null \| undefined` | 上游报告的内容类型。不信任该值，实际类型从 buffer 检测。 |
| `cacheControl` | `string \| null \| undefined` | 上游的 `Cache-Control` 标头，用于计算 `maxAge`。 |
| `etag` | `string` | 上游 ETag。作为 `upstreamEtag` 返回；跳过优化时也作为 `etag` 返回。 |

#### paramsResult {#paramsresult}

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| `href` | `string` | 图片的源 URL，用于日志和错误消息。 |
| `width` | `number` | 目标宽度，单位为像素。 |
| `quality` | `number` | 目标质量，取值为 1 到 100 的整数。 |
| `mimeType` | `string` | 请求的输出 MIME 类型。空字符串表示无偏好。 |

#### opts {#opts}

所有字段都是可选的。

| 字段 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `dangerouslyAllowSVG` | `boolean` | `false` | 允许 SVG 源。为 `false` 时，SVG 源会抛出 `ImageError`。 |
| `minimumCacheTTL` | `number` | `0` | 结果的最小 `maxAge`，单位为秒。 |
| `concurrency` | `number \| null` | `undefined` | 使用 sharp 时，表示每张图片使用的 libvips 线程数；使用 `safeImageOptimization` 时，表示并行优化图片的最大数量。默认值根据可用 CPU 核心数确定。 |
| `operationCache` | `boolean \| null` | `undefined` | 启用或禁用 libvips 操作缓存。非布尔值时使用 sharp 默认值。仅用于 sharp。 |
| `maxInputPixels` | `number` | `undefined` | 源图片中允许的最大像素数量。省略时使用 sharp 默认值 `268402689`。 |
| `sequentialRead` | `boolean \| null` | `undefined` | 作为 [`sequentialRead`] 传递给 sharp。仅用于 sharp。 |
| `timeoutInSeconds` | `number` | `7` | 单张图片的处理超时时间。 |
| `mozjpeg` | `boolean` | `true` | 使用 mozjpeg 编码 JPEG 输出。速度慢得多，但生成的文件更小。 |
| `safeImageOptimization` | `boolean` | `false` | 使用 `@next/safe-image-optimization` 而非 sharp 进行优化。 |
| `logger` | `object` | `undefined` | 提供 `error(...args)` 和 `warnOnce(message)` 的日志记录器。省略时不记录日志。 |

[`sequentialRead`]: https://sharp.pixelplumbing.com/api-constructor/#new

这些字段对应 `next.config.js` 中的 [`images`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/images/) 和 `experimental.imgOpt*` 选项，但默认值不同。例如，Next.js 的 `images.minimumCacheTTL` 默认值是 `14400`。`safeImageOptimization` 对应 `experimental.imgOptSafeMode.nextImage`。

当 `safeImageOptimization` 为 `true` 时，仅支持 WebP、PNG、JPEG 和 GIF 输出。请求其他输出类型会返回上游图片并设置 `error`。`operationCache` 和 `sequentialRead` 会被忽略。

#### 返回值 {#returns}

返回 `Promise<ImageOptimizerResult>`，其中包含以下字段：

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| `buffer` | `Buffer` | 优化后的图片；跳过优化或优化失败时返回上游图片。 |
| `contentType` | `string` | `buffer` 的 MIME 类型。 |
| `maxAge` | `number` | 缓存有效期，单位为秒。 |
| `etag` | `string` | 返回的 buffer 的 ETag。 |
| `upstreamEtag` | `string` | 上游图片的 ETag。 |
| `optimized` | `boolean` | `buffer` 已转换时为 `true`，返回上游图片时为 `false`。 |
| `error` | `unknown` | 仅在优化失败且改为返回上游图片时存在。 |

该函数按顺序执行下列步骤：

1. 取 `opts.minimumCacheTTL` 与上游 `Cache-Control` 中 `s-maxage` 或 `max-age` 指令的较大值，计算 `maxAge`。
2. 根据 `imageUpstream.buffer` 的魔数（magic bytes）检测内容类型。
3. 当 buffer 不是可识别的图片，或图片是 SVG 且 `opts.dangerouslyAllowSVG` 为 `false` 时，抛出 `statusCode` 为 400 的 `ImageError`。
4. 对动态 WebP、PNG 和 GIF 源不进行优化，直接返回，并调用 `logger.warnOnce`。
5. 原样返回 SVG、ICO、ICNS、BMP、JXL、HEIC 和 TIFF 源。
6. 选择输出类型：当 `paramsResult.mimeType` 非空时使用其值；若未请求特定类型且源为 WebP 或 AVIF，则使用 `image/jpeg`；否则使用检测到的源类型。
7. 调整图片尺寸并重新编码。根据源图片的 EXIF 方向自动旋转输出。
8. 失败时，返回上游 buffer 和内容类型，将 `maxAge` 设为 `opts.minimumCacheTTL`，并将捕获的值放在 `result.error` 中。失败不会抛出异常。

### getMaxAge {#getmaxage}

```ts
function getMaxAge(cacheControl: string | null | undefined): number
```

解析 `Cache-Control` 标头值，返回 `s-maxage` 指令（不存在时则返回 `max-age` 指令）的整数秒数。若这两项指令均不存在，或其值不是数字，则返回 `0`。图片优化器计算上游响应的 `maxAge` 时采用相同的解析方式。

```ts
const maxAge = getMaxAge('public, max-age=120') // 120
```

### getSharp {#getsharp}

```ts
function getSharp(
  concurrency: number | null | undefined,
  operationCache: boolean | null | undefined
): typeof import('sharp').default
```

将 `sharp` 模块加载一次，应用配置并返回记忆化的实例。

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `concurrency` | `number \| null \| undefined` | libvips 线程池大小。非数字时，默认值为当前并发数在开发环境除以 4、生产环境除以 2，最小为 1。 |
| `operationCache` | `boolean \| null \| undefined` | 当值为布尔值时，传给 `sharp.cache()` 以启用或禁用 libvips 操作缓存。 |

首次加载时，`getSharp` 将 libvips 图片加载器限制为 HEIF（AVIF）、JPEG、GIF、PNG、SVG 和 WebP。如果未安装 `sharp`，会抛出错误，提示执行 `npm install --cpu=wasm32 sharp`。

### ImageError {#imageerror}

```ts
class ImageError extends Error {
  statusCode: number
  constructor(statusCode: number, message: string)
}
```

`imageOptimizerTransform` 在输入无效时抛出的错误类型。如果 `statusCode` 大于或等于 400，则保留该值。任何更低的值都会替换为 500。

## 注意事项 {#good-to-know}

- 需要 `sharp`，它会在首次调用 `getSharp` 或 `imageOptimizerTransform` 首次优化图片时惰性加载。之后复用同一个实例。
- 启用 `safeImageOptimization` 时不会使用 `sharp`。
- 该模块有意只导入极少依赖，以便能在独立进程（例如 worker 或子进程）中快速加载。其文件位置和导出是稳定的公共契约。
- `imageUpstream` 的 `contentType` 字段不用于检测。内容类型由 buffer 的前几个字节检测。
- 优化失败并不抛出异常。`imageOptimizerTransform` 返回上游 buffer，并在结果中设置 `error`。
- 动态 WebP、PNG 和 GIF 图片不经优化直接返回。SVG、ICO、ICNS、BMP、JXL、HEIC 和 TIFF 图片始终原样传递，不进行优化。

## 示例 {#examples}

### 优化已获取的图片 {#optimizing-a-fetched-image}

获取上游图片并转换为 WebP，使用响应标头作为上游元数据。

```ts filename="optimize.ts" switcher
import { imageOptimizerTransform } from 'next/experimental/image-optimizer-transform'

const logger = {
  error: (...args: unknown[]) => console.error(...args),
  warnOnce: (message: string) => console.warn(message),
}

const upstream = await fetch('https://example.com/me.png')

const result = await imageOptimizerTransform(
  {
    buffer: Buffer.from(await upstream.arrayBuffer()),
    contentType: upstream.headers.get('content-type'),
    cacheControl: upstream.headers.get('cache-control'),
    etag: upstream.headers.get('etag') ?? 'unknown',
  },
  {
    href: 'https://example.com/me.png',
    width: 64,
    quality: 75,
    mimeType: 'image/webp',
  },
  { minimumCacheTTL: 60, timeoutInSeconds: 10, logger }
)

if (result.error) {
  // Optimization failed. result.buffer contains the upstream image.
}
```

```js filename="optimize.js" switcher
import { imageOptimizerTransform } from 'next/experimental/image-optimizer-transform'

const logger = {
  error: (...args) => console.error(...args),
  warnOnce: (message) => console.warn(message),
}

const upstream = await fetch('https://example.com/me.png')

const result = await imageOptimizerTransform(
  {
    buffer: Buffer.from(await upstream.arrayBuffer()),
    contentType: upstream.headers.get('content-type'),
    cacheControl: upstream.headers.get('cache-control'),
    etag: upstream.headers.get('etag') ?? 'unknown',
  },
  {
    href: 'https://example.com/me.png',
    width: 64,
    quality: 75,
    mimeType: 'image/webp',
  },
  { minimumCacheTTL: 60, timeoutInSeconds: 10, logger }
)

if (result.error) {
  // Optimization failed. result.buffer contains the upstream image.
}
```

### 使用 getSharp 配置 sharp {#configuring-sharp-with-getsharp}

使用 `getSharp` 加载 sharp，并采用与 Next.js 图片优化器相同的加载器限制和并发限制。

```ts filename="metadata.ts" switcher
import { getSharp } from 'next/experimental/image-optimizer-transform'

const sharp = getSharp(1, false)
const metadata = await sharp(buffer).metadata()
```

```js filename="metadata.js" switcher
import { getSharp } from 'next/experimental/image-optimizer-transform'

const sharp = getSharp(1, false)
const metadata = await sharp(buffer).metadata()
```
