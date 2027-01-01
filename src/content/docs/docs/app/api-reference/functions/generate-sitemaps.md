---
title: "generateSitemaps"
slug: "docs/app/api-reference/functions/generate-sitemaps"
original: "https://nextjs.org/docs/app/api-reference/functions/generate-sitemaps"
sourceHash: "b6f6575ce735232da5f8fe86d67989e01c928110449010fa8a24a90b18b0f681"
---

可以使用 `generateSitemaps` 函数为应用生成多个站点地图。

## 返回值 {#returns}

`generateSitemaps` 返回一个对象数组，每个对象都带有 `id` 属性。

## URL {#urls}

生成的站点地图将在 `/.../sitemap/[id].xml` 处提供。例如 `/product/sitemap/1.xml`。

## 示例 {#example}

例如，若要使用 `generateSitemaps` 将站点地图拆分成多个，请返回一个包含各站点地图 `id` 的对象数组，然后使用 `id` 生成各不相同的站点地图。

```ts filename="app/product/sitemap.ts" switcher
import type { MetadataRoute } from 'next'
import { BASE_URL } from '@/app/lib/constants'

export async function generateSitemaps() {
  // Fetch the total number of products and calculate the number of sitemaps needed
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const id = await props.id
  // Google's limit is 50,000 URLs per sitemap
  const start = id * 50000
  const end = start + 50000
  const products = await getProducts(
    `SELECT id, date FROM products WHERE id BETWEEN ${start} AND ${end}`
  )
  return products.map((product) => ({
    url: `${BASE_URL}/product/${product.id}`,
    lastModified: product.date,
  }))
}
```

```js filename="app/product/sitemap.js" switcher
import { BASE_URL } from '@/app/lib/constants'

export async function generateSitemaps() {
  // Fetch the total number of products and calculate the number of sitemaps needed
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }]
}

export default async function sitemap(props) {
  const id = await props.id
  // Google's limit is 50,000 URLs per sitemap
  const start = id * 50000
  const end = start + 50000
  const products = await getProducts(
    `SELECT id, date FROM products WHERE id BETWEEN ${start} AND ${end}`
  )
  return products.map((product) => ({
    url: `${BASE_URL}/product/${product.id}`,
    lastModified: product.date,
  }))
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `generateSitemaps` 返回的 `id` 值现在以 Promise 的形式传递给 sitemap 函数，该 Promise 解析为 `string`。 |
| `v15.0.0` | `generateSitemaps` 在开发环境和生产环境中生成一致的 URL。 |
| `v13.3.2` | 引入 `generateSitemaps`。在开发环境中，可通过 `/.../sitemap.xml/[id]` 查看生成的站点地图，例如 `/product/sitemap.xml/1`。 |

## 后续步骤 {#next-steps}

了解如何为 Next.js 应用创建站点地图。

- [sitemap.xml](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/sitemap/)：sitemap.xml 文件的 API 参考。
