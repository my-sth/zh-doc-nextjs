---
title: "public 文件夹"
slug: "docs/pages/api-reference/file-conventions/public-folder"
original: "https://nextjs.org/docs/pages/api-reference/file-conventions/public-folder"
sourceHash: "3bf52e482d2228554dd168c97a6ef838e8c203c6eb4a9dd2337caace27b3a8fb"
---

Next.js 可以提供根目录中名为 `public` 的文件夹下的静态文件，例如图像。代码随后可以从基础 URL（`/`）开始引用 `public` 内的文件。

例如，文件 `public/avatars/me.png` 可通过访问 `/avatars/me.png` 路径查看。展示该图像的代码可能如下所示：

```jsx filename="avatar.js"
import Image from 'next/image'

export function Avatar({ id, alt }) {
  return <Image src={`/avatars/${id}.png`} alt={alt} width="64" height="64" />
}

export function AvatarOfMe() {
  return <Avatar id="me" alt="A portrait of me" />
}
```

## 缓存 {#caching}

Next.js 无法安全地缓存 `public` 文件夹中的资源，因为它们可能发生变化。默认应用的缓存响应头如下：

```text
Cache-Control: public, max-age=0
```

## Robots、Favicon 和其他文件 {#robots-favicons-and-others}

该文件夹也适用于 `robots.txt`、`favicon.ico`、Google 网站验证以及其他任何静态文件（包括 `.html`）。但请确保静态文件不与 `pages/` 目录中的文件同名，否则将导致错误。[了解更多](https://nextjs.org/docs/messages/conflicting-public-file-page)。
