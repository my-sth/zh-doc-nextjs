---
title: "静态站点生成（SSG）"
slug: "docs/pages/building-your-application/rendering/static-site-generation"
original: "https://nextjs.org/docs/pages/building-your-application/rendering/static-site-generation"
sourceHash: "a1406c9622a699d608428baf3fb5f858f62ce4c218b7c0c850dd8159b76bb36c"
---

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
- [Static Tweet （演示）](https://react-tweet.vercel.app/)

:::

如果页面使用**静态生成**，则页面 HTML 会在**构建时**生成。这意味着在生产环境中，页面 HTML 会在运行 `next build` 时生成。该 HTML 随后会在每次请求中复用，也可以被 CDN 缓存。

在 Next.js 中，可以在**有数据或无数据**的情况下静态生成页面。下面分别介绍两种情况。

### 无数据的静态生成 {#static-generation-without-data}

默认情况下，Next.js 使用静态生成预渲染页面，无需获取数据。以下是一个示例：

```jsx
function About() {
  return <div>About</div>
}

export default About
```

注意，这个页面不需要获取任何外部数据来进行预渲染。在这种情况下，Next.js 会在构建时为每个页面生成一个 HTML 文件。

### 有数据的静态生成 {#static-generation-with-data}

某些页面需要获取外部数据才能完成预渲染。存在以下两种情况，可能适用其中一种或两种。在每种情况下，都可以使用 Next.js 提供的函数：

1. 页面**内容**依赖外部数据：使用 `getStaticProps`。
2. 页面**路径**依赖外部数据：使用 `getStaticPaths`（通常还需使用 `getStaticProps`）。

#### 情况 1：页面内容依赖外部数据 {#scenario-1-your-page-content-depends-on-external-data}

**示例**：博客页面可能需要从 CMS（内容管理系统）获取博客文章列表。

```jsx
// TODO: Need to fetch `posts` (by calling some API endpoint)
//       before this page can be prerendered.
export default function Blog({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li>{post.title}</li>
      ))}
    </ul>
  )
}
```

要在预渲染时获取这些数据，Next.js 允许从同一文件中 `export` 一个名为 `getStaticProps` 的 `async` 函数。该函数在构建时被调用，并允许在预渲染时将所获取的数据传给页面的 `props`。

```jsx
export default function Blog({ posts }) {
  // Render posts...
}

// This function gets called at build time
export async function getStaticProps() {
  // Call an external API endpoint to get posts
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      posts,
    },
  }
}
```

要进一步了解 `getStaticProps` 的工作原理，请查看[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)。

#### 情况 2：页面路径依赖外部数据 {#scenario-2-your-page-paths-depend-on-external-data}

Next.js 允许创建具有**动态路由**的页面。例如，可以创建名为 `pages/posts/[id].js` 的文件，根据 `id` 显示单篇博客文章。这样在访问 `posts/1` 时即可显示 `id: 1` 的博客文章。

> 要了解更多关于动态路由的信息，请参阅[动态路由文档](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)。

但是，想在构建时预渲染哪些 `id` 可能取决于外部数据。

**示例**：假设你只在数据库中添加了一篇博客文章（`id: 1`），在这种情况下，只希望在构建时预渲染 `posts/1`。

稍后，你可能添加了第二篇文章，其 `id: 2`。此时也需要预渲染 `posts/2`。

因此，需要预渲染的页面**路径**取决于外部数据。为了处理这一情况，Next.js 允许从动态页面（此例中的 `pages/posts/[id].js`）`export` 一个名为 `getStaticPaths` 的 `async` 函数。该函数在构建时调用，让你指定希望预渲染的路径。

```jsx
// This function gets called at build time
export async function getStaticPaths() {
  // Call an external API endpoint to get posts
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // Get the paths we want to prerender based on posts
  const paths = posts.map((post) => ({
    params: { id: post.id },
  }))

  // We'll prerender only these paths at build time.
  // { fallback: false } means other routes should 404.
  return { paths, fallback: false }
}
```

同样需要在 `pages/posts/[id].js` 中导出 `getStaticProps`，以便获取具有该 `id` 的文章数据，并使用它预渲染页面：

```jsx
export default function Post({ post }) {
  // Render post...
}

export async function getStaticPaths() {
  // ...
}

// This also gets called at build time
export async function getStaticProps({ params }) {
  // params contains the post `id`.
  // If the route is like /posts/1, then params.id is 1
  const res = await fetch(`https://.../posts/${params.id}`)
  const post = await res.json()

  // Pass post data to the page via props
  return { props: { post } }
}
```

关于 `getStaticPaths` 的工作原理，请进一步参阅[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/)。

### 何时应该使用静态生成？ {#when-should-i-use-static-generation}

我们建议尽可能使用**静态生成**（无论是否需要数据），因为页面可以只构建一次，再由 CDN 提供服务，这比服务器在每次请求时渲染页面快得多。

可以对许多类型的页面使用静态生成，包括：

- 营销页面
- 博客文章和作品集
- 电商商品列表
- 帮助和文档

你应该问自己：「能否在用户请求**之前**预渲染这个页面？」如果答案为是，就应该选择静态生成。

另一方面，如果无法在用户请求之前预渲染页面，则静态生成**不是**一个好选择。例如，页面展示的数据经常更新，而且页面内容在每次请求时都变化。

在这种情况下，可以采取以下任意一种方式：

- 将静态生成与**客户端数据获取**结合：可以跳过页面某些部分的预渲染，然后通过客户端 JavaScript 填充它们。更多信息请参阅[数据获取文档](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/client-side/)。
- 使用**服务端渲染**：Next.js 在每次请求时预渲染页面。由于页面无法被 CDN 缓存，所以会更慢，但预渲染的页面始终是最新的。我们将在下文讨论这种方式。
