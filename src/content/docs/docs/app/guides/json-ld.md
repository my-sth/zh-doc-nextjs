---
title: "如何在 Next.js 应用中实现 JSON-LD"
slug: "docs/app/guides/json-ld"
original: "https://nextjs.org/docs/app/guides/json-ld"
sourceHash: "a187a9ac8a9598f240819ec650af142477cb4b76df05923c8120bc7f1fca733a"
---

[JSON-LD](https://json-ld.org/) 是一种结构化数据格式，搜索引擎和 AI 可以借助它理解页面的结构，而不仅仅是页面上的内容。例如，可用它描述人物、事件、组织、电影、图书、食谱以及许多其他类型的实体。

对于 JSON-LD，我们目前的建议是，在 `layout.js` 或 `page.js` 组件中，通过 `<script>` 标签渲染结构化数据。

下面的代码片段使用了 `JSON.stringify`，它不会清理 XSS 注入中使用的恶意字符串。为防止这类漏洞，可以去掉 JSON-LD 数据中的 HTML 标签，例如把字符 `<` 替换为其 Unicode 等价形式 `\u003c`。

请检查组织内部对于清理潜在危险字符串的推荐做法，或使用社区维护的 `JSON.stringify` 替代方案，例如 [serialize-javascript](https://www.npmjs.com/package/serialize-javascript)。

```tsx filename="app/products/[id]/page.tsx" switcher
export default async function Page({ params }) {
  const { id } = await params
  const product = await getProduct(id)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image,
    description: product.description,
  }

  return (
    <section>
      {/* Add JSON-LD to your page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {/* ... */}
    </section>
  )
}
```

```jsx filename="app/products/[id]/page.js" switcher
export default async function Page({ params }) {
  const { id } = await params
  const product = await getProduct(id)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image,
    description: product.description,
  }

  return (
    <section>
      {/* Add JSON-LD to your page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {/* ... */}
    </section>
  )
}
```

可以通过 Google 的[富媒体搜索结果测试](https://search.google.com/test/rich-results)，或者通用的 [Schema Markup Validator](https://validator.schema.org/) 来验证与测试结构化数据。

可以借助社区提供的 [`schema-dts`](https://www.npmjs.com/package/schema-dts) 等软件包，在 TypeScript 中为 JSON-LD 添加类型：

```tsx
import { Product, WithContext } from 'schema-dts'

const jsonLd: WithContext<Product> = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Next.js Sticker',
  image: 'https://nextjs.org/imgs/sticker.png',
  description: 'Dynamic at the speed of static.',
}
```

:::info[须知]
`next/script` 组件针对加载并执行 JavaScript 进行了优化。JSON-LD 属于结构化数据，而非可执行代码，因此这里正确的选择是原生 `<script>` 标签。
:::
