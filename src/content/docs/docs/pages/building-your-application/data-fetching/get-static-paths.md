---
title: "getStaticPaths"
slug: "docs/pages/building-your-application/data-fetching/get-static-paths"
original: "https://nextjs.org/docs/pages/building-your-application/data-fetching/get-static-paths"
sourceHash: "f6c6c0502cebcd015de1a2e127fc616da4bbe5ddd611166defa3d58c18deb0eb"
---

如果页面使用[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)并且使用 `getStaticProps`，就需要定义一份要静态生成的路径列表。

当你从使用动态路由的页面中导出名为 `getStaticPaths` 的函数（静态站点生成）时，Next.js 将静态预渲染 `getStaticPaths` 指定的所有路径。

```tsx filename="pages/repo/[name].tsx" switcher
import type {
  InferGetStaticPropsType,
  GetStaticProps,
  GetStaticPaths,
} from 'next'

type Repo = {
  name: string
  stargazers_count: number
}

export const getStaticPaths = (async () => {
  return {
    paths: [
      {
        params: {
          name: 'next.js',
        },
      }, // See the "paths" section below
    ],
    fallback: true, // false or "blocking"
  }
}) satisfies GetStaticPaths

export const getStaticProps = (async (context) => {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  return { props: { repo } }
}) satisfies GetStaticProps<{
  repo: Repo
}>

export default function Page({
  repo,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return repo.stargazers_count
}
```

```jsx filename="pages/repo/[name].js" switcher
export async function getStaticPaths() {
  return {
    paths: [
      {
        params: {
          name: 'next.js',
        },
      }, // See the "paths" section below
    ],
    fallback: true, // false or "blocking"
  }
}

export async function getStaticProps() {
  const res = await fetch('https://api.github.com/repos/vercel/next.js')
  const repo = await res.json()
  return { props: { repo } }
}

export default function Page({ repo }) {
  return repo.stargazers_count
}
```

[`getStaticPaths` API 参考](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/) 涵盖所有可在 `getStaticPaths` 中使用的参数和 props。

## 何时应该使用 getStaticPaths？ {#when-should-i-use-getstaticpaths}

如果正在静态预渲染使用动态路由的页面，并符合以下情况，就应该使用 `getStaticPaths`：

- 数据来自无头 CMS。
- 数据来自数据库。
- 数据来自文件系统。
- 数据可以公开缓存（不针对特定用户）。
- 页面必须预渲染（出于 SEO 考虑）并且速度非常快。`getStaticProps` 生成 `HTML` 和 `JSON` 文件，这两种文件都可以被 CDN 缓存以提升性能。

## getStaticPaths 何时运行 {#when-does-getstaticpaths-run}

在生产环境中，`getStaticPaths` 只会在构建期间运行，不会在运行时被调用。可以使用[此工具](https://next-code-elimination.vercel.app/)来验证 `getStaticPaths` 中编写的代码已从客户端 bundle 中移除。

### getStaticProps 如何与 getStaticPaths 配合运行？ {#how-does-getstaticprops-run-with-regards-to-getstaticpaths}

- 对于构建期间返回的任何 `paths`，`getStaticProps` 会在 `next build` 期间运行。
- 使用 `fallback: true` 时，`getStaticProps` 会在后台运行。
- 使用 `fallback: blocking` 时，`getStaticProps` 会在初次渲染之前被调用。

## 在哪里可以使用 getStaticPaths？ {#where-can-i-use-getstaticpaths}

- `getStaticPaths` **必须**与 `getStaticProps` 一起使用。
- **不能**将 `getStaticPaths` 与 [`getServerSideProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-server-side-props/) 一同使用。
- 可以从同时使用 `getStaticProps` 的[动态路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/dynamic-routes/)中导出 `getStaticPaths`。
- **不能**从非页面文件（例如 `components` 文件夹中的文件）导出 `getStaticPaths`。
- 必须将 `getStaticPaths` 作为独立函数导出，而不是页面组件的属性。

## 开发期间每次请求都会运行 {#runs-on-every-request-in-development}

在开发环境中（`next dev`），`getStaticPaths` 会在每次请求时被调用。

## 按需生成路径 {#generating-paths-on-demand}

`getStaticPaths` 允许控制哪些页面在构建期间生成，而不是通过 [`fallback`](/zh-doc-nextjs/docs/pages/api-reference/functions/get-static-paths/#fallback-blocking) 按需生成。构建期间生成的页面越多，构建就越慢。

通过让 `paths` 返回空数组，可以将所有页面的生成推迟到按需执行。这在把 Next.js 应用部署到多个环境时尤其有用。例如，对于预览环境（而不是生产构建），可以按需生成所有页面来获得更快的构建速度。这对具有数百或数千个静态页面的站点很有帮助。

```jsx filename="pages/posts/[id].js"
export async function getStaticPaths() {
  // When this is true (in preview environments) don't
  // prerender any static pages
  // (faster builds, but slower initial page load)
  if (process.env.SKIP_BUILD_STATIC_GENERATION) {
    return {
      paths: [],
      fallback: 'blocking',
    }
  }

  // Call an external API endpoint to get posts
  const res = await fetch('https://.../posts')
  const posts = await res.json()

  // Get the paths we want to prerender based on posts
  // In production environments, prerender all pages
  // (slower builds, but faster initial page load)
  const paths = posts.map((post) => ({
    params: { id: post.id },
  }))

  // { fallback: false } means other routes should 404
  return { paths, fallback: false }
}
```
