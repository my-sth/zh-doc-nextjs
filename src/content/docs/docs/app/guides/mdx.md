---
title: "Markdown 与 MDX"
slug: "docs/app/guides/mdx"
original: "https://nextjs.org/docs/app/guides/mdx"
sourceHash: "a1fca6301ae3129654d5e38288950c8fbc3343551ade88110ddbb3074d90a940"
---

[Markdown](https://daringfireball.net/projects/markdown/syntax) 是一种用于格式化文本的轻量级标记语言。它允许你使用纯文本语法写作，并将内容转换为结构有效的 HTML。Markdown 常用于编写网站和博客的内容。

你这样编写……

```md
I **love** using [Next.js](https://nextjs.org/)
```

输出：

```html
<p>I <strong>love</strong> using <a href="https://nextjs.org/">Next.js</a></p>
```

[MDX](https://mdxjs.com/) 是 Markdown 的超集，可以在 Markdown 文件中直接编写 [JSX](https://react.dev/learn/writing-markup-with-jsx)。它是向内容添加动态交互、嵌入 React 组件的一种强大方式。

Next.js 既支持应用内部的本地 MDX 内容，也支持在服务端动态获取远程 MDX 文件。Next.js 插件负责将 Markdown 和 React 组件转换为 HTML，也支持在服务端组件（App Router 的默认组件类型）中使用。

> **提示**：请查看 [Portfolio Starter Kit](https://vercel.com/templates/next.js/portfolio-starter-kit) 模板，它提供了完整可用的示例。

## 安装依赖 {#install-dependencies}

`@next/mdx` 包及相关包用于配置 Next.js，使其能够处理 Markdown 和 MDX。**它从本地文件获取数据**，允许你在 `/pages` 或 `/app` 目录中直接创建扩展名为 `.md` 或 `.mdx` 的页面。

安装以下依赖包，以便使用 Next.js 渲染 MDX：

```bash package="pnpm"
pnpm add @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

```bash package="npm"
npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

```bash package="yarn"
yarn add @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

```bash package="bun"
bun add @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

## 配置 `next.config.mjs` {#configure-nextconfigmjs}

更新项目根目录中的 `next.config.mjs` 文件，配置其使用 MDX：

```js filename="next.config.mjs"
import createMDX from '@next/mdx'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // Optionally, add any other Next.js config below
}

const withMDX = createMDX({
  // Add markdown plugins here, as desired
})

// Merge MDX config with Next.js config
export default withMDX(nextConfig)
```

这使得 `.mdx` 文件能够充当应用中的页面、路由或可导入模块。

### 处理 `.md` 文件 {#handling-md-files}

默认情况下，`@next/mdx` 只编译扩展名为 `.mdx` 的文件。要使用 webpack 处理 `.md` 文件，请更新 `extension` 选项：

```js filename="next.config.mjs"
const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
})
```

## 添加 `mdx-components.tsx` 文件 {#add-an-mdx-componentstsx-file}

在项目根目录中创建 `mdx-components.tsx`（或 `.js`）文件，用于定义全局 MDX 组件。例如，可以放在与 `pages` 或 `app` 同一级的位置，或者在适用时放在 `src` 目录内。

```tsx filename="mdx-components.tsx" switcher
import type { MDXComponents } from 'mdx/types'

const components: MDXComponents = {}

export function useMDXComponents(): MDXComponents {
  return components
}
```

```js filename="mdx-components.js" switcher
const components = {}

export function useMDXComponents() {
  return components
}
```

> **提示**：
>
> - 将 `@next/mdx` 与 App Router 搭配使用时，**必须**提供 `mdx-components.tsx`，否则无法正常工作。
> - 进一步了解 [`mdx-components.tsx` 文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/mdx-components/)。
> - 了解如何[使用自定义样式和组件](#using-custom-styles-and-components)。

## 渲染 MDX {#rendering-mdx}

可以使用 Next.js 基于文件的路由，或者将 MDX 文件导入其他页面，以渲染 MDX。

### 使用基于文件的路由 {#using-file-based-routing}

使用基于文件的路由时，可以像使用其他页面一样使用 MDX 页面。

对于 App Router 应用，这还包括可以使用[元数据（metadata）](/zh-doc-nextjs/docs/app/getting-started/metadata-and-og-images/)。

在 `/app` 目录中创建一个新的 MDX 页面：

```txt
  my-project
  ├── app
  │   └── mdx-page
  │       └── page.(mdx/md)
  |── mdx-components.(tsx/js)
  └── package.json
```

你可以在这些文件中使用 MDX，甚至直接在 MDX 页面内导入 React 组件：

```mdx
import { MyComponent } from 'my-component'

# Welcome to my MDX page!

This is some **bold** and _italics_ text.

This is a list in markdown:

- One
- Two
- Three

Checkout my React component:

<MyComponent />
```

导航至 `/mdx-page` 路由，应当即可看到已渲染的 MDX 页面。

### 使用导入 {#using-imports}

在 `/app` 目录中创建一个新页面，并在你希望的位置创建一个 MDX 文件：

```txt
  .
  ├── app/
  │   └── mdx-page/
  │       └── page.(tsx/js)
  ├── markdown/
  │   └── welcome.(mdx/md)
  ├── mdx-components.(tsx/js)
  └── package.json
```

你可以在这些文件中使用 MDX，甚至直接在 MDX 页面内导入 React 组件：

```mdx filename="markdown/welcome.mdx" switcher
import { MyComponent } from 'my-component'

# Welcome to my MDX page!

This is some **bold** and _italics_ text.

This is a list in markdown:

- One
- Two
- Three

Checkout my React component:

<MyComponent />
```

在页面中导入 MDX 文件，以显示内容：

```tsx filename="app/mdx-page/page.tsx" switcher
import Welcome from '@/markdown/welcome.mdx'

export default function Page() {
  return <Welcome />
}
```

```jsx filename="app/mdx-page/page.js" switcher
import Welcome from '@/markdown/welcome.mdx'

export default function Page() {
  return <Welcome />
}
```

导航至 `/mdx-page` 路由，应当即可看到已渲染的 MDX 页面。

### 使用动态导入 {#using-dynamic-imports}

可以动态导入 MDX 组件，而不是针对 MDX 文件使用文件系统路由。

例如，你可以设置一个动态路由段，从单独的目录中加载 MDX 组件：

:::info[原文图例]
图示展示动态 MDX 组件使用的路由段及其文件目录。
[查看官网原图（浅色与深色版本）](https://nextjs.org/docs/app/guides/mdx#using-dynamic-imports)
:::

可使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 预渲染给定的路由。在导入前检查请求的 slug 是否对应真实文件，如果文件不存在，则调用 [`notFound()`](/zh-doc-nextjs/docs/app/api-reference/functions/not-found/)：

```tsx filename="app/blog/[slug]/page.tsx" switcher
import { notFound } from 'next/navigation'

const contentSlugs = ['welcome', 'about']

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  if (!contentSlugs.includes(slug)) {
    notFound()
  }

  const { default: Post } = await import(`@/content/${slug}.mdx`)

  return <Post />
}

export function generateStaticParams() {
  return contentSlugs.map((slug) => ({ slug }))
}
```

```jsx filename="app/blog/[slug]/page.js" switcher
import { notFound } from 'next/navigation'

const contentSlugs = ['welcome', 'about']

export default async function Page({ params }) {
  const { slug } = await params

  if (!contentSlugs.includes(slug)) {
    notFound()
  }

  const { default: Post } = await import(`@/content/${slug}.mdx`)

  return <Post />
}

export function generateStaticParams() {
  return contentSlugs.map((slug) => ({ slug }))
}
```

> **提示**：确保在导入时指定 `.mdx` 扩展名。虽然并不要求使用[模块路径别名](/zh-doc-nextjs/docs/app/getting-started/installation/#set-up-absolute-imports-and-module-path-aliases)（例如 `@/content`），但它们能够简化导入路径。

## 使用自定义样式和组件 {#using-custom-styles-and-components}

Markdown 渲染时会映射为原生 HTML 元素。例如，编写下面的 Markdown：

```md
## This is a heading

This is a list in markdown:

- One
- Two
- Three
```

会生成以下 HTML：

```html
<h2>This is a heading</h2>

<p>This is a list in markdown:</p>

<ul>
  <li>One</li>
  <li>Two</li>
  <li>Three</li>
</ul>
```

为了为 Markdown 设置样式，可以提供映射至生成的 HTML 元素的自定义组件。样式和组件可以在全局、局部以及共享布局中实现。

### 全局样式和组件 {#global-styles-and-components}

在 `mdx-components.tsx` 中添加样式和组件，会影响应用中*所有* MDX 文件。

```tsx filename="mdx-components.tsx" switcher
import type { MDXComponents } from 'mdx/types'
import Image, { ImageProps } from 'next/image'

// This file allows you to provide custom React components
// to be used in MDX files. You can import and use any
// React component you want, including inline styles,
// components from other libraries, and more.

const components = {
  // Allows customizing built-in components, e.g. to add styling.
  h1: ({ children }) => (
    <h1 style={{ color: 'red', fontSize: '48px' }}>{children}</h1>
  ),
  img: (props) => (
    <Image
      sizes="100vw"
      style={{ width: '100%', height: 'auto' }}
      {...(props as ImageProps)}
    />
  ),
} satisfies MDXComponents

export function useMDXComponents(): MDXComponents {
  return components
}
```

```jsx filename="mdx-components.js" switcher
import Image from 'next/image'

// This file allows you to provide custom React components
// to be used in MDX files. You can import and use any
// React component you want, including inline styles,
// components from other libraries, and more.

const components = {
  // Allows customizing built-in components, e.g. to add styling.
  h1: ({ children }) => (
    <h1 style={{ color: 'red', fontSize: '48px' }}>{children}</h1>
  ),
  img: (props) => (
    <Image sizes="100vw" style={{ width: '100%', height: 'auto' }} {...props} />
  ),
}

export function useMDXComponents() {
  return components
}
```

### 局部样式和组件 {#local-styles-and-components}

可以将局部样式和组件传给导入的 MDX 组件，从而应用到特定页面。这些样式和组件会与[全局样式和组件](#global-styles-and-components)合并，并覆盖全局定义。

```tsx filename="app/mdx-page/page.tsx" switcher
import Welcome from '@/markdown/welcome.mdx'

function CustomH1({ children }) {
  return <h1 style={{ color: 'blue', fontSize: '100px' }}>{children}</h1>
}

const overrideComponents = {
  h1: CustomH1,
}

export default function Page() {
  return <Welcome components={overrideComponents} />
}
```

```jsx filename="app/mdx-page/page.js" switcher
import Welcome from '@/markdown/welcome.mdx'

function CustomH1({ children }) {
  return <h1 style={{ color: 'blue', fontSize: '100px' }}>{children}</h1>
}

const overrideComponents = {
  h1: CustomH1,
}

export default function Page() {
  return <Welcome components={overrideComponents} />
}
```

### 共享布局 {#shared-layouts}

要在多个 MDX 页面之间共享布局，可以使用 App Router 的[内置布局支持](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)。

```tsx filename="app/mdx-page/layout.tsx" switcher
export default function MdxLayout({ children }: { children: React.ReactNode }) {
  // Create any shared layout or styles here
  return <div style={{ color: 'blue' }}>{children}</div>
}
```

```jsx filename="app/mdx-page/layout.js" switcher
export default function MdxLayout({ children }) {
  // Create any shared layout or styles here
  return <div style={{ color: 'blue' }}>{children}</div>
}
```

### 使用 Tailwind typography 插件 {#using-tailwind-typography-plugin}

如果使用 [Tailwind](https://tailwindcss.com) 为应用设置样式，可以使用 [`@tailwindcss/typography` 插件](https://tailwindcss.com/docs/plugins#typography)，在 Markdown 文件中复用 Tailwind 配置与样式。

该插件提供一组 `prose` 类，可为来源于 Markdown 等格式的内容块添加排版样式。

[安装 Tailwind typography](https://github.com/tailwindlabs/tailwindcss-typography?tab=readme-ov-file#installation)，并配合[共享布局](#shared-layouts)添加想要的 `prose` 样式。

```tsx filename="app/mdx-page/layout.tsx" switcher
export default function MdxLayout({ children }: { children: React.ReactNode }) {
  // Create any shared layout or styles here
  return (
    <div className="prose prose-headings:mt-8 prose-headings:font-semibold prose-headings:text-black prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-3xl prose-h4:text-2xl prose-h5:text-xl prose-h6:text-lg dark:prose-headings:text-white">
      {children}
    </div>
  )
}
```

```jsx filename="app/mdx-page/layout.js" switcher
export default function MdxLayout({ children }) {
  // Create any shared layout or styles here
  return (
    <div className="prose prose-headings:mt-8 prose-headings:font-semibold prose-headings:text-black prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-3xl prose-h4:text-2xl prose-h5:text-xl prose-h6:text-lg dark:prose-headings:text-white">
      {children}
    </div>
  )
}
```

## Frontmatter {#frontmatter}

Frontmatter 是一种类似 YAML 的键值对，可用于保存页面相关的数据。`@next/mdx` 默认**不**支持 Frontmatter，不过有很多方式可以为 MDX 内容添加 Frontmatter，例如：

- [remark-frontmatter](https://github.com/remarkjs/remark-frontmatter)
- [remark-mdx-frontmatter](https://github.com/remcohaszing/remark-mdx-frontmatter)
- [gray-matter](https://github.com/jonschlinkert/gray-matter)

`@next/mdx` **允许**像其他 JavaScript 组件那样使用导出：

```mdx filename="content/blog-post.mdx" switcher
export const metadata = {
  author: 'John Doe',
}

# Blog post
```

现在可以在 MDX 文件之外引用元数据：

```tsx filename="app/blog/page.tsx" switcher
import BlogPost, { metadata } from '@/content/blog-post.mdx'

export default function Page() {
  console.log('metadata: ', metadata)
  //=> { author: 'John Doe' }
  return <BlogPost />
}
```

```jsx filename="app/blog/page.js" switcher
import BlogPost, { metadata } from '@/content/blog-post.mdx'

export default function Page() {
  console.log('metadata: ', metadata)
  //=> { author: 'John Doe' }
  return <BlogPost />
}
```

一个常见的使用场景是，你希望遍历一组 MDX 文件并提取数据。例如，根据所有博客文章创建一个博客索引页。可以使用 [Node.js 的 `fs` 模块](https://nodejs.org/api/fs.html)或 [globby](https://www.npmjs.com/package/globby) 等包读取文章目录并提取元数据。

> **提示**：
>
> - `fs` 和 `globby` 等工具只能在服务端使用。
> - 请查看 [Portfolio Starter Kit](https://vercel.com/templates/next.js/portfolio-starter-kit) 模板，它提供了完整可用的示例。

## remark 和 rehype 插件 {#remark-and-rehype-plugins}

可以选择提供 remark 和 rehype 插件，用于转换 MDX 内容。

例如，可以使用 [`remark-gfm`](https://github.com/remarkjs/remark-gfm) 来支持 GitHub Flavored Markdown。

由于 remark 和 rehype 生态仅支持 ESM，你需要使用 `next.config.mjs` 或 `next.config.ts` 作为配置文件。

```js filename="next.config.mjs"
import remarkGfm from 'remark-gfm'
import createMDX from '@next/mdx'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow .mdx extensions for files
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // Optionally, add any other Next.js config below
}

const withMDX = createMDX({
  // Add markdown plugins here, as desired
  options: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [],
  },
})

// Combine MDX and Next.js config
export default withMDX(nextConfig)
```

### 在 Turbopack 中使用插件 {#using-plugins-with-turbopack}

要在 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 中使用插件，请升级至最新版 `@next/mdx`，并使用字符串指定插件名称：

```js filename="next.config.mjs"
import createMDX from '@next/mdx'

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      // Without options
      'remark-gfm',
      // With options
      ['remark-toc', { heading: 'The Table' }],
    ],
    rehypePlugins: [
      // Without options
      'rehype-slug',
      // With options
      ['rehype-katex', { strict: true, throwOnError: true }],
    ],
  },
})

export default withMDX(nextConfig)
```

> **提示**：
>
> 尚不能将选项不可序列化的 remark 和 rehype 插件与 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 搭配使用，因为 JavaScript 函数无法传递给 Rust。

## 深入探讨：如何将 Markdown 转换为 HTML？ {#deep-dive-how-do-you-transform-markdown-into-html}

React 并不原生理解 Markdown。首先需要将 Markdown 纯文本转换为 HTML。这可以借助 `remark` 和 `rehype` 实现。

`remark` 是围绕 Markdown 构建的一套工具生态。`rehype` 类似，只不过面向 HTML。例如，以下代码片段将 Markdown 转换为 HTML：

```js
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeSanitize from 'rehype-sanitize'
import rehypeStringify from 'rehype-stringify'

main()

async function main() {
  const file = await unified()
    .use(remarkParse) // Convert into markdown AST
    .use(remarkRehype) // Transform to HTML AST
    .use(rehypeSanitize) // Sanitize HTML input
    .use(rehypeStringify) // Convert AST into serialized HTML
    .process('Hello, Next.js!')

  console.log(String(file)) // <p>Hello, Next.js!</p>
}
```

`remark` 和 `rehype` 生态包含许多插件，用于[语法高亮](https://github.com/atomiks/rehype-pretty-code)、[给标题添加链接](https://github.com/rehypejs/rehype-autolink-headings)、[生成目录](https://github.com/remarkjs/remark-toc)等。

按照上面所示使用 `@next/mdx` 时，**无须**直接使用 `remark` 或 `rehype`，因为这些工作已由插件处理。这里介绍它们，是为了帮助深入理解 `@next/mdx` 包在底层所做的事情。

## 使用基于 Rust 的 MDX 编译器（实验性） {#using-the-rust-based-mdx-compiler-experimental}

Next.js 支持一个用 Rust 编写的新 MDX 编译器。这个编译器仍处于实验阶段，不建议用于生产环境。要使用新的编译器，需要在将 `next.config.js` 传入 `withMDX` 时对其进行配置：

```js filename="next.config.js"
module.exports = withMDX({
  experimental: {
    mdxRs: true,
  },
})
```

`mdxRs` 还接受一个对象，可用于配置如何转换 MDX 文件。

```js filename="next.config.js"
module.exports = withMDX({
  experimental: {
    mdxRs: {
      jsxRuntime?: string            // Custom jsx runtime
      jsxImportSource?: string       // Custom jsx import source,
      providerImportSource?: string  // Module providing a `useMDXComponents` context
      mdxType?: 'gfm' | 'commonmark' // Configure what kind of mdx syntax will be used to parse & transform
    },
  },
})
```

## 实用链接 {#helpful-links}

- [MDX](https://mdxjs.com)
- [`@next/mdx`](https://www.npmjs.com/package/@next/mdx)
- [remark](https://github.com/remarkjs/remark)
- [rehype](https://github.com/rehypejs/rehype)
- [Markdoc](https://markdoc.dev/docs/nextjs)
