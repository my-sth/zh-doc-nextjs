---
title: "如何在 Next.js 中使用 Markdown 和 MDX"
slug: "docs/pages/guides/mdx"
original: "https://nextjs.org/docs/pages/guides/mdx"
sourceHash: "bc024585a51ad4649c34f739dadce3e5b209d46d7950a98d87984501cafe3176"
---

[Markdown](https://daringfireball.net/projects/markdown/syntax) 是一种用于设置文本格式的轻量级标记语言。它让你使用纯文本语法编写内容，并将其转换为结构有效的 HTML。Markdown 常用于编写网站及博客内容。

编写如下内容……

```md
I **love** using [Next.js](https://nextjs.org/)
```

输出：

```html
<p>I <strong>love</strong> using <a href="https://nextjs.org/">Next.js</a></p>
```

[MDX](https://mdxjs.com/) 是 Markdown 的超集，允许直接在 Markdown 文件中编写 [JSX](https://react.dev/learn/writing-markup-with-jsx)。它是向内容添加动态交互能力、嵌入 React 组件的强大方式。

Next.js 既支持应用中的本地 MDX 内容，也支持在服务端动态获取的远程 MDX 文件。Next.js 插件负责将 Markdown 和 React 组件转换为 HTML，并支持在服务端组件（App Router 的默认组件类型）中使用。

> **须知**：查看 [Portfolio Starter Kit](https://vercel.com/templates/next.js/portfolio-starter-kit) 模板，获取完整可运行的示例。

## 安装依赖 {#install-dependencies}

`@next/mdx` 包及相关包用于配置 Next.js，使其能够处理 Markdown 和 MDX。**它从本地文件获取数据**，允许直接在 `/pages` 或 `/app` 目录中创建扩展名为 `.md` 或 `.mdx` 的页面。

要使用 Next.js 渲染 MDX，请安装这些包：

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

更新项目根目录的 `next.config.mjs` 文件，将其配置为使用 MDX：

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

这样，`.mdx` 文件可以作为应用中的页面、路由或导入使用。

### 处理 `.md` 文件 {#handling-md-files}

默认情况下，`@next/mdx` 仅编译扩展名为 `.mdx` 的文件。若要使用 webpack 处理 `.md` 文件，请更新 `extension` 选项：

```js filename="next.config.mjs"
const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
})
```

## 添加 `mdx-components.tsx` 文件 {#add-an-mdx-componentstsx-file}

在项目根目录创建一个 `mdx-components.tsx`（或 `.js`）文件，定义全局 MDX 组件。例如，将它放在与 `pages` 或 `app` 目录相同的层级，或者在适用时放在 `src` 中。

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

> **须知**：
>
> - 在 App Router 中使用 `@next/mdx` 时，**必须**提供 `mdx-components.tsx`，否则无法正常工作。
> - 进一步了解 [`mdx-components.tsx` 文件约定](/zh-doc-nextjs/docs/app/api-reference/file-conventions/mdx-components/)。
> - 了解如何[使用自定义样式和组件](#using-custom-styles-and-components)。

## 渲染 MDX {#rendering-mdx}

可以利用 Next.js 基于文件系统的路由渲染 MDX，也可以将 MDX 文件导入其他页面来渲染。

### 使用基于文件的路由 {#using-file-based-routing}

使用基于文件的路由时，可以像使用其他任意页面一样使用 MDX 页面。

在 `/pages` 目录中创建一个新 MDX 页面：

```txt
  my-project
  |── mdx-components.(tsx/js)
  ├── pages
  │   └── mdx-page.(mdx/md)
  └── package.json
```

可以直接在 MDX 页面中使用 MDX，甚至导入 React 组件：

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

导航至 `/mdx-page` 路由，应该会显示渲染后的 MDX 页面。

### 使用导入 {#using-imports}

在 `/pages` 目录中创建一个新页面，并在任意位置创建 MDX 文件：

```txt
  .
  ├── markdown/
  │   └── welcome.(mdx/md)
  ├── pages/
  │   └── mdx-page.(tsx/js)
  ├── mdx-components.(tsx/js)
  └── package.json
```

可以直接在 MDX 页面中使用 MDX，甚至导入 React 组件：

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

在页面内导入 MDX 文件以显示内容：

```tsx filename="pages/mdx-page.tsx" switcher
import Welcome from '@/markdown/welcome.mdx'

export default function Page() {
  return <Welcome />
}
```

```jsx filename="pages/mdx-page.js" switcher
import Welcome from '@/markdown/welcome.mdx'

export default function Page() {
  return <Welcome />
}
```

导航至 `/mdx-page` 路由，应该会显示渲染后的 MDX 页面。

## 使用自定义样式和组件 {#using-custom-styles-and-components}

渲染时，Markdown 会映射到原生 HTML 元素。例如，编写以下 Markdown：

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

要为 Markdown 设置样式，可以提供映射到生成的 HTML 元素的自定义组件。样式和组件可以在全局、局部及共享布局中实现。

### 全局样式和组件 {#global-styles-and-components}

在 `mdx-components.tsx` 中添加样式和组件会影响应用中的**所有** MDX 文件。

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

可以通过将局部样式和组件传入导入的 MDX 组件，将它们应用于特定页面。这些样式和组件会与[全局样式及组件](#global-styles-and-components)合并，并覆盖全局配置。

```tsx filename="pages/mdx-page.tsx" switcher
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

```jsx filename="pages/mdx-page.js" switcher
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

要让 MDX 页面共享外层布局，请创建一个布局组件：

```tsx filename="components/mdx-layout.tsx" switcher
export default function MdxLayout({ children }: { children: React.ReactNode }) {
  // Create any shared layout or styles here
  return <div style={{ color: 'blue' }}>{children}</div>
}
```

```jsx filename="components/mdx-layout.js" switcher
export default function MdxLayout({ children }) {
  // Create any shared layout or styles here
  return <div style={{ color: 'blue' }}>{children}</div>
}
```

然后将布局组件导入 MDX 页面，把 MDX 内容包裹在布局中，再将其导出：

```mdx
import MdxLayout from '../components/mdx-layout'

# Welcome to my MDX page!

export default function MDXPage({ children }) {
  return <MdxLayout>{children}</MdxLayout>

}
```

### 使用 Tailwind Typography 插件 {#using-tailwind-typography-plugin}

如果使用 [Tailwind](https://tailwindcss.com) 设置应用样式，可以使用 [`@tailwindcss/typography` 插件](https://tailwindcss.com/docs/plugins#typography)，在 Markdown 文件中复用 Tailwind 配置和样式。

该插件添加一组 `prose` 类，可为来自 Markdown 等来源的内容块添加排版样式。

[安装 Tailwind Typography](https://github.com/tailwindlabs/tailwindcss-typography?tab=readme-ov-file#installation)，并搭配[共享布局](#shared-layouts)使用，添加所需的 `prose` 样式。

要让 MDX 页面共享外层布局，请创建一个布局组件：

```tsx filename="components/mdx-layout.tsx" switcher
export default function MdxLayout({ children }: { children: React.ReactNode }) {
  // Create any shared layout or styles here
  return (
    <div className="prose prose-headings:mt-8 prose-headings:font-semibold prose-headings:text-black prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-3xl prose-h4:text-2xl prose-h5:text-xl prose-h6:text-lg dark:prose-headings:text-white">
      {children}
    </div>
  )
}
```

```jsx filename="components/mdx-layout.js" switcher
export default function MdxLayout({ children }) {
  // Create any shared layout or styles here
  return (
    <div className="prose prose-headings:mt-8 prose-headings:font-semibold prose-headings:text-black prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-3xl prose-h4:text-2xl prose-h5:text-xl prose-h6:text-lg dark:prose-headings:text-white">
      {children}
    </div>
  )
}
```

然后将布局组件导入 MDX 页面，把 MDX 内容包裹在布局中，再将其导出：

```mdx
import MdxLayout from '../components/mdx-layout'

# Welcome to my MDX page!

export default function MDXPage({ children }) {
  return <MdxLayout>{children}</MdxLayout>

}
```

## Frontmatter {#frontmatter}

Frontmatter 是类似 YAML 的键值对结构，可用于存储页面相关数据。`@next/mdx` 默认**不支持** frontmatter，不过可以通过很多方案为 MDX 内容添加 frontmatter，例如：

- [remark-frontmatter](https://github.com/remarkjs/remark-frontmatter)
- [remark-mdx-frontmatter](https://github.com/remcohaszing/remark-mdx-frontmatter)
- [gray-matter](https://github.com/jonschlinkert/gray-matter)

`@next/mdx` **允许**像其他 JavaScript 组件一样使用导出：

```mdx filename="content/blog-post.mdx" switcher
export const metadata = {
  author: 'John Doe',
}

# Blog post
```

现在可以在 MDX 文件之外引用元数据：

```tsx filename="pages/blog.tsx" switcher
import BlogPost, { metadata } from '@/content/blog-post.mdx'

export default function Page() {
  console.log('metadata: ', metadata)
  //=> { author: 'John Doe' }
  return <BlogPost />
}
```

```jsx filename="pages/blog.js" switcher
import BlogPost, { metadata } from '@/content/blog-post.mdx'

export default function Page() {
  console.log('metadata: ', metadata)
  //=> { author: 'John Doe' }
  return <BlogPost />
}
```

一个常见场景是遍历 MDX 文件集合并提取数据，例如根据所有博客文章创建一个博客索引页。可以使用 [Node 的 `fs` 模块](https://nodejs.org/api/fs.html) 或 [globby](https://www.npmjs.com/package/globby) 等包，读取文章目录并提取元数据。

> **须知**：
>
> - `fs`、`globby` 等只能在服务端使用。
> - 查看 [Portfolio Starter Kit](https://vercel.com/templates/next.js/portfolio-starter-kit) 模板，获取完整可运行的示例。

## remark 和 rehype 插件 {#remark-and-rehype-plugins}

可以选择提供 remark 和 rehype 插件，对 MDX 内容进行转换。

例如，可以使用 [`remark-gfm`](https://github.com/remarkjs/remark-gfm) 支持 GitHub Flavored Markdown。

由于 remark 和 rehype 生态系统仅支持 ESM，因此需要使用 `next.config.mjs` 或 `next.config.ts` 作为配置文件。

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

要在 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 中使用插件，请升级至最新版 `@next/mdx`，并以字符串指定插件名称：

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

> **须知**：
>
> 不具备可序列化选项的 remark 和 rehype 插件尚不能在 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/) 中使用，因为 JavaScript 函数无法传递给 Rust。

## 深入理解：如何将 Markdown 转换为 HTML？ {#deep-dive-how-do-you-transform-markdown-into-html}

React 原生无法理解 Markdown。Markdown 纯文本首先需要转换为 HTML。可以通过 `remark` 和 `rehype` 实现。

`remark` 是一个围绕 Markdown 构建的工具生态系统。`rehype` 则是面向 HTML 的同类生态系统。例如，以下代码片段将 Markdown 转换为 HTML：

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

`remark` 和 `rehype` 生态系统包含支持[语法高亮](https://github.com/atomiks/rehype-pretty-code)、[为标题添加链接](https://github.com/rehypejs/rehype-autolink-headings)、[生成目录](https://github.com/remarkjs/remark-toc)等的插件。

如上所示，使用 `@next/mdx` 时**无需**直接使用 `remark` 或 `rehype`，因为它们已由包负责处理。这里介绍它们是为了更深入地了解 `@next/mdx` 包的底层工作原理。

## 使用基于 Rust 的 MDX 编译器（实验性） {#using-the-rust-based-mdx-compiler-experimental}

Next.js 支持一个以 Rust 编写的新 MDX 编译器。它仍属实验性功能，不建议在生产环境中使用。要使用这个新编译器，需要在将 `next.config.js` 传递给 `withMDX` 时进行配置：

```js filename="next.config.js"
module.exports = withMDX({
  experimental: {
    mdxRs: true,
  },
})
```

`mdxRs` 还接受一个对象，用于配置 MDX 文件的转换方式。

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

## 相关链接 {#helpful-links}

- [MDX](https://mdxjs.com)
- [`@next/mdx`](https://www.npmjs.com/package/@next/mdx)
- [remark](https://github.com/remarkjs/remark)
- [rehype](https://github.com/rehypejs/rehype)
- [Markdoc](https://markdoc.dev/docs/nextjs)
