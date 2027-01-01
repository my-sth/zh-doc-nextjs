---
title: "urlImports"
slug: "docs/pages/api-reference/config/next-config-js/urlImports"
original: "https://nextjs.org/docs/pages/api-reference/config/next-config-js/urlImports"
sourceHash: "e78194efbf356ad9d627542b8db892e942b478f745b9094e76cdd5e2bd50df0f"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

URL imports 是一项实验功能，允许直接从外部服务器导入模块，而不是从本地磁盘导入。

> **警告：** 只使用你信任并允许下载代码到本机执行的域名。在此功能被标记为稳定之前，请谨慎使用，并认真判断。

若要启用，请在 `next.config.js` 中添加允许的 URL 前缀：

```js filename="next.config.js"
module.exports = {
  experimental: {
    urlImports: ['https://example.com/assets/', 'https://cdn.skypack.dev'],
  },
}
```

然后，可以直接从 URL 导入模块：

```js
import { a, b, c } from 'https://example.com/assets/some/module.js'
```

普通包导入可使用的地方都可以使用 URL imports。

## 安全模型 {#security-model}

该功能在设计时**以安全性为最高优先级**。首先，我们添加了一个实验性标志，要求你明确允许接受 URL imports 的域名。我们正在努力进一步将 URL imports 的执行限制在使用 [Edge Runtime](/zh-doc-nextjs/docs/app/api-reference/edge/) 的浏览器沙箱内。

## Lockfile {#lockfile}

使用 URL imports 时，Next.js 会创建一个 `next.lock` 目录，包含 lockfile 和获取到的资源。
该目录**必须提交到 Git** 中，而非通过 `.gitignore` 忽略。

- 运行 `next dev` 时，Next.js 会下载所有新发现的 URL imports 并添加到 lockfile。
- 运行 `next build` 时，Next.js 只使用 lockfile 构建生产应用。

通常无需网络请求，任何过时的 lockfile 都会导致构建失败。
一个例外是响应包含 `Cache-Control: no-cache` 的资源。
这些资源在 lockfile 中有一个 `no-cache` 条目，每次构建都会从网络获取。

## 示例 {#examples}

### Skypack {#skypack}

```js
import confetti from 'https://cdn.skypack.dev/canvas-confetti'
import { useEffect } from 'react'

export default () => {
  useEffect(() => {
    confetti()
  })
  return <p>Hello</p>
}
```

### 静态图片导入 {#static-image-imports}

```js
import Image from 'next/image'
import logo from 'https://example.com/assets/logo.png'

export default () => (
  <div>
    <Image src={logo} placeholder="blur" />
  </div>
)
```

### CSS 中的 URL {#urls-in-css}

```css
.className {
  background: url('https://example.com/assets/hero.jpg');
}
```

### 资源导入 {#asset-imports}

```js
const logo = new URL('https://example.com/assets/file.txt', import.meta.url)

console.log(logo.pathname)

// prints "/_next/static/media/file.a9727b5d.txt"
```
