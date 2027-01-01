---
title: "如何在 Next.js 中使用草稿模式预览内容"
slug: "docs/pages/guides/draft-mode"
original: "https://nextjs.org/docs/pages/guides/draft-mode"
sourceHash: "c2287e7593916c6289958795607e0fc8bbc54af30d9ae12a112bca4cfb4dc70c"
---

在[页面文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/)及[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)中，已经介绍如何使用 `getStaticProps` 和 `getStaticPaths` 在构建时预渲染页面（**静态生成**）。

当页面从无头 CMS 获取数据时，静态生成很有用。但如果正在无头 CMS 中撰写草稿，并且想立即在页面上查看草稿，就不太合适。此时希望 Next.js 在**请求时**而不是在构建时渲染这些页面，并获取草稿内容而非已发布内容。希望 Next.js 仅在此特定情况下绕过静态生成。

Next.js 提供名为 **Draft Mode（草稿模式）** 的功能来解决此问题。以下是使用说明。

## 第 1 步：创建并访问 API 路由 {#step-1-create-and-access-the-api-route}

> 如果不熟悉 Next.js 的 API 路由，请先查看 [API 路由文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)。

首先创建 **API 路由**，名称不限，例如 `pages/api/draft.ts`。

在这个 API 路由中，需要在响应对象上调用 `setDraftMode`。

```js
export default function handler(req, res) {
  // ...
  res.setDraftMode({ enable: true })
  // ...
}
```

这会设置一个 **Cookie**，以启用草稿模式。后续包含此 Cookie 的请求会触发**草稿模式**，改变静态生成页面的行为（稍后详述）。

可以通过创建如下 API 路由，并从浏览器手动访问来测试它：

```ts filename="pages/api/draft.ts"
// simple example for testing it manually from your browser.
export default function handler(req, res) {
  res.setDraftMode({ enable: true })
  res.end('Draft mode is enabled')
}
```

如果打开浏览器开发者工具并访问 `/api/draft`，会看到一个 `Set-Cookie` 响应头，其中包含名为 `__prerender_bypass` 的 Cookie。

### 从无头 CMS 安全地访问草稿模式 {#securely-accessing-it-from-your-headless-cms}

实际使用时，应从无头 CMS **安全地**调用这个 API 路由。具体步骤会根据所使用的无头 CMS 而异，但以下是一些通用步骤。

这些步骤假设使用的无头 CMS 支持设置**自定义草稿 URL**。否则仍可使用此方法保护草稿 URL，但需要手动构造并访问草稿 URL。

**首先**，使用自行选择的令牌生成器创建一个**密钥令牌字符串**。只有 Next.js 应用和无头 CMS 知道该密钥。它防止没有 CMS 访问权限的人访问草稿 URL。

**其次**，如果无头 CMS 支持设置自定义草稿 URL，请将以下内容指定为草稿 URL。这里假设草稿 API 路由位于 `pages/api/draft.ts`。

```bash filename="Terminal"
https://<your-site>/api/draft?secret=<token>&slug=<path>
```

- `<your-site>` 应为部署域名。
- `<token>` 应替换为生成的密钥令牌。
- `<path>` 应为要查看的页面路径。要查看 `/posts/foo`，应使用 `&slug=/posts/foo`。

无头 CMS 可能支持在草稿 URL 中包含变量，使 `<path>` 能够根据 CMS 的数据动态设置，如：`&slug=/posts/{entry.fields.slug}`。

**最后**，在草稿 API 路由中：

- 检查密钥是否匹配，以及 `slug` 参数是否存在（否则请求应该失败）。
- 调用 `res.setDraftMode`。
- 然后将浏览器重定向到 `slug` 指定的路径。（下面的示例使用 [307 重定向](https://developer.mozilla.org/docs/Web/HTTP/Status/307)）。

```js
export default async (req, res) => {
  // Check the secret and next parameters
  // This secret should only be known to this API route and the CMS
  if (req.query.secret !== 'MY_SECRET_TOKEN' || !req.query.slug) {
    return res.status(401).json({ message: 'Invalid token' })
  }

  // Fetch the headless CMS to check if the provided `slug` exists
  // getPostBySlug would implement the required fetching logic to the headless CMS
  const post = await getPostBySlug(req.query.slug)

  // If the slug doesn't exist prevent draft mode from being enabled
  if (!post) {
    return res.status(401).json({ message: 'Invalid slug' })
  }

  // Enable Draft Mode by setting the cookie
  res.setDraftMode({ enable: true })

  // Redirect to the path from the fetched post
  // We don't redirect to req.query.slug as that might lead to open redirect vulnerabilities
  res.redirect(post.slug)
}
```

如果成功，浏览器将带着草稿模式 Cookie 被重定向到要查看的路径。

## 第 2 步：更新 `getStaticProps` {#step-2-update-getstaticprops}

下一步是更新 `getStaticProps`，使其支持草稿模式。

如果请求一个带有 `getStaticProps` 的页面，且已通过 `res.setDraftMode` 设置 Cookie，则会在**请求时**而不是构建时调用 `getStaticProps`。

此外，调用时将传入一个 `context` 对象，其中 `context.draftMode` 为 `true`。

```js
export async function getStaticProps(context) {
  if (context.draftMode) {
    // dynamic data
  }
}
```

因为在草稿 API 路由中使用了 `res.setDraftMode`，所以 `context.draftMode` 将为 `true`。

如果还使用了 `getStaticPaths`，`context.params` 也将可用。

### 获取草稿数据 {#fetch-draft-data}

可以更新 `getStaticProps`，根据 `context.draftMode` 获取不同的数据。

例如，无头 CMS 可能为草稿文章提供不同的 API 端点。此时可以像下面这样修改 API 端点 URL：

```js
export async function getStaticProps(context) {
  const url = context.draftMode
    ? 'https://draft.example.com'
    : 'https://production.example.com'
  const res = await fetch(url)
  // ...
}
```

就这样！如果从无头 CMS 或手动访问草稿 API 路由（带有 `secret` 和 `slug`），现在应该能够看到草稿内容。如果在未发布的情况下更新草稿，也应该能够看到更新的草稿。

将以下内容设为无头 CMS 中的草稿 URL 或手动访问，就能够查看草稿。

```bash filename="Terminal"
https://<your-site>/api/draft?secret=<token>&slug=<path>
```

## 更多详情 {#more-details}

### 清除草稿模式 Cookie {#clear-the-draft-mode-cookie}

默认情况下，关闭浏览器时草稿模式会话结束。

要手动清除草稿模式 Cookie，请创建一个调用 `setDraftMode({ enable: false })` 的 API 路由：

```ts filename="pages/api/disable-draft.ts"
export default function handler(req, res) {
  res.setDraftMode({ enable: false })
}
```

然后向 `/api/disable-draft` 发送请求以调用 API 路由。如果使用 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 调用此路由，必须传递 `prefetch={false}`，防止在预取时意外删除 Cookie。

### 与 `getServerSideProps` 配合工作 {#works-with-getserversideprops}

草稿模式与 `getServerSideProps` 兼容，可通过 [`context`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-server-side-props/#context-parameter) 对象中的 `draftMode` 键访问。

> **须知**：使用草稿模式时，不应设置 `Cache-Control` 响应头，因为无法绕过它。我们建议改用 [ISR](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)。

### 与 API 路由配合工作 {#works-with-api-routes}

API 路由可以访问请求对象上的 `draftMode`。例如：

```js
export default function myApiRoute(req, res) {
  if (req.draftMode) {
    // get draft data
  }
}
```

### 每次 `next build` 独有 {#unique-per-next-build}

每次运行 `next build` 时都会生成新的绕过 Cookie 值。

这确保该绕过 Cookie 无法被猜测。

> **须知**：要在本地通过 HTTP 测试草稿模式，浏览器需要允许第三方 Cookie 以及本地存储访问。
