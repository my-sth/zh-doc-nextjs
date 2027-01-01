---
title: "sitemap.xml"
slug: "docs/app/api-reference/file-conventions/metadata/sitemap"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap"
sourceHash: "a7b9aa59bc5f0a26fc2b5d3340af3b9140d4ff16b9d24447a49e29644038bd8d"
---

`sitemap.(xml|js|ts)` 是一种符合 [Sitemaps XML 格式](https://www.sitemaps.org/protocol.html)的特殊文件，可帮助搜索引擎爬虫更高效地索引站点。

### Sitemap 文件（.xml） {#sitemap-files-xml}

对于规模较小的应用，可以创建 `sitemap.xml` 文件并将其放在 `app` 目录的根目录下。

```xml filename="app/sitemap.xml"
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://acme.com</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>yearly</changefreq>
    <priority>1</priority>
  </url>
  <url>
    <loc>https://acme.com/about</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://acme.com/blog</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
```

### 使用代码生成 sitemap（.js、.ts） {#generating-a-sitemap-using-code-js-ts}

可以使用 `sitemap.(js|ts)` 文件约定，通过默认导出一个返回 URL 数组的函数，以编程方式**生成**站点地图。如果使用 TypeScript，则可以使用 [`Sitemap`](#returns) 类型。

> **提示**：`sitemap.js` 是特殊的路由处理程序，默认会缓存，除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或[动态配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)选项。

```ts filename="app/sitemap.ts" switcher
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: 'https://acme.com/about',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://acme.com/blog',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ]
}
```

```js filename="app/sitemap.js" switcher
export default function sitemap() {
  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: 'https://acme.com/about',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://acme.com/blog',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ]
}
```

输出：

```xml filename="acme.com/sitemap.xml"
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://acme.com</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>yearly</changefreq>
    <priority>1</priority>
  </url>
  <url>
    <loc>https://acme.com/about</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://acme.com/blog</loc>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
```

### 使用 Cache Components 进行预渲染 {#prerendering-with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 时，如果站点地图使用 `new Date()` 设置 `lastModified`，则会在每次请求时生成，而不是在构建时预渲染。要预渲染站点地图，请将函数声明为 `async`，添加 [`use cache`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 指令，并通过 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 设置站点地图的重新生成频率：

```ts filename="app/sitemap.ts" highlight={2,4-6} switcher
import type { MetadataRoute } from 'next'
import { cacheLife } from 'next/cache'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache'
  cacheLife('max')

  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
  ]
}
```

```js filename="app/sitemap.js" highlight={1,3-5} switcher
import { cacheLife } from 'next/cache'

export default async function sitemap() {
  'use cache'
  cacheLife('max')

  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
  ]
}
```

使用 `max` 配置档时，Next.js 会复用日期 30 天，然后在下一次请求时在后台重新生成站点地图。如果 URL 变化更频繁，请选择较短的[预设配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#preset-cache-profiles)。

当前日期与 `Date.now()`、`Math.random()` 和 `crypto.randomUUID()` 一样，属于不会预渲染的[随机值和时间戳](/zh-doc-nextjs/docs/app/getting-started/caching/#random-values-and-timestamps)。如果站点地图获取数据时没有进行缓存（例如从 CMS 获取文章列表），也会在每次请求时生成。`use cache` 指令可以涵盖这些情况。

上述情况下构建均会成功且不发出警告，因此请检查 `next build` 打印的路由表。预渲染的站点地图标记为 `○`（静态），每次请求时生成的站点地图标记为 `ƒ`（动态）：

```bash filename="Terminal"
Route (app)       Revalidate  Expire
┌ ○ /
├ ○ /_not-found
└ ○ /sitemap.xml         30d      1y


○  (Static)  prerendered as static content
```

### 图像站点地图 {#image-sitemaps}

可以使用 `images` 属性创建图像站点地图。更多细节参见 [Google 开发者文档](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)。

```ts filename="app/sitemap.ts" switcher
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://example.com',
      lastModified: '2021-01-01',
      changeFrequency: 'weekly',
      priority: 0.5,
      images: ['https://example.com/image.jpg'],
    },
  ]
}
```

输出：

```xml filename="acme.com/sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
  <url>
    <loc>https://example.com</loc>
    <image:image>
      <image:loc>https://example.com/image.jpg</image:loc>
    </image:image>
    <lastmod>2021-01-01</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
```

### 视频站点地图 {#video-sitemaps}

可以使用 `videos` 属性创建视频站点地图。更多细节参见 [Google 开发者文档](https://developers.google.com/search/docs/crawling-indexing/sitemaps/video-sitemaps)。

```ts filename="app/sitemap.ts" switcher
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://example.com',
      lastModified: '2021-01-01',
      changeFrequency: 'weekly',
      priority: 0.5,
      videos: [
        {
          title: 'example',
          thumbnail_loc: 'https://example.com/image.jpg',
          description: 'this is the description',
        },
      ],
    },
  ]
}
```

输出：

```xml filename="acme.com/sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
>
  <url>
    <loc>https://example.com</loc>
    <video:video>
      <video:title>example</video:title>
      <video:thumbnail_loc>https://example.com/image.jpg</video:thumbnail_loc>
      <video:description>this is the description</video:description>
    </video:video>
    <lastmod>2021-01-01</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
```

### 生成本地化站点地图 {#generate-a-localized-sitemap}

```ts filename="app/sitemap.ts" switcher
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es',
          de: 'https://acme.com/de',
        },
      },
    },
    {
      url: 'https://acme.com/about',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es/about',
          de: 'https://acme.com/de/about',
        },
      },
    },
    {
      url: 'https://acme.com/blog',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es/blog',
          de: 'https://acme.com/de/blog',
        },
      },
    },
  ]
}
```

```js filename="app/sitemap.js" switcher
export default function sitemap() {
  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es',
          de: 'https://acme.com/de',
        },
      },
    },
    {
      url: 'https://acme.com/about',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es/about',
          de: 'https://acme.com/de/about',
        },
      },
    },
    {
      url: 'https://acme.com/blog',
      lastModified: new Date(),
      alternates: {
        languages: {
          es: 'https://acme.com/es/blog',
          de: 'https://acme.com/de/blog',
        },
      },
    },
  ]
}
```

输出：

```xml filename="acme.com/sitemap.xml"
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://acme.com</loc>
    <xhtml:link
      rel="alternate"
      hreflang="es"
      href="https://acme.com/es"/>
    <xhtml:link
      rel="alternate"
      hreflang="de"
      href="https://acme.com/de"/>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
  </url>
  <url>
    <loc>https://acme.com/about</loc>
    <xhtml:link
      rel="alternate"
      hreflang="es"
      href="https://acme.com/es/about"/>
    <xhtml:link
      rel="alternate"
      hreflang="de"
      href="https://acme.com/de/about"/>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
  </url>
  <url>
    <loc>https://acme.com/blog</loc>
    <xhtml:link
      rel="alternate"
      hreflang="es"
      href="https://acme.com/es/blog"/>
    <xhtml:link
      rel="alternate"
      hreflang="de"
      href="https://acme.com/de/blog"/>
    <lastmod>2023-04-06T15:02:24.021Z</lastmod>
  </url>
</urlset>
```

### 生成多个站点地图 {#generating-multiple-sitemaps}

一个站点地图适用于大多数应用。但是，对于大型 Web 应用，可能需要将站点地图拆分成多个文件。

有两种方式可以创建多个站点地图：

- 在多个路由段中嵌套 `sitemap.(xml|js|ts)`，例如 `app/sitemap.xml` 和 `app/products/sitemap.xml`。
- 使用 [`generateSitemaps`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-sitemaps/) 函数。

例如，要使用 `generateSitemaps` 拆分站点地图，请返回包含站点地图 `id` 的对象数组，然后使用 `id` 生成各个站点地图。

```ts filename="app/product/sitemap.ts" switcher
import type { MetadataRoute } from 'next'
import { BASE_URL } from '@/app/lib/constants'

export async function generateSitemaps() {
  // Fetch the total number of products and calculate the number of sitemaps needed
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const id = await props.id
  // Google's limit is 50,000 URLs per sitemap
  const start = id * 50000
  const end = start + 50000
  const products = await getProducts(
    `SELECT id, date FROM products WHERE id BETWEEN ${start} AND ${end}`
  )
  return products.map((product) => ({
    url: `${BASE_URL}/product/${product.id}`,
    lastModified: product.date,
  }))
}
```

```js filename="app/product/sitemap.js" switcher
import { BASE_URL } from '@/app/lib/constants'

export async function generateSitemaps() {
  // Fetch the total number of products and calculate the number of sitemaps needed
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

export default async function sitemap(props) {
  const id = await props.id
  // Google's limit is 50,000 URLs per sitemap
  const start = id * 50000
  const end = start + 50000
  const products = await getProducts(
    `SELECT id, date FROM products WHERE id BETWEEN ${start} AND ${end}`
  )
  return products.map((product) => ({
    url: `${BASE_URL}/product/${product.id}`,
    lastModified: product.date,
  }))
}
```

生成的站点地图可通过 `/.../sitemap/[id].xml` 访问，例如 `/product/sitemap/1.xml`。

更多信息参见 [`generateSitemaps` API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/generate-sitemaps/)。

## 返回值 {#returns}

从 `sitemap.(xml|ts|js)` 中默认导出的函数应返回包含以下属性的对象数组：

```tsx
type Sitemap = Array<{
  url: string
  lastModified?: string | Date
  changeFrequency?:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never'
  priority?: number
  alternates?: {
    languages?: Languages<string>
  }
  images?: string[]
  videos?: Videos[]
}>
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `id` 现在是解析为 `string` 的 Promise。 |
| `v14.2.0` | 新增本地化支持。 |
| `v13.4.14` | 为站点地图新增 `changeFrequency` 和 `priority` 属性。 |
| `v13.3.0` | 引入 `sitemap`。 |

## 后续步骤 {#next-steps}

了解如何使用 generateSitemaps 函数。

- [generateSitemaps](/zh-doc-nextjs/docs/app/api-reference/functions/generate-sitemaps/)：了解如何使用 generateSitemaps 函数为应用创建多个站点地图。
