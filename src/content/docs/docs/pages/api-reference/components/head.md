---
title: "Head"
slug: "docs/pages/api-reference/components/head"
original: "https://nextjs.org/docs/pages/api-reference/components/head"
sourceHash: "09695f07abda181ad2fd438a35228326eed9129f0bffc9a01f93e63aa2a3830f"
---

我们提供了一个内置组件，可用于向页面的 `head` 添加元素：

```jsx
import Head from 'next/head'

function IndexPage() {
  return (
    <div>
      <Head>
        <title>My page title</title>
      </Head>
      <p>Hello world!</p>
    </div>
  )
}

export default IndexPage
```

## 避免重复的标签 {#avoid-duplicated-tags}

为了避免 `head` 中的重复标签，可以使用 `key` 属性，以确保同一个标签仅渲染一次，如下例所示：

```jsx
import Head from 'next/head'

function IndexPage() {
  return (
    <div>
      <Head>
        <title>My page title</title>
        <meta property="og:title" content="My page title" key="title" />
      </Head>
      <Head>
        <meta property="og:title" content="My new title" key="title" />
      </Head>
      <p>Hello world!</p>
    </div>
  )
}

export default IndexPage
```

在此情况下，仅会渲染第二个 `<meta property="og:title" />`。带有重复 `key` 属性的 `meta` 标签会被自动处理。

> **值得了解**：Next.js 会自动检查 `<title>` 和 `<base>` 标签是否重复，因此这些标签无需使用 key。

> 卸载组件时，`head` 的内容会被清除。因此，确保每个页面完整定义自己所需的 `head` 内容，而不要假定其他页面已经添加了什么。

## 尽量减少嵌套层级 {#use-minimal-nesting}

`title`、`meta` 或任何其他元素（例如 `script`）必须是 `Head` 元素的**直接**子元素，或最多包裹在一层 `<React.Fragment>` 或数组中，否则客户端导航时将不能正确识别这些标签。

## 使用 `next/script` 处理脚本 {#use-nextscript-for-scripts}

我们建议在组件中使用 [`next/script`](/zh-doc-nextjs/docs/pages/guides/scripts/)，而不是在 `next/head` 中手动创建 `<script>`。

## 不允许 `html` 或 `body` 标签 {#no-html-or-body-tags}

**不能**使用 `<Head>` 设置 `<html>` 或 `<body>` 标签的属性。这样做将导致 `next-head-count is missing` 错误。`next/head` 只能处理 HTML `<head>` 标签内部的标签。
