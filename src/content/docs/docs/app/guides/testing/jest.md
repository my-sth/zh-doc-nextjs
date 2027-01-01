---
title: "在 Next.js 中配置 Jest"
slug: "docs/app/guides/testing/jest"
original: "https://nextjs.org/docs/app/guides/testing/jest"
sourceHash: "16611062d7aac3e5cf1ea085e4c8abe3f7ff4c5a46310f02a9e2e2dca5d9a7b7"
---

Jest 和 React Testing Library 经常搭配使用，用于**单元测试**和**快照测试**。本指南将介绍如何在 Next.js 中配置 Jest 并编写第一个测试。

> **提示：** 由于 `async` 服务端组件是 React 生态中的新特性，Jest 目前尚不支持它们。你仍然可以对同步服务端组件和客户端组件运行**单元测试**，但我们建议对 `async` 组件使用 **E2E 测试**。

## 快速开始 {#quickstart}

你可以使用 `create-next-app` 和 Next.js 的 [with-jest](https://github.com/vercel/next.js/tree/canary/examples/with-jest) 示例快速上手：

```bash package="pnpm"
pnpm create next-app --example with-jest with-jest-app
```

```bash package="npm"
npx create-next-app@latest --example with-jest with-jest-app
```

```bash package="yarn"
yarn create next-app --example with-jest with-jest-app
```

```bash package="bun"
bun create next-app --example with-jest with-jest-app
```

## 手动配置 {#manual-setup}

自 [Next.js 12](https://nextjs.org/blog/next-12) 发布以来，Next.js 已内置对 Jest 的配置支持。

要配置 Jest，请将 `jest` 和以下包安装为开发依赖：

```bash package="pnpm"
pnpm add -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

```bash package="npm"
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

```bash package="yarn"
yarn add -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

```bash package="bun"
bun add -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

运行以下命令生成基本的 Jest 配置文件：

```bash package="pnpm"
pnpm create jest@latest
```

```bash package="npm"
npm init jest@latest
```

```bash package="yarn"
yarn create jest@latest
```

```bash package="bun"
bun create jest@latest
```

该命令会通过一系列提示引导你为项目配置 Jest，其中包括自动创建 `jest.config.ts|js` 文件。

更新配置文件以使用 `next/jest`。这个转换器包含 Jest 与 Next.js 协同工作所需的全部配置项：

```ts filename="jest.config.ts" switcher
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  // Add more setup options before each test is run
  // setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config)
```

```js filename="jest.config.js" switcher
const nextJest = require('next/jest')

/** @type {import('jest').Config} */
const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  // Add more setup options before each test is run
  // setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(config)
```

在底层，`next/jest` 会自动为你配置 Jest，包括：

- 使用 [Next.js 编译器](/zh-doc-nextjs/docs/architecture/nextjs-compiler/) 配置 `transform`。
- 自动模拟样式表（`.css`、`.module.css` 及其 SCSS 变体）、图片导入和 [`next/font`](/zh-doc-nextjs/docs/app/api-reference/components/font/)。
- 将 `.env`（及其所有变体）加载到 `process.env` 中。
- 在测试模块解析与转换时忽略 `node_modules`。
- 在测试模块解析时忽略 `.next`。
- 加载 `next.config.js`，读取启用 SWC 转换的配置标志。

> **提示：** 若要直接测试环境变量，请在单独的配置脚本或 `jest.config.ts` 中手动加载它们。更多信息请参见[测试环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/#test-environment-variables)。

## 可选：处理绝对导入和模块路径别名 {#optional-handling-absolute-imports-and-module-path-aliases}

如果项目使用了[模块路径别名](/zh-doc-nextjs/docs/app/getting-started/installation/#set-up-absolute-imports-and-module-path-aliases)，你需要让 `jest.config.js` 中的 `moduleNameMapper` 与 `jsconfig.json` 中的 paths 配置相对应，从而使 Jest 能够解析这些导入。例如：

```json filename="tsconfig.json or jsconfig.json"
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "baseUrl": "./",
    "paths": {
      "@/components/*": ["components/*"]
    }
  }
}
```

```js filename="jest.config.js"
moduleNameMapper: {
  // ...
  '^@/components/(.*)$': '<rootDir>/components/$1',
}
```

## 可选：使用自定义匹配器扩展 Jest {#optional-extend-jest-with-custom-matchers}

`@testing-library/jest-dom` 提供了一组便捷的[自定义匹配器](https://github.com/testing-library/jest-dom#custom-matchers)，例如 `.toBeInTheDocument()`，使编写测试变得更简单。你可以在 Jest 配置文件中添加下列选项，为每个测试导入这些自定义匹配器：

```ts filename="jest.config.ts" switcher
setupFilesAfterEnv: ['<rootDir>/jest.setup.ts']
```

```js filename="jest.config.js" switcher
setupFilesAfterEnv: ['<rootDir>/jest.setup.js']
```

然后，在 `jest.setup` 中添加以下导入：

```ts filename="jest.setup.ts" switcher
import '@testing-library/jest-dom'
```

```js filename="jest.setup.js" switcher
import '@testing-library/jest-dom'
```

> **提示：** [`extend-expect` 已在 `v6.0` 中移除](https://github.com/testing-library/jest-dom/releases/tag/v6.0.0)。因此，如果你使用的是低于 6 的 `@testing-library/jest-dom` 版本，则需要改为导入 `@testing-library/jest-dom/extend-expect`。

如果需要为每个测试添加更多初始化配置，可以将其写入上述 `jest.setup` 文件。

## 在 `package.json` 中添加测试脚本 {#add-a-test-script-to-packagejson}

最后，在 `package.json` 文件中添加 Jest 的 `test` 脚本：

```json filename="package.json" highlight={6-7}
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

`jest --watch` 会在文件发生变化时重新运行测试。更多 Jest CLI 选项请参见 [Jest 文档](https://jestjs.io/docs/cli#reference)。

### 编写第一个测试 {#creating-your-first-test}

现在，项目已经准备好运行测试。在项目根目录创建名为 `__tests__` 的文件夹。

例如，我们可以添加一个测试，检查 `<Page />` 组件能否成功渲染标题：

```jsx filename="app/page.js"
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

```jsx filename="__tests__/page.test.jsx"
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import Page from '../app/page'

describe('Page', () => {
  it('renders a heading', () => {
    render(<Page />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading).toBeInTheDocument()
  })
})
```

你还可以选择添加[快照测试](https://jestjs.io/docs/snapshot-testing)，跟踪组件中发生的意外变化：

```jsx filename="__tests__/snapshot.js"
import { render } from '@testing-library/react'
import Page from '../app/page'

it('renders homepage unchanged', () => {
  const { container } = render(<Page />)
  expect(container).toMatchSnapshot()
})
```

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

以下资源可供进一步阅读：

- [Next.js 的 Jest 示例](https://github.com/vercel/next.js/tree/canary/examples/with-jest)
- [Jest 文档](https://jestjs.io/docs/getting-started)
- [React Testing Library 文档](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Playground](https://testing-playground.com/) - 使用良好的测试实践来匹配元素。
