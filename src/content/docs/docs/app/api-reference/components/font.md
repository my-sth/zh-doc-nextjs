---
title: "字体模块"
slug: "docs/app/api-reference/components/font"
original: "https://nextjs.org/docs/app/api-reference/components/font"
sourceHash: "7e1b00c7a5e19b79788fe998a79f917a9b561a83788a4d54861b8e978fc4b856"
---

[`next/font`](https://nextjs.org/docs/app/api-reference/components/font) 会自动优化字体（包括自定义字体），无需向外部发起网络请求，从而改善隐私保护和性能。

它内置了适用于任意字体文件的**自动自托管**机制。这意味着 Web 字体能以优化后的方式加载，而不会产生[布局偏移](https://web.dev/articles/cls)。

你还可以方便地使用所有 [Google Fonts](https://fonts.google.com/) 字体。CSS 和字体文件将在构建时下载，与其他静态资源一起托管。**浏览器不会向 Google 发送任何请求。**

```tsx filename="app/layout.tsx" switcher
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

> **🎥 视频：** 了解 `next/font` 的更多用法 → [YouTube（6 分钟）](https://www.youtube.com/watch?v=L8_98i_bMMA)。

## API 参考 {#reference}

| 选项 | `font/google` | `font/local` | 类型 | 必填 |
| --- | --- | --- | --- | --- |
| [`src`](#src) | ✗ | ✓ | 字符串或对象数组 | 是 |
| [`weight`](#weight) | ✓ | ✓ | 字符串或数组 | 必填/可选 |
| [`style`](#style) | ✓ | ✓ | 字符串或数组 | - |
| [`subsets`](#subsets) | ✓ | ✗ | 字符串数组 | - |
| [`axes`](#axes) | ✓ | ✗ | 字符串数组 | - |
| [`display`](#display) | ✓ | ✓ | 字符串 | - |
| [`preload`](#preload) | ✓ | ✓ | 布尔值 | - |
| [`fallback`](#fallback) | ✓ | ✓ | 字符串数组 | - |
| [`adjustFontFallback`](#adjustfontfallback) | ✓ | ✓ | 布尔值或字符串 | - |
| [`variable`](#variable) | ✓ | ✓ | 字符串 | - |
| [`declarations`](#declarations) | ✗ | ✓ | 对象数组 | - |

### `src` {#src}

字体文件的路径，可以是字符串或对象数组（类型为 `Array<{path: string, weight?: string, style?: string}>`），相对于调用字体加载器函数的目录。

用于 `next/font/local`。

- 必填

示例：

- `src:'./fonts/my-font.woff2'`，其中 `my-font.woff2` 位于 `app` 目录下的 `fonts` 目录中。
- `src:[{path: './inter/Inter-Thin.ttf', weight: '100',},{path: './inter/Inter-Regular.ttf',weight: '400',},{path: './inter/Inter-Bold-Italic.ttf', weight: '700',style: 'italic',},]`
- 如果在 `app/page.tsx` 中调用字体加载器函数，并使用 `src:'../styles/fonts/my-font.ttf'`，那么 `my-font.ttf` 位于项目根目录下的 `styles/fonts` 中。

### `weight` {#weight}

字体的[字重（`weight`）](https://fonts.google.com/knowledge/glossary/weight)，可采用以下形式：

- 一个字符串，取值为该字体支持的字重之一，或者在使用[可变字体](https://fonts.google.com/variablefonts)时指定一个字重范围。
- 如果字体不是 [Google 可变字体](https://fonts.google.com/variablefonts)，可以使用字重数组。仅适用于 `next/font/google`。

用于 `next/font/google` 和 `next/font/local`。

- 如果所用字体**不是**[可变字体](https://fonts.google.com/variablefonts)，则必须指定。

示例：

- `weight: '400'`：表示单个字重的字符串。对于 [`Inter`](https://fonts.google.com/specimen/Inter?query=inter) 字体，可用值为 `'100'`、`'200'`、`'300'`、`'400'`、`'500'`、`'600'`、`'700'`、`'800'`、`'900'` 或 `'variable'`（默认值为 `'variable'`）。
- `weight: '100 900'`：对于可变字体，使用字符串指定从 `100` 到 `900` 的范围。
- `weight: ['100','400','900']`：非可变字体的 3 个可用字重组成的数组。

### `style` {#style}

字体的[字形样式（`style`）](https://developer.mozilla.org/docs/Web/CSS/font-style)，可采用以下形式：

- 一个字符串[值](https://developer.mozilla.org/docs/Web/CSS/font-style#values)，默认为 `'normal'`。
- 如果字体不是 [Google 可变字体](https://fonts.google.com/variablefonts)，可使用样式值数组。仅适用于 `next/font/google`。

用于 `next/font/google` 和 `next/font/local`。

- 可选

示例：

- `style: 'italic'`：字符串，对于 `next/font/google`，可以是 `normal` 或 `italic`。
- `style: 'oblique'`：字符串，对于 `next/font/local`，可以取任意值，但应采用[标准字体样式](https://developer.mozilla.org/docs/Web/CSS/font-style)中的值。
- `style: ['italic','normal']`：用于 `next/font/google` 的 2 个值组成的数组，取值为 `normal` 和 `italic`。

### `subsets` {#subsets}

字体的[子集（`subsets`）](https://fonts.google.com/knowledge/glossary/subsetting)，通过字符串数组指定需要[预加载](https://nextjs.org/docs/app/api-reference/components/font#specifying-a-subset)的每个子集的名称。当 [`preload`](#preload) 选项为 `true`（默认值）时，通过 `subsets` 指定的字体会在 head 中注入预加载 link 标签。

用于 `next/font/google`。

- 可选

示例：

- `subsets: ['latin']`：包含 `latin` 子集的数组。

你可以在该字体对应的 Google Fonts 页面找到所有子集的列表。

### `axes` {#axes}

某些可变字体具有额外的 `axes`（变化轴），可以将这些轴纳入字体。默认只包含字体字重，以减少文件大小。`axes` 的可用值取决于具体字体。

用于 `next/font/google`。

- 可选

示例：

- `axes: ['slnt']`：包含值 `slnt` 的数组，用于具有额外 `slnt` 变化轴的 `Inter` 可变字体，如[这里](https://fonts.google.com/variablefonts?vfquery=inter#font-families)所示。你可以使用 [Google 可变字体页面](https://fonts.google.com/variablefonts#font-families)上的筛选器，查看除 `wght` 之外的轴，从而查找该字体可用的 `axes` 值。

### `display` {#display}

字体的[显示策略（`display`）](https://developer.mozilla.org/docs/Web/CSS/@font-face/font-display)，可用字符串[值](https://developer.mozilla.org/docs/Web/CSS/@font-face/font-display#values)为 `'auto'`、`'block'`、`'swap'`、`'fallback'` 或 `'optional'`，默认为 `'swap'`。

有关 `next/font` 如何减少无样式文本闪烁（FOUT），请参见[防止水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/#fonts)。

用于 `next/font/google` 和 `next/font/local`。

- 可选

示例：

- `display: 'optional'`：将字符串设为 `optional`。

### `preload` {#preload}

布尔值，指定是否[预加载](https://nextjs.org/docs/app/api-reference/components/font#preloading)字体。默认值为 `true`。

一次调用加载的每个字体文件都共享这一设置，因为它们会成为使用同一 `font-family` 的一组 `@font-face` 规则。

用于 `next/font/google` 和 `next/font/local`。

- 可选

示例：

- `preload: false`

### `fallback` {#fallback}

字体加载失败时使用的后备字体。由后备字体名称组成的字符串数组，无默认值。

- 可选

用于 `next/font/google` 和 `next/font/local`。

示例：

- `fallback: ['system-ui', 'arial']`：将后备字体设为 `system-ui` 或 `arial` 的数组。

### `adjustFontFallback` {#adjustfontfallback}

- 对于 `next/font/google`：布尔值，指定是否自动使用后备字体以减少[累积布局偏移（CLS）](https://web.dev/cls/)。默认值为 `true`。
- 对于 `next/font/local`：字符串或布尔值 `false`，指定是否自动使用后备字体以减少[累积布局偏移（CLS）](https://web.dev/cls/)。可用值为 `'Arial'`、`'Times New Roman'` 或 `false`。默认值为 `'Arial'`。

用于 `next/font/google` 和 `next/font/local`。

- 可选

示例：

- `adjustFontFallback: false`：用于 `next/font/google`
- `adjustFontFallback: 'Times New Roman'`：用于 `next/font/local`

### `variable` {#variable}

字符串，用于定义在采用 [CSS 变量方式](#css-variables)应用样式时使用的 CSS 变量名。

用于 `next/font/google` 和 `next/font/local`。

- 可选

示例：

- `variable: '--my-font'`：声明 CSS 变量 `--my-font`。

### `declarations` {#declarations}

由字体[描述符](https://developer.mozilla.org/docs/Web/CSS/@font-face#descriptors)键值对组成的数组，用来进一步定义生成的 `@font-face`。

设置 `font-family` 会替换 Next.js 生成的名称。请保持其值与导出的常量一致，使 `className` 和 CSS 变量引用同一字体族。

```ts filename="app/fonts.ts"
import localFont from 'next/font/local'

export const myFont = localFont({
  src: './my-font.woff2',
  declarations: [{ prop: 'font-family', value: 'myFont' }],
})
```

用于 `next/font/local`。

- 可选

示例：

- `declarations: [{ prop: 'ascent-override', value: '90%' }]`

## 示例 {#examples}

## Google Fonts {#google-fonts}

要使用 Google 字体，请从 `next/font/google` 中将它作为函数导入。为了获得最佳性能和灵活性，我们推荐使用[可变字体](https://fonts.google.com/variablefonts)。

```tsx filename="app/layout.tsx" switcher
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

如果不能使用可变字体，就**必须指定字重**：

```tsx filename="app/layout.tsx" switcher
import { Roboto } from 'next/font/google'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={roboto.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Roboto } from 'next/font/google'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={roboto.className}>
      <body>{children}</body>
    </html>
  )
}
```

你可以使用数组来指定多个字重和/或样式：

```jsx filename="app/layout.js"
const roboto = Roboto({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
})
```

> **了解一下：** 名称包含多个单词的字体请使用下划线（_）分隔。例如，`Roboto Mono` 应当导入为 `Roboto_Mono`。

### 指定子集 {#specifying-a-subset}

Google Fonts 会自动进行[子集化](https://fonts.google.com/knowledge/glossary/subsetting)。这可以减小字体文件大小并提高性能。你需要定义想要预加载哪些子集。如果 [`preload`](https://nextjs.org/docs/app/api-reference/components/font#preload) 为 `true` 却没有指定任何子集，将产生警告。

只需在调用函数时加入相应选项：

```tsx filename="app/layout.tsx" switcher
const inter = Inter({ subsets: ['latin'] })
```

```jsx filename="app/layout.js" switcher
const inter = Inter({ subsets: ['latin'] })
```

更多信息请参见[字体 API 参考](https://nextjs.org/docs/app/api-reference/components/font)。

## 使用多个字体 {#using-multiple-fonts}

你可以在应用中导入并使用多个字体。有两种实现方式。

第一种方式是创建一个导出字体的工具模块，在需要的地方导入它并应用其 `className`。这可确保只有在渲染该字体时才预加载它：

```ts filename="app/fonts.ts" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
})
```

```js filename="app/fonts.js" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
})
```

```tsx filename="app/layout.tsx" switcher
import { inter } from './fonts'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <div>{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { inter } from './fonts'

export default function Layout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <div>{children}</div>
      </body>
    </html>
  )
}
```

```tsx filename="app/page.tsx" switcher
import { roboto_mono } from './fonts'

export default function Page() {
  return (
    <>
      <h1 className={roboto_mono.className}>My page</h1>
    </>
  )
}
```

```jsx filename="app/page.js" switcher
import { roboto_mono } from './fonts'

export default function Page() {
  return (
    <>
      <h1 className={roboto_mono.className}>My page</h1>
    </>
  )
}
```

在上面的示例中，`Inter` 将应用于全局，`Roboto Mono` 则可以按需导入和应用。

另一种方式是创建 [CSS 变量](https://nextjs.org/docs/app/api-reference/components/font#variable)，并配合你喜欢的 CSS 方案使用：

```tsx filename="app/layout.tsx" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${roboto_mono.variable}`}>
      <body>
        <h1>My App</h1>
        <div>{children}</div>
      </body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${roboto_mono.variable}`}>
      <body>
        <h1>My App</h1>
        <div>{children}</div>
      </body>
    </html>
  )
}
```

```css filename="app/global.css"
html {
  font-family: var(--font-inter);
}

h1 {
  font-family: var(--font-roboto-mono);
}
```

在上面的示例中，`Inter` 将应用于全局，所有 `<h1>` 标签则使用 `Roboto Mono` 样式。

> **建议：** 谨慎使用多个字体，因为每增加一个字体，客户端就需要多下载一个资源。

### 本地字体 {#local-fonts}

导入 `next/font/local`，并指定本地字体文件的 `src`。为了获得最佳性能和灵活性，我们推荐使用[可变字体](https://fonts.google.com/variablefonts)。

```tsx filename="app/layout.tsx" switcher
import localFont from 'next/font/local'

// Font files can be colocated inside of `app`
const myFont = localFont({
  src: './my-font.woff2',
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={myFont.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import localFont from 'next/font/local'

// Font files can be colocated inside of `app`
const myFont = localFont({
  src: './my-font.woff2',
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={myFont.className}>
      <body>{children}</body>
    </html>
  )
}
```

如果希望为同一字体族使用多个文件，`src` 可以是一个数组：

```js
const roboto = localFont({
  src: [
    {
      path: './Roboto-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './Roboto-Italic.woff2',
      weight: '400',
      style: 'italic',
    },
    {
      path: './Roboto-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: './Roboto-BoldItalic.woff2',
      weight: '700',
      style: 'italic',
    },
  ],
})
```

更多信息请参见[字体 API 参考](https://nextjs.org/docs/app/api-reference/components/font)。

### 与 Tailwind CSS 配合使用 {#with-tailwind-css}

借助 [CSS 变量](https://nextjs.org/docs/app/api-reference/components/font#css-variables)，`next/font` 可与 [Tailwind CSS](https://tailwindcss.com/) 无缝集成。

在下面的示例中，我们使用来自 `next/font/google` 的 `Inter` 和 `Roboto_Mono` 字体（你可以使用任意 Google 字体或本地字体）。使用 `variable` 选项定义 CSS 变量名，例如分别为这两个字体命名 `inter` 和 `roboto_mono`。然后，应用 `inter.variable` 和 `roboto_mono.variable`，将 CSS 变量纳入 HTML 文档。

> **了解一下：** 根据你的偏好、样式需求或项目要求，可以将这些变量添加到 `<html>` 或 `<body>` 标签上。

```tsx filename="app/layout.tsx" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-mono',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${roboto_mono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Inter, Roboto_Mono } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const roboto_mono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-mono',
})

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${roboto_mono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  )
}
```

最后，将 CSS 变量添加到你的 [Tailwind CSS 配置](/zh-doc-nextjs/docs/app/getting-started/css/#tailwind-css)中：

```css filename="global.css"
@import 'tailwindcss';

@theme inline {
  --font-sans: var(--font-inter);
  --font-mono: var(--font-roboto-mono);
}
```

### Tailwind CSS v3 {#tailwind-css-v3}

```js filename="tailwind.config.js"
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)'],
        mono: ['var(--font-roboto-mono)'],
      },
    },
  },
  plugins: [],
}
```

现在，你可以使用 `font-sans` 和 `font-mono` 工具类将字体应用到元素上。

```html
<p class="font-sans ...">The quick brown fox ...</p>
<p class="font-mono ...">The quick brown fox ...</p>
```

### 应用样式 {#applying-styles}

你可以通过以下三种方式应用字体样式：

- [`className`](#classname)
- [`style`](#style-1)
- [CSS 变量](#css-variables)

#### `className` {#classname}

为加载的字体返回一个只读的 CSS `className`，可传入 HTML 元素。

```tsx
<p className={inter.className}>Hello, Next.js!</p>
```

#### `style` {#style-1}

为加载的字体返回一个只读的 CSS `style` 对象，可传入 HTML 元素，其中包括可用于访问字体族名称和后备字体的 `style.fontFamily`。

```tsx
<p style={inter.style}>Hello World</p>
```

#### CSS 变量 {#css-variables}

如果希望在外部样式表中设置样式，并在那里指定其他选项，可以使用 CSS 变量方式。

除了导入字体，还需要导入定义 CSS 变量的 CSS 文件，并设置字体加载器对象的 variable 选项，如下所示：

```tsx filename="app/page.tsx" switcher
import { Inter } from 'next/font/google'
import styles from '../styles/component.module.css'

const inter = Inter({
  variable: '--font-inter',
})
```

```jsx filename="app/page.js" switcher
import { Inter } from 'next/font/google'
import styles from '../styles/component.module.css'

const inter = Inter({
  variable: '--font-inter',
})
```

要使用该字体，请将需要设置样式的文本的父容器的 `className` 设为字体加载器的 `variable` 值，并将文本的 `className` 设为外部 CSS 文件对应的 `styles` 属性。

```tsx filename="app/page.tsx" switcher
<main className={inter.variable}>
  <p className={styles.text}>Hello World</p>
</main>
```

```jsx filename="app/page.js" switcher
<main className={inter.variable}>
  <p className={styles.text}>Hello World</p>
</main>
```

在 `component.module.css` CSS 文件中定义 `text` 选择器类，如下所示：

```css filename="styles/component.module.css"
.text {
  font-family: var(--font-inter);
  font-weight: 200;
  font-style: italic;
}
```

在上面的示例中，文本 `Hello World` 使用 `Inter` 字体及生成的后备字体，设置了 `font-weight: 200` 和 `font-style: italic`。

### 使用字体定义文件 {#using-a-font-definitions-file}

每次调用 `localFont` 或 Google 字体函数时，该字体都会作为一个独立实例托管在应用中。因此，如果需要在多处使用同一字体，应该只在一处加载它，并在需要时导入对应的字体对象。可以通过字体定义文件做到这一点。

例如，在应用目录根部的 `styles` 文件夹中创建 `fonts.ts` 文件。

然后，按如下方式指定字体定义：

```ts filename="styles/fonts.ts" switcher
import { Inter, Lora, Source_Sans_3 } from 'next/font/google'
import localFont from 'next/font/local'

// define your variable fonts
const inter = Inter()
const lora = Lora()
// define 2 weights of a non-variable font
const sourceCodePro400 = Source_Sans_3({ weight: '400' })
const sourceCodePro700 = Source_Sans_3({ weight: '700' })
// define a custom local font where GreatVibes-Regular.ttf is stored in the styles folder
const greatVibes = localFont({ src: './GreatVibes-Regular.ttf' })

export { inter, lora, sourceCodePro400, sourceCodePro700, greatVibes }
```

```js filename="styles/fonts.js" switcher
import { Inter, Lora, Source_Sans_3 } from 'next/font/google'
import localFont from 'next/font/local'

// define your variable fonts
const inter = Inter()
const lora = Lora()
// define 2 weights of a non-variable font
const sourceCodePro400 = Source_Sans_3({ weight: '400' })
const sourceCodePro700 = Source_Sans_3({ weight: '700' })
// define a custom local font where GreatVibes-Regular.ttf is stored in the styles folder
const greatVibes = localFont({ src: './GreatVibes-Regular.ttf' })

export { inter, lora, sourceCodePro400, sourceCodePro700, greatVibes }
```

现在，你可以在代码中这样使用这些定义：

```tsx filename="app/page.tsx" switcher
import { inter, lora, sourceCodePro700, greatVibes } from '../styles/fonts'

export default function Page() {
  return (
    <div>
      <p className={inter.className}>Hello world using Inter font</p>
      <p style={lora.style}>Hello world using Lora font</p>
      <p className={sourceCodePro700.className}>
        Hello world using Source_Sans_3 font with weight 700
      </p>
      <p className={greatVibes.className}>My title in Great Vibes font</p>
    </div>
  )
}
```

```jsx filename="app/page.js" switcher
import { inter, lora, sourceCodePro700, greatVibes } from '../styles/fonts'

export default function Page() {
  return (
    <div>
      <p className={inter.className}>Hello world using Inter font</p>
      <p style={lora.style}>Hello world using Lora font</p>
      <p className={sourceCodePro700.className}>
        Hello world using Source_Sans_3 font with weight 700
      </p>
      <p className={greatVibes.className}>My title in Great Vibes font</p>
    </div>
  )
}
```

为方便在代码中访问字体定义，可以在 `tsconfig.json` 或 `jsconfig.json` 文件中定义路径别名，如下所示：

```json filename="tsconfig.json"
{
  "compilerOptions": {
    "paths": {
      "@/fonts": ["./styles/fonts"]
    }
  }
}
```

现在，你可以按如下方式导入任意字体定义：

```tsx filename="app/about/page.tsx" switcher
import { greatVibes, sourceCodePro400 } from '@/fonts'
```

```jsx filename="app/about/page.js" switcher
import { greatVibes, sourceCodePro400 } from '@/fonts'
```

### 预加载 {#preloading}

在网站某个页面上调用字体函数时，该字体并非全局可用，也不会在所有路由上预加载。相反，只会根据使用字体的文件类型，在相关路由上预加载：

- 如果用于[独立页面](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/)，则在该页面对应的路由上预加载。
- 如果用于[布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/)，则在该布局包裹的所有路由上预加载。
- 如果用于[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)，则在所有路由上预加载。

## 版本变更 {#version-changes}

| 版本 | 变更 |
| --- | --- |
| `v13.2.0` | `@next/font` 更名为 `next/font`，不再需要安装。 |
| `v13.0.0` | 新增 `@next/font`。 |
