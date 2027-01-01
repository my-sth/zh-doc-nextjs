---
title: "fetch"
slug: "docs/app/api-reference/functions/fetch"
original: "https://nextjs.org/docs/app/api-reference/functions/fetch"
sourceHash: "30bc67649cbf64eca5f4666cfe631eede1d185747f0d4c1027a9e91d4422f765"
---

Next.js 扩展了 [Web `fetch()` API](https://developer.mozilla.org/docs/Web/API/Fetch_API)，允许服务端的每次请求设置自身的持久化缓存和重新验证语义。

在浏览器中，`cache` 选项表示 fetch 请求如何与**浏览器的** HTTP 缓存交互。借助这一扩展，`cache` 表示**服务端** fetch 请求如何与框架的持久化缓存交互。

可以在服务端组件中直接使用 `async` 和 `await` 调用 `fetch`。

```tsx filename="app/page.tsx" switcher
export default async function Page() {
  let data = await fetch('https://api.vercel.app/blog')
  let posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

```jsx filename="app/page.js" switcher
export default async function Page() {
  let data = await fetch('https://api.vercel.app/blog')
  let posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

## `fetch(url, options)` {#fetchurl-options}

由于 Next.js 扩展了 [Web `fetch()` API](https://developer.mozilla.org/docs/Web/API/Fetch_API)，因此你可以使用任何[可用的原生选项](https://developer.mozilla.org/docs/Web/API/fetch#parameters)。

### `options.cache` {#optionscache}

配置请求如何与 Next.js [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)交互。

```ts
fetch(`https://...`, { cache: 'force-cache' | 'no-store' })
```

- **`auto no cache`**（默认）：在开发环境中，Next.js 每次请求都会从远程服务器获取资源；但在 `next build` 期间只获取一次，因为路由会进行静态预渲染。如果检测到路由中使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)，Next.js 将在每次请求时获取资源。
- **`no-store`**：Next.js 在每次请求时都会从远程服务器获取资源，即使未检测到路由使用请求时 API。
- **`force-cache`**：Next.js 在服务端缓存中查找匹配的请求。请求的 URL、方法、请求头和请求体都参与匹配，因此这些方面任意一项不同的请求都会分别缓存。
  - 如果存在匹配且仍为新鲜状态的缓存，将从缓存返回结果。
  - 如果没有匹配，或匹配的缓存已经过时，Next.js 会从远程服务器获取资源，并使用下载的资源更新缓存。只有 HTTP 状态码为 `200` 的响应才会存储。

> **提示**：缓存需要显式启用。设置 `cache: 'force-cache'` 可缓存任意请求，包括 `POST` 和发送 `authorization` 或 `cookie` 请求头的请求。[草稿模式](/zh-doc-nextjs/docs/app/guides/draft-mode/)会完全绕过缓存（不读取也不写入）。

### `options.next.revalidate` {#optionsnextrevalidate}

```ts
fetch(`https://...`, { next: { revalidate: false | 0 | number } })
```

设置资源缓存生命周期（单位为秒）。

- **`false`**：无限期缓存资源。语义上等同于 `revalidate: Infinity`。HTTP 缓存可能会随时间淘汰较旧的资源。
- **`0`**：阻止资源被缓存。
- **`number`**（以秒为单位）：指定资源的缓存生命周期最多为 `n` 秒。

> **提示**：
>
> - 如果单个 `fetch()` 请求设置的 `revalidate` 数值小于路由的[默认 `revalidate`](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#route-segment-config-revalidate)，整个路由的重新验证间隔将缩短。
> - 如果在同一路由内对相同 URL 的两个 fetch 请求具有不同的 `revalidate` 值，则使用较小的值。
> - 不允许相互冲突的选项，例如 `{ revalidate: 3600, cache: 'no-store' }`。两者均会被忽略，并在开发模式下向终端输出警告。

### `options.next.tags` {#optionsnexttags}

```ts
fetch(`https://...`, { next: { tags: ['collection'] } })
```

设置资源的缓存标签。随后可以使用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 按需重新验证数据。自定义标签的最大长度为 256 个字符，标签项最多为 128 个。

## 记忆化 {#memoization}

在一次服务端渲染过程中，使用 `GET` 且 URL 和选项相同的 `fetch` 请求会自动[记忆化](/zh-doc-nextjs/docs/app/glossary/#memoization)。如果在多个服务端组件、布局、页面、`generateStaticParams` 和 `generateViewport` 中调用相同的 `fetch`，Next.js 只执行一次并共享结果。这与持久化[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)不同：记忆化只在一次渲染过程中有效，而已缓存的响应会跨请求持久保存。

要退出记忆化，请将 [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) 的 signal 传给 `fetch`：

```js
const { signal } = new AbortController()
fetch(url, { signal })
```

> **提示**：记忆化不适用于[路由处理程序](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)，因为它们不属于 React 组件树。

## 故障排查 {#troubleshooting}

### 开发环境中 fetch 默认的 `auto no cache` 和 `cache: 'no-store'` 未显示最新数据 {#fetch-default-auto-no-cache-and-cache-no-store-not-showing-fresh-data-in-development}

在本地开发期间，Next.js 会在热模块替换（HMR）期间缓存服务端组件的 `fetch` 响应，以提高响应速度并减少计费 API 调用的成本。

默认情况下，[HMR 缓存](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache/)适用于所有 fetch 请求，包括使用默认 `auto no cache` 和 `cache: 'no-store'` 选项的请求。这意味着在两次 HMR 刷新之间，未缓存的请求也不会显示最新数据。不过，导航或整页重新加载时会清除该缓存。

更多信息参见 [`serverComponentsHmrCache`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache/) 文档。

### 开发环境中的强制刷新和缓存 {#hard-refresh-and-caching-in-development}

在开发模式中，如果请求包含 `cache-control: no-cache` 请求头，则忽略 `options.cache`、`options.next.revalidate` 和 `options.next.tags`，并直接从源站获取 `fetch` 请求的响应。

在开发者工具中禁用缓存或进行强制刷新时，浏览器通常会包含 `cache-control: no-cache`。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `fetch`。 |
