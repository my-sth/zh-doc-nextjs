---
title: "mdx-components.js"
slug: "docs/app/api-reference/file-conventions/mdx-components"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/mdx-components"
sourceHash: "d5b53495414e56fd956152db53be8a38d2b6f6f211bcc9014eee751c85a9e302"
---

在 App Router 中使用 [`@next/mdx`](/zh-doc-nextjs/docs/app/guides/mdx/) 时，`mdx-components.js|tsx` 文件是**必需的**；没有此文件便无法使用。此外，还可以利用它[自定义样式](/zh-doc-nextjs/docs/app/guides/mdx/#using-custom-styles-and-components)。

使用项目根目录中的 `mdx-components.tsx`（或 `.js`）文件定义 MDX 组件。例如，将它放在与 `pages` 或 `app` 同级的目录中，或者在适用时放入 `src` 目录。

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

## 导出项 {#exports}

### `useMDXComponents` 函数 {#usemdxcomponents-function}

此文件必须导出一个名为 `useMDXComponents` 的函数。该函数不接受任何参数。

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

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.1.2` | 新增 MDX Components。 |

## 进一步了解 MDX 组件 {#learn-more-about-mdx-components}

- [MDX](/zh-doc-nextjs/docs/app/guides/mdx/)：了解如何配置 MDX，并在 Next.js 应用中使用它。
