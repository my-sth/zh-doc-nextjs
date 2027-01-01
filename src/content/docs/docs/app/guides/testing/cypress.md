---
title: "在 Next.js 中配置 Cypress"
slug: "docs/app/guides/testing/cypress"
original: "https://nextjs.org/docs/app/guides/testing/cypress"
sourceHash: "12825a0a5b83e86c8b7c12161d1cdd1a32d2ff0c5c60dd371abc63ec18436efd"
---

[Cypress](https://www.cypress.io/) 是用于 **端到端（E2E）测试**和**组件测试**的测试运行器。本文将介绍如何在 Next.js 中配置 Cypress 并编写第一个测试。

> **警告：**
>
> - 低于 13.6.3 的 Cypress 版本不支持使用 `moduleResolution:"bundler"` 的 [TypeScript 5](https://github.com/cypress-io/cypress/issues/27731)。不过该问题已在 Cypress 13.6.3 及后续版本中解决。参见 [Cypress v13.6.3](https://docs.cypress.io/guides/references/changelog#13-6-3)。

## 快速开始 {#quickstart}

你可以使用 `create-next-app` 和 [with-cypress 示例](https://github.com/vercel/next.js/tree/canary/examples/with-cypress) 快速上手。

```bash package="pnpm"
pnpm create next-app --example with-cypress with-cypress-app
```

```bash package="npm"
npx create-next-app@latest --example with-cypress with-cypress-app
```

```bash package="yarn"
yarn create next-app --example with-cypress with-cypress-app
```

```bash package="bun"
bun create next-app --example with-cypress with-cypress-app
```

## 手动配置 {#manual-setup}

要手动配置 Cypress，请将 `cypress` 安装为开发依赖：

```bash package="pnpm"
pnpm add -D cypress
```

```bash package="npm"
npm install -D cypress
```

```bash package="yarn"
yarn add -D cypress
```

```bash package="bun"
bun add -D cypress
```

将 Cypress 的 `open` 命令添加到 `package.json` 的 scripts 字段：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "cypress:open": "cypress open"
  }
}
```

首次运行 Cypress，打开 Cypress 测试套件：

```bash package="pnpm"
pnpm cypress:open
```

```bash package="npm"
npm run cypress:open
```

```bash package="yarn"
yarn cypress:open
```

```bash package="bun"
bun run cypress:open
```

你可以选择配置 **E2E 测试**和/或**组件测试**。选择任意一项都会自动在项目中创建 `cypress.config.js` 文件和 `cypress` 文件夹。

## 编写第一个 Cypress E2E 测试 {#creating-your-first-cypress-e2e-test}

确保 `cypress.config` 文件包含以下配置：

```ts filename="cypress.config.ts" switcher
import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {},
  },
})
```

```js filename="cypress.config.js" switcher
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {},
  },
})
```

接着，创建两个新的 Next.js 文件：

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

```jsx filename="app/about/page.js"
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>About</h1>
      <Link href="/">Home</Link>
    </div>
  )
}
```

添加测试，检查导航是否正常工作：

```js filename="cypress/e2e/app.cy.js"
describe('Navigation', () => {
  it('should navigate to the about page', () => {
    // Start from the index page
    cy.visit('http://localhost:3000/')

    // Find a link with an href attribute containing "about" and click it
    cy.get('a[href*="about"]').click()

    // The new url should include "/about"
    cy.url().should('include', '/about')

    // The new page should contain an h1 with "About"
    cy.get('h1').filter(':visible').contains('About')
  })
})
```

### 测试由 Cache Components 保留的路由 {#testing-routes-preserved-by-cache-components}

启用 Cache Components 后，客户端导航会将此前的页面保留在 DOM 中，但将其隐藏。`cy.get()` 等查询仍然可能匹配这些元素。在执行交互或断言匹配数量之前，使用 [`.filter(':visible')`](https://docs.cypress.io/api/commands/filter#Filter-to-visible-elements-with-the-visible-selector) 缩小匹配范围。更多细节请参见[测试保留的 UI](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/#testing)。

### 运行 E2E 测试 {#running-e2e-tests}

Cypress 会模拟用户在应用中导航，因此需要 Next.js 服务器处于运行状态。我们建议针对生产代码运行测试，使测试环境更接近应用的真实运行表现。

运行 `npm run build && npm run start` 构建并启动 Next.js 应用，然后在另一个终端窗口运行 `npm run cypress:open`，启动 Cypress 并运行你的 E2E 测试套件。

> **提示：**
>
> - 在 `cypress.config.js` 配置文件中添加 `baseUrl: 'http://localhost:3000'` 后，就可以用 `cy.visit("/")` 代替 `cy.visit("http://localhost:3000/")`。
> - 你也可以安装 [`start-server-and-test`](https://www.npmjs.com/package/start-server-and-test) 包，将 Next.js 生产服务器与 Cypress 一起运行。安装后，在 `package.json` 的 scripts 字段中添加 `"test": "start-server-and-test start http://localhost:3000 cypress"`。请记得在修改后重新构建应用。

## 编写第一个 Cypress 组件测试 {#creating-your-first-cypress-component-test}

组件测试会构建并挂载特定组件，而不必打包整个应用或启动服务器。

在 Cypress 应用中选择 **Component Testing**，然后选择 **Next.js** 作为前端框架。这会在项目中创建 `cypress/component` 文件夹，并更新 `cypress.config.js` 文件以启用组件测试。

确保 `cypress.config` 文件包含以下配置：

```ts filename="cypress.config.ts" switcher
import { defineConfig } from 'cypress'

export default defineConfig({
  component: {
    devServer: {
      framework: 'next',
      bundler: 'webpack',
    },
  },
})
```

```js filename="cypress.config.js" switcher
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  component: {
    devServer: {
      framework: 'next',
      bundler: 'webpack',
    },
  },
})
```

沿用上一节中的组件，添加测试以验证组件是否渲染出预期的结果：

```tsx filename="cypress/component/about.cy.tsx"
import Page from '../../app/page'

describe('<Page />', () => {
  it('should render and display expected content', () => {
    // Mount the React component for the Home page
    cy.mount(<Page />)

    // The new page should contain an h1 with "Home"
    cy.get('h1').contains('Home')

    // Validate that a link with the expected URL is present
    // Following the link is better suited to an E2E test
    cy.get('a[href="/about"]').should('be.visible')
  })
})
```

> **提示：**
>
> - Cypress 目前不支持对 `async` 服务端组件进行组件测试。我们建议使用 E2E 测试。
> - 由于组件测试不需要 Next.js 服务器，像 `<Image />` 这样依赖服务器可用性的功能可能无法开箱即用。

### 运行组件测试 {#running-component-tests}

在终端运行 `npm run cypress:open`，启动 Cypress 并运行组件测试套件。

## 持续集成（CI） {#continuous-integration-ci}

除了交互式测试，还可以使用 `cypress run` 命令以无头模式运行 Cypress，这种方式更适合 CI 环境：

```json filename="package.json"
{
  "scripts": {
    //...
    "e2e": "start-server-and-test dev http://localhost:3000 \"cypress open --e2e\"",
    "e2e:headless": "start-server-and-test dev http://localhost:3000 \"cypress run --e2e\"",
    "component": "cypress open --component",
    "component:headless": "cypress run --component"
  }
}
```

以下资源可帮助你进一步了解 Cypress 和持续集成：

- [Next.js 的 Cypress 示例](https://github.com/vercel/next.js/tree/canary/examples/with-cypress)
- [Cypress 持续集成文档](https://docs.cypress.io/guides/continuous-integration/introduction)
- [Cypress GitHub Actions 指南](https://on.cypress.io/github-actions)
- [官方 Cypress GitHub Action](https://github.com/cypress-io/github-action)
- [Cypress Discord](https://discord.com/invite/cypress)
