---
title: "如何在 Next.js 中使用环境变量"
slug: "docs/pages/guides/environment-variables"
original: "https://nextjs.org/docs/pages/guides/environment-variables"
sourceHash: "6d9ffd4552d46b14ac4c2d58e501c722158054cd5aee64d4d28d0443814861d6"
---

Next.js 内置环境变量支持，允许你完成以下操作：

- [使用 `.env` 加载环境变量](#loading-environment-variables)
- [通过添加 `NEXT_PUBLIC_` 前缀，将环境变量打包到浏览器端](#bundling-environment-variables-for-the-browser)

> **警告：** 默认的 `create-next-app` 模板确保将所有 `.env` 文件添加到 `.gitignore` 中。几乎永远都不应将这些文件提交到仓库。

## 加载环境变量 {#loading-environment-variables}

Next.js 内置从 `.env*` 文件将环境变量加载到 `process.env` 的支持。

```txt filename=".env"
DB_HOST=localhost
DB_USER=myuser
DB_PASS=mypassword
```

这会自动将 `process.env.DB_HOST`、`process.env.DB_USER` 和 `process.env.DB_PASS` 加载到 Node.js 环境，使你能够在 [Next.js 数据获取方法](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)和 [API 路由](/zh-doc-nextjs/docs/pages/building-your-application/routing/api-routes/)中使用它们。

例如，使用 [`getStaticProps`](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/get-static-props/)：

```js filename="pages/index.js"
export async function getStaticProps() {
  const db = await myDB.connect({
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
  })
  // ...
}
```

### 使用 `@next/env` 加载环境变量 {#loading-environment-variables-with-nextenv}

如果需要在 Next.js 运行时之外加载环境变量（例如在 ORM 或测试运行器的根配置文件中），可以使用 `@next/env` 包。

Next.js 内部使用此包从 `.env*` 文件加载环境变量。

要使用它，请安装该包，并使用 `loadEnvConfig` 函数加载环境变量：

```bash package="pnpm"
pnpm add @next/env
```

```bash package="npm"
npm install @next/env
```

```bash package="yarn"
yarn add @next/env
```

```bash package="bun"
bun add @next/env
```

```tsx filename="envConfig.ts" switcher
import { loadEnvConfig } from '@next/env'

const projectDir = process.cwd()
loadEnvConfig(projectDir)
```

```jsx filename="envConfig.js" switcher
import { loadEnvConfig } from '@next/env'

const projectDir = process.cwd()
loadEnvConfig(projectDir)
```

然后可以根据需要导入该配置。例如：

```tsx filename="orm.config.ts" switcher
import './envConfig.ts'

export default defineConfig({
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
})
```

```jsx filename="orm.config.js" switcher
import './envConfig.js'

export default defineConfig({
  dbCredentials: {
    connectionString: process.env.DATABASE_URL,
  },
})
```

`@next/env` 以 CommonJS 模块的形式发布。在原生 ES 模块中，例如 `.mjs` 或 `.mts` 文件，或位于 `"type": "module"` 包中的文件，Node.js 无法找到命名导出并会抛出 `SyntaxError: Named export 'loadEnvConfig' not found`。在这些文件中，请导入默认导出，再从中读取 `loadEnvConfig`：

```js filename="envConfig.mjs"
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv

const projectDir = process.cwd()
loadEnvConfig(projectDir)
```

对于工具链会将其编译为 CommonJS 的文件，请保留命名导入，因为默认导入可能为 `undefined`。

### 引用其他变量 {#referencing-other-variables}

Next.js 会自动展开 `.env*` 文件中使用 `$` 引用其他变量的变量（例如 `$VARIABLE`）。这使你可以引用其他密钥。例如：

```txt filename=".env"
TWITTER_USER=nextjs
TWITTER_URL=https://x.com/$TWITTER_USER
```

在上面的示例中，`process.env.TWITTER_URL` 将被设置为 `https://x.com/nextjs`。

> **须知**：如果需要在变量的实际值中使用 `$`，则必须转义它，例如 `\$`。

## 为浏览器打包环境变量 {#bundling-environment-variables-for-the-browser}

不带 `NEXT_PUBLIC_` 前缀的环境变量仅在 Node.js 环境中可用，这意味着浏览器无法访问它们（客户端运行在不同的**环境**中）。

为了在浏览器中访问环境变量的值，Next.js 可以在构建时将某个值“内联”到传给客户端的 JavaScript 包中，将所有对 `process.env.[variable]` 的引用替换为硬编码的值。只需为变量添加 `NEXT_PUBLIC_` 前缀即可指示 Next.js 执行此操作。例如：

```txt filename=".env"
NEXT_PUBLIC_ANALYTICS_ID=abcdefghijk
```

这会指示 Next.js 将 Node.js 环境中对 `process.env.NEXT_PUBLIC_ANALYTICS_ID` 的所有引用替换为运行 `next build` 的环境中的值，使你可以在代码中的任意位置使用它。该值也会内联至发送给浏览器的所有相关 JavaScript 中。

> **注意**：构建完成后，应用不再响应这些环境变量的变更。例如，如果使用 Heroku 流水线将一个环境中构建的 slug 提升至另一个环境，或者只构建一个 Docker 镜像并部署至多个环境，那么所有 `NEXT_PUBLIC_` 变量都会冻结为构建时计算出的值，因此项目构建时必须正确设置这些值。如果需要访问运行时环境变量值，则必须设置自己的 API 来提供给客户端（按需或初始化时提供）。

```jsx filename="pages/index.js"
import setupAnalyticsService from '../lib/my-analytics-service'

// 'NEXT_PUBLIC_ANALYTICS_ID' can be used here as it's prefixed by 'NEXT_PUBLIC_'.
// It will be transformed at build time to `setupAnalyticsService('abcdefghijk')`.
setupAnalyticsService(process.env.NEXT_PUBLIC_ANALYTICS_ID)

function HomePage() {
  return <h1>Hello World</h1>
}

export default HomePage
```

请注意，动态查找**不会**被内联，例如：

```js
// This will NOT be inlined, because it uses a variable
const varName = 'NEXT_PUBLIC_ANALYTICS_ID'
setupAnalyticsService(process.env[varName])

// This will NOT be inlined, because it uses a variable
const env = process.env
setupAnalyticsService(env.NEXT_PUBLIC_ANALYTICS_ID)
```

### 运行时环境变量 {#runtime-environment-variables}

Next.js 可以支持构建时和运行时环境变量。

**默认情况下，环境变量仅在服务端可用**。要向浏览器暴露环境变量，需要添加 `NEXT_PUBLIC_` 前缀。但这些公共环境变量会在 `next build` 期间被内联到 JavaScript 包中。

要读取运行时环境变量，建议使用 `getServerSideProps` 或[逐步采用 App Router](/zh-doc-nextjs/docs/app/guides/migrating/app-router-migration/)。

这样可以使用单个 Docker 镜像，并在具有不同值的多个环境之间提升部署。

**须知：**

- 可以使用 [`register` 函数](/zh-doc-nextjs/docs/app/guides/instrumentation/) 在服务器启动时运行代码。

## 测试环境变量 {#test-environment-variables}

除 `development` 和 `production` 环境之外，还提供第三种选项：`test`。与为开发或生产环境设置默认值一样，也可以在测试环境使用 `.env.test` 文件设置默认值（尽管不如前两种常见）。Next.js 在测试环境下不会从 `.env.development` 或 `.env.production` 加载环境变量。

如果使用 `jest` 或 `cypress` 等工具运行测试，且仅需为了测试设置特定环境变量，这就很有用。如果将 `NODE_ENV` 设为 `test`，便会加载测试默认值；不过通常无须手动设置，因为测试工具会处理此事。

需要注意 `test` 环境与 `development` 和 `production` 环境的一点差异：不会加载 `.env.local`，因为希望所有人执行测试都产生相同的结果。这样通过忽略 `.env.local`（用于覆盖默认设置），每次执行测试便会在不同执行环境中使用相同的环境变量默认值。

> **须知**：与默认环境变量类似，`.env.test` 文件应包含在仓库中，但不应包含 `.env.test.local`，因为 `.env*.local` 旨在通过 `.gitignore` 忽略。

运行单元测试时，可以利用 `@next/env` 包的 `loadEnvConfig` 函数，确保按照 Next.js 相同的方式加载环境变量。

```js
// The below can be used in a Jest global setup file or similar for your testing set-up
import { loadEnvConfig } from '@next/env'

export default async () => {
  const projectDir = process.cwd()
  loadEnvConfig(projectDir)
}
```

如果设置文件作为原生 ES 模块运行，请使用[使用 `@next/env` 加载环境变量](#loading-environment-variables-with-nextenv)中展示的默认导入。

## 环境变量加载顺序 {#environment-variable-load-order}

环境变量按以下顺序查找，一旦找到变量便停止：

1. `process.env`
1. `.env.$(NODE_ENV).local`
1. `.env.local`（当 `NODE_ENV` 为 `test` 时不检查。）
1. `.env.$(NODE_ENV)`
1. `.env`

例如，如果 `NODE_ENV` 为 `development`，并且在 `.env.development.local` 和 `.env` 中均定义了一个变量，将使用 `.env.development.local` 中的值。

> **须知**：`NODE_ENV` 的允许值为 `production`、`development` 和 `test`。

## 须知 {#good-to-know}

- 如果使用 [`/src` 目录](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/)，`.env.*` 文件仍应位于项目根目录。
- 如果未设置环境变量 `NODE_ENV`，运行 `next dev` 命令时 Next.js 会自动将其设置为 `development`，其他所有命令则设为 `production`。
- 如果运行 `next build` 时将 `NODE_ENV` 设置为 `development`，除非显式选择开发构建，否则构建将失败。参见[非标准 `NODE_ENV`](https://nextjs.org/docs/messages/non-standard-node-env)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v9.4.0` | 引入对 `.env` 和 `NEXT_PUBLIC_` 的支持。 |
