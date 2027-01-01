---
title: "在 Next.js 中配置 Vitest"
slug: "docs/app/guides/testing/vitest"
original: "https://nextjs.org/docs/app/guides/testing/vitest"
sourceHash: "a26cd4d9df9d9d89fbe70647764dee06bc9263d5f39e931dbae2e88a559d3b1f"
---

Vitest 和 React Testing Library 经常搭配使用，用于**单元测试**。本指南将介绍如何在 Next.js 中配置 Vitest 并编写第一个测试。

> **提示：** 由于 `async` 服务端组件是 React 生态中的新特性，Vitest 目前尚不支持它们。你仍然可以对同步服务端组件和客户端组件运行**单元测试**，但我们建议对 `async` 组件使用 **E2E 测试**。

## 快速开始 {#quickstart}

你可以使用 `create-next-app` 和 Next.js 的 [with-vitest](https://github.com/vercel/next.js/tree/canary/examples/with-vitest) 示例快速上手：

```bash package="pnpm"
pnpm create next-app --example with-vitest with-vitest-app
```

```bash package="npm"
npx create-next-app@latest --example with-vitest with-vitest-app
```

```bash package="yarn"
yarn create next-app --example with-vitest with-vitest-app
```

```bash package="bun"
bun create next-app --example with-vitest with-vitest-app
```

## 手动配置 {#manual-setup}

Vitest 5 和 jsdom 31 对 Node.js 版本的要求高于 [Next.js 的最低要求](/zh-doc-nextjs/docs/app/getting-started/installation/#system-requirements)。以下配置请使用 Node.js 24 版本系列中的 24.15 或更高版本。如果使用其他 Node.js 版本，请参照 [Vitest 安装要求](https://vitest.dev/guide/)和 [jsdom 要求](https://github.com/jsdom/jsdom#basic-usage)，选择兼容的依赖版本。

对于 TypeScript 项目，下方的命令还会安装 `@types/node@24`，使其与运行时版本相匹配，并满足 Vitest 5 的同级依赖要求。这将替换 `create-next-app` 所生成项目中的 `@types/node@20` 依赖。仅升级 Node.js 并不会更新这些类型定义。

要手动配置 Vitest，请将 `vitest` 和以下包安装为开发依赖：

```bash package="pnpm"
# Using TypeScript
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @types/node@24
# Using JavaScript
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom
```

```bash package="npm"
# Using TypeScript
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @types/node@24
# Using JavaScript
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom
```

```bash package="yarn"
# Using TypeScript
yarn add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @types/node@24
# Using JavaScript
yarn add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom
```

```bash package="bun"
# Using TypeScript
bun add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @types/node@24
# Using JavaScript
bun add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom
```

在项目根目录创建 `vitest.config.mts|js` 文件，并添加以下选项：

```ts filename="vitest.config.mts" switcher
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
  },
})
```

```js filename="vitest.config.js" switcher
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
})
```

更多 Vitest 配置信息请参见 [Vitest 配置文档](https://vitest.dev/config/#configuration)。

然后，在 `package.json` 中添加 `test` 脚本：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest"
  }
}
```

运行 `npm run test` 时，Vitest 默认会**监听**项目中的变化。

## 编写第一个 Vitest 单元测试 {#creating-your-first-vitest-unit-test}

通过编写测试来检查 `<Page />` 组件能否成功渲染标题，确认一切正常运行：

```tsx filename="app/page.tsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>Home</h1>
      <Link href="/about">About</Link>
    </div>
  )
}
```

```jsx filename="app/page.jsx" switcher
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>Home</h1>
      <Link href="/about">About</Link>
    </div>
  )
}
```

```tsx filename="__tests__/page.test.tsx" switcher
import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import Page from '../app/page'

test('Page', () => {
  render(<Page />)
  expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeDefined()
})
```

```jsx filename="__tests__/page.test.jsx" switcher
import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import Page from '../app/page'

test('Page', () => {
  render(<Page />)
  expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeDefined()
})
```

> **提示：** 上述示例采用常见的 `__tests__` 约定，不过测试文件也可以直接与其他文件一起放在 `app` 路由目录中。

Vitest 的 jsdom 配置不会运行 App Router 的导航运行时。请使用显式的 mock 测试你自己的 `onNavigate` 逻辑或使用 `useLinkStatus` 的 UI。若要验证导航和等待状态，请针对正在运行的 Next.js 应用执行 [Playwright E2E 测试](/zh-doc-nextjs/docs/app/guides/testing/playwright/#creating-your-first-playwright-e2e-test)。

## 运行测试 {#running-your-tests}

接着，运行以下命令执行测试：

```bash package="pnpm"
pnpm test
```

```bash package="npm"
npm run test
```

```bash package="yarn"
yarn test
```

```bash package="bun"
bun run test
```

## 其他资源 {#additional-resources}

以下资源可能对你有所帮助：

- [Next.js 的 Vitest 示例](https://github.com/vercel/next.js/tree/canary/examples/with-vitest)
- [Vitest 文档](https://vitest.dev/guide/)
- [React Testing Library 文档](https://testing-library.com/docs/react-testing-library/intro/)
