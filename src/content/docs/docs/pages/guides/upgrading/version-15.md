---
title: "如何升级到版本 15"
slug: "docs/pages/guides/upgrading/version-15"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-15"
sourceHash: "727e99b316385e730dc2673263df945c610aed4f6f0589996a0de114d21971fb"
---

## 从 14 升级到 15 {#upgrading-from-14-to-15}

要更新到 Next.js 15，可以使用 `upgrade` codemod：

```bash package="pnpm"
pnpm dlx @next/codemod@canary upgrade latest
```

```bash package="npm"
npx @next/codemod@canary upgrade latest
```

```bash package="yarn"
yarn dlx @next/codemod@canary upgrade latest
```

```bash package="bun"
bunx @next/codemod@canary upgrade latest
```

如果你更倾向于手动升级，请确保安装最新版本的 Next 与 React：

```bash package="pnpm"
pnpm add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="npm"
npm install next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="yarn"
yarn add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash package="bun"
bun add next@latest react@latest react-dom@latest eslint-config-next@latest
```

:::info[提示]
如果遇到 peer dependencies（同伴依赖）警告，可能需要将 `react` 和 `react-dom` 更新到建议的版本，或者使用 `--force` 或 `--legacy-peer-deps` 标志来忽略该警告。等到 Next.js 15 和 React 19 都进入稳定版本后，就不再需要这样做了。
:::

## React 19 {#react-19}

- Pages Router 同时支持 React 18 和 React 19，因此将 `react` 和 `react-dom` 升级至 19 是可选的。
- `useFormState` 已被 `useActionState` 替代。React 19 中仍然可以使用 `useFormState` Hook，但它已被弃用，并将在未来版本中移除。推荐使用 `useActionState`，它包含额外的属性，例如可直接读取 `pending` 状态。[了解更多](https://react.dev/reference/react/useActionState)。
- `useFormStatus` 现已包含 `data`、`method`、`action` 等额外字段。如果没有使用 React 19，则只有 `pending` 字段可用。[了解更多](https://react.dev/reference/react-dom/hooks/useFormStatus)。
- 更多内容请参阅 [React 19 升级指南](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)。

:::info[提示]
如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级到最新版本。
:::

## `next/font` {#nextfont}

`@next/font` 包已移除，改用内置的 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/)。我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#built-in-next-font)，可以安全地自动重命名导入路径。

```js filename="app/layout.js"
// Before
import { Inter } from '@next/font/google'

// After
import { Inter } from 'next/font/google'
```

## bundlePagesRouterDependencies {#bundlepagesrouterdependencies}

`experimental.bundlePagesExternals` 现已稳定，并重命名为 `bundlePagesRouterDependencies`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Before
  experimental: {
    bundlePagesExternals: true,
  },

  // After
  bundlePagesRouterDependencies: true,
}

module.exports = nextConfig
```

## serverExternalPackages {#serverexternalpackages}

`experimental.serverComponentsExternalPackages` 现已稳定，并重命名为 `serverExternalPackages`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Before
  experimental: {
    serverComponentsExternalPackages: ['package-name'],
  },

  // After
  serverExternalPackages: ['package-name'],
}

module.exports = nextConfig
```

## Speed Insights {#speed-insights}

Next.js 15 已移除 Speed Insights 的自动埋点功能。

要继续使用 Speed Insights，请遵循 [Vercel Speed Insights 快速入门](https://vercel.com/docs/speed-insights/quickstart) 指南。

## `NextRequest` 地理位置信息 {#nextrequest-geolocation}

`NextRequest` 的 `geo` 和 `ip` 属性已移除，因为这些值由托管服务商提供。我们提供了 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#150) 来自动完成这项迁移。

如果使用 Vercel，可以改用 [`@vercel/functions`](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package) 中的 `geolocation` 和 `ipAddress` 函数：

```ts filename="middleware.ts"
import { geolocation } from '@vercel/functions'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { city } = geolocation(request)

  // ...
}
```

```ts filename="middleware.ts"
import { ipAddress } from '@vercel/functions'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const ip = ipAddress(request)

  // ...
}
```

## 故障排查 {#troubleshooting}

### 升级到 React 19 后安装失败 {#installation-fails-after-upgrading-to-react-19}

- [ ] 如果其他包的同伴依赖不接受 React 19，并且目标 Next.js 版本及所用路由器支持旧版本，请将 `react`、`react-dom`、对应类型及 `react-is`（如果存在）恢复到之前的版本。
- [ ] 恢复或删除此次升级在 `package.json` 或 `pnpm-workspace.yaml` 中添加的 React 类型 overrides 或 resolutions 配置。
- [ ] 如果安装失败中断了升级命令，请用同一个确切目标版本并附加 `--skip-react-upgrade` 重试，保留已修复的依赖项。如果 Next.js 已经符合目标版本，则安装依赖并单独执行所有被跳过的 codemod。运行应用的检查。

### 升级到 ESLint 9 后安装失败 {#installation-fails-after-upgrading-to-eslint-9}

- [ ] 如果其他包的同伴依赖不接受 ESLint 9，请将 `eslint`、`eslint-config-next` 和 `@next/eslint-plugin-next`（如果存在）恢复到以前兼容的版本，同时恢复之前的 lint 配置。
- [ ] 如果安装失败中断了升级命令，请用同一个确切目标版本并附加 `--skip-eslint-upgrade` 重试，保留已修复的依赖。如果 Next.js 已经符合目标版本，则安装依赖并单独执行所有被跳过的 codemod。手动完成任何必要的 lint 迁移，然后运行应用的 lint 检查。

## 检查迁移清单 {#review-migration-checklist}

应用与你的项目相关的改动之后，在认定迁移完成之前，检查以下待办事项：

- [ ] React 依赖和类型满足应用所用路由器的 React 19 要求。
- [ ] 字体导入使用 `next/font`，不再使用 `@next/font`。
- [ ] 现有 `bundlePagesExternals` 和 `serverComponentsExternalPackages` 设置使用文档中记录的稳定名称，同时保留包配置。
- [ ] 使用 `NextRequest` 的 `geo` 和 `ip` 的代码改用与实际托管服务商相适应的数据来源。
- [ ] 依赖 Speed Insights 自动埋点且仍需要这项功能的应用，已采用显式集成方式。
- [ ] 应用所支持的检查以及受到影响的运行时行为均验证通过。如果仍有必须通过的检查失败，迁移就尚未完成。
