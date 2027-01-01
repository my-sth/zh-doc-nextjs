---
title: "unstable_noStore"
slug: "docs/app/api-reference/functions/unstable_noStore"
original: "https://nextjs.org/docs/app/api-reference/functions/unstable_noStore"
sourceHash: "cf7ac7fbef7d107146458418f84db16dc6128a631a9ae455281e321e196a835f"
---

> **旧版功能：** 此功能已过时，不再推荐使用。为了向后兼容，仍然提供支持。

**在版本 15 中，我们建议使用 [`connection`](/zh-doc-nextjs/docs/app/api-reference/functions/connection/)，而非 `unstable_noStore`。**

`unstable_noStore` 可用于以声明式方式退出预渲染，并表明某个组件不应被缓存。

```jsx
import { unstable_noStore as noStore } from 'next/cache';

export default async function ServerComponent() {
  noStore();
  const result = await db.query(...);
  ...
}
```

> **注意：**
>
> - `unstable_noStore` 等同于在 `fetch` 上设置 `cache: 'no-store'`。
> - 相比 `export const dynamic = 'force-dynamic'`，更推荐使用 `unstable_noStore`，因为它粒度更细，可按组件使用。

- 在 [`unstable_cache`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/) 内部使用 `unstable_noStore` 不会退出静态生成，而是交由缓存配置决定是否缓存结果。

## 用法 {#usage}

如果不想将 `cache: 'no-store'`、`next: { revalidate: 0 }` 等额外选项传递给 `fetch`，或者无法使用 `fetch`，可以用 `noStore()` 替代这些场景中的做法。

```jsx
import { unstable_noStore as noStore } from 'next/cache';

export default async function ServerComponent() {
  noStore();
  const result = await db.query(...);
  ...
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v15.0.0` | 弃用 `unstable_noStore`，改用 `connection`。 |
| `v14.0.0` | 引入 `unstable_noStore`。 |
