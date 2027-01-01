---
title: "如何在 Next.js 中使用环境变量"
slug: "docs/app/guides/environment-variables"
original: "https://nextjs.org/docs/app/guides/environment-variables"
sourceHash: "3eef65b184c1e302721e93ca6621a786e02d9111875f503112731b597809d861"
---

Next.js 内置对环境变量的支持，让你可以：

- [使用 `.env` 加载环境变量](#loading-environment-variables)
- [使用 `NEXT_PUBLIC_` 前缀将环境变量打包到浏览器端](#bundling-environment-variables-for-the-browser)

:::warning[注意]
默认的 `create-next-app` 模板会确保将所有 `.env` 文件加入 `.gitignore`。几乎在任何情况下，你都不应该将这些文件提交到仓库。
:::

## 加载环境变量 {#loading-environment-variables}

Next.js 内置支持将 `.env*` 文件中的环境变量加载到 `process.env`。

```txt filename=".env"
DB_HOST=localhost
DB_USER=myuser
DB_PASS=mypassword
```

> **注意**：Next.js 也支持在 `.env*` 文件中定义多行变量：
>
> ```bash
> # .env
>
> # you can write with line breaks
> PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
> ...
> Kh9NV...
> ...
> -----END DSA PRIVATE KEY-----"
>
> # or with `\n` inside double quotes
> PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nKh9NV...\n-----END DSA PRIVATE KEY-----\n"
> ```

> **注意**：如果使用 `/src` 目录，Next.js **只会**从其父目录加载 .env 文件，而**不会**从 `/src` 目录加载。
> 这会自动将 `process.env.DB_HOST`、`process.env.DB_USER` 和 `process.env.DB_PASS` 加载到 Node.js 环境中，让你能够在[路由处理函数](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/)中使用它们。

例如：

```js filename="app/api/route.js"
export async function GET() {
  const db = await myDB.connect({
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
  })
  // ...
}
```

### 使用 `@next/env` 加载环境变量 {#loading-environment-variables-with-nextenv}

如果需要在 Next.js 运行时之外加载环境变量，例如在 ORM 或测试运行器的根级配置文件中，可以使用 `@next/env` 包。

Next.js 内部就是使用这个包从 `.env*` 文件加载环境变量的。

安装该包并使用 `loadEnvConfig` 函数加载环境变量：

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

随后，可以在需要的地方导入配置。例如：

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

`@next/env` 以 CommonJS 模块发布。在原生 ES 模块中，比如 `.mjs` 或 `.mts` 文件，或者位于声明了 `"type": "module"` 的包中的文件，Node.js 找不到命名导出，会抛出 `SyntaxError: Named export 'loadEnvConfig' not found`。在这些文件中，请导入默认导出，再从中读取 `loadEnvConfig`：

```js filename="envConfig.mjs"
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv

const projectDir = process.cwd()
loadEnvConfig(projectDir)
```

在工具链会编译成 CommonJS 的文件中，请继续使用命名导入，因为默认导入可能是 `undefined`。

### 引用其他变量 {#referencing-other-variables}

Next.js 会自动展开 `.env*` 文件中使用 `$` 引用其他变量的表达式，例如 `$VARIABLE`。这样你就可以引用其他密钥。例如：

```txt filename=".env"
TWITTER_USER=nextjs
TWITTER_URL=https://x.com/$TWITTER_USER
```

在上面的示例中，`process.env.TWITTER_URL` 将被设为 `https://x.com/nextjs`。

> **补充说明**：如果变量的实际值需要包含 `$` 字符，就必须进行转义，例如 `\$`。

## 将环境变量打包到浏览器端 {#bundling-environment-variables-for-the-browser}

不带 `NEXT_PUBLIC_` 前缀的环境变量仅在 Node.js 环境中可用，浏览器无法访问，因为客户端在不同的*环境*中运行。

要让浏览器访问环境变量的值，Next.js 可以在构建时将该值“内联”到发送给客户端的 JS bundle 中，把所有对 `process.env.[variable]` 的引用替换为硬编码的值。只需给变量加上 `NEXT_PUBLIC_` 前缀，就可以告诉 Next.js 这样做。例如：

```txt filename=".env"
NEXT_PUBLIC_ANALYTICS_ID=abcdefghijk
```

这会告诉 Next.js，将 Node.js 环境中所有对 `process.env.NEXT_PUBLIC_ANALYTICS_ID` 的引用替换为执行 `next build` 时所在环境中的值，这样你就能在代码的任何地方使用它。该值会内联到发送给浏览器的所有相关 JavaScript 中。

> **注意**：构建完成后，应用不再响应这些环境变量的变化。例如，如果使用 Heroku 的流水线将某个环境中构建的 slug 提升至另一个环境，或构建同一个 Docker 镜像并部署到多个环境，那么所有 `NEXT_PUBLIC_` 变量的值都会冻结在构建时求得的值，所以必须在构建项目时正确设置这些值。如果需要访问运行时环境变量的值，则必须自行设置 API，在需要时或初始化期间向客户端提供这些值。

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

注意，动态查找**不会**被内联，例如：

```js
// This will NOT be inlined, because it uses a variable
const varName = 'NEXT_PUBLIC_ANALYTICS_ID'
setupAnalyticsService(process.env[varName])

// This will NOT be inlined, because it uses a variable
const env = process.env
setupAnalyticsService(env.NEXT_PUBLIC_ANALYTICS_ID)
```

### 运行时环境变量 {#runtime-environment-variables}

Next.js 同时支持构建时环境变量和运行时环境变量。

**默认情况下，环境变量仅在服务端可用。** 要将环境变量暴露给浏览器，必须使用 `NEXT_PUBLIC_` 前缀。不过，这些公开环境变量会在 `next build` 期间内联到 JavaScript bundle 中。

可以在动态渲染期间安全地在服务端读取环境变量：

```tsx filename="app/page.tsx" switcher
import { connection } from 'next/server'

export default async function Component() {
  await connection()
  // cookies, headers, and other Request-time APIs
  // will also opt into dynamic rendering, meaning
  // this env variable is evaluated at runtime
  const value = process.env.MY_VALUE
  // ...
}
```

```jsx filename="app/page.js" switcher
import { connection } from 'next/server'

export default async function Component() {
  await connection()
  // cookies, headers, and other Request-time APIs
  // will also opt into dynamic rendering, meaning
  // this env variable is evaluated at runtime
  const value = process.env.MY_VALUE
  // ...
}
```

这样就可以使用同一个 Docker 镜像，将其逐步部署到采用不同环境变量值的多个环境中。

**补充说明：**

- 可以使用 [`register` 函数](/zh-doc-nextjs/docs/app/guides/instrumentation/)在服务端启动时运行代码。

## 测试环境变量 {#test-environment-variables}

除了 `development` 和 `production` 环境，还有第三种可用的环境：`test`。与为开发环境或生产环境设置默认值的方式一样，也可以使用 `.env.test` 文件为测试环境设置默认值（不过它不像前两种那么常见）。Next.js 在测试环境中不会从 `.env.development` 或 `.env.production` 加载环境变量。

在使用 `jest` 或 `cypress` 等工具运行测试，需要仅为测试目的设置特定环境变量时，这很有用。如果将 `NODE_ENV` 设为 `test`，就会加载测试默认值；不过通常不用手动设置，因为测试工具会替你处理。

需要注意，`test` 环境与 `development` 和 `production` 存在一点差异：不会加载 `.env.local`，因为你希望每个人运行测试都得到相同的结果。通过忽略用于覆盖默认值的 `.env.local`，每次测试执行都将使用相同的环境变量默认值。

> **补充说明**：与默认环境变量文件类似，应该将 `.env.test` 文件包含在仓库中，但不应提交 `.env.test.local`，因为 `.env*.local` 文件本应通过 `.gitignore` 忽略。

运行单元测试时，可以利用 `@next/env` 包的 `loadEnvConfig` 函数，确保以与 Next.js 相同的方式加载环境变量。

```js
// The below can be used in a Jest global setup file or similar for your testing set-up
import { loadEnvConfig } from '@next/env'

export default async () => {
  const projectDir = process.cwd()
  loadEnvConfig(projectDir)
}
```

如果你的初始化文件以原生 ES 模块方式运行，请使用[使用 `@next/env` 加载环境变量](#loading-environment-variables-with-nextenv)中展示的默认导入方式。

## 环境变量加载顺序 {#environment-variable-load-order}

环境变量按以下顺序查找，一旦找到该变量即停止：

1. `process.env`
2. `.env.$(NODE_ENV).local`
3. `.env.local`（当 `NODE_ENV` 为 `test` 时不查找。）
4. `.env.$(NODE_ENV)`
5. `.env`

例如，若 `NODE_ENV` 是 `development`，且你在 `.env.development.local` 和 `.env` 中都定义了同一个变量，则使用 `.env.development.local` 中的值。

> **补充说明**：`NODE_ENV` 的允许值为 `production`、`development` 和 `test`。

## 补充说明 {#good-to-know}

- 如果使用 [`/src` 目录](/zh-doc-nextjs/docs/app/api-reference/file-conventions/src-folder/)，`.env.*` 文件应该保留在项目根目录。
- 如果没有给环境变量 `NODE_ENV` 赋值，Next.js 会在执行 `next dev` 命令时自动将其设为 `development`，其他所有命令则设为 `production`。
- 如果执行 `next build` 时 `NODE_ENV` 设为 `development`，构建会失败，除非主动选择开发构建。参见[非标准的 `NODE_ENV`](https://nextjs.org/docs/messages/non-standard-node-env)。

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v9.4.0` | 引入对 `.env` 和 `NEXT_PUBLIC_` 的支持。 |
