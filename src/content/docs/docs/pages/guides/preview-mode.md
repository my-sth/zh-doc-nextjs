---
title: "如何在 Next.js 中使用预览模式预览内容"
slug: "docs/pages/guides/preview-mode"
original: "https://nextjs.org/docs/pages/guides/preview-mode"
sourceHash: "68e81745e429f95a6e67992abe11dda671251066bf186ead632ac3842917a0e8"
---

> **注意**：此功能已被[草稿模式](/zh-doc-nextjs/docs/pages/guides/draft-mode/)取代。

:::details[示例]

- [Agility CMS 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-agilitycms) ([演示](https://next-blog-agilitycms.vercel.app/))
- [Builder.io 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-builder-io) ([演示](https://cms-builder-io.vercel.app/))
- [ButterCMS 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-buttercms) ([演示](https://next-blog-buttercms.vercel.app/))
- [Contentful 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-contentful) ([演示](https://app-router-contentful.vercel.app/))
- [Cosmic 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-cosmic) ([演示](https://next-blog-cosmic.vercel.app/))
- [DatoCMS 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-datocms) ([演示](https://next-blog-datocms.vercel.app/))
- [DotCMS 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-dotcms) ([演示](https://nextjs-dotcms-blog.vercel.app/))
- [Drupal 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-drupal) ([演示](https://cms-drupal.vercel.app/))
- [Enterspeed 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-enterspeed) ([演示](https://next-blog-demo.enterspeed.com/))
- [GraphCMS 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-graphcms) ([演示](https://next-blog-graphcms.vercel.app/))
- [Keystone 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-keystonejs-embedded) ([演示](https://nextjs-keystone-demo.vercel.app/))
- [Kontent.ai 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-kontent-ai) ([演示](https://next-blog-kontent-ai.vercel.app/))
- [Makeswift 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-makeswift) ([演示](https://nextjs-makeswift-example.vercel.app/))
- [Plasmic 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-plasmic) ([演示](https://nextjs-plasmic-example.vercel.app/))
- [Prepr 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-prepr) ([演示](https://next-blog-prepr.vercel.app/))
- [Prismic 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-prismic) ([演示](https://next-blog-prismic.vercel.app/))
- [Sanity 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-sanity) ([演示](https://next-blog.sanity.build/))
- [Sitecore XM Cloud 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-sitecore-xmcloud) ([演示](https://vercel-sitecore-xmcloud-demo.vercel.app/))
- [Storyblok 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-storyblok) ([演示](https://next-blog-storyblok.vercel.app/))
- [Strapi 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-strapi) ([演示](https://next-blog-strapi.vercel.app/))
- [TakeShape 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-takeshape) ([演示](https://next-blog-takeshape.vercel.app/))
- [Tina 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-tina) ([演示](https://cms-tina-example.vercel.app/))
- [Umbraco 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-umbraco) ([演示](https://nextjs-umbraco-sample-blog.vercel.app/))
- [Umbraco Heartcore 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-umbraco-heartcore) ([演示](https://next-blog-umbraco-heartcore.vercel.app/))
- [Webiny 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-webiny) ([演示](https://webiny-headlesscms-nextjs-example.vercel.app/))
- [WordPress 示例](https://github.com/vercel/next.js/tree/canary/examples/cms-wordpress) ([演示](https://next-blog-wordpress.vercel.app/))
- [Blog Starter 示例](https://github.com/vercel/next.js/tree/canary/examples/blog-starter) ([演示](https://next-blog-starter.vercel.app/))

:::

在[页面文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/pages-and-layouts/)和[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)中，我们介绍了如何在构建时使用 `getStaticProps` 和 `getStaticPaths` 预渲染页面（**静态生成**）。

当页面从无头 CMS 获取数据时，静态生成非常有用。然而，在无头 CMS 中撰写草稿，并希望立即在页面上**预览**草稿时，这就不是理想的方案。你会希望 Next.js 在**请求时**而非构建时渲染这些页面，并获取草稿内容而不是已发布的内容。也就是说，仅在这种特定情况下绕过静态生成。

Next.js 有一个名为**预览模式（Preview Mode）**的功能，可以解决这个问题。下面来介绍如何使用它。

## 步骤一：创建并访问预览 API 路由 {#step-1-create-and-access-a-preview-api-route}

> 如果你不熟悉 Next.js API Routes，请先查看 [API Routes 文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)。

首先创建一个**预览 API 路由**。它的名称可以任意指定，例如 `pages/api/preview.js`（如果使用 TypeScript，则为 `.ts`）。

在这个 API 路由中，你需要在响应对象上调用 `setPreviewData`。传给 `setPreviewData` 的参数应为一个对象，可供 `getStaticProps` 使用（稍后详细介绍）。现在我们先使用 `{}`。

```js
export default function handler(req, res) {
  // ...
  res.setPreviewData({})
  // ...
}
```

`res.setPreviewData` 会在浏览器上设置一些 **Cookie**，从而启用预览模式。任何包含这些 Cookie 的 Next.js 请求都会被视为**预览模式**，静态生成页面的行为也会随之改变（稍后详细介绍）。

你可以创建如下 API 路由，并从浏览器手动访问来进行测试：

```js filename="pages/api/preview.js"
// simple example for testing it manually from your browser.
export default function handler(req, res) {
  res.setPreviewData({})
  res.end('Preview mode enabled')
}
```

如果打开浏览器开发者工具并访问 `/api/preview`，你会发现这次请求设置了 `__prerender_bypass` 和 `__next_preview_data` Cookie。

### 从无头 CMS 安全访问 {#securely-accessing-it-from-your-headless-cms}

在实际应用中，你希望从无头 CMS **安全地**调用这个 API 路由。具体步骤取决于你使用的无头 CMS，但这里有一些通用步骤可供参考。

这些步骤假定所使用的无头 CMS 支持设置**自定义预览 URL**。如果不支持，你仍然可以使用这种方法保护预览 URL，但需要手动构造并访问预览 URL。

**首先**，使用你选择的令牌生成器创建一个**秘密令牌字符串**。只有 Next.js 应用和无头 CMS 知道这个秘密令牌。它可以阻止无权访问 CMS 的人访问预览 URL。

**其次**，如果无头 CMS 支持设置自定义预览 URL，请指定如下预览 URL。这里假定预览 API 路由位于 `pages/api/preview.js`。

```bash filename="Terminal"
https://<your-site>/api/preview?secret=<token>&slug=<path>
```

- `<your-site>` 应为应用的部署域名。
- `<token>` 应替换为你生成的秘密令牌。
- `<path>` 应为你希望预览的页面路径。如果希望预览 `/posts/foo`，则应使用 `&slug=/posts/foo`。

你的无头 CMS 可能允许在预览 URL 中包含变量，以便根据 CMS 的数据动态设置 `<path>`，例如：`&slug=/posts/{entry.fields.slug}`。

**最后**，在预览 API 路由中：

- 检查秘密令牌是否匹配，以及 `slug` 参数是否存在（否则请求应失败）。
- 调用 `res.setPreviewData`。
- 然后将浏览器重定向至 `slug` 指定的路径。（以下示例使用 [307 重定向](https://developer.mozilla.org/docs/Web/HTTP/Status/307)。）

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

  // If the slug doesn't exist prevent preview mode from being enabled
  if (!post) {
    return res.status(401).json({ message: 'Invalid slug' })
  }

  // Enable Preview Mode by setting the cookies
  res.setPreviewData({})

  // Redirect to the path from the fetched post
  // We don't redirect to req.query.slug as that might lead to open redirect vulnerabilities
  res.redirect(post.slug)
}
```

如果执行成功，浏览器将重定向到要预览的路径，同时预览模式 Cookie 已经设置。

## 步骤二：更新 `getStaticProps` {#step-2-update-getstaticprops}

接下来，更新 `getStaticProps` 以支持预览模式。

如果已通过 `res.setPreviewData` 设置预览模式 Cookie，然后请求一个拥有 `getStaticProps` 的页面，`getStaticProps` 将在**请求时**而不是构建时被调用。

此外，调用时传递的 `context` 对象具有以下属性：

- `context.preview` 为 `true`。
- `context.previewData` 与传给 `setPreviewData` 的参数相同。

```js
export async function getStaticProps(context) {
  // If you request this page with the preview mode cookies set:
  //
  // - context.preview will be true
  // - context.previewData will be the same as
  //   the argument used for `setPreviewData`.
}
```

我们在预览 API 路由中使用了 `res.setPreviewData({})`，因此 `context.previewData` 为 `{}`。如果需要，可以借此将会话信息从预览 API 路由传递给 `getStaticProps`。

如果你还使用了 `getStaticPaths`，则 `context.params` 也可用。

### 获取预览数据 {#fetch-preview-data}

你可以更新 `getStaticProps`，根据 `context.preview` 和/或 `context.previewData` 获取不同的数据。

例如，无头 CMS 可能为草稿文章提供了不同的 API 端点。这种情况下，你可以使用 `context.preview` 像下面这样修改 API 端点 URL：

```js
export async function getStaticProps(context) {
  // If context.preview is true, append "/preview" to the API endpoint
  // to request draft data instead of published data. This will vary
  // based on which headless CMS you're using.
  const res = await fetch(`https://.../${context.preview ? 'preview' : ''}`)
  // ...
}
```

这样就完成了！如果从无头 CMS 或手动访问预览 API 路由（带 `secret` 和 `slug`），现在应该能看到预览内容。如果更新草稿而不发布，也应该可以预览草稿。

将下面的地址设置为无头 CMS 的预览 URL，或手动访问，即可看到预览效果。

```bash filename="Terminal"
https://<your-site>/api/preview?secret=<token>&slug=<path>
```

## 更多细节 {#more-details}

> **值得了解**：渲染期间，`next/router` 暴露 `isPreview` 标志。更多信息请查看[路由对象文档](/zh-doc-nextjs/docs/pages/api-reference/functions/use-router/#router-object)。

### 指定预览模式的持续时间 {#specify-the-preview-mode-duration}

`setPreviewData` 接受可选的第二个参数，它应是一个选项对象。支持以下字段：

- `maxAge`：指定预览会话持续的秒数。
- `path`：指定 Cookie 应用的路径。默认为 `/`，即所有路径均启用预览模式。

```js
setPreviewData(data, {
  maxAge: 60 * 60, // The preview mode cookies expire in 1 hour
  path: '/about', // The preview mode cookies apply to paths with /about
})
```

### 清除预览模式 Cookie {#clear-the-preview-mode-cookies}

默认情况下，预览模式 Cookie 不设置过期日期，因此关闭浏览器时预览会话结束。

若要手动清除预览模式 Cookie，请创建一个调用 `clearPreviewData()` 的 API 路由：

```js filename="pages/api/clear-preview-mode-cookies.js"
export default function handler(req, res) {
  res.clearPreviewData({})
}
```

然后向 `/api/clear-preview-mode-cookies` 发送请求，即可调用该 API Route。如果通过 [`next/link`](/zh-doc-nextjs/docs/pages/api-reference/components/link/) 调用此路由，必须传入 `prefetch={false}`，以防止链接预取时调用 `clearPreviewData`。

如果在调用 `setPreviewData` 时指定了路径，则也必须向 `clearPreviewData` 传入相同路径：

```js filename="pages/api/clear-preview-mode-cookies.js"
export default function handler(req, res) {
  const { path } = req.query

  res.clearPreviewData({ path })
}
```

### `previewData` 的大小限制 {#previewdata-size-limits}

你可以将对象传给 `setPreviewData`，并在 `getStaticProps` 中使用它。但由于这些数据存储在 Cookie 中，因此存在大小限制。目前预览数据最多为 2KB。

### 与 `getServerSideProps` 配合使用 {#works-with-getserversideprops}

预览模式也适用于 `getServerSideProps`。它同样可以通过 `context` 对象访问，该对象包含 `preview` 和 `previewData`。

> **值得了解**：使用预览模式时不应设置 `Cache-Control` 响应头，因为无法绕过它。我们建议改用 [ISR](/zh-doc-nextjs/docs/pages/guides/incremental-static-regeneration/)。

### 与 API Routes 配合使用 {#works-with-api-routes}

API Routes 可以在请求对象上访问 `preview` 和 `previewData`。例如：

```js
export default function myApiRoute(req, res) {
  const isPreview = req.preview
  const previewData = req.previewData
  // ...
}
```

### 每次 `next build` 都是唯一的 {#unique-per-next-build}

每次 `next build` 完成时，绕过预渲染的 Cookie 值以及用于加密 `previewData` 的私钥都会发生变化。

这样可以确保无法猜测出绕过预渲染的 Cookie 值。

> **值得了解**：若要通过 HTTP 在本地测试预览模式，浏览器需要允许第三方 Cookie 和本地存储访问。
