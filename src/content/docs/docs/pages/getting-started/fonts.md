---
title: "如何使用字体"
slug: "docs/pages/getting-started/fonts"
original: "https://nextjs.org/docs/pages/getting-started/fonts"
sourceHash: "048582d85ad47f6632ddbe60dcd5da6cf97a3e001c6dba80365610d4269b3b5b"
---

[`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/) 模块自动优化字体并消除外部网络请求，以改善隐私保护和性能。

它为任意字体文件提供**内置自托管能力**。这意味着可以以优化的方式加载 Web 字体，而不产生布局偏移。

要开始使用 `next/font`，请从 [`next/font/local`](#local-fonts) 或 [`next/font/google`](#google-fonts) 导入它，将它作为函数调用并传入适当的选项，然后设置要应用字体的元素的 `className`。例如，可以在[自定义 App](/zh-doc-nextjs/docs/pages/building-your-application/routing/custom-app/)（`pages/_app`）中全局应用字体：

```tsx filename="pages/_app.tsx" highlight={1,4-6,10} switcher
import { Geist } from 'next/font/google'
import type { AppProps } from 'next/app'

const geist = Geist({
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className={geist.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

```jsx filename="pages/_app.js" highlight={1,3-5,9} switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }) {
  return (
    <main className={geist.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

## Google 字体 {#google-fonts}

可以自动自托管任意 Google Font。字体作为静态资源包含在内，由与你的部署相同的域名提供。这意味着用户访问网站时，浏览器不会向 Google 发送任何请求。

要开始使用 Google 字体，请从 `next/font/google` 导入所选字体：

```tsx filename="pages/_app.tsx" switcher
import { Geist } from 'next/font/google'
import type { AppProps } from 'next/app'

const geist = Geist({
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className={geist.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

```jsx filename="pages/_app.js" switcher
import { Geist } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }) {
  return (
    <main className={geist.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

为了获得最佳性能和灵活性，建议使用[可变字体](https://fonts.google.com/variablefonts)。但如果无法使用可变字体，则需要指定字重：

```tsx filename="pages/_app.tsx" highlight={5} switcher
import { Roboto } from 'next/font/google'
import type { AppProps } from 'next/app'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className={roboto.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

```jsx filename="pages/_app.js" highlight={4} switcher
import { Roboto } from 'next/font/google'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
})

export default function MyApp({ Component, pageProps }) {
  return (
    <main className={roboto.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

## 本地字体 {#local-fonts}

要使用本地字体，请从 `next/font/local` 导入字体，并指定本地字体文件的 [`src`](/zh-doc-nextjs/docs/pages/api-reference/components/font/#src)。字体可以放在 [`public`](/zh-doc-nextjs/docs/pages/api-reference/file-conventions/public-folder/) 文件夹中，或者 `pages` 文件夹中。例如：

```tsx filename="pages/_app.tsx" switcher
import localFont from 'next/font/local'
import type { AppProps } from 'next/app'

const myFont = localFont({
  src: './my-font.woff2',
})

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className={myFont.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

```jsx filename="pages/_app.js" switcher
import localFont from 'next/font/local'

const myFont = localFont({
  src: './my-font.woff2',
})

export default function MyApp({ Component, pageProps }) {
  return (
    <main className={myFont.className}>
      <Component {...pageProps} />
    </main>
  )
}
```

如果想为一个字体族使用多个文件，`src` 可以是数组：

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

参阅 API 参考，了解 Next.js Font 的全部功能。

- [Font](/zh-doc-nextjs/docs/pages/api-reference/components/font/)：Font 模块 API 参考。
