---
title: "在 Next.js 中配置 Playwright"
slug: "docs/pages/guides/testing/playwright"
original: "https://nextjs.org/docs/pages/guides/testing/playwright"
sourceHash: "31280d494407426f16c87a15fc6f6d20f83142a8724ae2d86c44542cc3bfbc46"
---

Playwright 是一种测试框架，可通过统一 API 自动化操作 Chromium、Firefox 和 WebKit。你可以使用它编写**端到端（E2E）测试**。本指南将介绍如何在 Next.js 中配置 Playwright 并编写第一个测试。

## 快速开始 {#quickstart}

最快的入门方式是使用 `create-next-app` 与 [with-playwright 示例](https://github.com/vercel/next.js/tree/canary/examples/with-playwright)。这样会创建一个已完整配置 Playwright 的 Next.js 项目。

```bash package="pnpm"
pnpm create next-app --example with-playwright with-playwright-app
```

```bash package="npm"
npx create-next-app@latest --example with-playwright with-playwright-app
```

```bash package="yarn"
yarn create next-app --example with-playwright with-playwright-app
```

```bash package="bun"
bun create next-app --example with-playwright with-playwright-app
```

## 手动配置 {#manual-setup}

要安装 Playwright，请运行以下命令：

```bash package="pnpm"
pnpm create playwright
```

```bash package="npm"
npm init playwright
```

```bash package="yarn"
yarn create playwright
```

```bash package="bun"
bun create playwright
```

这个过程会通过一系列提示，引导你在项目中安装并配置 Playwright，包括添加 `playwright.config.ts` 文件。详细操作步骤请参见 [Playwright 安装指南](https://playwright.dev/docs/intro#installation)。

## 编写第一个 Playwright E2E 测试 {#creating-your-first-playwright-e2e-test}

创建两个新的 Next.js 页面：

```tsx filename="pages/index.tsx"
import Link from 'next/link'

export default function Home() {
  return (
    <div>
      <h1>Home</h1>
      <Link href="/about">About</Link>
    </div>
  )
}
```

```tsx filename="pages/about.tsx"
import Link from 'next/link'

export default function About() {
  return (
    <div>
      <h1>About</h1>
      <Link href="/">Home</Link>
    </div>
  )
}
```

然后，添加一个测试，验证导航是否正常工作：

```ts filename="tests/example.spec.ts"
import { test, expect } from '@playwright/test'

test('should navigate to the about page', async ({ page }) => {
  // Start from the index page (the baseURL is set via the webServer in the playwright.config.ts)
  await page.goto('http://localhost:3000/')
  // Find an element with the text 'About' and click on it
  await page.getByRole('link', { name: 'About' }).click()
  // The new URL should be "/about" (baseURL is used there)
  await expect(page).toHaveURL('http://localhost:3000/about')
  // The new page should contain an h1 with "About"
  await expect(page.getByRole('heading', { level: 1 })).toContainText('About')
})
```

> **提示：** 如果在 `playwright.config.ts` [配置文件](https://playwright.dev/docs/test-configuration)中添加 [`"baseURL": "http://localhost:3000"`](https://playwright.dev/docs/api/class-testoptions#test-options-base-url)，就可以使用 `page.goto("/")` 代替 `page.goto("http://localhost:3000/")`。

### 运行 Playwright 测试 {#running-your-playwright-tests}

Playwright 会使用 Chromium、Firefox 和 WebKit 三种浏览器模拟用户在应用中导航，因此需要 Next.js 服务器处于运行状态。我们建议针对生产代码运行测试，使测试环境更接近应用的真实运行表现。

运行 `npm run build` 和 `npm run start`，然后在另一个终端窗口执行 `npx playwright test`，运行 Playwright 测试。

> **提示：** 你也可以使用 [`webServer`](https://playwright.dev/docs/test-webserver/) 功能，让 Playwright 启动开发服务器并等待其完全可用。

#### 测试独立输出 {#testing-standalone-output}

使用 `output: 'standalone'` 时，运行 `npm run build` 并[将静态资源复制到 standalone 文件夹](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/#running-standalone-output)。然后使用以下配置运行 `npx playwright test`，对生成的服务器进行测试：

```ts filename="playwright.config.ts"
import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:3000'

export default defineConfig({
  webServer: {
    command: 'node .next/standalone/server.js',
    env: { HOSTNAME: 'localhost', PORT: '3000' },
    url: baseURL,
  },
  use: { baseURL },
})
```

### 在持续集成（CI）中运行 Playwright {#running-playwright-on-continuous-integration-ci}

Playwright 默认以[无头模式](https://playwright.dev/docs/ci#running-headed)运行测试。要安装 Playwright 所需的全部依赖，请运行 `npx playwright install-deps`。

以下资源可帮助你进一步了解 Playwright 和持续集成：

- [Next.js 的 Playwright 示例](https://github.com/vercel/next.js/tree/canary/examples/with-playwright)
- [在你的 CI 服务中使用 Playwright](https://playwright.dev/docs/ci)
- [Playwright Discord](https://discord.com/invite/playwright-807756831384403968)
