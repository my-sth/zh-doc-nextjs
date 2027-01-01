---
title: "构建应用"
slug: "docs/app/guides/building"
original: "https://nextjs.org/docs/app/guides/building"
sourceHash: "703a2b627a7ee0c44ee6dc2ad7c7866f7bcb484249b394b8ee711199dbc0841c"
---

运行 `next build` 会为生产环境编译应用，[预渲染](/zh-doc-nextjs/docs/app/glossary/#prerendering)符合条件的路由，并打印路由表，展示每条路由的提供方式。

## `next build` 的工作内容 {#what-next-build-does}

执行 `next build` 时，构建会经历以下阶段：

1. **初始化。** 加载[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)（`.env` 文件），校验 [`next.config`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/)，并生成[构建 ID](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/generateBuildId/)。
2. **发现路由。** 扫描 `app/` 和 `pages/` 目录以发现路由，并检测根级约定文件，例如 [`proxy`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/) 和 [`instrumentation`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/instrumentation/)。生成 TypeScript 路由类型定义。
3. **编译。** 使用 [Turbopack](/zh-doc-nextjs/docs/app/api-reference/turbopack/)（或 webpack）打包客户端、服务端及边缘运行时代码。转译 TypeScript 和 JSX，通过 Tree Shaking 移除未使用的代码，并优化 CSS 与字体。
4. **静态分析。** 将各个路由分类为预渲染或按需渲染。收集 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 的输出。启用 Cache Components 时，检查[阻碍预渲染的错误](https://nextjs.org/docs/messages/blocking-prerender-dynamic)。
5. **预渲染。** 将静态页面及 PPR 外壳预渲染为 HTML。为客户端导航生成 [RSC 载荷](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/#on-the-server)。
6. **输出。** 将构建产物写入 `.next/`。对于 [`output: 'standalone'`](/zh-doc-nextjs/docs/app/guides/self-hosting/)，只打包运行时所需的文件；对于 [`output: 'export'`](/zh-doc-nextjs/docs/app/guides/static-exports/)，生成完整的静态站点。打印路由表。

除非启用 [`typescript.ignoreBuildErrors`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/typescript/)，否则构建会检查 TypeScript。

`next dev` 将正在运行的开发服务器状态及增量编译缓存存放在 `.next/dev` 中。删除或移动 `.next` 会丢弃这些状态，因此开发服务器必须重新创建它们。要隔离生产环境构建，请配置独立的 [`distDir`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/distDir/)。

## 阅读构建输出 {#reading-the-build-output}

构建命令取决于所使用的包管理器：

```bash package="pnpm"
pnpm build
```

```bash package="npm"
npm run build
```

```bash package="yarn"
yarn build
```

```bash package="bun"
bun run build
```

构建成功后，Next.js 会打印一张路由表，每个路由旁边附有一个符号。

这些符号的含义因是否启用 Cache Components 而异。

### 未启用 Cache Components {#without-cache-components}

未启用 Cache Components 时，App Router 页面和 Pages Router 路由采用以下渲染分类：

| 符号 | 名称 | 行为 |
| --- | --- | --- |
| `○` | Static | Next.js 将整个路由预渲染为 HTML。 |
| `●` | SSG | Next.js 将 `generateStaticParams` 或 `getStaticProps` 提供的路径预渲染为 HTML。 |
| `ƒ` | Dynamic | Next.js 按需渲染路由。 |

### 启用 Cache Components {#with-cache-components}

启用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/) 后，[局部预渲染（Partial Prerendering）](/zh-doc-nextjs/docs/app/getting-started/caching/#static-cached-and-streaming) 是 App Router 页面的唯一渲染模型。对这些页面而言，各符号表示构建阶段生成了多少 HTML：

| 符号 | 名称 | 行为 |
| --- | --- | --- |
| `○` | Static | Next.js 将整个路由预渲染为 HTML。 |
| `◐` | Partial Prerender | Next.js 预渲染静态 HTML 外壳，并按需渲染其余内容。 |
| `ƒ` | Dynamic | Next.js 按需渲染路由。 |

对于 Cache Components 页面，`ƒ` 表示构建允许空的 HTML 预渲染结果。Next.js 会在请求时渲染路由。动态路由也可以包含针对 `generateStaticParams` 未返回路径名的回退内容。

### 其他路由条目 {#other-route-entries}

依赖请求的[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)（API 端点）、Proxy（Middleware），以及 `icon`、`opengraph-image`、`twitter-image` 等动态元数据路由使用 `ƒ`。这些条目按需渲染，不采用 PPR。

### 预渲染校验 {#prerender-validation}

启用 Cache Components 后，`next build` 会检查每个 App Router 页面是否能够生成静态外壳。在 `<Suspense>` 外部访问 `params`、`cookies()` 和 `headers()` 等请求时值会产生[运行时数据错误](https://nextjs.org/docs/messages/blocking-prerender-runtime)。未缓存的数据会产生[未缓存数据错误](https://nextjs.org/docs/messages/blocking-prerender-dynamic)。每个错误都链接到适用于对应数据源的修复方法。

### 调试预渲染错误 {#debug-prerender-errors}

默认情况下，生产环境构建会压缩服务端代码，并省略服务端 Source Map。使用 [`--debug-prerender`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#debugging-prerender-errors) 可以获得更详细的堆栈跟踪及代码帧：

```bash filename="Terminal"
next build --debug-prerender
```

此选项关闭服务端代码压缩、启用服务端 Source Map，并防止某个路由失败时中断剩余的构建过程。

:::warning[警告]
不要部署使用 `--debug-prerender` 产生的构建产物。这些构建包含调试选项，未针对生产环境进行优化。
:::

### 构建特定路由 {#build-specific-routes}

调试大型应用时，使用 [`--debug-build-paths`](/zh-doc-nextjs/docs/app/api-reference/cli/next/#building-specific-routes) 来编译和预渲染选定路由。该选项接收以逗号分隔的路径和 glob 模式。模式前加 `!` 表示排除。也可以与 `--debug-prerender` 联合使用。

只有匹配的路由会出现在路由表中。当选中一个 App Router 路由时，Next.js 还会加入内置的 `/_not-found` 路由。

## 示例 {#example}

:::info[提示]
下例使用启用了[局部预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)的 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，通过在 `next.config.ts` 中配置 `cacheComponents: true` 和 `partialPrefetching: true` 启用。未启用 Cache Components 时，路由符号和预渲染错误有所不同。有关配置，参见[启用 Cache Components](/zh-doc-nextjs/docs/app/getting-started/caching/#enabling-cache-components)。
:::

### 找出阻塞工作 {#find-blocking-work}

这个示例中，商店应用拥有包含动态 `[id]` 段的商品页面：

```txt
app/
├── layout.tsx
├── page.tsx
└── products/
    └── [id]/
        └── page.tsx
```

页面读取 `id` 参数以获取商品：

```tsx filename="app/products/[id]/page.tsx" switcher
export default async function Page(props: PageProps<'/products/[id]'>) {
  const { id } = await props.params
  const res = await fetch(`https://api.example.com/products/${id}`)
  const product = await res.json()
  return <div>{product.name}</div>
}
```

```jsx filename="app/products/[id]/page.js" switcher
export default async function Page({ params }) {
  const { id } = await params
  const res = await fetch(`https://api.example.com/products/${id}`)
  const product = await res.json()
  return <div>{product.name}</div>
}
```

运行 `next build`。Next.js 在打印构建结果前，尽可能对每条路由进行预渲染。在此例中，构建失败：

```bash filename="Terminal"
Error: Route "/products/[id]": Next.js encountered uncached or runtime data during prerendering.

`fetch(...)`, `cookies()`, `headers()`, `params`, `searchParams`, or `connection()` accessed outside of `<Suspense>` prevents the route from being prerendered, blocking the page load and leading to a slower user experience.

Ways to fix this:
  - [stream] Provide a placeholder with `<Suspense fallback={...}>` around the data access
  - [cache] For uncached data (`fetch`, database calls): cache the access with `"use cache"` (does not apply to `connection()`)
  - [block] Set `export const instant = false` to allow a blocking route

Learn more: https://nextjs.org/docs/messages/blocking-prerender-dynamic
    at body (<anonymous>)
    at html (<anonymous>)
To get a more detailed stack trace and pinpoint the issue, try one of the following:
  - Start the app in development mode by running `next dev`, then open "/products/[id]" in your browser to investigate the error.
  - Rerun the production build with `next build --debug-prerender` to generate better stack traces.
Error occurred prerendering page "/products/[id]".
```

错误表明请求时执行的工作阻塞了预渲染，但堆栈仅指向 `body` 和 `html`，未标识具体源码位置。将两个调试选项结合起来，可以获得商品路由的详细堆栈跟踪：

```bash filename="Terminal"
next build --debug-prerender --debug-build-paths="app/products/[id]/page.tsx"
```

此时堆栈指向页面中第一次阻塞的访问，即读取 `params`：

```bash filename="Terminal"
Error: Route "/products/[id]": Next.js encountered uncached or runtime data during prerendering.
  ...
    at Page (app/products/[id]/page.tsx:2:30)
  1 | export default async function Page(props: PageProps<'/products/[id]'>) {
> 2 |   const { id } = await props.params
    |                              ^
  3 |   const res = await fetch(`https://api.example.com/products/${id}`)
  4 |   const product = await res.json()
```

详细堆栈标识读取 [`params`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/page/#params-optional) 是第一次阻塞的访问。

在开发阶段，`next dev` 会在开发遮罩层及终端显示所有校验错误，并给出可映射至源代码的堆栈帧。编辑代码时，它会重新执行校验。有关开发工作流，参见[确保即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

本指南接下来的演练均使用生产构建，以便比较每次变更对路由表的影响。

该错误提供了三种选项，取决于请求时执行的工作是可以流式传输、可以缓存，还是必须阻塞路由。第一种方式会流式传输回退 UI。

### 流式传输的商品页面 {#a-streaming-product-page}

如果路由在加载请求时数据期间有实用的 UI 可以展示，请选择错误提示的 `[stream]` 选项。Next.js 对该回退 UI 进行预渲染，然后在参数和商品数据解析完成后将其替换为商品页面。在此路由中，由 [`loading.js`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/) 文件提供回退内容：

```tsx filename="app/products/[id]/loading.tsx" switcher
export default function Loading() {
  return <div>Loading...</div>
}
```

```jsx filename="app/products/[id]/loading.js" switcher
export default function Loading() {
  return <div>Loading...</div>
}
```

`loading.js` 将页面包裹在 `<Suspense>` 边界中，并将 loading 组件用作回退内容。Next.js 将此回退内容预渲染为商品路由的静态外壳。页面在请求时读取参数并获取商品，随后以完整内容替换回退 UI。

若需更细粒度的流式传输，可仅在需要请求时数据的组件周围添加显式的 `<Suspense>` 边界。这样可以让更多页面内容保留在静态外壳中。参见[流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)。

构建应用：

```bash filename="Terminal"
next build
```

构建通过：

```bash filename="Terminal"
Route (app)
┌ ○ /
├ ○ /_not-found
└ ◐ /products/[id]

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

`◐` 符号表明路由提供静态外壳，并以流的方式传输其余内容。

### 预渲染的商品页面 {#prerendered-product-pages}
该路由现在具有由 `loading.js` 提供的整个路由段的回退内容。要为已知商品预渲染页面，请保留 `loading.js`，并使用 [`generateStaticParams`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-static-params/) 提供商品 ID：

```tsx filename="app/products/[id]/page.tsx" switcher
export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

export default async function Page(props: PageProps<'/products/[id]'>) {
  const { id } = await props.params
  const res = await fetch(`https://api.example.com/products/${id}`)
  const product = await res.json()
  return <div>{product.name}</div>
}
```

```jsx filename="app/products/[id]/page.js" switcher
export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

export default async function Page({ params }) {
  const { id } = await params
  const res = await fetch(`https://api.example.com/products/${id}`)
  const product = await res.json()
  return <div>{product.name}</div>
}
```

重新构建应用：

```bash filename="Terminal"
next build
```

Next.js 此时会尝试为每个商品 ID 预渲染页面：

```bash filename="Terminal"
Route (app)
┌ ○ /
├ ○ /_not-found
└   /products/[id]      # Route pattern group
  ├ ◐ /products/[id]    # Fallback row
  ├ ◐ /products/1       # Product content streams into the static shell
  ├ ◐ /products/2
  └ ◐ [+10 more paths]

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

没有符号的 `/products/[id]` 行对其下的路由输出进行分组。如果预渲染路径过多而无法全部显示在表格中，Next.js 会打印一个简短列表，并以 `[+N more paths]` 结尾。每个缩进的行仍显示 `◐`。先预渲染 `loading.js` 提供的回退内容，然后在请求时加载商品并将内容流式传输到外壳中。

:::info[提示]
`generateStaticParams` 是可选的。当构建时已知一组路径名，且值得预渲染时使用它。启用 Cache Components 后，它必须返回至少一个参数。返回空数组会导致[构建错误](https://nextjs.org/docs/messages/empty-generate-static-params)。
:::

### 缓存商品数据 {#cached-product-data}

如果商品查询可以跨请求复用，而非针对每个访客执行，请选择错误提示的 `[cache]` 选项。缓存让 Next.js 在预渲染已知商品时可以将商品数据包含在内，从而为这些路径生成完整 HTML。将 `use cache` 添加到查询中：

```tsx filename="app/products/[id]/page.tsx" switcher
export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

async function getProduct(id: string) {
  'use cache'
  const res = await fetch(`https://api.example.com/products/${id}`)
  return res.json()
}

export default async function Page(props: PageProps<'/products/[id]'>) {
  const { id } = await props.params
  const product = await getProduct(id)
  return <div>{product.name}</div>
}
```

```jsx filename="app/products/[id]/page.js" switcher
export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

async function getProduct(id) {
  'use cache'
  const res = await fetch(`https://api.example.com/products/${id}`)
  return res.json()
}

export default async function Page({ params }) {
  const { id } = await params
  const product = await getProduct(id)
  return <div>{product.name}</div>
}
```

重新构建应用后，列出的参数对应路径显示 `○`。它们的参数已知，且数据已经缓存，因此 Next.js 会完整预渲染每个页面。回退行仍为 `◐`：

```bash filename="Terminal"
Route (app)
┌ ○ /
├ ○ /_not-found
└   /products/[id]      # Route pattern group
  ├ ◐ /products/[id]    # Fallback row
  ├ ○ /products/1       # Full HTML prerender
  ├ ○ /products/2
  └ ○ [+10 more paths]

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

`/products/[id]` 回退表示 `generateStaticParams` 未返回的商品 ID。它仍为 `◐`，因为构建时并不知道所有商品 ID。首次访问未列出的商品时，[局部预取](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/partialPrefetching/)立即提供 `loading.js` 回退内容，同时 Next.js 渲染该 ID 的页面，并将其存入 [ISR 缓存](/zh-doc-nextjs/docs/app/glossary/#incremental-static-regeneration-isr)。后续访问直接获得完整页面，而非回退内容。有关完整的升级流程，请参见[结合 Cache Components 使用 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)。

包含缓存函数或组件的路由还可以显示 `Revalidate` 和 `Expire` 列。路由报告其包含的所有缓存中最短的 `revalidate` 和 `expire`。没有显式 [`cacheLife`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/) 调用时，缓存使用 [`default` 配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#preset-cache-profiles)。渲染相同缓存数据的 `/products` 列表页面会产生以下输出：

```bash filename="Terminal"
Route (app)           Revalidate  Expire
┌ ○ /
├ ○ /_not-found
├ ○ /products                15m      1y
└   /products/[id]
  ├ ◐ /products/[id]
  ├ ○ /products/1            15m      1y
  ├ ○ /products/2            15m      1y
  └ ○ [+10 more paths]
```

默认的 [`use cache` 配置档](/zh-doc-nextjs/docs/app/api-reference/functions/cacheLife/#preset-cache-profiles) 在 15 分钟后重新验证。路由的默认 [`expireTime`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/expireTime/) 为一年，因此表格中显示 `15m` 和 `1y`。这两个值均可在 `next.config.ts` 中配置。

### 阻塞式商品页面 {#a-blocking-product-page}

如果等待请求时工作完成才是路由的正确行为，请选择错误提示的 `[block]` 选项。路由可能需要完整结果才能响应，或者你希望在[逐步采用 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/#adopting-incrementally)时暂缓一项难以完成的重构。

假设此商品路由暂时需要保持阻塞。保留 `generateStaticParams`，移除 `loading` 文件和 `use cache` 指令，再设置 `instant = false`：

```tsx filename="app/products/[id]/page.tsx" switcher
import { notFound } from 'next/navigation'

export const instant = false

export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

export default async function Page(props: PageProps<'/products/[id]'>) {
  const { id } = await props.params
  const res = await fetch(`https://api.example.com/products/${id}`)
  if (!res.ok) {
    notFound()
  }
  const product = await res.json()
  return <div>{product.name}</div>
}
```

```jsx filename="app/products/[id]/page.js" switcher
import { notFound } from 'next/navigation'

export const instant = false

export async function generateStaticParams() {
  const res = await fetch('https://api.example.com/products')
  const products = await res.json()
  return products.slice(0, 12).map((product) => ({ id: product.id }))
}

export default async function Page({ params }) {
  const { id } = await params
  const res = await fetch(`https://api.example.com/products/${id}`)
  if (!res.ok) {
    notFound()
  }
  const product = await res.json()
  return <div>{product.name}</div>
}
```

移除 `loading` 边界后，页面等待 `params` 和商品查询期间无法渲染回退内容。移除 `use cache` 意味着每次请求也都会执行查询。在客户端导航期间，当前页面会持续可见，直到商品页面或 Not Found UI 就绪。

[`instant = false`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/instant/) 禁用该路由的即时导航校验，包括非空静态外壳检查。这样导航就可以等待商品页面或 Not Found UI，而路由仍然可以预渲染。

此时构建输出显示：

```bash filename="Terminal"
Route (app)
┌ ○ /
├ ○ /_not-found
└   /products/[id]      # Route pattern group
  ├ ƒ /products/[id]    # Empty fallback for unlisted IDs
  ├ ƒ /products/1       # Rendered on request with no HTML prerender
  ├ ƒ /products/2
  └ ƒ [+10 more paths]

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

缩进的 `/products/[id]` 行是 `generateStaticParams` 未返回 ID 的回退路由。其他缩进行是生成的商品路径。商品查询在生成 HTML 前阻塞已生成路径，而 `params` 首先阻塞回退路由。每个预渲染结果均为空，并使用 `ƒ`。当共享布局将 `children` 包裹在 `<Suspense>` 中时，Next.js 会保留其回退内容作为静态外壳，并改用 `◐`。

[`Math.random()`](https://nextjs.org/docs/messages/blocking-prerender-random)、[`new Date()`](https://nextjs.org/docs/messages/blocking-prerender-current-time) 以及 [`crypto.randomUUID()`](https://nextjs.org/docs/messages/blocking-prerender-crypto) 等同步值仍会产生预渲染错误。

## 接下来 {#next-steps}

进一步了解部署、缓存及生产环境构建配置：

- [部署](/zh-doc-nextjs/docs/app/getting-started/deploying/)
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)
- [结合 Cache Components 使用 ISR](/zh-doc-nextjs/docs/app/guides/incremental-static-regeneration-cache-components/)
- [CI 构建缓存](/zh-doc-nextjs/docs/app/guides/ci-build-caching/)
