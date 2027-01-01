---
title: "taint"
slug: "docs/app/api-reference/config/next-config-js/taint"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/taint"
sourceHash: "5d0eaee6cced88efaa999b0e330922caeef80bd582d31aab69048bbfff777fc8"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

## 用法 {#usage}

`taint` 选项启用对 React 实验性对象和值污染标记 API 的支持。此功能有助于防止敏感数据意外传递到客户端。启用后可以使用：

- [`experimental_taintObjectReference`](https://react.dev/reference/react/experimental_taintObjectReference)：标记对象引用。
- [`experimental_taintUniqueValue`](https://react.dev/reference/react/experimental_taintUniqueValue)：标记唯一值。

> **提示：** 激活此标志还会为 `app` 目录启用 React 的 `experimental` 渠道，并标记 `process.env`，使其无法整体传递给 Client Component。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    taint: true,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    taint: true,
  },
}

module.exports = nextConfig
```

> **警告：** 不要仅依赖 taint API 来防止向客户端暴露敏感数据。参阅我们的[安全建议](https://nextjs.org/blog/security-nextjs-server-components-actions)。

taint API 允许你采用防御式编程，以声明式方式显式标记不允许跨越服务端与客户端边界的数据。当被标记的对象或值跨越服务端与客户端边界时，React 会抛出错误。

这对于以下情况很有帮助：

- 读取数据的方法不受你的控制。
- 必须处理并非由你定义的敏感数据结构。
- 渲染 Server Component 时访问敏感数据。

建议合理设计数据和 API，使敏感数据不会返回到无需使用它们的上下文中。

## 注意事项 {#caveats}

- 污染标记只能按照对象引用跟踪对象。复制对象会创建一个未被标记的版本，失去 API 提供的所有保证。你需要标记该副本。
- 内置的 `process.env` 污染标记仅适用于对象引用。读取单个变量（如 `process.env.MY_VAR`）并将得到的字符串传递给 Client Component 不受影响，传递 `{ ...process.env }` 这样的副本也不受影响。
- 污染标记无法跟踪从已标记值派生的数据。你还需要标记派生值。
- 只要生命周期引用仍在作用域内，该值就保持被标记。更多信息请参阅 [`experimental_taintUniqueValue` 参数参考](https://react.dev/reference/react/experimental_taintUniqueValue#parameters)。

## 示例 {#examples}

### 标记对象引用 {#tainting-an-object-reference}

在此例中，`getUserDetails` 函数返回给定用户的数据。我们标记用户对象引用，使其无法跨越服务端与客户端边界。例如，假设 `UserCard` 是一个 Client Component。

```ts switcher
import { experimental_taintObjectReference } from 'react'

async function getUserDetails(id: string): Promise<UserDetails> {
  const user = await db.queryUserById(id)

  experimental_taintObjectReference(
    'Do not use the entire user info object. Instead, select only the fields you need.',
    user
  )

  return user
}
```

```js switcher
import { experimental_taintObjectReference } from 'react'

async function getUserDetails(id) {
  const user = await db.queryUserById(id)

  experimental_taintObjectReference(
    'Do not use the entire user info object. Instead, select only the fields you need.',
    user
  )

  return user
}
```

我们仍然可以访问已标记的 `userDetails` 对象中的各个字段。

```tsx filename="app/contact/page.tsx switcher
export async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const userDetails = await getUserDetails(id)

  return (
    <UserCard
      firstName={userDetails.firstName}
      lastName={userDetails.lastName}
    />
  )
}
```

```jsx filename="app/contact/page.js switcher
export async function ContactPage({ params }) {
  const { id } = await params
  const userDetails = await getUserDetails(id)

  return (
    <UserCard
      firstName={userDetails.firstName}
      lastName={userDetails.lastName}
    />
  )
}
```

现在，将整个对象传递给 Client Component 会抛出错误。

```tsx switcher
export async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const userDetails = await getUserDetails(id)

  // Throws an error
  return <UserCard user={userDetails} />
}
```

```jsx switcher
export async function ContactPage({ params }) {
  const { id } = await params
  const userDetails = await getUserDetails(id)

  // Throws an error
  return <UserCard user={userDetails} />
}
```

### 标记唯一值 {#tainting-a-unique-value}

在此例中，可以通过等待 `configService.getConfigDetails` 的调用结果来访问服务器配置。不过，系统配置中包含我们不希望暴露给客户端的 `SERVICE_API_KEY`。

我们可以标记 `config.SERVICE_API_KEY` 这个值。

```ts switcher
import { experimental_taintUniqueValue } from 'react'

async function getSystemConfig(): Promise<SystemConfig> {
  const config = await configService.getConfigDetails()

  experimental_taintUniqueValue(
    'Do not pass configuration tokens to the client',
    config,
    config.SERVICE_API_KEY
  )

  return config
}
```

```js switcher
import { experimental_taintUniqueValue } from 'react'

async function getSystemConfig() {
  const config = await configService.getConfigDetails()

  experimental_taintUniqueValue(
    'Do not pass configuration tokens to the client',
    config,
    config.SERVICE_API_KEY
  )

  return config
}
```

我们仍然可以访问 `systemConfig` 对象的其他属性。

```tsx
export async function Dashboard() {
  const systemConfig = await getSystemConfig()

  return <ClientDashboard version={systemConfig.SERVICE_API_VERSION} />
}
```

不过，将 `SERVICE_API_KEY` 传递给 `ClientDashboard` 会抛出错误。

```tsx
export async function Dashboard() {
  const systemConfig = await getSystemConfig()
  // Someone makes a mistake in a PR
  const version = systemConfig.SERVICE_API_KEY

  return <ClientDashboard version={version} />
}
```

请注意，即使将 `systemConfig.SERVICE_API_KEY` 重新赋值给新变量，传递给 Client Component 仍会抛出错误。

而从已标记的唯一值派生出的值，则会暴露给客户端。

```tsx
export async function Dashboard() {
  const systemConfig = await getSystemConfig()
  // Someone makes a mistake in a PR
  const version = `version::${systemConfig.SERVICE_API_KEY}`

  return <ClientDashboard version={version} />
}
```

更好的做法是从 `getSystemConfig` 返回的数据中移除 `SERVICE_API_KEY`。
