---
title: "如何在 Next.js 中使用草稿模式预览内容"
slug: "docs/app/guides/draft-mode"
original: "https://nextjs.org/docs/app/guides/draft-mode"
sourceHash: "a163ae964d4a5d212e04ed9ef4572f43a30290249732a37fc76c073386698653"
---

**草稿模式（Draft Mode）**让编辑人员无需等待重新验证，就能查看草稿或尚在编辑中的内容如何在网站上呈现。编辑人员进入草稿模式时，缓存或预渲染内容会被绕过，直接从上游来源获取内容。其他访客仍继续看到页面的缓存版本或预渲染版本。

如果 CMS 通过同一 URL 提供草稿与发布内容，则无需修改数据获取代码。否则，参见 [CMS 使用独立草稿端点时](#when-your-cms-uses-a-separate-draft-endpoint)。

## 草稿模式的作用 {#what-draft-mode-does}

当针对某个请求启用草稿模式时：

- `fetch()` 调用跳过 Next.js 的 fetch 缓存，直接访问网络。
- [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 内的组件与函数在每次请求时重新执行，且结果不写入缓存。
- [`unstable_cache`](/zh-doc-nextjs/docs/app/api-reference/functions/unstable_cache/) 的读取和写入同样被绕过。
- 页面不进入 ISR 响应缓存，并带着 `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` 提供服务。

无论页面是静态生成、从缓存提供，还是通过 ISR 重新验证，这种效果都适用。

## 本指南涵盖的内容 {#what-this-guide-covers}

本指南假设：

- 你的无头 CMS 支持可配置的预览 URL（大部分都支持）。
- 编辑人员点击“Preview”时，CMS 会在新标签页中打开类似 `/api/draft?secret=XXX&slug=/posts/foo` 的 URL。secret 是共享 token；slug 是要预览的路径。
- Next.js 应用验证 secret、启用草稿模式并重定向到 slug。

依据这个约定，本指南的其余部分将逐步介绍：

1. 创建一个通过设置 Cookie 启用草稿模式的 Route Handler。
2. 使用 CMS 提供的共享密钥与 slug 保护该 Handler。
3. 渲染读取最新草稿内容的页面。
4. 显示带有退出表单的预览横幅。

之后，根据你的设置：

- [草稿模式与 Cache Components](#draft-mode-with-cache-components)：从 `'use cache'` 边界展示预览状态。
- [CMS 使用独立草稿端点时](#when-your-cms-uses-a-separate-draft-endpoint)：根据 `isEnabled` 选择 fetch URL。

> **提示：** `GET` 原本是安全、只读的方法。会影响后续请求的操作，例如通过 Cookie 启用草稿模式，应使用 `POST`。入口 Handler 使用 `GET`，是因为我们假设 CMS 预览集成为在新浏览器标签页中打开 URL，即发起 `GET` 请求。第 4 步的退出流程使用 `POST`（通过 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 或 `POST` Route Handler）。

## 第 1 步：创建 Route Handler {#step-1-create-a-route-handler}

创建一个 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 来设置草稿模式 Cookie。可以采用任意名称，例如 `app/api/draft/route.ts`。

```ts filename="app/api/draft/route.ts" switcher
import { draftMode } from 'next/headers'

export async function GET(request: Request) {
  const draft = await draftMode()
  draft.enable()
  return new Response('Draft mode is enabled')
}
```

```js filename="app/api/draft/route.js" switcher
import { draftMode } from 'next/headers'

export async function GET(request) {
  const draft = await draftMode()
  draft.enable()
  return new Response('Draft mode is enabled')
}
```

`draft.enable()` 会设置名为 `__prerender_bypass` 的 Cookie。后续携带此 Cookie 的请求将跳过前面列出的所有缓存层。

你可以访问 `/api/draft` 手动测试，并查看浏览器开发者工具。留意 `Set-Cookie` 响应标头。

按照当前写法，Handler 是公开的：任何访问 `/api/draft` 的人都能为自己启用草稿模式。第 2 步会通过共享密钥加以保护，使其只能由你的 CMS 调用。

## 第 2 步：从无头 CMS 访问 Route Handler {#step-2-access-the-route-handler-from-your-headless-cms}

> 这些步骤假定所用的无头 CMS 支持设置**自定义草稿 URL**。如果不支持，仍可以使用此方法保护草稿 URL，但需要手动构造并访问草稿 URL。具体步骤因无头 CMS 而异。

要从无头 CMS 安全地访问 Route Handler：

1. 使用自己选择的 token 生成器创建一个**密钥 token 字符串**。该密钥仅由 Next.js 应用及无头 CMS 知晓。
2. 如果无头 CMS 支持设置自定义草稿 URL，请指定草稿 URL（这里假设 Route Handler 位于 `app/api/draft/route.ts`）。例如：

```bash filename="Terminal"
https://<your-site>/api/draft?secret=<token>&slug=<path>
```

> - `<your-site>` 应当是你的部署域名。
> - `<token>` 应替换为生成的密钥 token。
> - `<path>` 应当是希望查看的页面路径。例如想查看 `/posts/one`，应使用 `&slug=/posts/one`。
>
> 无头 CMS 可能允许在草稿 URL 中包含变量，从而根据 CMS 数据动态设置 `<path>`，如 `&slug=/posts/{entry.fields.slug}`。

3. 在 Route Handler 内检查密钥是否匹配且存在 `slug` 参数（否则请求应当失败），调用 `draft.enable()` 设置 Cookie，再将浏览器重定向到 `slug` 指定的路径：

```ts filename="app/api/draft/route.ts" switcher
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  const slug = searchParams.get('slug')

  // This secret should only be known to this Route Handler and the CMS
  if (secret !== 'MY_SECRET_TOKEN' || !slug) {
    return new Response('Invalid token', { status: 401 })
  }

  // Verify the slug exists in the CMS before enabling Draft Mode
  const post = await getPostBySlug(slug)
  if (!post) {
    return new Response('Invalid slug', { status: 401 })
  }

  const draft = await draftMode()
  draft.enable()

  // Redirect to the path from the fetched post, not from searchParams,
  // to avoid open redirect vulnerabilities
  redirect(post.slug)
}
```

```js filename="app/api/draft/route.js" switcher
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  const slug = searchParams.get('slug')

  if (secret !== 'MY_SECRET_TOKEN' || !slug) {
    return new Response('Invalid token', { status: 401 })
  }

  const post = await getPostBySlug(slug)
  if (!post) {
    return new Response('Invalid slug', { status: 401 })
  }

  const draft = await draftMode()
  draft.enable()

  redirect(post.slug)
}
```

如果成功，浏览器将被重定向到目标路径，并设置草稿模式 Cookie。

## 第 3 步：预览草稿内容 {#step-3-preview-the-draft-content}

由于草稿模式会自动绕过缓存，页面不需要知道是否开启草稿模式也能取得新鲜内容。像平时一样获取数据即可：

```tsx filename="app/posts/[slug]/page.tsx" switcher
async function getPost(slug: string) {
  const res = await fetch(`https://cms.example.com/posts/${slug}`)
  return res.json()
}

export default async function Page({ params }: PageProps<'/posts/[slug]'>) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <main>
      <h1>{post.title}</h1>
      <article>{post.content}</article>
    </main>
  )
}
```

```jsx filename="app/posts/[slug]/page.js" switcher
async function getPost(slug) {
  const res = await fetch(`https://cms.example.com/posts/${slug}`)
  return res.json()
}

export default async function Page({ params }) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <main>
      <h1>{post.title}</h1>
      <article>{post.content}</article>
    </main>
  )
}
```

当存在草稿模式 Cookie 时，上面的 `fetch` 会跳过 Next.js fetch 缓存，从 CMS 获取当前草稿；不存在时，同一请求仍可以像平时一样由缓存提供。

如果 CMS 使用不同 URL 提供草稿，而不是通过同一个端点提供内容，参见 [CMS 使用独立草稿端点时](#when-your-cms-uses-a-separate-draft-endpoint)。

## 第 4 步：显示预览指示器 {#step-4-show-a-preview-indicator}

`isEnabled` 最适合用作给编辑人员的信号：一个确认当前正在查看草稿内容的横幅，以及退出草稿模式的方式。从根布局渲染指示器，使其出现在每个预览页面。

```tsx filename="app/preview-banner.tsx" switcher
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

async function exitPreview() {
  'use server'
  const draft = await draftMode()
  draft.disable()
  redirect('/')
}

export async function PreviewBanner() {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null

  return (
    <aside role="status">
      Preview mode is on.{' '}
      <form action={exitPreview}>
        <button type="submit">Exit preview</button>
      </form>
    </aside>
  )
}
```

```jsx filename="app/preview-banner.js" switcher
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

async function exitPreview() {
  'use server'
  const draft = await draftMode()
  draft.disable()
  redirect('/')
}

export async function PreviewBanner() {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null

  return (
    <aside role="status">
      Preview mode is on.{' '}
      <form action={exitPreview}>
        <button type="submit">Exit preview</button>
      </form>
    </aside>
  )
}
```

退出草稿模式也可以使用 `GET` Route Handler，但 `POST` 在语义上更正确，例如通过 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 提交表单，或提交给 `POST` Route Handler。

如果确实使用 `GET` Route Handler，请从 `<form method="GET">` 而不是 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 触发它。Next.js 默认会预取 `<Link>` 组件，这可能在编辑人员点击之前就清除 Cookie。表单无论使用什么方法，都不会被预取。

## 草稿模式与 Cache Components {#draft-mode-with-cache-components}

可以在 [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 作用域内读取 `isEnabled`，从已缓存组件渲染预览指示器。绕过缓存的行为依然适用，因此组件将在每次草稿请求时用新鲜数据重新执行。

```tsx filename="app/posts/[slug]/page.tsx" switcher
import { draftMode } from 'next/headers'

async function Post({ slug }: { slug: string }) {
  'use cache'

  const post = await fetch(`https://cms.example.com/posts/${slug}`).then((r) =>
    r.json()
  )
  const { isEnabled } = await draftMode()

  return (
    <article>
      {isEnabled && <p role="status">Draft preview</p>}
      <h1>{post.title}</h1>
      <div>{post.content}</div>
    </article>
  )
}
```

```jsx filename="app/posts/[slug]/page.js" switcher
import { draftMode } from 'next/headers'

async function Post({ slug }) {
  'use cache'

  const post = await fetch(`https://cms.example.com/posts/${slug}`).then((r) =>
    r.json()
  )
  const { isEnabled } = await draftMode()

  return (
    <article>
      {isEnabled && <p role="status">Draft preview</p>}
      <h1>{post.title}</h1>
      <div>{post.content}</div>
    </article>
  )
}
```

> **提示：** 不能在缓存指令作用域内调用 `draftMode().enable()` 和 `draftMode().disable()`；应改为从 [Route Handler](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 或 [Server Action](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 切换草稿模式。

## CMS 使用独立草稿端点时 {#when-your-cms-uses-a-separate-draft-endpoint}

如果你的 CMS 在另一个 URL 提供草稿内容，或需要不同凭据，请根据 `isEnabled` 选择 fetch 分支：

```tsx filename="app/posts/[slug]/page.tsx" switcher
import { draftMode } from 'next/headers'

async function getPost(slug: string) {
  const { isEnabled } = await draftMode()
  const baseUrl = isEnabled
    ? 'https://cms.example.com/preview'
    : 'https://cms.example.com/published'

  const res = await fetch(`${baseUrl}/posts/${slug}`)
  return res.json()
}
```

```jsx filename="app/posts/[slug]/page.js" switcher
import { draftMode } from 'next/headers'

async function getPost(slug) {
  const { isEnabled } = await draftMode()
  const baseUrl = isEnabled
    ? 'https://cms.example.com/preview'
    : 'https://cms.example.com/published'

  const res = await fetch(`${baseUrl}/posts/${slug}`)
  return res.json()
}
```

两个分支仍都会绕过缓存；分支仅用于选择从何处读取。

## 接下来 {#next-steps}

参见 API 参考了解更多草稿模式的使用方式：

- [draftMode](/zh-doc-nextjs/docs/app/api-reference/functions/draft-mode/)
