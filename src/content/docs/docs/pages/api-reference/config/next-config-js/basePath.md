---
title: "basePath"
slug: "docs/pages/api-reference/config/next-config-js/basePath"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/basePath"
sourceHash: "60345038c0d8fb766f018637c98b1e0de2625ef581c83791c5dafddcf723c74b"
---

如果需要将 Next.js 应用部署在某个域名的子路径下，可以使用 `basePath` 配置选项。

`basePath` 允许为应用设置路径前缀。例如，若要使用 `/docs`，而不是 `''`（默认的空字符串），请打开 `next.config.js` 并添加 `basePath` 配置：

```js filename="next.config.js"
module.exports = {
  basePath: '/docs',
}
```

> **值得了解：** 该值必须在构建时设置。由于它被内联到客户端 bundle 中，因此无法在不重新构建的情况下修改。

### 链接 {#links}

当使用 `next/link` 和 `next/router` 链接到其他页面时，`basePath` 会自动应用。

例如，当 `basePath` 设置为 `/docs` 时，使用 `/about` 会自动变为 `/docs/about`。

```js
export default function HomePage() {
  return (
    <>
      <Link href="/about">About Page</Link>
    </>
  )
}
```

输出 HTML：

```html
<a href="/docs/about">About Page</a>
```

这样就无需在改变 `basePath` 值时修改应用中的所有链接。

### 图像 {#images}

使用 [`next/image`](/zh-doc-nextjs/docs/pages/api-reference/components/image/) 组件时，需要在 `src` 前添加 `basePath`。

例如，当 `basePath` 设置为 `/docs` 时，使用 `/docs/me.png` 可以正确提供图像。

```jsx
import Image from 'next/image'

function Home() {
  return (
    <>
      <h1>My Homepage</h1>
      <Image
        src="/docs/me.png"
        alt="Picture of the author"
        width={500}
        height={500}
      />
      <p>Welcome to my homepage!</p>
    </>
  )
}

export default Home
```
