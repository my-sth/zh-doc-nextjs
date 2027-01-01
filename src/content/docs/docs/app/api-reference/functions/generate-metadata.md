---
title: "generateMetadata"
slug: "docs/app/api-reference/functions/generate-metadata"
original: "https://nextjs.org/docs/app/api-reference/functions/generate-metadata"
sourceHash: "39432e7e39cfedbd17b2fd2e6bc5827c6c84769863dfd04cb14a587411ea2bcf"
---

可以通过 `metadata` 对象或 `generateMetadata` 函数定义元数据。

## `metadata` 对象 {#the-metadata-object}

若要定义静态元数据，请在 `layout.js` 或 `page.js` 文件中导出一个 [`Metadata` 对象](#metadata-fields)。

```tsx filename="layout.tsx | page.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '...',
  description: '...',
}

export default function Page() {}
```

```jsx filename="layout.js | page.js" switcher
export const metadata = {
  title: '...',
  description: '...',
}

export default function Page() {}
```

> 完整的支持选项见[元数据字段](#metadata-fields)。

## `generateMetadata` 函数 {#generatemetadata-function}

依赖**动态信息**（例如当前路由参数、外部数据或父级路由段中的 `metadata`）的动态元数据，可以通过导出一个返回 [`Metadata` 对象](#metadata-fields)的 `generateMetadata` 函数来设置。

解析 `generateMetadata` 是页面渲染过程的一部分。如果页面可以预渲染，且 `generateMetadata` 不引入动态行为，生成的元数据就会包含在页面初始 HTML 中。

否则，`generateMetadata` 解析得到的元数据可以在发送初始 UI 后[以流式方式传输](#streaming-metadata)。

```tsx filename="app/products/[id]/page.tsx" switcher
import type { Metadata, ResolvingMetadata } from 'next'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // read route params
  const { id } = await params

  // fetch data
  const product = await fetch(`https://.../${id}`).then((res) => res.json())

  // optionally access and extend (rather than replace) parent metadata
  const previousImages = (await parent).openGraph?.images || []

  return {
    title: product.title,
    openGraph: {
      images: ['/some-specific-page-image.jpg', ...previousImages],
    },
  }
}

export default function Page({ params, searchParams }: Props) {}
```

```jsx filename="app/products/[id]/page.js" switcher
export async function generateMetadata({ params, searchParams }, parent) {
  // read route params
  const { id } = await params

  // fetch data
  const product = await fetch(`https://.../${id}`).then((res) => res.json())

  // optionally access and extend (rather than replace) parent metadata
  const previousImages = (await parent).openGraph?.images || []

  return {
    title: product.title,
    openGraph: {
      images: ['/some-specific-page-image.jpg', ...previousImages],
    },
  }
}

export default function Page({ params, searchParams }) {}
```

如需 `params` 和 `searchParams` 的类型补全，可分别使用 [`PageProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#page-props-helper) 或 [`LayoutProps<'/route'>`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#layout-props-helper) 为页面或布局的第一个参数标注类型。

> **注意：**
>
> - 可以在 `layout.js` 和 `page.js` 文件中添加元数据。
> - Next.js 会自动解析元数据并为页面创建相应的 `<head>` 标签。
> - 仅在**服务器组件**中支持导出 `metadata` 对象和 `generateMetadata` 函数。
> - 同一个路由段不能同时导出 `metadata` 对象和 `generateMetadata` 函数。
> - 对于相同的数据，`generateMetadata` 中的 `fetch` 请求会在 `generateMetadata`、`generateStaticParams`、布局、页面及服务器组件之间自动进行[记忆化](/zh-doc-nextjs/docs/app/glossary/#memoization)。
> - 如果无法使用 `fetch`，可以使用 React 的 [`cache`](https://react.dev/reference/react/cache)。
> - 页面通过 `metadata` 或 `generateMetadata` 显式设置的 `openGraph.images` 或 `twitter.images` 属性，会覆盖同一路由段中或从父级路由段继承的相应[基于文件的图片](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#precedence-with-metadata-exports)。

## 为什么 `generateMetadata` 仅支持服务器组件 {#why-generatemetadata-is-server-component-only}

`generateMetadata` 与 `metadata` 导出仅支持服务器组件，因为元数据必须在页面组件渲染前由服务器解析。这样 Next.js 就能将元数据包含在初始 HTML 响应中。

如果需要客户端组件的功能，请将 `page.tsx` 保留为服务器组件，并将客户端组件的逻辑移到单独的文件中：

```tsx filename="app/page.tsx" switcher
import type { Metadata } from 'next'
import { InteractiveComponent } from './interactive-component'

export const metadata: Metadata = {
  title: 'My Page',
}

export default function Page() {
  return <InteractiveComponent />
}
```

```jsx filename="app/page.js" switcher
import { InteractiveComponent } from './interactive-component'

export const metadata = {
  title: 'My Page',
}

export default function Page() {
  return <InteractiveComponent />
}
```

```tsx filename="app/interactive-component.tsx" switcher
'use client'

export function InteractiveComponent() {
  // Client-side interactivity (hooks, event handlers, etc.)
}
```

```jsx filename="app/interactive-component.js" switcher
'use client'

export function InteractiveComponent() {
  // Client-side interactivity (hooks, event handlers, etc.)
}
```

## 参考 {#reference}

### 参数 {#parameters}

`generateMetadata` 函数接受以下参数：

- `props`：包含当前路由参数的对象：
  - `params`：包含从根路由段到调用 `generateMetadata` 的路由段的[动态路由参数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/dynamic-routes/)的对象。例如：

    | 路由 | URL | `params` |
    | --- | --- | --- |
    | `app/shop/[slug]/page.js` | `/shop/1` | `{ slug: '1' }` |
    | `app/shop/[tag]/[item]/page.js` | `/shop/1/2` | `{ tag: '1', item: '2' }` |
    | `app/shop/[...slug]/page.js` | `/shop/1/2` | `{ slug: ['1', '2'] }` |

  - `searchParams`：包含当前 URL [查询参数](https://developer.mozilla.org/docs/Learn/Common_questions/What_is_a_URL#parameters)的对象。例如：

    | URL | `searchParams` |
    | --- | --- |
    | `/shop?a=1` | `{ a: '1' }` |
    | `/shop?a=1&b=2` | `{ a: '1', b: '2' }` |
    | `/shop?a=1&a=2` | `{ a: ['1', '2'] }` |

- `parent`：一个 Promise，解析为父级路由段的元数据。

### 返回值 {#returns}

`generateMetadata` 应返回一个包含一个或多个元数据字段的 [`Metadata` 对象](#metadata-fields)。

> **注意：**
>
> - 若元数据不依赖请求信息，应使用静态 [`metadata` 对象](#the-metadata-object)定义，而不是 `generateMetadata`。
> - 对于相同的数据，`fetch` 请求会在 `generateMetadata`、`generateStaticParams`、布局、页面及服务器组件之间自动进行记忆化。如果无法使用 `fetch`，可使用 React 的 [`cache`](https://react.dev/reference/react/cache)。
> - `searchParams` 仅在 `page.js` 路由段中可用。
> - 在 `generateMetadata` 中也可以使用 Next.js 的 [`redirect()`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/) 和 [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/) 方法。

## 元数据字段 {#metadata-fields}

静态 `metadata` 对象和 `generateMetadata` 返回的对象均可使用相同的字段。这些字段都是可选的，可按需组合。

通过 `viewport` 或 `generateViewport` 配置 [`themeColor`、`colorScheme` 和视口设置](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)。对应的 `metadata` 字段已弃用。

### `title` {#title}

`title` 属性用于设置文档标题。可以定义为简单的[字符串](#string)，或可选的[模板对象](#template)。

#### 字符串 {#string}

```jsx filename="layout.js | page.js"
export const metadata = {
  title: 'Next.js',
}
```

```html filename="<head> output" hideLineNumbers
<title>Next.js</title>
```

#### `default` {#default}

`title.default` 可为未定义 `title` 的子路由段提供**备用标题**。

```tsx filename="app/layout.tsx"
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Acme',
  },
}
```

```tsx filename="app/about/page.tsx"
import type { Metadata } from 'next'

export const metadata: Metadata = {}

// Output: <title>Acme</title>
```

#### `template` {#template}

`title.template` 用于为**子级**路由段定义的标题添加前缀或后缀。

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    template: '%s | Acme',
    default: 'Acme', // a default is required when creating a template
  },
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  title: {
    template: '%s | Acme',
    default: 'Acme', // a default is required when creating a template
  },
}
```

```tsx filename="app/about/page.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
}

// Output: <title>About | Acme</title>
```

```jsx filename="app/about/page.js" switcher
export const metadata = {
  title: 'About',
}

// Output: <title>About | Acme</title>
```

> **注意：**
>
> - `title.template` 应用于**子级**路由段，而**不**应用于定义它的路由段。这意味着：
>   - 添加 `title.template` 时，必须提供 `title.default`。
>   - 在 `layout.js` 中定义的 `title.template` 不会应用于同一路由段 `page.js` 中定义的 `title`。
>   - 在 `page.js` 中定义的 `title.template` 不起作用，因为页面始终是最终路由段，不含子路由段。
> - 如果路由未定义 `title` 或 `title.default`，则 `title.template` **不起作用**。

#### `absolute` {#absolute}

`title.absolute` 可提供一个**忽略**父级路由段设置的 `title.template` 的标题。

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    template: '%s | Acme',
  },
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  title: {
    template: '%s | Acme',
  },
}
```

```tsx filename="app/about/page.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    absolute: 'About',
  },
}

// Output: <title>About</title>
```

```jsx filename="app/about/page.js" switcher
export const metadata = {
  title: {
    absolute: 'About',
  },
}

// Output: <title>About</title>
```

> **注意：**
>
> - `layout.js`
>   - `title`（字符串）和 `title.default` 为未定义自己 `title` 的子路由段提供默认标题。如果最近的父级路由段存在 `title.template`，会使用该模板修饰标题。
>   - `title.absolute` 为子路由段定义默认标题，忽略父级路由段的 `title.template`。
>   - `title.template` 为子路由段定义新的标题模板。
> - `page.js`
>   - 如果页面没有定义自己的标题，则使用最近父级解析后的标题。
>   - `title`（字符串）定义路由标题。如果最近的父级路由段存在 `title.template`，将使用该模板修饰标题。
>   - `title.absolute` 定义路由标题，忽略父级路由段的 `title.template`。
>   - `title.template` 在 `page.js` 中不起作用，因为页面始终是路由的最终路由段。

### `description` {#description}

```jsx filename="layout.js | page.js"
export const metadata = {
  description: 'The React Framework for the Web',
}
```

```html filename="<head> output" hideLineNumbers
<meta name="description" content="The React Framework for the Web" />
```

### 其他字段 {#other-fields}

还可通过[文档元数据](https://html.spec.whatwg.org/multipage/semantics.html#standard-metadata-names)标识页面的应用、作者和关键词：

```jsx filename="layout.js | page.js"
export const metadata = {
  generator: 'Next.js',
  applicationName: 'Next.js',
  referrer: 'origin-when-cross-origin',
  keywords: ['Next.js', 'React', 'JavaScript'],
  authors: [{ name: 'Seb' }, { name: 'Josh', url: 'https://nextjs.org' }],
  creator: 'Jiachi Liu',
  publisher: 'Sebastian Markbåge',
}
```

```html filename="<head> output" hideLineNumbers
<meta name="application-name" content="Next.js" />
<meta name="author" content="Seb" />
<link rel="author" href="https://nextjs.org" />
<meta name="author" content="Josh" />
<meta name="generator" content="Next.js" />
<meta name="keywords" content="Next.js,React,JavaScript" />
<meta name="referrer" content="origin-when-cross-origin" />
<meta name="creator" content="Jiachi Liu" />
<meta name="publisher" content="Sebastian Markbåge" />
```

| 字段                                                  | 接受的输入                                                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `applicationName`, `generator`, `creator`, `publisher` | `string`                                                                                                         |
| `authors`                                              | `{ name?: string, url?: string \| URL }` 或这些对象的数组                                            |
| `keywords`                                             | `string` 或 `string[]`; 数组以逗号连接                                                            |
| `referrer`                                             | 受支持的 [referrer 策略](https://developer.mozilla.org/docs/Web/HTML/Reference/Elements/meta/name/referrer) |

`referrer` 接受 `'no-referrer'`、`'origin'`、`'no-referrer-when-downgrade'`、`'origin-when-cross-origin'`、`'same-origin'`、`'strict-origin'` 或 `'strict-origin-when-cross-origin'`。

### `metadataBase` {#metadatabase}

`metadataBase` 接受绝对 URL 字符串或 `URL` 实例，为需要完整限定 URL 的 `metadata` 字段设置基础 URL 前缀。

- `metadataBase` 允许**当前路由段及其下级**定义的基于 URL 的 `metadata` 字段使用**相对路径**，而不必使用绝对 URL。
- 字段的相对路径会与 `metadataBase` 组合成完整限定 URL。

```jsx filename="layout.js | page.js"
export const metadata = {
  metadataBase: new URL('https://acme.com'),
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/en-US',
      'de-DE': '/de-DE',
    },
  },
  openGraph: {
    images: '/og-image.png',
  },
}
```

```html filename="<head> output" hideLineNumbers
<link rel="canonical" href="https://acme.com" />
<link rel="alternate" hreflang="en-US" href="https://acme.com/en-US" />
<link rel="alternate" hreflang="de-DE" href="https://acme.com/de-DE" />
<meta property="og:image" content="https://acme.com/og-image.png" />
```

> **注意：**
>
> - 通常在根 `app/layout.js` 中设置 `metadataBase`，使其应用于所有路由中基于 URL 的 `metadata` 字段。
> - 当 `generateMetadata` 使用 `'use cache'` 时，返回值必须可序列化。Cache Functions 不支持 `URL` 实例，因此 `metadataBase` 等值应以字符串形式返回（例如 `url.toString()`）。参见 [`use cache` 序列化要求](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/#serialization)。
> - `metadataBase` 可以包含子域名，如 `https://app.acme.com`，或基础路径，如 `https://acme.com/start/from/here`。
> - 若 `metadata` 字段提供绝对 URL，将忽略 `metadataBase`。
> - 使用相对 URL 时请显式设置 `metadataBase`。否则社交图片会使用备用源站，并可能产生警告；其他 URL 字段仍可保留为相对路径。
> - Next.js 会将 `metadataBase`（如 `https://acme.com/`）和相对字段（如 `/path`）之间重复的斜杠规范化为单个斜杠（如 `https://acme.com/path`）。

#### URL 组合 {#url-composition}

URL 组合优先考虑开发者意图，而不是默认的目录遍历语义。

- `metadataBase` 与 `metadata` 字段之间的尾部斜杠会被规范化。
- `metadata` 字段中的“绝对”路径（通常会替换整个 URL 路径）被视为“相对”路径（从 `metadataBase` 末尾开始）。

例如，给定以下 `metadataBase`：

```tsx filename="app/layout.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://acme.com'),
}
```

```jsx filename="app/layout.js" switcher
export const metadata = {
  metadataBase: new URL('https://acme.com'),
}
```

继承上述 `metadataBase` 并设置自身值的 `metadata` 字段将按如下方式解析：

| `metadata` 字段                 | 解析后的 URL                     |
| -------------------------------- | -------------------------------- |
| `/`                              | `https://acme.com`               |
| `./`                             | `https://acme.com`               |
| `payments`                       | `https://acme.com/payments`      |
| `/payments`                      | `https://acme.com/payments`      |
| `./payments`                     | `https://acme.com/payments`      |
| `../payments`                    | `https://acme.com/payments`      |
| `https://beta.acme.com/payments` | `https://beta.acme.com/payments` |

### `formatDetection` {#formatdetection}

`formatDetection` 接受布尔型字段 `telephone`、`date`、`address`、`email` 和 `url`。将字段设为 `false` 会添加对应的 `key=no` 指令；`true` 或省略该字段均不会添加指令。关于电话号码检测行为，参见 Apple 的 [format-detection 参考](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariHTMLRef/Articles/MetaTags.html)。

```jsx filename="layout.js | page.js"
export const metadata = {
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta name="format-detection" content="telephone=no, address=no, email=no" />
```

### `openGraph` {#opengraph}

`openGraph` 为页面配置 [Open Graph 元数据](https://ogp.me/)。图片 URL 可以是绝对 URL，或者在设置 [`metadataBase`](#metadatabase) 后使用相对 URL。音频和视频应使用绝对 URL。

```jsx filename="layout.js | page.js"
export const metadata = {
  openGraph: {
    title: 'Next.js',
    description: 'The React Framework for the Web',
    url: 'https://nextjs.org',
    type: 'website',
    images: [{ url: 'https://nextjs.org/og.png', width: 800, height: 600 }],
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta property="og:title" content="Next.js" />
<meta property="og:description" content="The React Framework for the Web" />
<meta property="og:url" content="https://nextjs.org" />
<meta property="og:type" content="website" />
<meta property="og:image" content="https://nextjs.org/og.png" />
<meta property="og:image:width" content="800" />
<meta property="og:image:height" content="600" />
```

#### Open Graph 字段 {#open-graph-fields}

所有 Open Graph 类型都接受这些字段。属性含义和要求参见 [Open Graph 协议](https://ogp.me/#metadata)。

| 字段                                                     | 接受的输入                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| `title`                                                   | `string` 或[标题对象](#title)                             |
| `description`, `siteName`, `locale`, `countryName`        | `string`                                                         |
| `url`                                                     | `string` 或 `URL`                                                |
| `alternateLocale`, `emails`, `phoneNumbers`, `faxNumbers` | `string` 或 `string[]`                                           |
| `determiner`                                              | `'a'`, `'an'`, `'the'`, `'auto'`, 或 `''` （省略标签）        |
| `ttl`                                                     | `number`                                                         |
| `images`, `audio`, `videos`                               | URL 字符串、 `URL`, 媒体描述符, 或这些值的数组 |

#### Open Graph 媒体描述符 {#open-graph-media-descriptors}

媒体描述符接受必需的 `url` 和可选[结构化属性](https://ogp.me/#structured)：

| 字段              | 类型                 | 适用对象           |
| ------------------ | -------------------- | -------------------- |
| `url`, `secureUrl` | `string` 或 `URL`    | 图片、音频、视频 |
| `type`             | `string`             | 图片、音频、视频 |
| `width`, `height`  | `string` 或 `number` | 图片、视频        |
| `alt`              | `string`             | 图片               |

相对图片 URL 使用 [`metadataBase`](#metadatabase) 解析。音频和视频应使用绝对 URL。

#### Open Graph 类型 {#open-graph-types}

设置 `type` 可以添加 [Open Graph 对象类型](https://ogp.me/#types)专用字段。例如：

```jsx filename="layout.js | page.js"
export const metadata = {
  openGraph: {
    type: 'article',
    publishedTime: '2026-01-01T00:00:00.000Z',
    authors: ['https://example.com/authors/ada'],
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta property="og:type" content="article" />
<meta property="article:published_time" content="2026-01-01T00:00:00.000Z" />
<meta property="article:author" content="https://example.com/authors/ada" />
```

> **注意：** 使用[基于文件的 Metadata API](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/opengraph-image/#image-files-jpg-png-gif) 从图片文件生成 Open Graph 图片元数据。

下表列出了 Next.js 为各个 `type` 支持的字段。所有类型也接受[通用 Open Graph 字段](#open-graph-fields)。

| `type`                  | 附加字段                                                               |
| ----------------------- | ------------------------------------------------------------------------------- |
| `'website'`             | 无                                                                            |
| `'article'`             | `publishedTime`, `modifiedTime`, `expirationTime`, `authors`, `section`, `tags` |
| `'book'`                | `isbn`, `releaseDate`, `authors`, `tags`                                        |
| `'profile'`             | `firstName`, `lastName`, `username`, `gender`                                   |
| `'music.song'`          | `duration`, `albums`, `musicians`                                               |
| `'music.album'`         | `songs`, `musicians`, `releaseDate`                                             |
| `'music.playlist'`      | `songs`, `creators`                                                             |
| `'music.radio_station'` | `creators`                                                                      |
| `'video.movie'`         | `actors`, `directors`, `writers`, `duration`, `releaseDate`, `tags`             |
| `'video.episode'`       | `actors`, `directors`, `writers`, `duration`, `releaseDate`, `tags`, `series`   |
| `'video.tv_show'`       | 无                                                                            |
| `'video.other'`         | 无                                                                            |

| 类型专用字段                                              | 接受的输入                                                                                        |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `publishedTime`, `modifiedTime`, `expirationTime`, `releaseDate` | 日期/时间字符串                                                                                      |
| `isbn`, `section`, `firstName`, `lastName`, `username`, `gender` | `string`                                                                                              |
| `duration`                                                       | `number`                                                                                              |
| `tags`                                                           | `string` 或 `string[]`                                                                                |
| `authors`, `musicians`, `creators`, `directors`, `writers`       | `string`, `URL`, 或二者的数组                                                                |
| `series`                                                         | `string` 或 `URL`                                                                                     |
| `albums`, `songs`                                                | `string`, `URL`, `{ url: string \| URL, disc?: number, track?: number }`, 或这些值的数组 |
| `actors`                                                         | `string`, `URL`, `{ url: string \| URL, role?: string }`, 或这些值的数组                 |

Next.js 将驼峰命名的字段映射为协议属性，例如将 `modifiedTime` 映射为 `article:modified_time`。

### `robots` {#robots}

`robots` 设置页面的爬虫指令。可以使用 `googleBot` 为 Googlebot 提供单独的指令：

```tsx filename="layout.tsx | page.tsx"
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta name="robots" content="index, follow" />
<meta
  name="googlebot"
  content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
/>
```

#### Robots 字段 {#robots-fields}

`robots` 和 `googleBot` 都接受指令字符串或对象。其对象字段如下。只有 `robots` 对象接受 `googleBot` 字段。

| 字段                                                                                                         | 接受的输入                         |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `index`, `follow`                                                                                             | `boolean`                              |
| `noarchive`, `nosnippet`, `noimageindex`, `nocache`, `notranslate`, `indexifembedded`, `nositelinkssearchbox` | `boolean`                              |
| `unavailable_after`                                                                                           | `string`                               |
| `'max-video-preview'`                                                                                         | `number` 或 `string`                   |
| `'max-image-preview'`                                                                                         | `'none'`, `'standard'`, 或 `'large'`   |
| `'max-snippet'`                                                                                               | `number`                               |
| `googleBot`                                                                                                   | `string` 或爬虫指令对象 |

对于 `index` 和 `follow`，设为 `false` 会分别输出 `noindex` 和 `nofollow`。其他布尔字段仅在 `true` 时输出其指令。已弃用的对象键 `noindex` 与 `nofollow` 不作为布尔选项接受。

指令的含义及 Googlebot 的支持情况见 Google 的 [robots meta 标签参考](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)。Next.js 输出配置的标签；每个爬虫自行决定遵循哪些指令。

### `icons` {#icons}

`icons` 按类别添加图标链接：

```jsx filename="layout.js | page.js"
export const metadata = {
  icons: {
    icon: [
      { url: '/icon.png' },
      { url: '/icon-dark.png', media: '(prefers-color-scheme: dark)' },
    ],
    shortcut: '/shortcut-icon.png',
    apple: '/apple-icon.png',
    other: { rel: 'mask-icon', url: '/mask-icon.svg', color: '#000000' },
  },
}
```

```html filename="<head> output" hideLineNumbers
<link rel="shortcut icon" href="/shortcut-icon.png" />
<link rel="icon" href="/icon.png" />
<link rel="icon" href="/icon-dark.png" media="(prefers-color-scheme: dark)" />
<link rel="apple-touch-icon" href="/apple-icon.png" />
<link rel="mask-icon" href="/mask-icon.svg" color="#000000" />
```

> **注意：** 使用[基于文件的 Metadata API](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/app-icons/#image-files-ico-jpg-png) 从图片文件生成图标元数据。

#### 图标类别和描述符 {#icon-categories-and-descriptors}

`icons` 接受 URL 字符串、`URL` 实例、URL 或描述符数组，或类别对象。每个类别接受单项或数组；`other` 仅接受描述符。

| 类别   | 默认 `rel`      |
| ---------- | ------------------ |
| `icon`     | `icon`             |
| `shortcut` | `shortcut icon`    |
| `apple`    | `apple-touch-icon` |
| `other`    | `icon`             |

描述符仅要求 `url`。显式的 `rel` 会覆盖类别默认值。有关属性含义，参见 [`<link>` 参考](https://developer.mozilla.org/docs/Web/HTML/Reference/Elements/link#attributes)。

| 描述符字段                         | 类型                           |
| ---------------------------------------- | ------------------------------ |
| `url`                                    | `string` 或 `URL`              |
| `type`, `sizes`, `color`, `rel`, `media` | `string`                       |
| `fetchPriority`                          | `'high'`, `'low'`, 或 `'auto'` |

### `themeColor` {#themecolor}

> **已弃用：** 从 Next.js 14 起，`metadata` 中的 `themeColor` 选项已弃用。请改用 [`viewport` 配置](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)。

### `colorScheme` {#colorscheme}

> **已弃用：** 从 Next.js 14 起，`metadata` 中的 `colorScheme` 选项已弃用。请改用 [`viewport` 配置](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)。

### `manifest` {#manifest}

`manifest` 链接至 [Web 应用清单](https://developer.mozilla.org/docs/Web/Manifest)。它接受 URL 字符串或 `URL` 实例。

```jsx filename="layout.js | page.js"
export const metadata = {
  manifest: 'https://nextjs.org/manifest.json',
}
```

```html filename="<head> output" hideLineNumbers
<link rel="manifest" href="https://nextjs.org/manifest.json" />
```

### `twitter` {#twitter}

`twitter` 配置 Twitter Card 元数据。图片 URL 可以是绝对 URL，或者在设置 [`metadataBase`](#metadatabase) 后使用相对 URL。

设置 `card` 选择卡片类型。例如使用 `'summary_large_image'` 创建带大图的卡片：

```jsx filename="layout.js | page.js"
export const metadata = {
  twitter: {
    card: 'summary_large_image',
    title: 'Next.js',
    description: 'The React Framework for the Web',
    siteId: '1467726470533754880',
    creator: '@nextjs',
    creatorId: '1467726470533754880',
    images: ['https://nextjs.org/og.png'],
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site:id" content="1467726470533754880" />
<meta name="twitter:creator" content="@nextjs" />
<meta name="twitter:creator:id" content="1467726470533754880" />
<meta name="twitter:title" content="Next.js" />
<meta name="twitter:description" content="The React Framework for the Web" />
<meta name="twitter:image" content="https://nextjs.org/og.png" />
```

#### Twitter 字段 {#twitter-fields}

所有卡片类型都接受这些字段：

| 字段                                                   | 接受的输入                                                                                 |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `card`                                                  | `'summary'`, `'summary_large_image'`, `'player'`, 或 `'app'`                                   |
| `site`, `siteId`, `creator`, `creatorId`, `description` | `string`                                                                                       |
| `title`                                                 | `string` 或[标题对象](#title)                                                           |
| `images`                                                | URL 字符串、 `URL`, [图片描述符](#twitter-image-descriptors), 或这些值的数组 |

如果省略 `card`，解析器会在提供的 `images` 解析为非空列表时使用 `'summary_large_image'`，否则使用 `'summary'`。如果需要特定卡片类型，请显式设置 `card`。

配置 `openGraph` 后，其标题、描述和图片可填充缺失的 Twitter 字段。配置了 `openGraph` 或 `twitter` 对象时，缺失的社交标题和描述还可以继承文档的 `title` 和 `description`。

#### 播放器卡片 {#player-cards}

对于 `card: 'player'`，在 `players` 中提供媒体播放器 URL、流 URL 和尺寸。如果有多个播放器，请使用这些对象的数组：

```tsx filename="app/layout.tsx | app/page.tsx" switcher
import type { Metadata } from 'next'

export const metadata: Metadata = {
  twitter: {
    card: 'player',
    players: {
      playerUrl: 'https://example.com/player',
      streamUrl: 'https://example.com/video.mp4',
      width: 1280,
      height: 720,
    },
  },
}
```

```jsx filename="app/layout.jsx | app/page.jsx" switcher
export const metadata = {
  twitter: {
    card: 'player',
    players: {
      playerUrl: 'https://example.com/player',
      streamUrl: 'https://example.com/video.mp4',
      width: 1280,
      height: 720,
    },
  },
}
```

四个播放器字段均为必需。`playerUrl` 和 `streamUrl` 接受绝对 URL 字符串或 `URL` 实例；`width` 和 `height` 为数字。

#### 应用卡片 {#app-cards}

对于 `card: 'app'`，请提供 `app` 对象。`id` 与 `url` 映射接受可选的 `iphone`、`ipad` 和 `googleplay` 键：

```jsx filename="layout.js | page.js"
export const metadata = {
  twitter: {
    card: 'app',
    app: {
      name: 'Example App',
      id: {
        iphone: '123456789',
        ipad: '123456789',
        googleplay: 'com.example.app',
      },
      url: { iphone: 'https://example.com/app' },
    },
  },
}
```

| 字段  | 接受的输入                                                                           |
| ------ | ---------------------------------------------------------------------------------------- |
| `id`   | 必需映射。iPhone/iPad ID 接受字符串或数字；Google Play ID 接受字符串。 |
| `url`  | 绝对 URL 字符串或 `URL` 实例的可选映射                                  |
| `name` | 可选的 `string`，所有平台共用                                               |

#### Twitter 图片描述符 {#twitter-image-descriptors}

Twitter 图片描述符使用与 [Open Graph 图片描述符](#open-graph-media-descriptors)相同的字段：必需的 `url`，以及可选的 `alt`、`secureUrl`、`type`、`width` 和 `height`。

### `viewport` {#viewport}

> **已弃用：** 从 Next.js 14 起，`metadata` 中的 `viewport` 选项已弃用。请改用 [`viewport` 配置](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)。

### `verification` {#verification}

`verification` 支持 `google`、`yahoo`、`yandex` 和 `me`。每项接受字符串、数字或字符串/数字数组。使用 `other` 将其他 meta 名称映射到相同形式的值。

```jsx filename="layout.js | page.js"
export const metadata = {
  verification: {
    google: 'google',
    yandex: 'yandex',
    yahoo: 'yahoo',
    me: ['my-email', 'my-link'],
    other: {
      'custom-verification': 'custom-token',
    },
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta name="google-site-verification" content="google" />
<meta name="y_key" content="yahoo" />
<meta name="yandex-verification" content="yandex" />
<meta name="me" content="my-email" />
<meta name="me" content="my-link" />
<meta name="custom-verification" content="custom-token" />
```

### `appleWebApp` {#applewebapp}

`appleWebApp` 配置 Web 应用元数据，例如标题、启动图和状态栏样式。平台特定行为参见 Apple 的 [Safari 元数据参考](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariHTMLRef/Articles/MetaTags.html)：

```jsx filename="layout.js | page.js"
export const metadata = {
  appleWebApp: {
    title: 'Apple Web App',
    statusBarStyle: 'black-translucent',
    startupImage: [
      '/assets/startup/apple-touch-startup-image-768x1004.png',
      {
        url: '/assets/startup/apple-touch-startup-image-1536x2008.png',
        media: '(device-width: 768px) and (device-height: 1024px)',
      },
    ],
  },
}
```

`appleWebApp` 接受 `true`、`false` 或对象。`true` 启用 Web 应用能力；`false` 省略 Apple Web 应用元数据。对象字段如下：

| 字段            | 类型                                                                 | 默认值                           |
| ---------------- | -------------------------------------------------------------------- | --------------------------------- |
| `capable`        | `boolean`                                                            | `true` （提供对象时） |
| `title`          | `string`                                                             | 无                              |
| `startupImage`   | URL 字符串、 `{ url: string, media?: string }`, 或二者的数组 | 无                              |
| `statusBarStyle` | `'default'`, `'black'`, 或 `'black-translucent'`                     | `'default'`                       |

### `itunes` {#itunes}

使用 `itunes` 配置 `apple-itunes-app` [智能应用横幅](https://developer.apple.com/documentation/webkit/promoting-apps-with-smart-app-banners)：

```jsx filename="layout.js | page.js"
export const metadata = {
  itunes: {
    appId: 'myAppStoreID',
    appArgument: 'myAppArgument',
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta
  name="apple-itunes-app"
  content="app-id=myAppStoreID, app-argument=myAppArgument"
/>
```

`appId` 为必需的字符串。可选的 `appArgument` 字符串使用 [`metadataBase`](#metadatabase) 和当前路由解析。

### `alternates` {#alternates}

`alternates` 为规范 URL（canonical URL）及页面的其他版本添加链接，例如翻译版本和 RSS feed：

```jsx filename="layout.js | page.js"
export const metadata = {
  alternates: {
    canonical: { url: 'https://nextjs.org', title: 'Next.js' },
    languages: {
      'en-US': 'https://nextjs.org/en-US',
      'de-DE': 'https://nextjs.org/de-DE',
      'x-default': 'https://nextjs.org',
    },
    media: {
      'only screen and (max-width: 600px)': 'https://nextjs.org/mobile',
    },
    types: {
      'application/rss+xml': [
        { url: 'https://nextjs.org/rss', title: 'RSS feed' },
      ],
    },
  },
}
```

```html filename="<head> output" hideLineNumbers
<link rel="canonical" href="https://nextjs.org" title="Next.js" />
<link rel="alternate" hreflang="en-US" href="https://nextjs.org/en-US" />
<link rel="alternate" hreflang="de-DE" href="https://nextjs.org/de-DE" />
<link rel="alternate" hreflang="x-default" href="https://nextjs.org" />
<link
  rel="alternate"
  media="only screen and (max-width: 600px)"
  href="https://nextjs.org/mobile"
/>
<link
  rel="alternate"
  type="application/rss+xml"
  href="https://nextjs.org/rss"
  title="RSS feed"
/>
```

| 字段       | 接受的输入                                                                              |
| ----------- | ------------------------------------------------------------------------------------------- |
| `canonical` | URL 字符串、 `URL`, 或 `{ url: string \| URL, title?: string }`                              |
| `languages` | 语言代码（包括 `'x-default'`）到 URL 字符串、 `URL`, 或描述符数组 |
| `media`     | 媒体查询到 URL 字符串、 `URL`, 或描述符数组                            |
| `types`     | 内容类型到 URL 字符串、 `URL`, 或描述符数组                            |

映射中的描述符使用 `{ url: string | URL, title?: string }`。可选的描述符 `title` 会为链接添加 `title` 属性。使用数组可为同一映射键提供多个链接。

### `appLinks` {#applinks}

`appLinks` 描述页面对应的原生应用目标。请配置你的应用所支持的平台：

```jsx filename="layout.js | page.js"
export const metadata = {
  appLinks: {
    ios: {
      url: 'https://nextjs.org/ios',
      app_store_id: 'app_store_id',
    },
    android: {
      package: 'com.example.android/package',
      app_name: 'app_name_android',
    },
    web: {
      url: 'https://nextjs.org/web',
      should_fallback: true,
    },
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta property="al:ios:url" content="https://nextjs.org/ios" />
<meta property="al:ios:app_store_id" content="app_store_id" />
<meta property="al:android:package" content="com.example.android/package" />
<meta property="al:android:app_name" content="app_name_android" />
<meta property="al:web:url" content="https://nextjs.org/web" />
<meta property="al:web:should_fallback" content="true" />
```

每个平台接受一个描述符或描述符数组。描述符字段如下：

| 平台                                        | 必需字段           | 可选字段                                                      |
| ----------------------------------------------- | ------------------------- | -------------------------------------------------------------------- |
| `ios`, `iphone`, `ipad`                         | `url` (`string` 或 `URL`) | `app_store_id` (`string` 或 `number`), `app_name` (`string`)         |
| `android`                                       | `package` (`string`)      | `url` (`string` 或 `URL`), `class` (`string`), `app_name` (`string`) |
| `windows_phone`, `windows`, `windows_universal` | `url` (`string` 或 `URL`) | `app_id` (`string`), `app_name` (`string`)                           |
| `web`                                           | `url` (`string` 或 `URL`) | `should_fallback` (`boolean`)                                        |

每个字段都输出 `al:<platform>:<field>`，如 `al:iphone:app_name` 或 `al:windows:app_id`。

### `archives` {#archives}

`archives` 链接至具有历史价值的记录、文档或其他材料的集合（[来源](https://www.w3.org/TR/2011/WD-html5-20110113/links.html#rel-archives)）。它接受字符串或字符串数组。

```jsx filename="layout.js | page.js"
export const metadata = {
  archives: ['https://nextjs.org/13'],
}
```

```html filename="<head> output" hideLineNumbers
<link rel="archives" href="https://nextjs.org/13" />
```

### `assets` {#assets}

`assets` 接受字符串或字符串数组。

```jsx filename="layout.js | page.js"
export const metadata = {
  assets: ['https://nextjs.org/assets'],
}
```

```html filename="<head> output" hideLineNumbers
<link rel="assets" href="https://nextjs.org/assets" />
```

### `bookmarks` {#bookmarks}

`bookmarks` 接受字符串或字符串数组。

```jsx filename="layout.js | page.js"
export const metadata = {
  bookmarks: ['https://nextjs.org/13'],
}
```

```html filename="<head> output" hideLineNumbers
<link rel="bookmarks" href="https://nextjs.org/13" />
```

### `pagination` {#pagination}

`pagination` 链接至序列中的上一页和下一页。其 `previous` 和 `next` 字段各自接受字符串或 `URL`，并输出 `rel="prev"` 和 `rel="next"` 链接。

```jsx filename="layout.js | page.js"
export const metadata = {
  pagination: {
    previous: 'https://nextjs.org/blog?page=1',
    next: 'https://nextjs.org/blog?page=3',
  },
}
```

```html filename="<head> output" hideLineNumbers
<link rel="prev" href="https://nextjs.org/blog?page=1" />
<link rel="next" href="https://nextjs.org/blog?page=3" />
```

### `abstract` {#abstract}

`abstract` 接受字符串并输出 `<meta name="abstract" content="..." />`。建议使用取代了此字段的 [`description`](#description)。

### `classification` {#classification}

`classification` 接受字符串并输出 `<meta name="classification" content="..." />`。

### `category` {#category}

`category` 接受字符串并输出 `category` meta 标签。

```jsx filename="layout.js | page.js"
export const metadata = {
  category: 'technology',
}
```

```html filename="<head> output" hideLineNumbers
<meta name="category" content="technology" />
```

### `facebook` {#facebook}

`facebook.appId` 接受字符串；`facebook.admins` 接受字符串或字符串数组。若要输出两组标签，请同时提供 `appId` 和 `admins` 数组。平台要求见 [Facebook 参考](https://developers.facebook.com/docs/plugins/comments/#moderation-setup-instructions)。

```jsx filename="layout.js | page.js"
export const metadata = {
  facebook: {
    appId: '12345678',
    admins: ['12345678', '87654321'],
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta property="fb:app_id" content="12345678" />
<meta property="fb:admins" content="12345678" />
<meta property="fb:admins" content="87654321" />
```

### `pinterest` {#pinterest}

使用 `pinterest.richPin` 启用或禁用 [Pinterest Rich Pins](https://developers.pinterest.com/docs/web-features/rich-pins-overview/)。它接受布尔值或字符串，并输出 `pinterest-rich-pin` meta 标签。

```jsx filename="layout.js | page.js"
export const metadata = {
  pinterest: {
    richPin: true,
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta property="pinterest-rich-pin" content="true" />
```

### `other` {#other}

使用 `other` 自定义具名 meta 标签。值可以是字符串、数字或二者的数组。数组会输出多个同名标签：

```jsx filename="layout.js | page.js"
export const metadata = {
  other: {
    custom: ['meta1', 'meta2'],
  },
}
```

```html filename="<head> output" hideLineNumbers
<meta name="custom" content="meta1" /> <meta name="custom" content="meta2" />
```

## 类型 {#types}

可以使用 `Metadata` 类型为元数据提供类型安全。如果在 IDE 中使用[内置 TypeScript 插件](/zh-doc-nextjs/docs/app/api-reference/config/typescript/)，无需手动添加类型，但仍可根据需要显式添加。

### `metadata` 对象 {#metadata-object}

```tsx filename="layout.tsx | page.tsx"
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js',
}
```

### `generateMetadata` 函数 {#generatemetadata-function-1}

#### 普通函数 {#regular-function}

```tsx filename="layout.tsx | page.tsx"
import type { Metadata } from 'next'

export function generateMetadata(): Metadata {
  return {
    title: 'Next.js',
  }
}
```

#### 异步函数 {#async-function}

```tsx filename="layout.tsx | page.tsx"
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Next.js',
  }
}
```

#### 使用路由段 props {#with-segment-props}

```tsx filename="layout.tsx | page.tsx"
import type { Metadata } from 'next'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export function generateMetadata({ params, searchParams }: Props): Metadata {
  return {
    title: 'Next.js',
  }
}

export default function Page({ params, searchParams }: Props) {}
```

#### 使用父级元数据 {#with-parent-metadata}

```tsx filename="layout.tsx | page.tsx"
import type { Metadata, ResolvingMetadata } from 'next'

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  return {
    title: 'Next.js',
  }
}
```

#### JavaScript 项目 {#javascript-projects}

对于 JavaScript 项目，可以使用 JSDoc 提供类型安全。

```js filename="layout.js | page.js"
/** @type {import("next").Metadata} */
export const metadata = {
  title: 'Next.js',
}
```

## 不支持的元数据 {#unsupported-metadata}

旧的顶层键 `apple-touch-fullscreen` 和 `apple-touch-icon-precomposed` 已弃用，且不接受值。请分别使用 `appleWebApp` 和 `icons.apple`。图标描述符的 `rel` 是独立的链接属性。

以下元数据类型目前没有内置支持。不过，仍然可以在布局或页面本身中渲染它们。

| 元数据                      | 建议                                                                                                                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<meta http-equiv="...">`     | 通过以下方式设置适当的 HTTP 标头： [`redirect()`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/), [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/#nextresponse), [安全标头](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/headers/) |
| `<base>`                      | 直接在布局或页面中渲染该标签。                                                                                                                                                                                                 |
| `<noscript>`                  | 直接在布局或页面中渲染该标签。                                                                                                                                                                                                 |
| `<style>`                     | 了解更多 [Next.js 样式](/zh-doc-nextjs/docs/app/getting-started/css/).                                                                                                                                                                        |
| `<script>`                    | 了解更多 [脚本使用](/zh-doc-nextjs/docs/app/guides/scripts/).                                                                                                                                                                                  |
| `<link rel="stylesheet" />`   | 直接在布局或页面中 `import` 样式表。                                                                                                                                                                                  |
| `<link rel="preload" />`      | 使用 [ReactDOM preload 方法](#link-relpreload)                                                                                                                                                                                              |
| `<link rel="preconnect" />`   | 使用 [ReactDOM preconnect 方法](#link-relpreconnect)                                                                                                                                                                                        |
| `<link rel="dns-prefetch" />` | 使用 [ReactDOM prefetchDNS 方法](#link-reldns-prefetch)                                                                                                                                                                                     |

## 资源提示 {#resource-hints}

`<link>` 元素有多个 `rel` 关键字，可用来提示浏览器可能需要某项外部资源。浏览器根据关键字利用这些信息执行预加载优化。

虽然 Metadata API 不直接支持这些提示，但可以使用新的 [`ReactDOM` 方法](https://github.com/facebook/react/pull/26237) 将它们安全地插入文档的 `<head>`。

```tsx filename="app/preload-resources.tsx" switcher
'use client'

import ReactDOM from 'react-dom'

export function PreloadResources() {
  ReactDOM.preload('...', { as: '...' })
  ReactDOM.preconnect('...', { crossOrigin: '...' })
  ReactDOM.prefetchDNS('...')

  return '...'
}
```

```jsx filename="app/preload-resources.js" switcher
'use client'

import ReactDOM from 'react-dom'

export function PreloadResources() {
  ReactDOM.preload('...', { as: '...' })
  ReactDOM.preconnect('...', { crossOrigin: '...' })
  ReactDOM.prefetchDNS('...')

  return '...'
}
```

### `<link rel="preload">` {#link-relpreload}

在页面渲染（浏览器）生命周期早期开始加载资源。[MDN 文档](https://developer.mozilla.org/docs/Web/HTML/Attributes/rel/preload)。

```tsx
ReactDOM.preload(href: string, options: { as: string })
```

```html filename="<head> output" hideLineNumbers
<link rel="preload" href="..." as="..." />
```

### `<link rel="preconnect">` {#link-relpreconnect}

预先建立与源站的连接。[MDN 文档](https://developer.mozilla.org/docs/Web/HTML/Attributes/rel/preconnect)。

```tsx
ReactDOM.preconnect(href: string, options?: { crossOrigin?: string })
```

```html filename="<head> output" hideLineNumbers
<link rel="preconnect" href="..." crossorigin />
```

### `<link rel="dns-prefetch">` {#link-reldns-prefetch}

在发出资源请求前尝试解析域名。[MDN 文档](https://developer.mozilla.org/docs/Web/HTML/Attributes/rel/dns-prefetch)。

```tsx
ReactDOM.prefetchDNS(href: string)
```

```html filename="<head> output" hideLineNumbers
<link rel="dns-prefetch" href="..." />
```

> **注意：**
>
> - 这些方法目前仅在客户端组件中受支持，而客户端组件在首次页面加载时仍会进行服务器端渲染。
> - Next.js 内置功能（如 `next/font`、`next/image` 和 `next/script`）会自动处理相关资源提示。

## 行为 {#behavior}

### 默认字段 {#default-fields}

即使路由未定义元数据，也始终会添加两个默认的 `meta` 标签：

- [meta charset 标签](https://developer.mozilla.org/docs/Web/HTML/Element/meta#attr-charset)设置网站的字符编码。
- [meta viewport 标签](https://developer.mozilla.org/docs/Web/HTML/Viewport_meta_tag)设置网站视口宽度和缩放比例，以适配不同设备。

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

> **注意：** 可以使用 [`viewport` 对象或 `generateViewport` 函数](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/) 自定义默认的 viewport meta 标签。

### 流式元数据 {#streaming-metadata}

流式元数据允许 Next.js 在无需等待 `generateMetadata` 完成的情况下渲染初始 UI 并发送给浏览器。

当 `generateMetadata` 解析完成后，生成的元数据标签会追加到 `<body>` 标签中。我们已经验证，能够执行 JavaScript 并检查完整 DOM 的爬虫（如 `Googlebot`）可以正确理解这些元数据。

对于不能执行 JavaScript 的 **HTML 受限爬虫**（如 `facebookexternalhit`），Next.js 会等待 `generateMetadata` 完成后再开始响应。生成的元数据位于 `<head>` 标签中。`generateMetadata` 解析完成后，Next.js 可以开始响应并流式发送剩余页面内容。

Next.js 通过检查 User Agent 标头自动识别 **HTML 受限爬虫**。可以在 Next.js 配置文件中使用 [`htmlLimitedBots`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/htmlLimitedBots/) 选项覆盖默认的 [User Agent 列表](https://github.com/vercel/next.js/blob/canary/packages/next/src/shared/lib/router/utils/html-bots.ts)。

若要完全禁用流式元数据：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const config: NextConfig = {
  htmlLimitedBots: /.*/,
}

export default config
```

```js filename="next.config.js" switcher
module.exports = {
  htmlLimitedBots: /.*/,
}
```

流式元数据通过缩短 [TTFB](https://developer.mozilla.org/docs/Glossary/Time_to_first_byte) 改善感知性能，也有助于缩短 [LCP](https://developer.mozilla.org/docs/Glossary/Largest_contentful_paint) 时间。

覆盖 `htmlLimitedBots` 可能导致响应时间变长。流式元数据属于高级功能，默认设置应该足以满足大多数场景。

### 与 Cache Components 一起使用 {#with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/) 后，`generateMetadata` 遵循与其他组件相同的规则。如果元数据访问运行时数据（`cookies()`、`headers()`、`params`、`searchParams`）或执行未缓存的数据获取，就会推迟到请求时执行。

Next.js 如何处理这种情况取决于页面的其他部分：

- **如果其他部分也推迟到请求时执行：** 预渲染会生成静态外壳，元数据与其他延迟内容一起流式传输。
- **如果页面或布局的其他部分完全可以预渲染：** Next.js 要求做出显式选择：如果可能，则缓存数据；否则明确表明延迟渲染是有意为之。

在页面其余部分完全可以预渲染的情况下，于运行时流式传输元数据并不常见。为确认这是有意行为，Next.js 会抛出错误，指出需要处理的页面或布局。

有两个解决选项。如果元数据依赖外部数据但不依赖运行时数据，请使用 `use cache`：

```tsx filename="app/page.tsx" highlight={2}
export async function generateMetadata() {
  'use cache'
  const { title, description } = await db.query('site-metadata')
  return { title, description }
}
```

如果元数据确实需要运行时数据，请在页面中添加动态标记组件：

```tsx filename="app/page.tsx" highlight={11-14,19,31}
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { connection } from 'next/server'

export async function generateMetadata() {
  const token = (await cookies()).get('token')?.value
  // ... use token to fetch personalized metadata
  return { title: 'Personalized Title' }
}

const Connection = async () => {
  await connection()
  return null
}

async function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <Connection />
    </Suspense>
  )
}

export default function Page() {
  // DO NOT place await connection() here
  // doing so prevents the article tag content from
  // being included in the static shell
  return (
    <>
      <article>Static content</article>
      <DynamicMarker />
    </>
  )
}
```

`DynamicMarker` 组件不渲染任何内容，但会告诉 Next.js 页面有明确的动态内容。它的[空 fallback](/zh-doc-nextjs/docs/app/guides/streaming/#choosing-a-fallback) 使静态内容可以预渲染，而无需为标记添加加载 UI。

完整修复选项及权衡请参见 [Next.js 在 `generateMetadata()` 中遇到运行时数据](https://nextjs.org/docs/messages/blocking-prerender-metadata-runtime)与 [Next.js 在 `generateMetadata()` 中遇到未缓存数据](https://nextjs.org/docs/messages/blocking-prerender-metadata-dynamic)。

### 顺序 {#ordering}

元数据按顺序求值，从根路由段开始，直到最接近最终 `page.js` 路由段的路由段。例如：

1. `app/layout.tsx`（根布局）
2. `app/blog/layout.tsx`（嵌套博客布局）
3. `app/blog/[slug]/page.tsx`（博客页面）

### 合并 {#merging}

按照[求值顺序](#ordering)，同一路由中多个路由段导出的 Metadata 对象会进行**浅合并**，形成路由最终输出的元数据。重复的键按顺序**替换**。

这意味着在较早路由段中定义、带有嵌套字段的元数据（如 [`openGraph`](#opengraph) 和 [`robots`](#robots)）会被最后一个定义它们的路由段**覆盖**。

`other` 字段是例外：其自定义标签名称会在路由段之间合并。如果两个路由段提供同一个自定义标签名称，则后者的值替换前者的值。

#### 覆盖字段 {#overwriting-fields}

```jsx filename="app/layout.js"
export const metadata = {
  title: 'Acme',
  openGraph: {
    title: 'Acme',
    description: 'Acme is a...',
  },
}
```

```jsx filename="app/blog/page.js"
export const metadata = {
  title: 'Blog',
  openGraph: {
    title: 'Blog',
  },
}

// Output:
// <title>Blog</title>
// <meta property="og:title" content="Blog" />
```

上面的示例中：

- `app/layout.js` 的 `title` 被 `app/blog/page.js` 的 `title` **替换**。
- 由于 `app/blog/page.js` 设置了 `openGraph` 元数据，`app/layout.js` 的所有 `openGraph` 字段都被 `app/blog/page.js` **替换**。请注意 `openGraph.description` 不再存在。

如果希望在路由段之间共享某些嵌套字段，同时覆盖其他字段，可以将这些字段提取到独立的变量中：

```jsx filename="app/shared-metadata.js"
export const openGraphImage = { images: ['http://...'] }
```

```jsx filename="app/page.js"
import { openGraphImage } from './shared-metadata'

export const metadata = {
  openGraph: {
    ...openGraphImage,
    title: 'Home',
  },
}
```

```jsx filename="app/about/page.js"
import { openGraphImage } from '../shared-metadata'

export const metadata = {
  openGraph: {
    ...openGraphImage,
    title: 'About',
  },
}
```

上面的示例中，`app/layout.js` 和 `app/about/page.js` 共享 OG 图片，但标题不同。

#### 继承字段 {#inheriting-fields}

```jsx filename="app/layout.js"
export const metadata = {
  title: 'Acme',
  openGraph: {
    title: 'Acme',
    description: 'Acme is a...',
  },
}
```

```jsx filename="app/about/page.js"
export const metadata = {
  title: 'About',
}

// Output:
// <title>About</title>
// <meta property="og:title" content="Acme" />
// <meta property="og:description" content="Acme is a..." />
```

**说明**

- `app/layout.js` 的 `title` 被 `app/about/page.js` 的 `title` **替换**。
- 由于 `app/about/page.js` 未设置 `openGraph` 元数据，`app/about/page.js` **继承**了 `app/layout.js` 的所有 `openGraph` 字段。

## 版本历史 {#version-history}

| 版本   | 变更                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v15.2.0` | 为 `generateMetadata` 引入流式支持。                                                                                                     |
| `v14.0.0` | `viewport`、`themeColor` 和 `colorScheme` 已弃用，改用 [`viewport` 配置](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/). |
| `v13.2.0` | 引入 `metadata` 和 `generateMetadata`。                                                                                                           |

## 后续步骤 {#next-steps}

查看所有 Metadata API 选项。

- [元数据文件](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/)：元数据文件约定的 API 文档。
- [generateViewport](/zh-doc-nextjs/docs/app/api-reference/functions/generate-viewport/)：`generateViewport` 函数的 API 参考。
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [cacheComponents](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)：了解如何在 Next.js 中启用 `cacheComponents` 标志。
