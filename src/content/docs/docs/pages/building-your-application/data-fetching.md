---
title: "数据获取"
slug: "docs/pages/building-your-application/data-fetching"
original: "https://nextjs.org/docs/pages/building-your-application/data-fetching"
sourceHash: "231ff18074d884c85d2c4439c07d511ee6fa34f9f284d9fc3505c5f837eed7f2"
---

在 Next.js 中获取数据，可以根据应用的使用场景以不同方式渲染内容，包括使用**服务端渲染**或**静态生成**进行预渲染，以及使用**增量静态再生成**在运行时更新或创建内容。

## 示例 {#examples}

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

- [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)：使用 `getStaticProps` 获取数据并生成静态页面。进一步了解 Next.js 的这一数据获取 API。
- [`getStaticPaths`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-paths/)：使用 `getStaticPaths` 获取数据并生成静态页面。进一步了解 Next.js 的这一数据获取 API。
- [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/)：使用 `getServerSideProps` 在每次请求时获取数据。
- [客户端数据获取](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/client-side/)：了解客户端数据获取，以及如何使用 SWR（一个处理缓存、重新验证、焦点跟踪、定时重新获取等功能的数据获取 React Hook 库）。
