---
title: "字体优化"
slug: "docs/app/getting-started/fonts"
original: "https://nextjs.org/docs/app/getting-started/fonts"
sourceHash: "8d37d5184130fc671b4575c57e20f5b1788606e1d323e867ea32cfd49d2694aa"
---

[`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/) 模块自动优化字体，并消除外部网络请求，提升隐私保护和性能。

它为任意字体文件提供**内置自托管**能力。这意味着可以以优化的方式加载 Web 字体，不会产生布局偏移。

要开始使用 `next/font`，从 [`next/font/local`](#local-fonts) 或 [`next/font/google`](#google-fonts) 导入，使用适当选项调用它，然后为希望应用字体的元素设置 `className`。例如：

```tsx filename="app/layout.tsx" highlight={1,3-5,9} switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" highlight={1,3-5,9} switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function Layout({ children }) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  )
}
```

字体的作用域限定为使用它的组件。若要将字体应用于整个应用，请将其添加到[根布局](/zh-doc-nextjs/docs/app/api-reference/file-conventions/layout/#root-layout)。

要了解 `next/font` 如何在字体加载时减少无样式文本闪烁（FOUT），请参阅[避免水合前闪烁](/zh-doc-nextjs/docs/app/guides/preventing-flash-before-hydration/#fonts)。

## Google 字体 {#google-fonts}

可以自动自托管任意 Google 字体。字体作为静态资源包含在应用中，并从与部署相同的域名提供，这意味着用户访问网站期间，浏览器不会向 Google 发起请求。

要开始使用 Google 字体，请从 `next/font/google` 导入所选字体：

```tsx filename="app/layout.tsx" switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  )
}
```

```jsx filename="app/layout.js" switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  )
}
```

为了获得最佳性能和灵活性，推荐使用[可变字体（variable fonts）](https://fonts.google.com/variablefonts)。但如果无法使用可变字体，就需要指定字重：

```tsx filename="app/layout.tsx" highlight={4} switcher
import { Roboto } from 'next/font/google'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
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

```jsx filename="app/layout.js"  highlight={4} switcher
import { Roboto } from 'next/font/google'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={roboto.className}>
      <body>{children}</body>
    </html>
  )
}
```

## 本地字体 {#local-fonts}

若要使用本地字体，请从 `next/font/local` 导入 `localFont` 函数，并指定本地字体文件的 [`src`](/zh-doc-nextjs/docs/app/api-reference/components/font/#src)。路径相对于调用 `localFont` 的文件解析。字体可以存放在项目中的任意位置，包括 [`public`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/public-folder/) 文件夹，或直接与 `app` 文件夹中的相关代码放置在一起。例如，要使用存放于 `app/fonts/` 的字体：

```tsx filename="app/layout.tsx" switcher
import localFont from 'next/font/local'

const myFont = localFont({
  src: './my-font.woff2',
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

const myFont = localFont({
  src: './my-font.woff2',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={myFont.className}>
      <body>{children}</body>
    </html>
  )
}
```

如果希望一个字体家族使用多个文件，`src` 可以为数组：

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

## API 参考 {#api-reference}

Next.js Font 的完整功能见 [Font API 参考](/zh-doc-nextjs/docs/app/api-reference/components/font/)。
